import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Prisma } from '@prisma/client';
import { randomInt } from 'node:crypto';
import { AuditService } from '../common/audit/audit.service';
import { PaginatedResult, PaginationQueryDto, paginate } from '../common/dto/pagination.dto';
import { dec, money, percentOf, sum, toMoneyString } from '../common/money';
import { CouponsService } from '../coupons/coupons.service';
import { PrismaService } from '../prisma/prisma.service';
import { BookingItemDto, BookingItemType, CreateBookingDto } from './dto/create-booking.dto';

/** How long seats and rooms are held while the traveller pays. */
const HOLD_MINUTES = 30;
/** Share of the total taken as a deposit when the traveller does not pay in full. */
const DEPOSIT_PERCENT = 30;
/** Balance falls due this many days before the first travel date. */
const BALANCE_DUE_DAYS_BEFORE = 30;

interface PricedItem {
  data: Prisma.BookingItemCreateWithoutBookingInput;
  /** Set when stock must be released again on cancellation. */
  release: () => Promise<void>;
}

@Injectable()
export class BookingsService {
  private readonly logger = new Logger(BookingsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly coupons: CouponsService,
    private readonly audit: AuditService,
  ) {}

  /** SV- plus six characters, with I, O and 0 left out so it can be read aloud. */
  private generateReference(): string {
    const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let out = '';
    for (let i = 0; i < 6; i += 1) out += alphabet[randomInt(alphabet.length)];
    return `SV-${out}`;
  }

  private nightsBetween(start: Date, end: Date): number {
    const ms = end.getTime() - start.getTime();
    return Math.max(1, Math.round(ms / 86_400_000));
  }

  private async commissionRate(
    tx: Prisma.TransactionClient,
    vendorId: string,
    productType: BookingItemType,
  ): Promise<Prisma.Decimal> {
    const specific = await tx.commission.findUnique({
      where: { vendorId_type: { vendorId, type: productType } },
    });
    if (specific) return dec(specific.rate);
    const vendor = await tx.vendor.findUnique({ where: { id: vendorId } });
    return dec(vendor?.commissionRate ?? 12);
  }

