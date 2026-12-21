import { BadRequestException, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { PaymentProvider } from '@prisma/client';
import Stripe from 'stripe';
import {
  CheckoutRequest,
  CheckoutResult,
  PaymentAdapter,
  VerifiedWebhookEvent,
} from './payment-adapter.interface';

@Injectable()
export class StripeAdapter implements PaymentAdapter {
  readonly provider: PaymentProvider = 'STRIPE';
  private readonly logger = new Logger(StripeAdapter.name);
  private readonly client?: Stripe;
  private readonly webhookSecret?: string;

  constructor(config: ConfigService) {
    const secretKey = config.get<string>('payments.stripe.secretKey');
    this.webhookSecret = config.get<string>('payments.stripe.webhookSecret');
    if (secretKey) this.client = new Stripe(secretKey);
  }

  isConfigured(): boolean {
    return Boolean(this.client && this.webhookSecret);
  }

  async createCheckout(request: CheckoutRequest): Promise<CheckoutResult> {
    if (!this.client) throw new ServiceUnavailableException('Stripe is not configured');

    const session = await this.client.checkout.sessions.create({
      mode: 'payment',
      customer_email: request.customer.email,
      client_reference_id: request.paymentId,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: request.currency.toLowerCase(),
            unit_amount: Math.round(Number(request.amount) * 100),
            product_data: { name: request.description },
          },
        },
      ],
      metadata: { paymentId: request.paymentId, bookingReference: request.bookingReference },
      success_url: request.returnUrl,
      cancel_url: request.cancelUrl,
    });

    return {
      providerRef: session.id,
      checkoutUrl: session.url,
      expiresAt: session.expires_at ? new Date(session.expires_at * 1000) : null,
    };
  }

  async verifyWebhook(
    rawBody: Buffer,
    headers: Record<string, string | string[] | undefined>,
  ): Promise<VerifiedWebhookEvent> {
    if (!this.client || !this.webhookSecret) {
      throw new ServiceUnavailableException('Stripe is not configured');
    }
    const signature = headers['stripe-signature'];
    if (typeof signature !== 'string') throw new BadRequestException('Missing stripe-signature');

    // Throws when the signature or timestamp does not check out.
    const event = this.client.webhooks.constructEvent(rawBody, signature, this.webhookSecret);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        return {
          eventId: event.id,
          eventType: event.type,
          providerRef: session.id,
          outcome: session.payment_status === 'paid' ? 'SUCCEEDED' : 'PENDING',
          amount: session.amount_total ? (session.amount_total / 100).toFixed(2) : undefined,
          currency: session.currency?.toUpperCase(),
          raw: event,
        };
      }
      case 'checkout.session.expired': {
        const session = event.data.object as Stripe.Checkout.Session;
        return {
          eventId: event.id,
          eventType: event.type,
          providerRef: session.id,
          outcome: 'CANCELLED',
          raw: event,
        };
      }
      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;
        return {
          eventId: event.id,
          eventType: event.type,
          providerRef: String(charge.payment_intent ?? charge.id),
          outcome: 'REFUNDED',
          amount: (charge.amount_refunded / 100).toFixed(2),
          currency: charge.currency.toUpperCase(),
          raw: event,
        };
      }
      default:
        this.logger.debug(`Ignoring Stripe event ${event.type}`);
        return {
          eventId: event.id,
          eventType: event.type,
          providerRef: '',
          outcome: 'IGNORED',
          raw: event,
        };
    }
  }
}
