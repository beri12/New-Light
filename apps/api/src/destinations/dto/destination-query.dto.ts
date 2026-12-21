import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export enum DestinationCategoryQuery {
  HISTORICAL = 'HISTORICAL',
  MOUNTAINS = 'MOUNTAINS',
  NATIONAL_PARK = 'NATIONAL_PARK',
  WILDLIFE = 'WILDLIFE',
  LAKES = 'LAKES',
  WATERFALLS = 'WATERFALLS',
  CULTURAL = 'CULTURAL',
  RELIGIOUS_HERITAGE = 'RELIGIOUS_HERITAGE',
  ADVENTURE = 'ADVENTURE',
  FAMILY = 'FAMILY',
  PHOTOGRAPHY = 'PHOTOGRAPHY',
}

export class DestinationQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: DestinationCategoryQuery })
  @IsOptional()
  @IsEnum(DestinationCategoryQuery)
  category?: DestinationCategoryQuery;

  @ApiPropertyOptional({ example: 'Amhara' })
  @IsOptional()
  @IsString()
  region?: string;

  @ApiPropertyOptional({ description: 'Only UNESCO World Heritage sites' })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  unescoOnly?: boolean;

  @ApiPropertyOptional({ description: 'Month 1-12, matches the best season window' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  month?: number;

  @ApiPropertyOptional({ description: 'Featured first', default: false })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  featuredOnly?: boolean;
}
