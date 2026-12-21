import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { dec, money } from '../common/money';
import { PrismaService } from '../prisma/prisma.service';
import type { BookingItemDto } from '../bookings/dto/create-booking.dto';

export interface AppliedCoupon {
  id: string;
  code: string;
  discount: Prisma.Decimal;
}

@Injectable()
export class CouponsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Shared rules for both the preview and the real application, so a quote can
   * never promise a discount the booking then refuses.
   */
  private computeDiscount(
    coupon: {
      type: 'PERCENTAGE' | 'FIXED_AMOUNT';
      value: Prisma.Decimal;
      maxDiscount: Prisma.Decimal | null;
    },
    subtotal: Prisma.Decimal,
  ): Prisma.Decimal {
    const raw =
      coupon.type === 'PERCENTAGE'
        ? subtotal.times(dec(coupon.value)).dividedBy(100)
        : dec(coupon.value);
    const capped = coupon.maxDiscount ? Prisma.Decimal.min(raw, dec(coupon.maxDiscount)) : raw;
    // Never discount below zero, and never more than the basket itself.
    return money(Prisma.Decimal.max(dec(0), Prisma.Decimal.min(capped, subtotal)));
  }

  private assertUsable(
    coupon: {
      active: boolean;
      startsAt: Date | null;
      endsAt: Date | null;
      usageLimit: number | null;
      usageCount: number;
      minSpend: Prisma.Decimal | null;
      appliesTo: string[];
    },
    subtotal: Prisma.Decimal,
    items: BookingItemDto[],
  ): void {
    const now = Date.now();
    if (!coupon.active) throw new BadRequestException('This coupon is not active');
    if (coupon.startsAt && coupon.startsAt.getTime() > now) {
      throw new BadRequestException('This coupon has not started yet');
    }
    if (coupon.endsAt && coupon.endsAt.getTime() < now) {
      throw new BadRequestException('This coupon has expired');
    }
    if (coupon.usageLimit !== null && coupon.usageCount >= coupon.usageLimit) {
      throw new BadRequestException('This coupon has been fully used');
    }
    if (coupon.minSpend && subtotal.lessThan(dec(coupon.minSpend))) {
      throw new BadRequestException(`This coupon needs a minimum of ${coupon.minSpend.toString()}`);
    }
    if (coupon.appliesTo.length > 0) {
      const matches = items.some((item) => coupon.appliesTo.includes(item.productType));
      if (!matches) throw new BadRequestException('This coupon does not apply to these items');
    }
  }

  private async assertPerUserLimit(
    client: Prisma.TransactionClient | PrismaService,
    couponId: string,
    userId: string,
    perUserLimit: number,
  ): Promise<void> {
    const used = await client.booking.count({
      where: { couponId, userId, status: { notIn: ['CANCELLED', 'EXPIRED', 'DRAFT'] } },
    });
    if (used >= perUserLimit) {
      throw new BadRequestException('You have already used this coupon');
    }
  }

  /** Used inside the booking transaction, so the usage count cannot race. */
  async validateForBooking(
    tx: Prisma.TransactionClient,
    code: string,
    userId: string,
    subtotal: Prisma.Decimal,
    items: BookingItemDto[],
  ): Promise<AppliedCoupon> {
    const coupon = await tx.coupon.findUnique({ where: { code: code.toUpperCase() } });
    if (!coupon) throw new NotFoundException('Coupon not found');

    this.assertUsable(coupon, subtotal, items);
    await this.assertPerUserLimit(tx, coupon.id, userId, coupon.perUserLimit);

    return { id: coupon.id, code: coupon.code, discount: this.computeDiscount(coupon, subtotal) };
  }

  /** Read only check for the checkout summary. */
  async preview(
    code: string,
    userId: string,
    subtotal: Prisma.Decimal,
    items: BookingItemDto[],
  ): Promise<AppliedCoupon> {
    const coupon = await this.prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });
    if (!coupon) throw new NotFoundException('Coupon not found');

    this.assertUsable(coupon, subtotal, items);
    await this.assertPerUserLimit(this.prisma, coupon.id, userId, coupon.perUserLimit);

    return { id: coupon.id, code: coupon.code, discount: this.computeDiscount(coupon, subtotal) };
  }
}
