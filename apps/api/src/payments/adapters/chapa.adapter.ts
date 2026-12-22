import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { PaymentProvider } from '@prisma/client';
import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  CheckoutRequest,
  CheckoutResult,
  PaymentAdapter,
  VerifiedWebhookEvent,
} from './payment-adapter.interface';

/**
 * Chapa, the Ethiopian aggregator. Hosted checkout, then a webhook signed with
 * HMAC SHA256 over the raw body using the webhook secret.
 */
@Injectable()
export class ChapaAdapter implements PaymentAdapter {
  readonly provider: PaymentProvider = 'CHAPA';
  private readonly logger = new Logger(ChapaAdapter.name);

  constructor(private readonly config: ConfigService) {}

  private get secretKey(): string | undefined {
    return this.config.get<string>('payments.chapa.secretKey');
  }

  private get webhookSecret(): string | undefined {
    return this.config.get<string>('payments.chapa.webhookSecret');
  }

  private get apiBase(): string {
    return this.config.get<string>('payments.chapa.apiBase', 'https://api.chapa.co/v1');
  }

  isConfigured(): boolean {
    return Boolean(this.secretKey && this.webhookSecret);
  }

  async createCheckout(request: CheckoutRequest): Promise<CheckoutResult> {
    if (!this.secretKey) throw new ServiceUnavailableException('Chapa is not configured');

    // tx_ref is our own id, echoed back on the webhook.
    const txRef = `${request.bookingReference}-${request.paymentId.slice(-8)}`;

    const response = await fetch(`${this.apiBase}/transaction/initialize`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: request.amount,
        currency: request.currency,
        email: request.customer.email,
        first_name: request.customer.firstName,
        last_name: request.customer.lastName,
        phone_number: request.customer.phone,
        tx_ref: txRef,
        callback_url: request.returnUrl,
        return_url: request.returnUrl,
        customization: { title: 'New Light Tour and Travel', description: request.description },
      }),
    });

    const payload = (await response.json()) as {
      status?: string;
      message?: string;
      data?: { checkout_url?: string };
    };

    if (!response.ok || payload.status !== 'success' || !payload.data?.checkout_url) {
      this.logger.error(`Chapa initialise failed: ${payload.message ?? response.status}`);
      throw new BadRequestException(payload.message ?? 'Could not start the Chapa payment');
    }

    return { providerRef: txRef, checkoutUrl: payload.data.checkout_url, expiresAt: null };
  }

  async verifyWebhook(
    rawBody: Buffer,
    headers: Record<string, string | string[] | undefined>,
  ): Promise<VerifiedWebhookEvent> {
    if (!this.webhookSecret) throw new ServiceUnavailableException('Chapa is not configured');

    const provided = (headers['chapa-signature'] ?? headers['x-chapa-signature']) as
      | string
      | undefined;
    if (!provided) throw new BadRequestException('Missing Chapa signature header');

    const expected = createHmac('sha256', this.webhookSecret).update(rawBody).digest('hex');
    const providedBuffer = Buffer.from(provided, 'utf8');
    const expectedBuffer = Buffer.from(expected, 'utf8');
    if (
      providedBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(providedBuffer, expectedBuffer)
    ) {
      throw new UnauthorizedException('Chapa signature mismatch');
    }

    const body = JSON.parse(rawBody.toString('utf8')) as {
      event?: string;
      status?: string;
      tx_ref?: string;
      reference?: string;
      amount?: string | number;
      currency?: string;
    };

    if (!body.tx_ref) throw new BadRequestException('Chapa webhook without tx_ref');

    // The webhook is only a trigger. The charge itself is confirmed against the
    // verify endpoint below before any booking is marked paid.
    const verified = await this.verifyTransaction(body.tx_ref);

    return {
      eventId: body.reference ?? `${body.tx_ref}-${body.status ?? 'unknown'}`,
      eventType: body.event ?? 'charge.updated',
      providerRef: body.tx_ref,
      outcome: verified.success ? 'SUCCEEDED' : 'FAILED',
      amount: verified.amount,
      currency: verified.currency,
      raw: { webhook: body, verification: verified.raw },
    };
  }

  /** Server to server confirmation, so a webhook body alone never settles money. */
  private async verifyTransaction(
    txRef: string,
  ): Promise<{ success: boolean; amount?: string; currency?: string; raw: unknown }> {
    const response = await fetch(`${this.apiBase}/transaction/verify/${txRef}`, {
      headers: { Authorization: `Bearer ${this.secretKey}` },
    });
    const payload = (await response.json()) as {
      status?: string;
      data?: { status?: string; amount?: string | number; currency?: string };
    };
    const success = response.ok && payload.status === 'success' && payload.data?.status === 'success';
    return {
      success,
      amount: payload.data?.amount !== undefined ? String(payload.data.amount) : undefined,
      currency: payload.data?.currency,
      raw: payload,
    };
  }
}
