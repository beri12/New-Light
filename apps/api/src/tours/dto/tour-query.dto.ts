import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsDateString, IsEnum, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

export enum TourCategoryQuery {
  ADVENTURE = 'ADVENTURE',
  HISTORICAL = 'HISTORICAL',
  CULTURAL = 'CULTURAL',
  RELIGIOUS = 'RELIGIOUS',
  WILDLIFE_SAFARI = 'WILDLIFE_SAFARI',
  HIKING_TREKKING = 'HIKING_TREKKING',
  PHOTOGRAPHY = 'PHOTOGRAPHY',
  FAMILY = 'FAMILY',
  LUXURY = 'LUXURY',
  BUDGET = 'BUDGET',
  BUSINESS = 'BUSINESS',
  EDUCATIONAL = 'EDUCATIONAL',
}

export enum TourSort {
  PRICE_ASC = 'price_asc',
  PRICE_DESC = 'price_desc',
  DURATION_ASC = 'duration_asc',
  RATING_DESC = 'rating_desc',
  NEWEST = 'newest',
}

export class TourQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: TourCategoryQuery })
  @IsOptional()
  @IsEnum(TourCategoryQuery)
  category?: TourCategoryQuery;

  @ApiPropertyOptional({ description: 'Destination slug' })
  @IsOptional()
  @IsString()
  destination?: string;

  @ApiPropertyOptional({ description: 'Lowest price per person' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({ description: 'Highest price per person' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({ description: 'Shortest length in days' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  minDays?: number;

  @ApiPropertyOptional({ description: 'Longest length in days' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxDays?: number;

  @ApiPropertyOptional({ description: 'Only tours with a departure on or after this date' })
  @IsOptional()
  @IsDateString()
  departsFrom?: string;

  @ApiPropertyOptional({ description: 'Seats needed on the departure' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  travellers?: number;

  @ApiPropertyOptional({ enum: TourSort, default: TourSort.RATING_DESC })
  @IsOptional()
  @IsEnum(TourSort)
  sort?: TourSort;

  @ApiPropertyOptional({ description: 'Featured only' })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  featuredOnly?: boolean;
}
