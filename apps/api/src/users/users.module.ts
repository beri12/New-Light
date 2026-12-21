import { Body, Controller, Get, Injectable, Module, NotFoundException, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

export class UpdateProfileDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(80) firstName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(80) lastName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(60) nationality?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(40) passportNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(120) city?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(120) country?: string;

  @ApiPropertyOptional({ enum: ['en', 'am', 'om', 'ti', 'ar', 'fr'] })
  @IsOptional()
  @IsIn(['en', 'am', 'om', 'ti', 'ar', 'fr'])
  locale?: 'en' | 'am' | 'om' | 'ti' | 'ar' | 'fr';

  @ApiPropertyOptional({ enum: ['USD', 'ETB', 'EUR', 'GBP', 'AED'] })
  @IsOptional()
  @IsIn(['USD', 'ETB', 'EUR', 'GBP', 'AED'])
  currency?: 'USD' | 'ETB' | 'EUR' | 'GBP' | 'AED';
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async profile(userId: string) {
    const profile = await this.prisma.userProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Profile not found');
    return profile;
  }

  updateProfile(userId: string, dto: UpdateProfileDto) {
    return this.prisma.userProfile.update({ where: { userId }, data: dto });
  }

  wishlist(userId: string) {
    return this.prisma.wishlistItem.findMany({
      where: { userId },
      include: {
        destination: { select: { slug: true, name: true, coverImageUrl: true, region: true } },
        tour: { select: { slug: true, title: true, coverImageUrl: true, basePrice: true } },
        hotel: { select: { slug: true, name: true, coverImageUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

@ApiTags('account')
@ApiBearerAuth()
@Controller('account')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('profile')
  @ApiOperation({ summary: 'My profile and travel preferences' })
  profile(@CurrentUser('sub') userId: string) {
    return this.users.profile(userId);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update my profile' })
  update(@CurrentUser('sub') userId: string, @Body() dto: UpdateProfileDto) {
    return this.users.updateProfile(userId, dto);
  }

  @Get('wishlist')
  @ApiOperation({ summary: 'Saved destinations, tours and hotels' })
  wishlist(@CurrentUser('sub') userId: string) {
    return this.users.wishlist(userId);
  }
}

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
