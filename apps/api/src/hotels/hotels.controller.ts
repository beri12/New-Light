import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import { HotelsService } from './hotels.service';

@ApiTags('hotels')
@Controller('hotels')
export class HotelsController {
  constructor(private readonly hotels: HotelsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Hotels and lodges' })
  findAll(
    @Query() query: PaginationQueryDto,
    @Query('city') city?: string,
    @Query('destination') destination?: string,
  ) {
    return this.hotels.findAll(query, city, destination);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'One hotel with its rooms' })
  findOne(@Param('slug') slug: string) {
    return this.hotels.findBySlug(slug);
  }

  @Public()
  @Get(':slug/availability')
  @ApiOperation({ summary: 'Room availability and price for a date range' })
  availability(
    @Param('slug') slug: string,
    @Query('checkIn') checkIn: string,
    @Query('checkOut') checkOut: string,
    @Query('rooms') rooms?: string,
  ) {
    return this.hotels.availability(slug, checkIn, checkOut, Number(rooms ?? 1));
  }
}