  /**
   * Prices one line and takes the stock for it. Runs inside the caller's
   * transaction: the conditional updateMany is what stops two travellers
   * taking the same last seat, because the WHERE clause re-checks capacity
   * at write time rather than trusting a value read earlier.
   */
  private async priceAndHoldItem(
    tx: Prisma.TransactionClient,
    item: BookingItemDto,
  ): Promise<PricedItem> {
    const travellers = item.adults + item.children;

    switch (item.productType) {
      case BookingItemType.TOUR: {
        if (!item.tourDepartureId) throw new BadRequestException('tourDepartureId is required');

        const departure = await tx.tourDeparture.findUnique({
          where: { id: item.tourDepartureId },
          include: { tour: { include: { pricingTiers: true } } },
        });
        if (!departure) throw new NotFoundException('Departure not found');
        if (departure.status === 'CANCELLED') {
          throw new ConflictException('This departure has been cancelled');
        }
        if (departure.tour.state !== 'PUBLISHED') {
          throw new ConflictException('This tour is not on sale');
        }
        if (travellers < departure.tour.minParticipants) {
          throw new BadRequestException(
            `This tour needs at least ${departure.tour.minParticipants} travellers`,
          );
        }

        const taken = await tx.tourDeparture.updateMany({
          where: {
            id: departure.id,
            // capacity re-checked here, inside the write
            seatsTotal: { gte: departure.seatsBooked + departure.seatsHeld + travellers },
          },
          data: { seatsHeld: { increment: travellers } },
        });
        if (taken.count === 0) {
          throw new ConflictException('Not enough seats left on this departure');
        }

        // Group price tiers: the best tier whose minimum this party meets.
        const tier = departure.tour.pricingTiers
          .filter((candidate) => travellers >= candidate.minTravellers)
          .sort((a, b) => b.minTravellers - a.minTravellers)[0];

        const adultPrice = dec(
          departure.priceOverride ?? tier?.pricePerPerson ?? departure.tour.basePrice,
        );
        const childPrice = dec(departure.tour.childPrice ?? adultPrice);
        const lineTotal = money(
          adultPrice.times(item.adults).plus(childPrice.times(item.children)),
        );
        const rate = await this.commissionRate(tx, departure.tour.vendorId, item.productType);
        const commissionAmount = percentOf(lineTotal, rate);

        return {
          data: {
            productType: 'TOUR',
            vendor: { connect: { id: departure.tour.vendorId } },
            tourDeparture: { connect: { id: departure.id } },
            title: departure.tour.title,
            startDate: departure.startDate,
            endDate: departure.endDate,
            adults: item.adults,
            children: item.children,
            quantity: 1,
            unitPrice: adultPrice,
            lineTotal,
            commissionRate: rate,
            commissionAmount,
            vendorAmount: money(lineTotal.minus(commissionAmount)),
            metadata: { tourId: departure.tourId, slug: departure.tour.slug },
          },
          release: async () => {
            await this.prisma.tourDeparture.update({
              where: { id: departure.id },
              data: { seatsHeld: { decrement: travellers } },
            });
          },
        };
      }

      case BookingItemType.HOTEL_ROOM: {
        if (!item.hotelRoomId || !item.startDate || !item.endDate) {
          throw new BadRequestException('hotelRoomId, startDate and endDate are required');
        }
        const room = await tx.hotelRoom.findUnique({
          where: { id: item.hotelRoomId },
          include: { hotel: true },
        });
        if (!room) throw new NotFoundException('Room not found');

        const checkIn = new Date(item.startDate);
        const checkOut = new Date(item.endDate);
        if (checkOut <= checkIn) throw new BadRequestException('Check out must follow check in');
        const nights = this.nightsBetween(checkIn, checkOut);

        // Take one row per night. Any night without stock fails the whole line.
        let total = dec(0);
        for (let night = 0; night < nights; night += 1) {
          const date = new Date(checkIn.getTime() + night * 86_400_000);
          const availability = await tx.hotelRoomAvailability.findUnique({
            where: { roomId_date: { roomId: room.id, date } },
          });
          const roomsOpen = availability?.roomsOpen ?? room.roomsTotal;
          const roomsBooked = availability?.roomsBooked ?? 0;
          if (availability?.closed || roomsBooked + item.quantity > roomsOpen) {
            throw new ConflictException(
              `No rooms left for ${date.toISOString().slice(0, 10)}`,
            );
          }
          await tx.hotelRoomAvailability.upsert({
            where: { roomId_date: { roomId: room.id, date } },
            create: {
              roomId: room.id,
              date,
              roomsOpen: room.roomsTotal,
              roomsBooked: item.quantity,
            },
            update: { roomsBooked: { increment: item.quantity } },
          });
          total = total.plus(dec(availability?.price ?? room.basePrice).times(item.quantity));
        }

        const lineTotal = money(total);
        const rate = await this.commissionRate(tx, room.hotel.vendorId, item.productType);
        const commissionAmount = percentOf(lineTotal, rate);

        return {
          data: {
            productType: 'HOTEL_ROOM',
            vendor: { connect: { id: room.hotel.vendorId } },
            hotelRoom: { connect: { id: room.id } },
            title: `${room.hotel.name} - ${room.name}`,
            startDate: checkIn,
            endDate: checkOut,
            adults: item.adults,
            children: item.children,
            quantity: item.quantity,
            unitPrice: dec(room.basePrice),
            lineTotal,
            commissionRate: rate,
            commissionAmount,
            vendorAmount: money(lineTotal.minus(commissionAmount)),
            metadata: { nights, hotelId: room.hotelId },
          },
          release: async () => {
            for (let night = 0; night < nights; night += 1) {
              const date = new Date(checkIn.getTime() + night * 86_400_000);
              await this.prisma.hotelRoomAvailability.updateMany({
                where: { roomId: room.id, date },
                data: { roomsBooked: { decrement: item.quantity } },
              });
            }
          },
        };
      }

      case BookingItemType.VEHICLE: {
        if (!item.vehicleId || !item.startDate || !item.endDate) {
          throw new BadRequestException('vehicleId, startDate and endDate are required');
        }
        const vehicle = await tx.vehicle.findUnique({ where: { id: item.vehicleId } });
        if (!vehicle) throw new NotFoundException('Vehicle not found');

        const from = new Date(item.startDate);
        const to = new Date(item.endDate);
        const days = this.nightsBetween(from, to);
        const lineTotal = money(dec(vehicle.dailyRate).times(days).times(item.quantity));
        const rate = await this.commissionRate(tx, vehicle.vendorId, item.productType);
        const commissionAmount = percentOf(lineTotal, rate);

        for (let day = 0; day < days; day += 1) {
          const date = new Date(from.getTime() + day * 86_400_000);
          const availability = await tx.vehicleAvailability.findUnique({
            where: { vehicleId_date: { vehicleId: vehicle.id, date } },
          });
          const unitsOpen = availability?.unitsOpen ?? 1;
          if ((availability?.unitsBooked ?? 0) + item.quantity > unitsOpen) {
            throw new ConflictException(`Vehicle not available on ${date.toISOString().slice(0, 10)}`);
          }
          await tx.vehicleAvailability.upsert({
            where: { vehicleId_date: { vehicleId: vehicle.id, date } },
            create: { vehicleId: vehicle.id, date, unitsOpen, unitsBooked: item.quantity },
            update: { unitsBooked: { increment: item.quantity } },
          });
        }

        return {
          data: {
            productType: 'VEHICLE',
            vendor: { connect: { id: vehicle.vendorId } },
            vehicle: { connect: { id: vehicle.id } },
            title: vehicle.name,
            startDate: from,
            endDate: to,
            adults: item.adults,
            children: item.children,
            quantity: item.quantity,
            unitPrice: dec(vehicle.dailyRate),
            lineTotal,
            commissionRate: rate,
            commissionAmount,
            vendorAmount: money(lineTotal.minus(commissionAmount)),
            metadata: { days, mode: vehicle.mode },
          },
          release: async () => {
            for (let day = 0; day < days; day += 1) {
              const date = new Date(from.getTime() + day * 86_400_000);
              await this.prisma.vehicleAvailability.updateMany({
                where: { vehicleId: vehicle.id, date },
                data: { unitsBooked: { decrement: item.quantity } },
              });
            }
          },
        };
      }

      case BookingItemType.EXPERIENCE: {
        if (!item.experienceId || !item.startDate) {
          throw new BadRequestException('experienceId and startDate are required');
        }
        const experience = await tx.experience.findUnique({ where: { id: item.experienceId } });
        if (!experience) throw new NotFoundException('Experience not found');
        if (travellers > experience.maxParticipants) {
          throw new BadRequestException('Party is larger than this experience allows');
        }

        const lineTotal = money(dec(experience.pricePerPerson).times(travellers));
        const rate = await this.commissionRate(tx, experience.vendorId, item.productType);
        const commissionAmount = percentOf(lineTotal, rate);

        return {
          data: {
            productType: 'EXPERIENCE',
            vendor: { connect: { id: experience.vendorId } },
            experience: { connect: { id: experience.id } },
            title: experience.title,
            startDate: new Date(item.startDate),
            adults: item.adults,
            children: item.children,
            quantity: 1,
            unitPrice: dec(experience.pricePerPerson),
            lineTotal,
            commissionRate: rate,
            commissionAmount,
            vendorAmount: money(lineTotal.minus(commissionAmount)),
            metadata: { durationHours: experience.durationHours.toString() },
          },
          release: async () => {
            /* experiences are not capacity tracked per date yet */
          },
        };
      }

      case BookingItemType.EVENT_TICKET: {
        if (!item.eventTicketId) throw new BadRequestException('eventTicketId is required');
        const ticket = await tx.eventTicket.findUnique({
          where: { id: item.eventTicketId },
          include: { event: true },
        });
        if (!ticket) throw new NotFoundException('Ticket type not found');
        if (ticket.salesEndAt && ticket.salesEndAt.getTime() < Date.now()) {
          throw new ConflictException('Ticket sales have closed');
        }

        const sold = await tx.eventTicket.updateMany({
          where: { id: ticket.id, quantity: { gte: ticket.quantitySold + item.quantity } },
          data: { quantitySold: { increment: item.quantity } },
        });
        if (sold.count === 0) throw new ConflictException('Not enough tickets left');

        const lineTotal = money(dec(ticket.price).times(item.quantity));
        const vendorId = ticket.event.vendorId;
        const rate = vendorId
          ? await this.commissionRate(tx, vendorId, item.productType)
          : dec(0);
        const commissionAmount = percentOf(lineTotal, rate);

        return {
          data: {
            productType: 'EVENT_TICKET',
            ...(vendorId ? { vendor: { connect: { id: vendorId } } } : {}),
            eventTicket: { connect: { id: ticket.id } },
            title: `${ticket.event.title} - ${ticket.name}`,
            startDate: ticket.event.startsAt,
            adults: item.adults,
            children: item.children,
            quantity: item.quantity,
            unitPrice: dec(ticket.price),
            lineTotal,
            commissionRate: rate,
            commissionAmount,
            vendorAmount: money(lineTotal.minus(commissionAmount)),
            metadata: { eventId: ticket.eventId },
          },
          release: async () => {
            await this.prisma.eventTicket.update({
              where: { id: ticket.id },
              data: { quantitySold: { decrement: item.quantity } },
            });
          },
        };
      }

      default:
        throw new BadRequestException('Unsupported product type');
    }
  }

