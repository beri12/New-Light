import type { PaymentProvider } from '@prisma/client';

export interface CheckoutRequest {
  paymentId: string;
  bookingReference: string;
  amount: string; // decimal string, never a float
  currency: string;
  description: string;
  customer: { email: string; firstName: string; lastName: string; phone?: string };
  returnUrl: string;
  cancelUrl: string;
}

export interface CheckoutResult {
  providerRef: string;
  checkoutUrl: string | null;
  expiresAt: Date | null;
}

export interface VerifiedWebhookEvent {
  /** Provider event id. Stored unique per provider, so a replay is a no-op. */
  eventId: string;
  eventType: string;
  /** Matches Payment.providerRef. */
  providerRef: string;
  outcome: 'SUCCEEDED' | 'FAILED' | 'CANCELLED' | 'PENDING' | 'REFUNDED' | 'IGNORED';
  /** Amount the provider says it captured, in the charged currency. */
  amount?: string;
  currency?: string;
  raw: unknown;
}

/**
 * One adapter per provider. Nothing outside an adapter talks to a provider
 * API, and nothing outside an adapter decides whether a webhook is genuine.
 */
export interface PaymentAdapter {
  readonly provider: PaymentProvider;
  /** False when the provider has no credentials configured. */
  isConfigured(): boolean;
  createCheckout(request: CheckoutRequest): Promise<CheckoutResult>;
  /**
   * Verifies the signature over the raw request body and returns the event.
   * Must throw when the signature does not check out: a thrown error here is
   * what stops a forged "payment succeeded" call.
   */
  verifyWebhook(rawBody: Buffer, headers: Record<string, string | string[] | undefined>): Promise<VerifiedWebhookEvent>;
}
