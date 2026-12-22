import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentProvider, Prisma } from '@prisma/client';
import { BookingsService } from '../bookings/bookings.service';
import { AuditService } from '../common/audit/audit.service';
import { dec, money, toMoneyString } from '../common/money';
import { PrismaService } from '../prisma/prisma.service';
import { ChapaAdapter } from './adapters/chapa.adapter';
import { PaymentAdapter } from './adapters/payment-adapter.interface';
import { PaypalAdapter } from './adapters/paypal.adapter';
import { StripeAdapter } from './adapters/stripe.adapter';
import { TelebirrAdapter } from './adapters/telebirr.adapter';

/**
 * Country gating. A provider is only offered where it can actually settle,
 * and only when its credentials are configured.
 */
const PROVIDER_COUNTRIES: Record<string, string[] | 'ANY'> = {
  TELEBIRR: ['ET'],
  CHAPA: ['ET'],
  STRIPE: 'ANY',
  PAYPAL: 'ANY',
};

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly adapters: Map<PaymentProvider, PaymentAdapter>;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly bookings: BookingsService,
    private readonly audit: AuditService,
    stripe: StripeAdapter,
    paypal: PaypalAdapter,
    chapa: ChapaAdapter,
    telebirr: TelebirrAdapter,
  ) {
    this.adapters = new Map<PaymentProvider, PaymentAdapter>([
      ['STRIPE', stripe],
      ['PAYPAL', paypal],
      ['CHAPA', chapa],
      ['TELEBIRR', telebirr],
    ]);
  }

  private adapterFor(provider: PaymentProvider): PaymentAdapter {
    const adapter = this.adapters.get(provider);
    if (!adapter) throw new BadRequestException(`No adapter for ${provider}`);
    if (!adapter.isConfigured()) {
      throw new ServiceUnavailableException(`${provider} is not configured on this deployment`);
    }
    return adapter;
  }

  /** What the checkout page should offer this customer. */
  availableProviders(countryCode = 'ET'): PaymentProvider[] {
    const enabled = this.config.get<string[]>('payments.enabledProviders', []);
    const country = countryCode.toUpperCase();

    return [...this.adapters.entries()]
      .filter(([provider, adapter]) => {
        if (enabled.length > 0 && !enabled.includes(provider)) return false;
        if (!adapter.isConfigured()) return false;
        const countries = PROVIDER_COUNTRIES[provider];
        return countries === 'ANY' || countries?.includes(country);
      })
      .map(([provider]) => provider);
  }

  /**
   * Starts a payment for a booking. The amount is taken from the booking, not
   * from the client: a request cannot ask to pay less than it owes.
   */
  async createCheckout(
    userId: string,
    reference: string,
    provider: PaymentProvider,
    payDeposit: boolean,
  ) {
    const booking = await this.prisma.booking.findUnique({
      where: { reference },
      include: { user: { include: { profile: true } }, payments: true },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.userId !== userId) throw new NotFoundException('Booking not found');
    if (['CANCELLED', 'EXPIRED'].includes(booking.status)) {
      throw new ConflictException('This booking can no longer be paid');
    }

    const outstanding = money(dec(booking.grandTotal).minus(dec(booking.amountPaid)));
    if (outstanding.lessThanOrEqualTo(0)) {
      throw new ConflictException('This booking is already paid in full');
    }

    const depositTarget = booking.depositAmount
      ? money(dec(booking.depositAmount).minus(dec(booking.amountPaid)))
      : outstanding;
    const amount = payDeposit && depositTarget.greaterThan(0) ? depositTarget : outstanding;

    const purpose = amount.equals(outstanding)
      ? dec(booking.amountPaid).greaterThan(0)
        ? 'BALANCE'
        : 'FULL'
      : 'DEPOSIT';

    const adapter = this.adapterFor(provider);

    const payment = await this.prisma.payment.create({
      data: {
        bookingId: booking.id,
        provider,
        purpose,
        status: 'INITIATED',
        amount,
        currency: booking.currency,
      },
    });

    const webUrl = this.config.get<string>('webPublicUrl', 'http://localhost:3000');
    const checkout = await adapter.createCheckout({
      paymentId: payment.id,
      bookingReference: booking.reference,
      amount: toMoneyString(amount),
      currency: booking.currency,
      description: `New Light Tour and Travel booking ${booking.reference}`,
      customer: {
        email: booking.user.email,
        firstName: booking.user.profile?.firstName ?? 'Traveller',
        lastName: booking.user.profile?.lastName ?? '',
        phone: booking.user.phone ?? undefined,
      },
      returnUrl: `${webUrl}/booking-confirmation/${booking.reference}`,
      cancelUrl: `${webUrl}/booking/${booking.reference}?payment=cancelled`,
    });

    const updated = await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'PENDING',
        providerRef: checkout.providerRef,
        checkoutUrl: checkout.checkoutUrl,
      },
    });

    await this.audit.record({
      actorId: userId,
      action: 'payment.checkout.create',
      entityType: 'Payment',
      entityId: updated.id,
      after: { provider, amount: toMoneyString(amount), bookingReference: booking.reference },
    });

    return {
      paymentId: updated.id,
      provider,
      checkoutUrl: checkout.checkoutUrl,
      providerRef: checkout.providerRef,
      expiresAt: checkout.expiresAt?.toISOString() ?? null,
    };
  }

  /**
   * The only path that can mark money as received.
   *
   * Order matters: verify the signature, record the raw event, then act. The
   * unique index on (provider, eventId) makes a replayed event a no-op, and
   * the amount is compared with what the booking expects before anything is
   * marked paid.
   */
  async handleWebhook(
    provider: PaymentProvider,
    rawBody: Buffer,
    headers: Record<string, string | string[] | undefined>,
  ): Promise<{ received: true; handled: boolean }> {
    const adapter = this.adapterFor(provider);

    // Throws on a bad signature, which is what keeps forged calls out.
    const event = await adapter.verifyWebhook(rawBody, headers);

    if (event.outcome === 'IGNORED') {
      return { received: true, handled: false };
    }

    const payment = event.providerRef
      ? await this.prisma.payment.findUnique({ where: { providerRef: event.providerRef } })
      : null;

    let transaction;
    try {
      transaction = await this.prisma.paymentTransaction.create({
        data: {
          paymentId: payment?.id ?? null,
          provider,
          eventId: event.eventId,
          eventType: event.eventType,
          signatureVerified: true,
          payload: event.raw as Prisma.InputJsonValue,
        },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        // Already seen this event: acknowledge and do nothing.
        this.logger.log(`Duplicate ${provider} event ${event.eventId} ignored`);
        return { received: true, handled: false };
      }
      throw err;
    }

    if (!payment) {
      this.logger.warn(`${provider} event ${event.eventId} has no matching payment`);
      return { received: true, handled: false };
    }

    if (payment.status === 'SUCCEEDED' && event.outcome === 'SUCCEEDED') {
      return { received: true, handled: false };
    }

    switch (event.outcome) {
      case 'SUCCEEDED': {
        const reported = event.amount ? money(event.amount) : dec(payment.amount);
        if (!reported.equals(dec(payment.amount))) {
          // Record it, do not settle it: a mismatch is for a human to look at.
          this.logger.error(
            `Amount mismatch on payment ${payment.id}: expected ${payment.amount.toString()}, provider said ${reported.toString()}`,
          );
          await this.prisma.payment.update({
            where: { id: payment.id },
            data: {
              status: 'PENDING',
              failureReason: `Provider amount ${reported.toString()} does not match ${payment.amount.toString()}`,
            },
          });
          return { received: true, handled: false };
        }

        await this.prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'SUCCEEDED',
            paidAt: new Date(),
            chargedAmount: reported,
            chargedCurrency: (event.currency as never) ?? payment.currency,
          },
        });
        await this.bookings.markPaid(payment.bookingId, reported);
        break;
      }
      case 'FAILED':
        await this.prisma.payment.update({
          where: { id: payment.id },
          data: { status: 'FAILED', failureReason: event.eventType },
        });
        break;
      case 'CANCELLED':
        await this.prisma.payment.update({
          where: { id: payment.id },
          data: { status: 'CANCELLED' },
        });
        break;
      case 'REFUNDED':
        await this.prisma.payment.update({
          where: { id: payment.id },
          data: { status: 'REFUNDED' },
        });
        break;
      default:
        break;
    }

    await this.prisma.paymentTransaction.update({
      where: { id: transaction.id },
      data: { processedAt: new Date() },
    });

    await this.audit.record({
      action: `payment.webhook.${event.outcome.toLowerCase()}`,
      entityType: 'Payment',
      entityId: payment.id,
      after: { eventId: event.eventId, eventType: event.eventType },
    });

    return { received: true, handled: true };
  }

  /** Finance decides refunds; this records the decision and the provider ref. */
  async decideRefund(
    refundId: string,
    decision: 'APPROVED' | 'REJECTED',
    actorId: string,
    providerRef?: string,
  ) {
    const refund = await this.prisma.refund.findUnique({ where: { id: refundId } });
    if (!refund) throw new NotFoundException('Refund not found');
    if (refund.status !== 'REQUESTED') {
      throw new ConflictException('This refund has already been decided');
    }

    const updated = await this.prisma.refund.update({
      where: { id: refundId },
      data: {
        status: decision === 'APPROVED' ? 'PROCESSING' : 'REJECTED',
        decidedById: actorId,
        decidedAt: new Date(),
        providerRef,
      },
    });

    await this.audit.record({
      actorId,
      action: `refund.${decision.toLowerCase()}`,
      entityType: 'Refund',
      entityId: refundId,
      before: { status: refund.status },
      after: { status: updated.status },
    });

    return updated;
  }

  async findForBooking(reference: string, userId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { reference },
      select: { id: true, userId: true },
    });
    if (!booking || booking.userId !== userId) throw new NotFoundException('Booking not found');
    return this.prisma.payment.findMany({
      where: { bookingId: booking.id },
      orderBy: { createdAt: 'desc' },
    });
  }
}