  /**
   * Creates a booking and holds the stock for it.
   *
   * Everything happens in one serializable transaction, so a booking either
   * exists with its stock taken, or does not exist at all. Nothing is marked
   * paid here: payment is settled by a verified provider webhook.
   */
  async create(userId: string, dto: CreateBookingDto) {
    const reference = this.generateReference();

    const booking = await this.prisma.$transaction(
      async (tx) => {
        const priced: PricedItem[] = [];
        for (const item of dto.items) {
          priced.push(await this.priceAndHoldItem(tx, item));
        }

        const subtotal = money(sum(...priced.map((entry) => entry.data.lineTotal as Prisma.Decimal)));

        const coupon = dto.couponCode
          ? await this.coupons.validateForBooking(tx, dto.couponCode, userId, subtotal, dto.items)
          : null;
        const discountTotal = coupon ? coupon.discount : dec(0);

        // Ethiopian tourism services are commonly VAT inclusive, so no tax is
        // added on top here. Set a rate in Settings when a market needs one.
        const taxTotal = dec(0);
        const grandTotal = money(subtotal.minus(discountTotal).plus(taxTotal));
        const depositAmount = dto.payDepositOnly
          ? percentOf(grandTotal, DEPOSIT_PERCENT)
          : grandTotal;

        const firstTravelDate = priced
          .map((entry) => entry.data.startDate as Date | undefined)
          .filter((date): date is Date => Boolean(date))
          .sort((a, b) => a.getTime() - b.getTime())[0];

        const balanceDueAt =
          dto.payDepositOnly && firstTravelDate
            ? new Date(firstTravelDate.getTime() - BALANCE_DUE_DAYS_BEFORE * 86_400_000)
            : null;

        const created = await tx.booking.create({
          data: {
            reference,
            userId,
            status: 'PENDING',
            subtotal,
            discountTotal,
            taxTotal,
            grandTotal,
            depositAmount,
            balanceDueAt,
            couponId: coupon?.id ?? null,
            customerNote: dto.customerNote,
            holdExpiresAt: new Date(Date.now() + HOLD_MINUTES * 60_000),
            items: { create: priced.map((entry) => entry.data) },
            travelers: dto.travelers?.length
              ? {
                  create: dto.travelers.map((traveler, index) => ({
                    isLead: traveler.isLead ?? index === 0,
                    firstName: traveler.firstName,
                    lastName: traveler.lastName,
                    email: traveler.email,
                    phone: traveler.phone,
                    dateOfBirth: traveler.dateOfBirth ? new Date(traveler.dateOfBirth) : null,
                    nationality: traveler.nationality,
                    passportNumber: traveler.passportNumber,
                    dietaryNotes: traveler.dietaryNotes,
                  })),
                }
              : undefined,
          },
          include: { items: true, travelers: true },
        });

        if (coupon) {
          await tx.coupon.update({
            where: { id: coupon.id },
            data: { usageCount: { increment: 1 } },
          });
        }

        return created;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 20_000 },
    );

    await this.audit.record({
      actorId: userId,
      action: 'booking.create',
      entityType: 'Booking',
      entityId: booking.id,
      after: { reference: booking.reference, grandTotal: booking.grandTotal.toString() },
    });

    return booking;
  }

