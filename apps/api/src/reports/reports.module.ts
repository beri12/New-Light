import { Controller, Get, Injectable, Module, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { Roles } from '../common/decorators/roles.decorator';
import { dec, toMoneyString } from '../common/money';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  /** The figures behind the admin overview. */
  async overview(from?: Date, to?: Date) {
    const periodFrom = from ?? new Date(Date.now() - 30 * 86_400_000);
    const periodTo = to ?? new Date();
    const paidStatuses: Prisma.EnumBookingStatusFilter['in'] = ['PAID', 'COMPLETED'];

    const [revenue, bookingCount, pending, confirmed, customers, vendors, openRefunds] =
      await this.prisma.$transaction([
        this.prisma.booking.aggregate({
          where: { createdAt: { gte: periodFrom, lte: periodTo }, status: { in: paidStatuses } },
          _sum: { grandTotal: true },
        }),
        this.prisma.booking.count({ where: { createdAt: { gte: periodFrom, lte: periodTo } } }),
        this.prisma.booking.count({ where: { status: 'PENDING' } }),
        this.prisma.booking.count({ where: { status: { in: ['CONFIRMED', 'PAID', 'PARTIALLY_PAID'] } } }),
        this.prisma.user.count({ where: { deletedAt: null } }),
        this.prisma.vendor.count({ where: { status: 'APPROVED', deletedAt: null } }),
        this.prisma.refund.count({ where: { status: { in: ['REQUESTED', 'PROCESSING'] } } }),
      ]);

    const conversion =
      bookingCount > 0
        ? Number(((confirmed / bookingCount) * 100).toFixed(1))
        : 0;

    return {
      period: { from: periodFrom.toISOString(), to: periodTo.toISOString() },
      revenue: toMoneyString(revenue._sum.grandTotal ?? 0),
      bookings: bookingCount,
      pendingBookings: pending,
      confirmedBookings: confirmed,
      customers,
      activeVendors: vendors,
      openRefunds,
      bookingConversionPercent: conversion,
    };
  }

  /** Revenue by month for the dashboard chart. */
  async revenueByMonth(months = 12) {
    const rows = await this.prisma.$queryRaw<Array<{ month: Date; total: Prisma.Decimal | null }>>`
      SELECT date_trunc('month', "createdAt") AS month, SUM("grandTotal") AS total
      FROM bookings
      WHERE status IN ('PAID', 'COMPLETED')
        AND "createdAt" >= date_trunc('month', now()) - make_interval(months => ${months - 1}::int)
      GROUP BY 1
      ORDER BY 1 ASC
    `;
    return rows.map((row) => ({
      month: row.month.toISOString().slice(0, 7),
      total: toMoneyString(row.total ?? 0),
    }));
  }

  /** Most booked destinations, counted through tour items. */
  async topDestinations(limit = 5) {
    const rows = await this.prisma.$queryRaw<Array<{ name: string; bookings: bigint }>>`
      SELECT d.name AS name, COUNT(bi.id) AS bookings
      FROM booking_items bi
      JOIN tour_departures td ON td.id = bi."tourDepartureId"
      JOIN "_TourDestinations" tdest ON tdest."A" = td."tourId"
      JOIN destinations d ON d.id = tdest."B"
      JOIN bookings b ON b.id = bi."bookingId"
      WHERE b.status IN ('CONFIRMED', 'PARTIALLY_PAID', 'PAID', 'COMPLETED')
      GROUP BY d.name
      ORDER BY bookings DESC
      LIMIT ${limit}
    `;
    return rows.map((row) => ({ name: row.name, bookings: Number(row.bookings) }));
  }

  /** Commission and payout position per vendor. */
  async vendorEarnings() {
    const items = await this.prisma.bookingItem.groupBy({
      by: ['vendorId'],
      where: { booking: { status: { in: ['PAID', 'COMPLETED'] } }, vendorId: { not: null } },
      _sum: { lineTotal: true, commissionAmount: true, vendorAmount: true },
    });

    const vendors = await this.prisma.vendor.findMany({
      where: { id: { in: items.map((item) => item.vendorId!).filter(Boolean) } },
      select: { id: true, businessName: true, type: true },
    });

    return items.map((item) => {
      const vendor = vendors.find((candidate) => candidate.id === item.vendorId);
      return {
        vendorId: item.vendorId,
        businessName: vendor?.businessName ?? 'Unknown',
        type: vendor?.type ?? null,
        gross: toMoneyString(item._sum.lineTotal ?? 0),
        commission: toMoneyString(item._sum.commissionAmount ?? 0),
        payable: toMoneyString(dec(item._sum.vendorAmount ?? 0)),
      };
    });
  }
}

@ApiTags('admin: reports')
@ApiBearerAuth()
@Controller('admin/reports')
@Roles('ADMIN', 'FINANCE_MANAGER', 'BOOKING_MANAGER')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Headline numbers for the admin dashboard' })
  overview(@Query('from') from?: string, @Query('to') to?: string) {
    return this.reports.overview(from ? new Date(from) : undefined, to ? new Date(to) : undefined);
  }

  @Get('revenue')
  @ApiOperation({ summary: 'Revenue by month' })
  revenue(@Query('months') months?: string) {
    return this.reports.revenueByMonth(Number(months ?? 12));
  }

  @Get('top-destinations')
  @ApiOperation({ summary: 'Most booked destinations' })
  topDestinations(@Query('limit') limit?: string) {
    return this.reports.topDestinations(Number(limit ?? 5));
  }

  @Get('vendor-earnings')
  @ApiOperation({ summary: 'Commission and payable amount per partner' })
  vendorEarnings() {
    return this.reports.vendorEarnings();
  }
}

@Module({
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule {}
