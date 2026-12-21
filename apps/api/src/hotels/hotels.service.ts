import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PaginationQueryDto, paginate } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HotelsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PaginationQueryDto, city?: string, destination?: string) {
    const where: Prisma.HotelWhereInput = {
      state: 'PUBLISHED',
      deletedAt: null,
      ...(city ? { city: { equals: city, mode: 'insensitive' } } : {}),
      ...(destination ? { destination: { slug: destination } } : {}),
      ...(query.q ? { name: { contains: query.q, mode: 'insensitive' } } : {}),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.hotel.findMany({
        where,
        include: {
          rooms: { select: { id: true, name: true, basePrice: true, currency: true } },
          destination: { select: { name: true, slug: true } },
        },
        orderBy: [{ starRating: 'desc' }, { name: 'asc' }],
        skip: query.skip,
        take: query.perPage,
      }),
      this.prisma.hotel.count({ where }),
    ]);
    return paginate(data, total, query);
  }

  async findBySlug(slug: string) {
    const hotel = await this.prisma.hotel.findFirst({
      where: { slug, state: 'PUBLISHED', deletedAt: null },
      include: {
        rooms: true,
        destination: { select: { name: true, slug: true } },
        reviews: { where: { status: 'PUBLISHED' }, take: 10, orderBy: { createdAt: 'desc' } },
      },
    });
    if (!hotel) throw new NotFoundException('Hotel not found');
    return hotel;
  }

  /**
   * Rooms with stock for every night in the range. A night with no
   * availability row falls back to the room's own total.
   */
  async availability(slug: string, checkIn: string, checkOut: string, rooms = 1) {
    const hotel = await this.findBySlug(slug);
    const from = new Date(checkIn);
    const to = new Date(checkOut);
    const nights = Math.max(1, Math.round((to.getTime() - from.getTime()) / 86_400_000));

    const results = [];
    for (const room of hotel.rooms) {
      const dates = Array.from(
        { length: nights },
        (_, night) => new Date(from.getTime() + night * 86_400_000),
      );
      const availability = await this.prisma.hotelRoomAvailability.findMany({
        where: { roomId: room.id, date: { in: dates } },
      });

      const blocked = dates.some((date) => {
        const row = availability.find((entry) => entry.date.getTime() === date.getTime());
        if (!row) return room.roomsTotal < rooms;
        return row.closed || row.roomsOpen - row.roomsBooked < rooms;
      });

      const total = dates.reduce((sum, date) => {
        const row = availability.find((entry) => entry.date.getTime() === date.getTime());
        return sum + Number(row?.price ?? room.basePrice) * rooms;
      }, 0);

      results.push({
        roomId: room.id,
        name: room.name,
        available: !blocked,
        nights,
        total: total.toFixed(2),
        currency: room.currency,
      });
    }
    return { hotel: { name: hotel.name, slug: hotel.slug }, nights, rooms: results };
  }
}
