import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export enum BookingItemType {
  TOUR = 'TOUR',
  HOTEL_ROOM = 'HOTEL_ROOM',
  VEHICLE = 'VEHICLE',
  EXPERIENCE = 'EXPERIENCE',
  EVENT_TICKET = 'EVENT_TICKET',
}

export class BookingItemDto {
  @ApiProperty({ enum: BookingItemType })
  @IsEnum(BookingItemType)
  productType!: BookingItemType;

  @ApiPropertyOptional({ description: 'Required for TOUR' })
  @IsOptional()
  @IsString()
  tourDepartureId?: string;

  @ApiPropertyOptional({ description: 'Required for HOTEL_ROOM' })
  @IsOptional()
  @IsString()
  hotelRoomId?: string;

  @ApiPropertyOptional({ description: 'Required for VEHICLE' })
  @IsOptional()
  @IsString()
  vehicleId?: string;

  @ApiPropertyOptional({ description: 'Required for EXPERIENCE' })
  @IsOptional()
  @IsString()
  experienceId?: string;

  @ApiPropertyOptional({ description: 'Required for EVENT_TICKET' })
  @IsOptional()
  @IsString()
  eventTicketId?: string;

  @ApiPropertyOptional({ description: 'Check in, or the experience date' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'Check out' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({ default: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(40)
  adults = 1;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(20)
  children = 0;

  @ApiPropertyOptional({ default: 1, description: 'Rooms, vehicles or tickets' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  quantity = 1;
}

export class TravelerDto {
  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isLead?: boolean;

  @ApiProperty()
  @IsString()
  @MaxLength(80)
  firstName!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(80)
  lastName!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(160)
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(32)
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  nationality?: string;

  @ApiPropertyOptional({ description: 'Needed for domestic flights' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  passportNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(300)
  dietaryNotes?: string;
}

export class CreateBookingDto {
  @ApiProperty({ type: [BookingItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => BookingItemDto)
  items!: BookingItemDto[];

  @ApiPropertyOptional({ type: [TravelerDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(40)
  @ValidateNested({ each: true })
  @Type(() => TravelerDto)
  travelers?: TravelerDto[];

  @ApiPropertyOptional({ example: 'TIMKAT26' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  couponCode?: string;

  @ApiPropertyOptional({ description: 'Pay the deposit only', default: false })
  @IsOptional()
  @IsBoolean()
  payDepositOnly?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  customerNote?: string;
}

export class CancelBookingDto {
  @ApiProperty()
  @IsString()
  @MaxLength(500)
  reason!: string;
}