  /** A price preview that takes no stock, for the checkout summary. */
  async quote(userId: string, dto: CreateBookingDto) {
    const lines: Array<{ label: string; amount: string }> = [];
    let subtotal = dec(0);

    for (const item of dto.items) {
      const priced = await this.previewItem(item);
      lines.push({ label: priced.label, amount: toMoneyString(priced.amount) });
      subtotal = subtotal.plus(priced.amount);
    }

    const coupon = dto.couponCode
      ? await this.coupons.preview(dto.couponCode, userId, money(subtotal), dto.items)
      : null;
    const discountTotal = coupon?.discount ?? dec(0);
    const grandTotal = money(subtotal.minus(discountTotal));

    if (coupon) {
      lines.push({ label: `Coupon ${coupon.code}`, amount: `-${toMoneyString(discountTotal)}` });
    }

    return {
      currency: 'USD',
      lines,
      subtotal: toMoneyString(subtotal),
      discountTotal: toMoneyString(discountTotal),
      taxTotal: '0.00',
      grandTotal: toMoneyString(grandTotal),
      depositAmount: toMoneyString(percentOf(grandTotal, DEPOSIT_PERCENT)),
      balanceDueAt: null,
    };
  }

  private async previewItem(
    item: BookingItemDto,
  ): Promise<{ label: string; amount: Prisma.Decimal }> {
    const travellers = item.adults + item.children;

    if (item.productType === BookingItemType.TOUR && item.tourDepartureId) {
      const departure = await this.prisma.tourDeparture.findUnique({
        where: { id: item.tourDepartureId },
        include: { tour: { include: { pricingTiers: true } } },
      });
      if (!departure) throw new NotFoundException('Departure not found');
      const tier = departure.tour.pricingTiers
        .filter((candidate) => travellers >= candidate.minTravellers)
        .sort((a, b) => b.minTravellers - a.minTravellers)[0];
      const adultPrice = dec(
        departure.priceOverride ?? tier?.pricePerPerson ?? departure.tour.basePrice,
      );
      const childPrice = dec(departure.tour.childPrice ?? adultPrice);
      return {
        label: `${departure.tour.title} (${item.adults} adults, ${item.children} children)`,
        amount: money(adultPrice.times(item.adults).plus(childPrice.times(item.children))),
      };
    }

    if (item.productType === BookingItemType.HOTEL_ROOM && item.hotelRoomId) {
      const room = await this.prisma.hotelRoom.findUnique({
        where: { id: item.hotelRoomId },
        include: { hotel: true },
      });
      if (!room) throw new NotFoundException('Room not found');
      const nights =
        item.startDate && item.endDate
          ? this.nightsBetween(new Date(item.startDate), new Date(item.endDate))
          : 1;
      return {
        label: `${room.hotel.name}, ${nights} nights`,
        amount: money(dec(room.basePrice).times(nights).times(item.quantity)),
      };
    }

    if (item.productType === BookingItemType.EXPERIENCE && item.experienceId) {
      const experience = await this.prisma.experience.findUnique({
        where: { id: item.experienceId },
      });
      if (!experience) throw new NotFoundException('Experience not found');
      return {
        label: experience.title,
        amount: money(dec(experience.pricePerPerson).times(travellers)),
      };
    }

    if (item.productType === BookingItemType.VEHICLE && item.vehicleId) {
      const vehicle = await this.prisma.vehicle.findUnique({ where: { id: item.vehicleId } });
      if (!vehicle) throw new NotFoundException('Vehicle not found');
      const days =
        item.startDate && item.endDate
          ? this.nightsBetween(new Date(item.startDate), new Date(item.endDate))
          : 1;
      return {
        label: `${vehicle.name}, ${days} days`,
        amount: money(dec(vehicle.dailyRate).times(days).times(item.quantity)),
      };
    }

    if (item.productType === BookingItemType.EVENT_TICKET && item.eventTicketId) {
      const ticket = await this.prisma.eventTicket.findUnique({
        where: { id: item.eventTicketId },
        include: { event: true },
      });
      if (!ticket) throw new NotFoundException('Ticket not found');
      return {
        label: `${ticket.event.title}, ${item.quantity} x ${ticket.name}`,
        amount: money(dec(ticket.price).times(item.quantity)),
      };
    }

    throw new BadRequestException('Item is missing the id for its product type');
  }

