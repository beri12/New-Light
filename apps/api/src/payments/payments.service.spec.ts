import { Prisma } from '@prisma/client';
import { PaymentsService } from './payments.service';
import type { PaymentAdapter } from './adapters/payment-adapter.interface';

/**
 * These cover the two rules that protect the money: a webhook is only acted on
 * once, and a provider amount that does not match the payment is never settled.
 */
describe('PaymentsService.handleWebhook', () => {
  const payment = {
    id: 'pay-1',
    bookingId: 'booking-1',
    amount: new Prisma.Decimal('100.00'),
    currency: 'USD' as const,
    status: 'PENDING' as const,
  };

  const buildAdapter = (event: Partial<Parameters<PaymentAdapter['verifyWebhook']>> | unknown) =>
    ({
      provider: 'STRIPE' as const,
      isConfigured: () => true,
      createCheckout: jest.fn(),
      verifyWebhook: jest.fn().mockResolvedValue(event),
    }) as unknown as PaymentAdapter;

  const buildService = (prisma: unknown, bookings: unknown, adapter: PaymentAdapter) =>
    new PaymentsService(
      prisma as never,
      { get: jest.fn().mockReturnValue([]) } as never,
      bookings as never,
      { record: jest.fn() } as never,
      adapter as never,
      adapter as never,
      adapter as never,
      adapter as never,
    );

  it('settles a verified event once and marks the booking paid', async () => {
    const bookings = { markPaid: jest.fn() };
    const prisma = {
      payment: { findUnique: jest.fn().mockResolvedValue(payment), update: jest.fn() },
      paymentTransaction: {
        create: jest.fn().mockResolvedValue({ id: 'tx-1' }),
        update: jest.fn(),
      },
    };
    const adapter = buildAdapter({
      eventId: 'evt_1',
      eventType: 'checkout.session.completed',
      providerRef: 'cs_test_1',
      outcome: 'SUCCEEDED',
      amount: '100.00',
      currency: 'USD',
      raw: {},
    });

    const service = buildService(prisma, bookings, adapter);
    const result = await service.handleWebhook('STRIPE', Buffer.from('{}'), {});

    expect(result).toEqual({ received: true, handled: true });
    expect(bookings.markPaid).toHaveBeenCalledTimes(1);
    expect(prisma.payment.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: 'SUCCEEDED' }) }),
    );
  });

  it('ignores a replayed event instead of paying twice', async () => {
    const bookings = { markPaid: jest.fn() };
    const duplicate = new Prisma.PrismaClientKnownRequestError('duplicate', {
      code: 'P2002',
      clientVersion: 'test',
    });
    const prisma = {
      payment: { findUnique: jest.fn().mockResolvedValue(payment), update: jest.fn() },
      paymentTransaction: { create: jest.fn().mockRejectedValue(duplicate), update: jest.fn() },
    };
    const adapter = buildAdapter({
      eventId: 'evt_1',
      eventType: 'checkout.session.completed',
      providerRef: 'cs_test_1',
      outcome: 'SUCCEEDED',
      amount: '100.00',
      currency: 'USD',
      raw: {},
    });

    const service = buildService(prisma, bookings, adapter);
    const result = await service.handleWebhook('STRIPE', Buffer.from('{}'), {});

    expect(result).toEqual({ received: true, handled: false });
    expect(bookings.markPaid).not.toHaveBeenCalled();
  });

  it('refuses to settle when the provider amount does not match', async () => {
    const bookings = { markPaid: jest.fn() };
    const prisma = {
      payment: { findUnique: jest.fn().mockResolvedValue(payment), update: jest.fn() },
      paymentTransaction: {
        create: jest.fn().mockResolvedValue({ id: 'tx-2' }),
        update: jest.fn(),
      },
    };
    const adapter = buildAdapter({
      eventId: 'evt_2',
      eventType: 'checkout.session.completed',
      providerRef: 'cs_test_1',
      outcome: 'SUCCEEDED',
      amount: '1.00',
      currency: 'USD',
      raw: {},
    });

    const service = buildService(prisma, bookings, adapter);
    const result = await service.handleWebhook('STRIPE', Buffer.from('{}'), {});

    expect(result).toEqual({ received: true, handled: false });
    expect(bookings.markPaid).not.toHaveBeenCalled();
    expect(prisma.payment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'PENDING' }),
      }),
    );
  });
});
