import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Injectable,
  Module,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { PaginationQueryDto, paginate } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';

export class CreateReviewDto {
  @ApiProperty({ description: 'Booking this review is about' })
  @IsString()
  bookingReference!: string;

  @ApiProperty({ minimum: 1, maximum: 5 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  title?: string;

  @ApiProperty({ minLength: 20 })
  @IsString()
  @MinLength(20)
  @MaxLength(2000)
  body!: string;
}

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Only a traveller who actually went can review, so the booking must be
   * theirs, paid, and already started.
   */
  async create(userId: string, dto: CreateReviewDto) {
    const booking = await this.prisma.booking.findUnique({
      where: { reference: dto.bookingReference },
      include: { items: true },
    });
    if (!booking) throw new BadRequestException('Booking not found');
    if (booking.userId !== userId) throw new ForbiddenException('Not your booking');
    if (!['PAID', 'COMPLETED'].includes(booking.status)) {
      throw new BadRequestException('You can review a trip once it is paid');
    }

    const started = booking.items.some(
      (item) => item.startDate && item.startDate.getTime() <= Date.now(),
    );
    if (!started) throw new BadRequestException('You can review after the trip has started');

    const tourItem = booking.items.find((item) => item.productType === 'TOUR');
    const experienceItem = booking.items.find((item) => item.productType === 'EXPERIENCE');
    const hotelItem = booking.items.find((item) => item.productType === 'HOTEL_ROOM');

    const tourId = tourItem?.metadata
      ? ((tourItem.metadata as { tourId?: string }).tourId ?? null)
      : null;

    return this.prisma.review.create({
      data: {
        userId,
        bookingId: booking.id,
        tourId,
        experienceId: experienceItem?.experienceId ?? null,
        hotelId: hotelItem?.hotelRoomId
          ? (
              await this.prisma.hotelRoom.findUnique({
                where: { id: hotelItem.hotelRoomId },
                select: { hotelId: true },
              })
            )?.hotelId ?? null
          : null,
        rating: dto.rating,
        title: dto.title,
        body: dto.body,
        status: 'PENDING',
      },
    });
  }

  async listForTour(slug: string, query: PaginationQueryDto) {
    const where = { status: 'PUBLISHED' as const, tour: { slug } };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.review.findMany({
        where,
        select: {
          id: true,
          rating: true,
          title: true,
          body: true,
          createdAt: true,
          vendorReply: true,
          user: { select: { profile: { select: { firstName: true, city: true } } } },
        },
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.perPage,
      }),
      this.prisma.review.count({ where }),
    ]);
    return paginate(data, total, query);
  }

  /** Moderation, plus the rolling average kept on the product. */
  async moderate(id: string, status: 'PUBLISHED' | 'REJECTED') {
    const review = await this.prisma.review.update({ where: { id }, data: { status } });

    if (status === 'PUBLISHED' && review.tourId) {
      const stats = await this.prisma.review.aggregate({
        where: { tourId: review.tourId, status: 'PUBLISHED' },
        _avg: { rating: true },
        _count: true,
      });
      await this.prisma.tour.update({
        where: { id: review.tourId },
        data: {
          ratingAverage: stats._avg.rating ?? null,
          ratingCount: stats._count,
        },
      });
    }
    return review;
  }
}

@ApiTags('reviews')
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Leave a review for a trip you took' })
  create(@CurrentUser('sub') userId: string, @Body() dto: CreateReviewDto) {
    return this.reviews.create(userId, dto);
  }

  @Public()
  @Get('tours/:slug')
  @ApiOperation({ summary: 'Published reviews for a tour' })
  listForTour(@Param('slug') slug: string, @Query() query: PaginationQueryDto) {
    return this.reviews.listForTour(slug, query);
  }

  @Post(':id/moderate/:status')
  @ApiBearerAuth()
  @Roles('ADMIN', 'CONTENT_MANAGER')
  @ApiOperation({ summary: 'Publish or reject a review' })
  moderate(@Param('id') id: string, @Param('status') status: 'PUBLISHED' | 'REJECTED') {
    return this.reviews.moderate(id, status);
  }
}

@Module({
  controllers: [ReviewsController],
  providers: [ReviewsService],
  exports: [ReviewsService],
})
export class ReviewsModule {}
