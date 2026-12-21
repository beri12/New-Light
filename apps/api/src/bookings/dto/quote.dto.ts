import { ApiProperty } from '@nestjs/swagger';

export class QuoteLineDto {
  @ApiProperty() label!: string;
  @ApiProperty() amount!: string;
}

export class BookingQuoteResponseDto {
  @ApiProperty() currency!: string;
  @ApiProperty({ type: [QuoteLineDto] }) lines!: QuoteLineDto[];
  @ApiProperty() subtotal!: string;
  @ApiProperty() discountTotal!: string;
  @ApiProperty() taxTotal!: string;
  @ApiProperty() grandTotal!: string;
  @ApiProperty() depositAmount!: string;
  @ApiProperty({ nullable: true }) balanceDueAt!: string | null;
}
