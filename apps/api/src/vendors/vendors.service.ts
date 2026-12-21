import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, VendorStatus } from '@prisma/client';
import { AuditService } from '../common/audit/audit.service';
import { PaginationQueryDto, paginate } from '../common/dto/pagination.dto';
import { dec, money, toMoneyString } from '../common/money';
import { PrismaService } from '../prisma/prisma.service';
import { ApplyVendorDto, DecideVendorDto } from './dto/vendor.dto';

@Injectable()
export class VendorsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  private slugify(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 60);
  }

  /** A user applies once; approval is a separate administrator decision. */
  async apply(userId: string, dto: ApplyVendorDto) {
    const existing = await this.prisma.vendor.findUnique({ where: { userId } });
    if (existing) throw new ConflictException('You already have a partner account');

    const vendorRole = await this.prisma.role.findUnique({ where: { key: 'VENDOR' } });
    if (!vendorRole) throw new NotFoundException('Roles are not seeded');

    const base = this.slugify(dto.businessName);
    const taken = await this.prisma.vendor.count({ where: { slug: { startsWith: base } } });
    const slug = taken === 0 ? base : `${base}-${taken + 1}`;

    const vendor = await this.prisma.$transaction(async (tx) => {
      const created = await tx.vendor.create({
        data: {
          userId,
          type: dto.type,
          businessName: dto.businessName,
          slug,
          registrationNumber: dto.registrationNumber,
          taxId: dto.taxId,
          contactEmail: dto.contactEmail,
          contactPhone: dto.contactPhone,
          addressLine: dto.addressLine,
          city: dto.city,
          region: dto.region,
          description: dto.description,
          status: 'PENDING_REVIEW',
          services: dto.services?.length
            ? { create: dto.services.map((type) => ({ type })) }
            : undefined,
          documents: dto.documents?.length
            ? {
                create: dto.documents.map((document) => ({
                  kind: document.kind,
                  fileUrl: document.fileUrl,
                  expiresAt: document.expiresAt ? new Date(document.expiresAt) : null,
                })),
              }
            : undefined,
        },
      });

      await tx.userRole.upsert({
        where: { userId_roleId: { userId, roleId: vendorRole.id } },
        create: { userId, roleId: vendorRole.id },
        update: {},
      });

      return created;
    });

    await this.audit.record({
      actorId: userId,
      action: 'vendor.apply',
      entityType: 'Vendor',
      entityId: vendor.id,
      after: { businessName: vendor.businessName, type: vendor.type },
    });

    return vendor;
  }

  async findMine(userId: string) {
    const vendor = await this.prisma.vendor.findUnique({
      where: { userId },
      include: {
        documents: true,
        services: true,
        commissions: true,
        _count: { select: { tours: true, hotels: true, vehicles: true, experiences: true } },
      },
    });
    if (!vendor) throw new NotFoundException('No partner account for this user');
    return vendor;
  }

  /** The numbers behind the partner dashboard, straight from booking items. */
  async dashboard(vendorId: string, from?: Date, to?: Date) {
    const periodFrom = from ?? new Date(Date.now() - 30 * 86_400_000);
    const periodTo = to ?? new Date();

    const items = await this.prisma.bookingItem.findMany({
      where: {
        vendorId,
        createdAt: { gte: periodFrom, lte: periodTo },
        booking: { status: { in: ['CONFIRMED', 'PARTIALLY_PAID', 'PAID', 'COMPLETED'] } },
      },
      include: { booking: { select: { reference: true, status: true, createdAt: true } } },
    });

    const gross = items.reduce((total, item) => total.plus(dec(item.lineTotal)), dec(0));
    const commission = items.reduce((total, item) => total.plus(dec(item.commissionAmount)), dec(0));
    const earnings = items.reduce((total, item) => total.plus(dec(item.vendorAmount)), dec(0));

    const awaitingAction = await this.prisma.bookingItem.count({
      where: { vendorId, booking: { status: { in: ['PENDING', 'AWAITING_VENDOR'] } } },
    });

    const nextPayout = await this.prisma.vendorPayout.findFirst({
      where: { vendorId, status: { in: ['REQUESTED', 'APPROVED', 'PROCESSING'] } },
      orderBy: { createdAt: 'desc' },
    });

    // Six month trend, oldest first.
    const monthly = await this.prisma.$queryRaw<Array<{ month: Date; total: Prisma.Decimal }>>`
      SELECT date_trunc('month', bi."createdAt") AS month, SUM(bi."vendorAmount") AS total
      FROM booking_items bi
      JOIN bookings b ON b.id = bi."bookingId"
      WHERE bi."vendorId" = ${vendorId}
        AND b.status IN ('CONFIRMED', 'PARTIALLY_PAID', 'PAID', 'COMPLETED')
        AND bi."createdAt" >= date_trunc('month', now()) - interval '5 months'
      GROUP BY 1
      ORDER BY 1 ASC
    `;

    return {
      period: { from: periodFrom.toISOString(), to: periodTo.toISOString() },
      grossBookings: toMoneyString(gross),
      commission: toMoneyString(commission),
      earnings: toMoneyString(earnings),
      bookingCount: items.length,
      awaitingAction,
      nextPayout: nextPayout
        ? { amount: toMoneyString(nextPayout.amount), status: nextPayout.status }
        : null,
      monthlyEarnings: monthly.map((row) => ({
        month: row.month.toISOString().slice(0, 7),
        total: toMoneyString(row.total ?? 0),
      })),
    };
  }

  async bookings(vendorId: string, query: PaginationQueryDto, status?: string) {
    const where: Prisma.BookingItemWhereInput = {
      vendorId,
      ...(status ? { booking: { status: status as never } } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.bookingItem.findMany({
        where,
        include: {
          booking: {
            select: {
              reference: true,
              status: true,
              createdAt: true,
              user: { select: { profile: { select: { firstName: true, lastName: true } } } },
              travelers: { select: { firstName: true, lastName: true, isLead: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.perPage,
      }),
      this.prisma.bookingItem.count({ where }),
    ]);
    return paginate(data, total, query);
  }

  /**
   * A payout can only be asked for against money that is actually settled and
   * not already in another payout.
   */
  async requestPayout(vendorId: string, actorId: string) {
    const lastPayout = await this.prisma.vendorPayout.findFirst({
      where: { vendorId, status: 'PAID' },
      orderBy: { periodEnd: 'desc' },
    });
    const periodStart = lastPayout?.periodEnd ?? new Date(Date.now() - 90 * 86_400_000);
    const periodEnd = new Date();

    const pending = await this.prisma.vendorPayout.count({
      where: { vendorId, status: { in: ['REQUESTED', 'APPROVED', 'PROCESSING'] } },
    });
    if (pending > 0) throw new ConflictException('A payout request is already open');

    const items = await this.prisma.bookingItem.findMany({
      where: {
        vendorId,
        createdAt: { gt: periodStart, lte: periodEnd },
        booking: { status: { in: ['PAID', 'COMPLETED'] } },
      },
      select: { vendorAmount: true },
    });

    const amount = money(
      items.reduce((total, item) => total.plus(dec(item.vendorAmount)), dec(0)),
    );
    if (amount.lessThanOrEqualTo(0)) {
      throw new BadRequestException('There is nothing to pay out for this period');
    }

    const payout = await this.prisma.vendorPayout.create({
      data: {
        vendorId,
        reference: `PO-${Date.now().toString(36).toUpperCase()}`,
        amount,
        periodStart,
        periodEnd,
        status: 'REQUESTED',
      },
    });

    await this.audit.record({
      actorId,
      action: 'vendor.payout.request',
      entityType: 'VendorPayout',
      entityId: payout.id,
      after: { amount: toMoneyString(amount) },
    });

    return payout;
  }

  // -------------------------------------------------------------------------
  // Administration
  // -------------------------------------------------------------------------

  async listForAdmin(query: PaginationQueryDto, status?: VendorStatus) {
    const where: Prisma.VendorWhereInput = {
      deletedAt: null,
      ...(status ? { status } : {}),
      ...(query.q ? { businessName: { contains: query.q, mode: 'insensitive' } } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.vendor.findMany({
        where,
        include: {
          documents: true,
          user: { select: { email: true, phone: true } },
          _count: { select: { tours: true, bookingItems: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.perPage,
      }),
      this.prisma.vendor.count({ where }),
    ]);
    return paginate(data, total, query);
  }

  /**
   * Approval is a human decision and is always recorded. Nothing here can be
   * driven by a flag in a request body: the actor is the signed in staff user.
   */
  async decide(vendorId: string, dto: DecideVendorDto, actorId: string) {
    const vendor = await this.prisma.vendor.findUnique({ where: { id: vendorId } });
    if (!vendor) throw new NotFoundException('Vendor not found');
    if (vendor.status === 'APPROVED' && dto.decision === 'APPROVE') {
      throw new ConflictException('This vendor is already approved');
    }

    const updated = await this.prisma.vendor.update({
      where: { id: vendorId },
      data:
        dto.decision === 'APPROVE'
          ? { status: 'APPROVED', verifiedAt: new Date(), rejectionReason: null }
          : { status: 'REJECTED', rejectionReason: dto.reason ?? 'Not stated' },
    });

    await this.audit.record({
      actorId,
      action: `vendor.${dto.decision.toLowerCase()}`,
      entityType: 'Vendor',
      entityId: vendorId,
      before: { status: vendor.status },
      after: { status: updated.status, reason: dto.reason },
    });

    return updated;
  }

  async setCommission(vendorId: string, type: Prisma.CommissionCreateInput['type'], rate: number, actorId: string) {
    if (rate < 0 || rate > 60) throw new BadRequestException('Commission must be between 0 and 60');

    const commission = await this.prisma.commission.upsert({
      where: { vendorId_type: { vendorId, type } },
      create: { vendorId, type, rate },
      update: { rate },
    });

    await this.audit.record({
      actorId,
      action: 'vendor.commission.set',
      entityType: 'Commission',
      entityId: commission.id,
      after: { type, rate },
    });

    return commission;
  }

  /** Guard for vendor scoped routes: the caller must own the vendor. */
  async assertOwnership(userId: string, vendorId: string): Promise<void> {
    const vendor = await this.prisma.vendor.findUnique({
      where: { id: vendorId },
      select: { userId: true },
    });
    if (!vendor) throw new NotFoundException('Vendor not found');
    if (vendor.userId !== userId) throw new ForbiddenException('Not your partner account');
  }
}