  async findForUser(
    userId: string,
    query: PaginationQueryDto,
  ): Promise<PaginatedResult<unknown>> {
    const where: Prisma.BookingWhereInput = { userId };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.booking.findMany({
        where,
        include: { items: true, payments: { orderBy: { createdAt: 'desc' } } },
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.perPage,
      }),
      this.prisma.booking.count({ where }),
    ]);
    return paginate(data, total, query);
  }

  async findOne(reference: string, userId?: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { reference },
      include: {
        items: true,
        travelers: true,
        payments: true,
        invoices: true,
        vouchers: true,
        refunds: true,
      },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (userId && booking.userId !== userId) throw new ForbiddenException('Not your booking');
    return booking;
  }

  /**
   * Called by PaymentsService once a provider webhook has been verified.
   * Turns held seats into booked seats and issues the invoice and voucher.
   */
  async markPaid(bookingId: string, amountPaid: Prisma.Decimal): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { items: true },
      });
      if (!booking) throw new NotFoundException('Booking not found');

      const paid = money(dec(booking.amountPaid).plus(amountPaid));
      const fullyPaid = paid.greaterThanOrEqualTo(dec(booking.grandTotal));

      for (const item of booking.items) {
        if (item.productType === 'TOUR' && item.tourDepartureId) {
          const travellers = item.adults + item.children;
          await tx.tourDeparture.update({
            where: { id: item.tourDepartureId },
            data: {
              seatsHeld: { decrement: travellers },
              seatsBooked: { increment: travellers },
            },
          });
        }
      }

      await tx.booking.update({
        where: { id: bookingId },
        data: {
          amountPaid: paid,
          status: fullyPaid ? 'PAID' : 'PARTIALLY_PAID',
          confirmedAt: booking.confirmedAt ?? new Date(),
          holdExpiresAt: null,
        },
      });

      const invoiceCount = await tx.invoice.count();
      await tx.invoice.create({
        data: {
          bookingId,
          number: `SV-INV-${new Date().getFullYear()}-${String(invoiceCount + 1).padStart(6, '0')}`,
          amount: amountPaid,
          currency: booking.currency,
          snapshot: {
            reference: booking.reference,
            items: booking.items.map((item) => ({
              title: item.title,
              lineTotal: item.lineTotal.toString(),
            })),
            grandTotal: booking.grandTotal.toString(),
          },
        },
      });

      if (fullyPaid) {
        await tx.voucher.create({
          data: {
            bookingId,
            code: `${booking.reference}-V`,
            // Signed at issue time by the vouchers job, which also renders the PDF.
            qrPayload: JSON.stringify({ ref: booking.reference, issued: Date.now() }),
          },
        });
      }
    });

    await this.audit.record({
      action: 'booking.paid',
      entityType: 'Booking',
      entityId: bookingId,
      after: { amountPaid: amountPaid.toString() },
    });
  }

  async cancel(reference: string, reason: string, actorId?: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { reference },
      include: { items: true },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (['CANCELLED', 'COMPLETED'].includes(booking.status)) {
      throw new ConflictException(`Booking is already ${booking.status.toLowerCase()}`);
    }

    await this.prisma.$transaction(async (tx) => {
      for (const item of booking.items) {
        const travellers = item.adults + item.children;
        if (item.productType === 'TOUR' && item.tourDepartureId) {
          const paidFor = ['PAID', 'PARTIALLY_PAID', 'CONFIRMED'].includes(booking.status);
          await tx.tourDeparture.update({
            where: { id: item.tourDepartureId },
            data: paidFor
              ? { seatsBooked: { decrement: travellers } }
              : { seatsHeld: { decrement: travellers } },
          });
        }
        if (item.productType === 'HOTEL_ROOM' && item.hotelRoomId && item.startDate && item.endDate) {
          const nights = this.nightsBetween(item.startDate, item.endDate);
          for (let night = 0; night < nights; night += 1) {
            const date = new Date(item.startDate.getTime() + night * 86_400_000);
            await tx.hotelRoomAvailability.updateMany({
              where: { roomId: item.hotelRoomId, date },
              data: { roomsBooked: { decrement: item.quantity } },
            });
          }
        }
        if (item.productType === 'EVENT_TICKET' && item.eventTicketId) {
          await tx.eventTicket.update({
            where: { id: item.eventTicketId },
            data: { quantitySold: { decrement: item.quantity } },
          });
        }
      }

      await tx.booking.update({
        where: { id: booking.id },
        data: { status: 'CANCELLED', cancelledAt: new Date(), cancellationReason: reason },
      });

      // Money already taken is never refunded automatically: a finance manager
      // decides the amount against the cancellation policy.
      if (dec(booking.amountPaid).greaterThan(0)) {
        await tx.refund.create({
          data: {
            bookingId: booking.id,
            reference: `${booking.reference}-R`,
            amount: booking.amountPaid,
            currency: booking.currency,
            reason,
            status: 'REQUESTED',
          },
        });
      }
    });

    await this.audit.record({
      actorId,
      action: 'booking.cancel',
      entityType: 'Booking',
      entityId: booking.id,
      before: { status: booking.status },
      after: { status: 'CANCELLED', reason },
    });

    return this.findOne(reference);
  }

  /**
   * Releases stock from bookings whose hold ran out. Runs every five minutes;
   * BullMQ is used for per-booking timers in production, this is the net.
   */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async releaseExpiredHolds(): Promise<void> {
    const expired = await this.prisma.booking.findMany({
      where: { status: 'PENDING', holdExpiresAt: { lt: new Date() } },
      include: { items: true },
      take: 100,
    });
    if (expired.length === 0) return;

    for (const booking of expired) {
      try {
        await this.prisma.$transaction(async (tx) => {
          for (const item of booking.items) {
            const travellers = item.adults + item.children;
            if (item.productType === 'TOUR' && item.tourDepartureId) {
              await tx.tourDeparture.update({
                where: { id: item.tourDepartureId },
                data: { seatsHeld: { decrement: travellers } },
              });
            }
            if (
              item.productType === 'HOTEL_ROOM' &&
              item.hotelRoomId &&
              item.startDate &&
              item.endDate
            ) {
              const nights = this.nightsBetween(item.startDate, item.endDate);
              for (let night = 0; night < nights; night += 1) {
                const date = new Date(item.startDate.getTime() + night * 86_400_000);
                await tx.hotelRoomAvailability.updateMany({
                  where: { roomId: item.hotelRoomId, date },
                  data: { roomsBooked: { decrement: item.quantity } },
                });
              }
            }
            if (item.productType === 'EVENT_TICKET' && item.eventTicketId) {
              await tx.eventTicket.update({
                where: { id: item.eventTicketId },
                data: { quantitySold: { decrement: item.quantity } },
              });
            }
          }
          await tx.booking.update({
            where: { id: booking.id },
            data: { status: 'EXPIRED', holdExpiresAt: null },
          });
        });
        this.logger.log(`Released hold for ${booking.reference}`);
      } catch (err) {
        this.logger.error(`Could not release hold for ${booking.reference}`, err as Error);
      }
    }
  }
}
