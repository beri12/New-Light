import { Controller, Get, Injectable, Module, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { Public } from '../common/decorators/public.decorator';
import { PaginationQueryDto, paginate } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PaginationQueryDto, upcomingOnly = true) {
    const where: Prisma.EventWhereInput = {
      state: 'PUBLISHED',
      deletedAt: null,
      ...(upcomingOnly ? { startsAt: { gte: new Date() } } : {}),
      ...(query.q ? { title: { contains: query.q, mode: 'insensitive' } } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.event.findMany({
        where,
        include: {
          tickets: true,
          destination: { select: { name: true, slug: true } },
        },
        orderBy: { startsAt: 'asc' },
        skip: query.skip,
        take: query.perPage,
      }),
      this.prisma.event.count({ where }),
    ]);

    return paginate(
      data.map((event) => ({
        ...event,
        tickets: event.tickets.map((ticket) => ({
          ...ticket,
          remaining: ticket.quantity - ticket.quantitySold,
        })),
      })),
      total,
      query,
    );
  }

  async findBySlug(slug: string) {
    const event = await this.prisma.event.findFirst({
      where: { slug, state: 'PUBLISHED', deletedAt: null },
      include: { tickets: true, destination: { select: { name: true, slug: true } } },
    });
    if (!event) throw new NotFoundException('Event not found');
    return {
      ...event,
      tickets: event.tickets.map((ticket) => ({
        ...ticket,
        remaining: ticket.quantity - ticket.quantitySold,
      })),
    };
  }
}

@ApiTags('events')
@Controller('events')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Festivals and events' })
  findAll(@Query() query: PaginationQueryDto, @Query('past') past?: string) {
    return this.events.findAll(query, past !== 'true');
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'One event with its ticket types' })
  findOne(@Param('slug') slug: string) {
    return this.events.findBySlug(slug);
  }
}

@Module({
  controllers: [EventsController],
  providers: [EventsService],
  exports: [EventsService],
})
export class EventsModule {}
