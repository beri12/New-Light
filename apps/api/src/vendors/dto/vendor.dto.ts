import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsDateString,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export enum VendorTypeDto {
  TRAVEL_AGENCY = 'TRAVEL_AGENCY',
  HOTEL = 'HOTEL',
  TOUR_OPERATOR = 'TOUR_OPERATOR',
  CAR_RENTAL = 'CAR_RENTAL',
  GUIDE = 'GUIDE',
  EXPERIENCE_PROVIDER = 'EXPERIENCE_PROVIDER',
}

export enum VendorServiceDto {
  TOUR = 'TOUR',
  HOTEL_ROOM = 'HOTEL_ROOM',
  VEHICLE = 'VEHICLE',
  EXPERIENCE = 'EXPERIENCE',
  EVENT_TICKET = 'EVENT_TICKET',
}

export class VendorDocumentDto {
  @ApiProperty({ example: 'tour_operator_licence' })
  @IsString()
  @MaxLength(60)
  kind!: string;

  @ApiProperty({ description: 'Uploaded file URL from the media endpoint' })
  @IsString()
  @MaxLength(500)
  fileUrl!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

export class ApplyVendorDto {
  @ApiProperty({ enum: VendorTypeDto })
  @IsEnum(VendorTypeDto)
  type!: VendorTypeDto;

  @ApiProperty()
  @IsString()
  @MaxLength(160)
  businessName!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  registrationNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  taxId?: string;

  @ApiProperty()
  @IsEmail()
  contactEmail!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(32)
  contactPhone!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  addressLine?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  region?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiPropertyOptional({ enum: VendorServiceDto, isArray: true })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5)
  @IsEnum(VendorServiceDto, { each: true })
  services?: VendorServiceDto[];

  @ApiPropertyOptional({ type: [VendorDocumentDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => VendorDocumentDto)
  documents?: VendorDocumentDto[];
}

export class DecideVendorDto {
  @ApiProperty({ enum: ['APPROVE', 'REJECT'] })
  @IsEnum(['APPROVE', 'REJECT'] as const)
  decision!: 'APPROVE' | 'REJECT';

  @ApiPropertyOptional({ description: 'Required when rejecting' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

export class SetCommissionDto {
  @ApiProperty({ enum: VendorServiceDto })
  @IsEnum(VendorServiceDto)
  type!: VendorServiceDto;

  @ApiProperty({ minimum: 0, maximum: 60, example: 12.5 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(60)
  rate!: number;
}
