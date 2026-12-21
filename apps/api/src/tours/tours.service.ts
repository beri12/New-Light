import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PaginatedResult, paginate } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { TourQueryDto, TourSort } from './dto/tour-query.dto';

@Injectable()
export class ToursService {
  constructor(private readonly prisma: PrismaService) {}

  private orderBy(sort?: TourSort): Prisma.TourOrderByWithRelationInput[] {
    switch (sort) {
      case TourSort.PRICE_ASC:
        return [{ basePrice: 'asc' }];
      case TourSort.PRICE_DESC:
        return [{ basePrice: 'desc' }];
      case TourSort.DURATION_ASC:
        return [{ durationDays: 'asc' }];
      case TourSort.NEWEST:
        return [{ createdAt: 'desc' }];
      case TourSort.RATING_DESC:
      default:
        return [{ isFeatured: 'desc' }, { ratingAverage: 'desc' }, { ratingCount: 'desc' }];
    }
  }

  async findAll(query: TourQueryDto): Promise<PaginatedResult<unknown>> {
    const departsFrom = query.departsFrom ? new Date(query.departsFrom) : new Date();
    const travellers = query.travellers ?? 1;

    const where: Prisma.TourWhereInput = {
      state: 'PUBLISHED',
      deletedAt: null,
      ...(query.category ? { category: query.category } : {}),
      ...(query.featuredOnly ? { isFeatured: true } : {}),
      ...(query.destination ? { destinations: { some: { slug: query.destination } } } : {}),
      ...(query.minPrice !== undefined || query.maxPrice !== undefined
        ? {
            basePrice: {
              ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
              ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
            },
          }
        : {}),
      ...(query.minDays !== undefined || query.maxDays !== undefined
        ? {
            durationDays: {
              ...(query.minDays !== undefined ? { gte: query.minDays } : {}),
              ...(query.maxDays !== undefined ? { lte: query.maxDays } : {}),
            },
          }
        : {}),
      ...(query.q
        ? {
            OR: [
              { title: { contains: query.q, mode: 'insensitive' } },
              { summary: { contains: query.q, mode: 'insensitive' } },
              { destinations: { some: { name: { contains: query.q, mode: 'insensitive' } } } },
            ],
          }
        : {}),
      // Only tours that can actually be booked for the party asked about.
      departures: {
        some: {
          startDate: { gte: departsFrom },
          status: { in: ['SCHEDULED', 'GUARANTEED'] },
        },
      },
    };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.tour.findMany({
        where,
        select: {
          id: true,
          slug: true,
          title: true,
          summary: true,
          category: true,
          coverImageUrl: true,
          durationDays: true,
          basePrice: true,
          currency: true,
          difficulty: true,
          ratingAverage: true,
          ratingCount: true,
          maxParticipants: true,
          destinations: { select: { name: true, slug: true } },
          vendor: { select: { businessName: true, slug: true } },
          departures: {
            where: {
              startDate: { gte: departsFrom },
              status: { in: ['SCHEDULED', 'GUARANTEED'] },
            },
            orderBy: { startDate: 'asc' },
            take: 3,
            select: {
              id: true,
              startDate: true,
              endDate: true,
              seatsTotal: true,
              seatsBooked: true,
              seatsHeld: true,
              priceOverride: true,
              isFestival: true,
            },
          },
        },
        orderBy: this.orderBy(query.sort),
        skip: query.skip,
        take: query.perPage,
      }),
      this.prisma.tour.count({ where }),
    ]);

    const data = rows
      .map((tour) => {
        const departures = tour.departures
          .map((departure) => ({
            id: departure.id,
            startDate: departure.startDate,
            endDate: departure.endDate,
            seatsAvailable: departure.seatsTotal - departure.seatsBooked - departure.seatsHeld,
            price: (departure.priceOverride ?? tour.basePrice).toString(),
            isFestival: departure.isFestival,
          }))
          .filter((departure) => departure.seatsAvailable >= travellers);

        return { ...tour, departures, nextDeparture: departures[0] ?? null };
      })
      .filter((tour) => tour.departures.length > 0);

    return paginate(data, total, query);
  }

  async findBySlug(slug: string) {
    const tour = await this.prisma.tour.findFirst({
      where: { slug, state: 'PUBLISHED', deletedAt: null },
      include: {
        images: { orderBy: { position: 'asc' } },
        itinerary: {
          orderBy: { dayNumber: 'asc' },
          include: { destination: { select: { name: true, slug: true } } },
        },
        pricingTiers: { orderBy: { minTravellers: 'asc' } },
        destinations: { select: { id: true, name: true, slug: true, region: true } },
        vendor: {
          select: {
            id: true,
            businessName: true,
            slug: true,
            ratingAverage: true,
            verifiedAt: true,
          },
        },
        departures: {
          where: { startDate: { gte: new Date() }, status: { not: 'CANCELLED' } },
          orderBy: { startDate: 'asc' },
        },
        reviews: {
          where: { status: 'PUBLISHED' },
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true,
            rating: true,
            title: true,
            body: true,
            createdAt: true,
            vendorReply: true,
            user: { select: { profile: { select: { firstName: true } } } },
          },
        },
      },
    });
    if (!tour) throw new NotFoundException('Tour not found');

    return {
      ...tour,
      departures: tour.departures.map((departure) => ({
        ...departure,
        seatsAvailable: departure.seatsTotal - departure.seatsBooked - departure.seatsHeld,
        price: (departure.priceOverride ?? tour.basePrice).toString(),
      })),
    };
  }

  /** Live availability for one departure, used by the booking panel. */
  async departureAvailability(departureId: string) {
    const departure = await this.prisma.tourDeparture.findUnique({
      where: { id: departureId },
      include: { tour: { select: { title: true, basePrice: true, maxParticipants: true } } },
    });
    if (!departure) throw new NotFoundException('Departure not found');

    return {
      id: departure.id,
      startDate: departure.startDate,
      endDate: departure.endDate,
      status: departure.status,
      seatsAvailable: departure.seatsTotal - departure.seatsBooked - departure.seatsHeld,
      price: (departure.priceOverride ?? departure.tour.basePrice).toString(),
    };
  }

  /** Departures by month, for the availability calendar. */
  async departuresInMonth(slug: string, year: number, month: number) {
    const from = new Date(Date.UTC(year, month - 1, 1));
    const to = new Date(Date.UTC(year, month, 1));

    const departures = await this.prisma.tourDeparture.findMany({
      where: {
        tour: { slug },
        startDate: { gte: from, lt: to },
        status: { not: 'CANCELLED' },
      },
      orderBy: { startDate: 'asc' },
      include: { tour: { select: { basePrice: true } } },
    });

    return departures.map((departure) => ({
      id: departure.id,
      startDate: departure.startDate,
      seatsAvailable: departure.seatsTotal - departure.seatsBooked - departure.seatsHeld,
      price: (departure.priceOverride ?? departure.tour.basePrice).toString(),
      isFestival: departure.isFestival,
      status: departure.status,
    }));
  }
}
