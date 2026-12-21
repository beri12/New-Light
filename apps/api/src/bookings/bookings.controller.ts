import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import { BookingsService } from './bookings.service';
import { CancelBookingDto, CreateBookingDto } from './dto/create-booking.dto';
import { BookingQuoteResponseDto } from './dto/quote.dto';

@ApiTags('bookings')
@ApiBearerAuth()
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Post('quote')
  @ApiOperation({ summary: 'Price a basket without holding any stock' })
  quote(
    @CurrentUser('sub') userId: string,
    @Body() dto: CreateBookingDto,
  ): Promise<BookingQuoteResponseDto> {
    return this.bookings.quote(userId, dto) as Promise<BookingQuoteResponseDto>;
  }

  @Post()
  @ApiOperation({ summary: 'Create a booking and hold its seats for 30 minutes' })
  create(@CurrentUser('sub') userId: string, @Body() dto: CreateBookingDto) {
    return this.bookings.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'My bookings' })
  list(@CurrentUser('sub') userId: string, @Query() query: PaginationQueryDto) {
    return this.bookings.findForUser(userId, query);
  }

  @Get(':reference')
  @ApiOperation({ summary: 'One booking by reference' })
  findOne(@CurrentUser('sub') userId: string, @Param('reference') reference: string) {
    return this.bookings.findOne(reference, userId);
  }

  @Post(':reference/cancel')
  @ApiOperation({ summary: 'Cancel a booking and raise a refund request if money was taken' })
  cancel(
    @CurrentUser('sub') userId: string,
    @Param('reference') reference: string,
    @Body() dto: CancelBookingDto,
  ) {
    return this.bookings.cancel(reference, dto.reason, userId);
  }
}

@ApiTags('admin: bookings')
@ApiBearerAuth()
@Controller('admin/bookings')
@Roles('ADMIN', 'BOOKING_MANAGER')
export class AdminBookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Get(':reference')
  @ApiOperation({ summary: 'Any booking, for staff' })
  findOne(@Param('reference') reference: string) {
    return this.bookings.findOne(reference);
  }

  @Post(':reference/cancel')
  @ApiOperation({ summary: 'Cancel on behalf of a customer' })
  cancel(
    @CurrentUser('sub') actorId: string,
    @Param('reference') reference: string,
    @Body() dto: CancelBookingDto,
  ) {
    return this.bookings.cancel(reference, dto.reason, actorId);
  }
}
