import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { CouponsService } from './coupons.service';
import { BookingItemType } from '../bookings/dto/create-booking.dto';

type PrismaMock = {
  coupon: { findUnique: jest.Mock };
  booking: { count: jest.Mock };
};

const baseCoupon = {
  id: 'coupon-1',
  code: 'TIMKAT26',
  type: 'PERCENTAGE' as const,
  value: new Prisma.Decimal(10),
  currency: null,
  minSpend: null,
  maxDiscount: null,
  appliesTo: [] as string[],
  startsAt: null,
  endsAt: null,
  usageLimit: null,
  usageCount: 0,
  perUserLimit: 1,
  active: true,
};

const items = [
  {
    productType: BookingItemType.TOUR,
    adults: 2,
    children: 0,
    quantity: 1,
  },
] as never;

describe('CouponsService', () => {
  let prisma: PrismaMock;
  let service: CouponsService;

  beforeEach(() => {
    prisma = {
      coupon: { findUnique: jest.fn() },
      booking: { count: jest.fn().mockResolvedValue(0) },
    };
    service = new CouponsService(prisma as never);
  });

  it('takes a percentage off the subtotal', async () => {
    prisma.coupon.findUnique.mockResolvedValue(baseCoupon);

    const result = await service.preview('timkat26', 'user-1', new Prisma.Decimal(1000), items);

    expect(result.discount.toFixed(2)).toBe('100.00');
    expect(prisma.coupon.findUnique).toHaveBeenCalledWith({ where: { code: 'TIMKAT26' } });
  });

  it('never discounts more than the cap', async () => {
    prisma.coupon.findUnique.mockResolvedValue({
      ...baseCoupon,
      maxDiscount: new Prisma.Decimal(60),
    });

    const result = await service.preview('TIMKAT26', 'user-1', new Prisma.Decimal(1000), items);

    expect(result.discount.toFixed(2)).toBe('60.00');
  });

  it('never discounts more than the basket', async () => {
    prisma.coupon.findUnique.mockResolvedValue({
      ...baseCoupon,
      type: 'FIXED_AMOUNT' as const,
      value: new Prisma.Decimal(500),
    });

    const result = await service.preview('WELCOME50', 'user-1', new Prisma.Decimal(120), items);

    expect(result.discount.toFixed(2)).toBe('120.00');
  });

  it('rejects an expired coupon', async () => {
    prisma.coupon.findUnique.mockResolvedValue({
      ...baseCoupon,
      endsAt: new Date(Date.now() - 86_400_000),
    });

    await expect(
      service.preview('TIMKAT26', 'user-1', new Prisma.Decimal(1000), items),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects a coupon below its minimum spend', async () => {
    prisma.coupon.findUnique.mockResolvedValue({
      ...baseCoupon,
      minSpend: new Prisma.Decimal(500),
    });

    await expect(
      service.preview('TIMKAT26', 'user-1', new Prisma.Decimal(200), items),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects a coupon the user has already used', async () => {
    prisma.coupon.findUnique.mockResolvedValue(baseCoupon);
    prisma.booking.count.mockResolvedValue(1);

    await expect(
      service.preview('TIMKAT26', 'user-1', new Prisma.Decimal(1000), items),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects an unknown code', async () => {
    prisma.coupon.findUnique.mockResolvedValue(null);

    await expect(
      service.preview('NOPE', 'user-1', new Prisma.Decimal(1000), items),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('rejects a coupon that does not apply to these items', async () => {
    prisma.coupon.findUnique.mockResolvedValue({ ...baseCoupon, appliesTo: ['EVENT_TICKET'] });

    await expect(
      service.preview('TIMKAT26', 'user-1', new Prisma.Decimal(1000), items),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
