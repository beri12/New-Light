import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PaginatedResult, paginate } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';
import { DestinationQueryDto } from './dto/destination-query.dto';

@Injectable()
export class DestinationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: DestinationQueryDto): Promise<PaginatedResult<unknown>> {
    const where: Prisma.DestinationWhereInput = {
      state: 'PUBLISHED',
      deletedAt: null,
      ...(query.region ? { region: { equals: query.region, mode: 'insensitive' } } : {}),
      ...(query.category ? { categories: { has: query.category } } : {}),
      ...(query.unescoOnly ? { isUnescoSite: true } : {}),
      ...(query.featuredOnly ? { isFeatured: true } : {}),
      ...(query.q
        ? {
            OR: [
              { name: { contains: query.q, mode: 'insensitive' } },
              { summary: { contains: query.q, mode: 'insensitive' } },
              { region: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.destination.findMany({
        where,
        select: {
          id: true,
          slug: true,
          name: true,
          region: true,
          summary: true,
          coverImageUrl: true,
          categories: true,
          isUnescoSite: true,
          isFeatured: true,
          recommendedDays: true,
          bestSeasonFrom: true,
          bestSeasonTo: true,
          latitude: true,
          longitude: true,
          _count: { select: { tours: true, hotels: true, experiences: true } },
        },
        orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
        skip: query.skip,
        take: query.perPage,
      }),
      this.prisma.destination.count({ where }),
    ]);

    // Month filtering covers wrapped windows, which SQL cannot express in one
    // simple range, so it is applied to the page after loading it.
    const data = query.month
      ? rows.filter((row) => {
          if (row.bestSeasonFrom === null || row.bestSeasonTo === null) return true;
          const { bestSeasonFrom: from, bestSeasonTo: to } = row;
          return from <= to
            ? query.month! >= from && query.month! <= to
            : query.month! >= from || query.month! <= to;
        })
      : rows;

    return paginate(data, total, query);
  }

  async findBySlug(slug: string) {
    const destination = await this.prisma.destination.findFirst({
      where: { slug, state: 'PUBLISHED', deletedAt: null },
      include: {
        images: { orderBy: { position: 'asc' } },
        attractions: { orderBy: { position: 'asc' } },
        tours: {
          where: { state: 'PUBLISHED', deletedAt: null },
          select: {
            id: true,
            slug: true,
            title: true,
            summary: true,
            durationDays: true,
            basePrice: true,
            currency: true,
            coverImageUrl: true,
            category: true,
            ratingAverage: true,
          },
          take: 8,
        },
        hotels: {
          where: { state: 'PUBLISHED', deletedAt: null },
          select: { id: true, slug: true, name: true, starRating: true, coverImageUrl: true },
          take: 6,
        },
        experiences: {
          where: { state: 'PUBLISHED', deletedAt: null },
          select: {
            id: true,
            slug: true,
            title: true,
            durationHours: true,
            pricePerPerson: true,
            currency: true,
          },
          take: 6,
        },
      },
    });
    if (!destination) throw new NotFoundException('Destination not found');
    return destination;
  }

  /** Markers for the map view: light payload, no relations. */
  async mapMarkers() {
    return this.prisma.destination.findMany({
      where: {
        state: 'PUBLISHED',
        deletedAt: null,
        latitude: { not: null },
        longitude: { not: null },
      },
      select: {
        id: true,
        slug: true,
        name: true,
        region: true,
        latitude: true,
        longitude: true,
        categories: true,
        isUnescoSite: true,
        coverImageUrl: true,
      },
    });
  }
}
