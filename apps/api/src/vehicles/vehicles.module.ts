import { Controller, Get, Injectable, Module, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { Public } from '../common/decorators/public.decorator';
import { PaginationQueryDto, paginate } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VehiclesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PaginationQueryDto, vehicleClass?: string, pickup?: string) {
    const where: Prisma.VehicleWhereInput = {
      state: 'PUBLISHED',
      deletedAt: null,
      ...(vehicleClass ? { class: vehicleClass as Prisma.EnumVehicleClassFilter['equals'] } : {}),
      ...(pickup ? { pickupLocations: { has: pickup } } : {}),
      ...(query.q ? { name: { contains: query.q, mode: 'insensitive' } } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.vehicle.findMany({
        where,
        include: { vendor: { select: { businessName: true, slug: true } } },
        orderBy: { dailyRate: 'asc' },
        skip: query.skip,
        take: query.perPage,
      }),
      this.prisma.vehicle.count({ where }),
    ]);
    return paginate(data, total, query);
  }

  /** True when every day in the range still has a unit free. */
  async isAvailable(vehicleId: string, from: Date, to: Date): Promise<boolean> {
    const days = Math.max(1, Math.round((to.getTime() - from.getTime()) / 86_400_000));
    const dates = Array.from({ length: days }, (_, day) => new Date(from.getTime() + day * 86_400_000));
    const rows = await this.prisma.vehicleAvailability.findMany({
      where: { vehicleId, date: { in: dates } },
    });
    return !rows.some((row) => row.unitsBooked >= row.unitsOpen);
  }
}

@ApiTags('car rentals')
@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehicles: VehiclesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Vehicles and transfers' })
  findAll(
    @Query() query: PaginationQueryDto,
    @Query('class') vehicleClass?: string,
    @Query('pickup') pickup?: string,
  ) {
    return this.vehicles.findAll(query, vehicleClass, pickup);
  }

  @Public()
  @Get(':id/availability')
  @ApiOperation({ summary: 'Whether a vehicle is free for a date range' })
  async availability(
    @Param('id') id: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return { available: await this.vehicles.isAvailable(id, new Date(from), new Date(to)) };
  }
}

@Module({
  controllers: [VehiclesController],
  providers: [VehiclesService],
  exports: [VehiclesService],
})
export class VehiclesModule {}
