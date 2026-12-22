import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { PaymentProvider } from '@prisma/client';
import {
  CheckoutRequest,
  CheckoutResult,
  PaymentAdapter,
  VerifiedWebhookEvent,
} from './payment-adapter.interface';

@Injectable()
export class PaypalAdapter implements PaymentAdapter {
  readonly provider: PaymentProvider = 'PAYPAL';
  private readonly logger = new Logger(PaypalAdapter.name);
  private accessToken?: { value: string; expiresAt: number };

  constructor(private readonly config: ConfigService) {}

  private get settings() {
    return {
      clientId: this.config.get<string>('payments.paypal.clientId'),
      clientSecret: this.config.get<string>('payments.paypal.clientSecret'),
      webhookId: this.config.get<string>('payments.paypal.webhookId'),
      apiBase: this.config.get<string>('payments.paypal.apiBase', 'https://api-m.sandbox.paypal.com'),
    };
  }

  isConfigured(): boolean {
    const { clientId, clientSecret, webhookId } = this.settings;
    return Boolean(clientId && clientSecret && webhookId);
  }

  private async token(): Promise<string> {
    const { clientId, clientSecret, apiBase } = this.settings;
    if (!clientId || !clientSecret) throw new ServiceUnavailableException('PayPal is not configured');

    if (this.accessToken && this.accessToken.expiresAt > Date.now() + 30_000) {
      return this.accessToken.value;
    }

    const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
    const response = await fetch(`${apiBase}/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basic}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    });
    const payload = (await response.json()) as { access_token?: string; expires_in?: number };
    if (!response.ok || !payload.access_token) {
      throw new ServiceUnavailableException('Could not authenticate with PayPal');
    }
    this.accessToken = {
      value: payload.access_token,
      expiresAt: Date.now() + (payload.expires_in ?? 3000) * 1000,
    };
    return this.accessToken.value;
  }

  async createCheckout(request: CheckoutRequest): Promise<CheckoutResult> {
    const { apiBase } = this.settings;
    const token = await this.token();

    const response = await fetch(`${apiBase}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'PayPal-Request-Id': request.paymentId,
      },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [
          {
            reference_id: request.bookingReference,
            custom_id: request.paymentId,
            description: request.description.slice(0, 127),
            amount: { currency_code: request.currency, value: request.amount },
          },
        ],
        application_context: {
          brand_name: 'New Light Tour and Travel',
          user_action: 'PAY_NOW',
          return_url: request.returnUrl,
          cancel_url: request.cancelUrl,
        },
      }),
    });

    const payload = (await response.json()) as {
      id?: string;
      links?: Array<{ rel: string; href: string }>;
      message?: string;
    };
    if (!response.ok || !payload.id) {
      this.logger.error(`PayPal order failed: ${payload.message ?? response.status}`);
      throw new BadRequestException('Could not start the PayPal payment');
    }

    const approve = payload.links?.find((link) => link.rel === 'approve' || link.rel === 'payer-action');
    return { providerRef: payload.id, checkoutUrl: approve?.href ?? null, expiresAt: null };
  }

  async verifyWebhook(
    rawBody: Buffer,
    headers: Record<string, string | string[] | undefined>,
  ): Promise<VerifiedWebhookEvent> {
    const { apiBase, webhookId } = this.settings;
    if (!webhookId) throw new ServiceUnavailableException('PayPal webhook id is not configured');

    const header = (name: string): string => {
      const value = headers[name];
      if (typeof value !== 'string') throw new BadRequestException(`Missing header ${name}`);
      return value;
    };

    const event = JSON.parse(rawBody.toString('utf8')) as {
      id?: string;
      event_type?: string;
      resource?: {
        id?: string;
        custom_id?: string;
        supplementary_data?: { related_ids?: { order_id?: string } };
        amount?: { value?: string; currency_code?: string };
        status?: string;
      };
    };

    const token = await this.token();
    const verification = await fetch(`${apiBase}/v1/notifications/verify-webhook-signature`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        auth_algo: header('paypal-auth-algo'),
        cert_url: header('paypal-cert-url'),
        transmission_id: header('paypal-transmission-id'),
        transmission_sig: header('paypal-transmission-sig'),
        transmission_time: header('paypal-transmission-time'),
        webhook_id: webhookId,
        webhook_event: event,
      }),
    });

    const result = (await verification.json()) as { verification_status?: string };
    if (result.verification_status !== 'SUCCESS') {
      throw new UnauthorizedException('PayPal signature could not be verified');
    }

    const orderId =
      event.resource?.supplementary_data?.related_ids?.order_id ?? event.resource?.id ?? '';

    const outcome =
      event.event_type === 'PAYMENT.CAPTURE.COMPLETED' || event.event_type === 'CHECKOUT.ORDER.APPROVED'
        ? 'SUCCEEDED'
        : event.event_type === 'PAYMENT.CAPTURE.DENIED'
          ? 'FAILED'
          : event.event_type === 'PAYMENT.CAPTURE.REFUNDED'
            ? 'REFUNDED'
            : 'IGNORED';

    return {
      eventId: event.id ?? orderId,
      eventType: event.event_type ?? 'unknown',
      providerRef: orderId,
      outcome,
      amount: event.resource?.amount?.value,
      currency: event.resource?.amount?.currency_code,
      raw: event,
    };
  }
}
