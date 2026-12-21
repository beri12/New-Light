import { Body, Controller, Get, Param, Post, Query, UnauthorizedException } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { VendorStatus } from '@prisma/client';
import type { AccessTokenPayload } from '@selam/shared-types';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import { ApplyVendorDto, DecideVendorDto, SetCommissionDto } from './dto/vendor.dto';
import { VendorsService } from './vendors.service';

@ApiTags('partners')
@ApiBearerAuth()
@Controller('vendor')
export class VendorsController {
  constructor(private readonly vendors: VendorsService) {}

  @Post('apply')
  @ApiOperation({ summary: 'Apply to list on the platform' })
  apply(@CurrentUser('sub') userId: string, @Body() dto: ApplyVendorDto) {
    return this.vendors.apply(userId, dto);
  }

  @Get('me')
  @ApiOperation({ summary: 'My partner account' })
  me(@CurrentUser('sub') userId: string) {
    return this.vendors.findMine(userId);
  }

  @Get('dashboard')
  @Roles('VENDOR')
  @ApiOperation({ summary: 'Earnings, bookings and payout state' })
  dashboard(@CurrentUser() user: AccessTokenPayload) {
    if (!user.vendorId) throw new UnauthorizedException('No partner account on this token');
    return this.vendors.dashboard(user.vendorId);
  }

  @Get('bookings')
  @Roles('VENDOR')
  @ApiOperation({ summary: 'Booking requests for my products' })
  bookings(
    @CurrentUser() user: AccessTokenPayload,
    @Query() query: PaginationQueryDto,
    @Query('status') status?: string,
  ) {
    if (!user.vendorId) throw new UnauthorizedException('No partner account on this token');
    return this.vendors.bookings(user.vendorId, query, status);
  }

  @Post('payouts/request')
  @Roles('VENDOR')
  @ApiOperation({ summary: 'Request a payout for settled bookings' })
  requestPayout(@CurrentUser() user: AccessTokenPayload) {
    if (!user.vendorId) throw new UnauthorizedException('No partner account on this token');
    return this.vendors.requestPayout(user.vendorId, user.sub);
  }
}

@ApiTags('admin: vendors')
@ApiBearerAuth()
@Controller('admin/vendors')
@Roles('ADMIN')
export class AdminVendorsController {
  constructor(private readonly vendors: VendorsService) {}

  @Get()
  @ApiOperation({ summary: 'Vendor list and verification queue' })
  list(@Query() query: PaginationQueryDto, @Query('status') status?: VendorStatus) {
    return this.vendors.listForAdmin(query, status);
  }

  @Post(':id/decide')
  @ApiOperation({ summary: 'Approve or reject a partner application' })
  decide(
    @CurrentUser('sub') actorId: string,
    @Param('id') id: string,
    @Body() dto: DecideVendorDto,
  ) {
    return this.vendors.decide(id, dto, actorId);
  }

  @Post(':id/commission')
  @ApiOperation({ summary: 'Set the commission rate for one service type' })
  setCommission(
    @CurrentUser('sub') actorId: string,
    @Param('id') id: string,
    @Body() dto: SetCommissionDto,
  ) {
    return this.vendors.setCommission(id, dto.type as never, dto.rate, actorId);
  }
}
