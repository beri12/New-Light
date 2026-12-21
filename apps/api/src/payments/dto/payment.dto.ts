import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export enum PaymentProviderDto {
  STRIPE = 'STRIPE',
  PAYPAL = 'PAYPAL',
  CHAPA = 'CHAPA',
  TELEBIRR = 'TELEBIRR',
}

export class CreateCheckoutDto {
  @ApiProperty({ enum: PaymentProviderDto })
  @IsEnum(PaymentProviderDto)
  provider!: PaymentProviderDto;

  @ApiPropertyOptional({ default: false, description: 'Pay the deposit instead of the full amount' })
  @IsOptional()
  @IsBoolean()
  payDeposit?: boolean;
}

export class DecideRefundDto {
  @ApiProperty({ enum: ['APPROVED', 'REJECTED'] })
  @IsEnum(['APPROVED', 'REJECTED'] as const)
  decision!: 'APPROVED' | 'REJECTED';

  @ApiPropertyOptional({ description: 'Provider reference once the money is sent back' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  providerRef?: string;
}
