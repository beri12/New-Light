import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { DestinationsService } from './destinations.service';
import { DestinationQueryDto } from './dto/destination-query.dto';

@ApiTags('destinations')
@Controller('destinations')
export class DestinationsController {
  constructor(private readonly destinations: DestinationsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Search and filter destinations' })
  findAll(@Query() query: DestinationQueryDto) {
    return this.destinations.findAll(query);
  }

  @Public()
  @Get('map')
  @ApiOperation({ summary: 'Markers for the interactive map' })
  map() {
    return this.destinations.mapMarkers();
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'One destination with its guide, tours and hotels' })
  findOne(@Param('slug') slug: string) {
    return this.destinations.findBySlug(slug);
  }
}
