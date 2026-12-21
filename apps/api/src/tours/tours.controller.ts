import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { TourQueryDto } from './dto/tour-query.dto';
import { ToursService } from './tours.service';

@ApiTags('tours')
@Controller('tours')
export class ToursController {
  constructor(private readonly tours: ToursService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Search tours with filters and sorting' })
  findAll(@Query() query: TourQueryDto) {
    return this.tours.findAll(query);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'One tour with itinerary, departures and reviews' })
  findOne(@Param('slug') slug: string) {
    return this.tours.findBySlug(slug);
  }

  @Public()
  @Get(':slug/calendar/:year/:month')
  @ApiOperation({ summary: 'Departures in one month, for the availability calendar' })
  calendar(
    @Param('slug') slug: string,
    @Param('year', ParseIntPipe) year: number,
    @Param('month', ParseIntPipe) month: number,
  ) {
    return this.tours.departuresInMonth(slug, year, month);
  }

  @Public()
  @Get('departures/:id')
  @ApiOperation({ summary: 'Live seat count for one departure' })
  departure(@Param('id') id: string) {
    return this.tours.departureAvailability(id);
  }
}
