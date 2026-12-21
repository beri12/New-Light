import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { PaymentProvider } from '@prisma/client';
import { createVerify } from 'node:crypto';
import {
  CheckoutRequest,
  CheckoutResult,
  PaymentAdapter,
  VerifiedWebhookEvent,
} from './payment-adapter.interface';

/**
 * Telebirr, Ethio telecom's mobile money. The integration is merchant
 * specific: endpoints, field names and the signing scheme come from the
 * merchant onboarding pack, so the request shape below is the common
 * H5/web checkout and must be checked against your own pack before going
 * live. Notifications are signed by Telebirr and verified with their public
 * key here.
 */
@Injectable()
export class TelebirrAdapter implements PaymentAdapter {
  readonly provider: PaymentProvider = 'TELEBIRR';
  private readonly logger = new Logger(TelebirrAdapter.name);

  constructor(private readonly config: ConfigService) {}

  private get settings() {
    return {
      appId: this.config.get<string>('payments.telebirr.appId'),
      appKey: this.config.get<string>('payments.telebirr.appKey'),
      shortCode: this.config.get<string>('payments.telebirr.shortCode'),
      publicKey: this.config.get<string>('payments.telebirr.publicKey'),
      apiBase: this.config.get<string>('payments.telebirr.apiBase'),
    };
  }

  isConfigured(): boolean {
    const { appId, appKey, shortCode, apiBase } = this.settings;
    return Boolean(appId && appKey && shortCode && apiBase);
  }

  async createCheckout(request: CheckoutRequest): Promise<CheckoutResult> {
    const { appId, appKey, shortCode, apiBase } = this.settings;
    if (!appId || !appKey || !shortCode || !apiBase) {
      throw new ServiceUnavailableException('Telebirr is not configured');
    }

    const outTradeNo = `${request.bookingReference}-${request.paymentId.slice(-8)}`;

    const response = await fetch(`${apiBase}/payment/v1/merchant/preOrder`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-App-Key': appKey },
      body: JSON.stringify({
        appId,
        shortCode,
        outTradeNo,
        subject: request.description,
        totalAmount: request.amount,
        currency: request.currency,
        notifyUrl: `${request.returnUrl.split('/booking')[0]}/api/payments/webhook/telebirr`,
        returnUrl: request.returnUrl,
        timeoutExpress: '30m',
      }),
    });

    const payload = (await response.json()) as {
      code?: string | number;
      message?: string;
      data?: { toPayUrl?: string; prepayId?: string };
    };

    if (!response.ok || !payload.data?.toPayUrl) {
      this.logger.error(`Telebirr preOrder failed: ${payload.message ?? response.status}`);
      throw new BadRequestException(payload.message ?? 'Could not start the Telebirr payment');
    }

    return {
      providerRef: outTradeNo,
      checkoutUrl: payload.data.toPayUrl,
      expiresAt: new Date(Date.now() + 30 * 60_000),
    };
  }

  async verifyWebhook(
    rawBody: Buffer,
    headers: Record<string, string | string[] | undefined>,
  ): Promise<VerifiedWebhookEvent> {
    const { publicKey } = this.settings;
    if (!publicKey) throw new ServiceUnavailableException('Telebirr public key is not configured');

    const body = JSON.parse(rawBody.toString('utf8')) as Record<string, unknown> & {
      sign?: string;
      outTradeNo?: string;
      tradeNo?: string;
      tradeStatus?: string;
      totalAmount?: string;
      currency?: string;
    };

    const signature = body.sign ?? (headers['x-telebirr-signature'] as string | undefined);
    if (!signature) throw new BadRequestException('Telebirr notification without a signature');

    // Telebirr signs the parameters sorted by key, joined as k=v pairs,
    // excluding the signature itself.
    const canonical = Object.keys(body)
      .filter((key) => key !== 'sign' && key !== 'sign_type')
      .sort()
      .map((key) => `${key}=${String(body[key])}`)
      .join('&');

    const verifier = createVerify('RSA-SHA256').update(canonical, 'utf8');
    const keyPem = publicKey.includes('BEGIN')
      ? publicKey
      : `-----BEGIN PUBLIC KEY-----\n${publicKey}\n-----END PUBLIC KEY-----`;

    if (!verifier.verify(keyPem, signature, 'base64')) {
      throw new UnauthorizedException('Telebirr signature mismatch');
    }

    if (!body.outTradeNo) throw new BadRequestException('Telebirr notification without outTradeNo');

    const status = String(body.tradeStatus ?? '').toUpperCase();
    const outcome =
      status === 'SUCCESS' || status === 'COMPLETED'
        ? 'SUCCEEDED'
        : status === 'CLOSED' || status === 'CANCELLED'
          ? 'CANCELLED'
          : status === 'FAILED'
            ? 'FAILED'
            : 'PENDING';

    return {
      eventId: String(body.tradeNo ?? `${body.outTradeNo}-${status}`),
      eventType: `telebirr.${status.toLowerCase() || 'unknown'}`,
      providerRef: body.outTradeNo,
      outcome,
      amount: body.totalAmount ? String(body.totalAmount) : undefined,
      currency: body.currency ?? 'ETB',
      raw: body,
    };
  }
}
