import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiExcludeEndpoint, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { PaymentProvider } from '@prisma/client';
import type { Request } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { CreateCheckoutDto, DecideRefundDto } from './dto/payment.dto';
import { PaymentsService } from './payments.service';

/** Express gives us the raw body for webhook routes, see main.ts. */
interface RawBodyRequest extends Request {
  rawBody?: Buffer;
}

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Public()
  @Get('providers')
  @ApiOperation({ summary: 'Providers usable from this country' })
  providers(@Query('country') country?: string) {
    return { providers: this.payments.availableProviders(country ?? 'ET') };
  }

  @Post('bookings/:reference/checkout')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Start a payment for a booking' })
  createCheckout(
    @CurrentUser('sub') userId: string,
    @Param('reference') reference: string,
    @Body() dto: CreateCheckoutDto,
  ) {
    return this.payments.createCheckout(
      userId,
      reference,
      dto.provider as PaymentProvider,
      dto.payDeposit ?? false,
    );
  }

  @Get('bookings/:reference')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Payments made against a booking' })
  list(@CurrentUser('sub') userId: string, @Param('reference') reference: string) {
    return this.payments.findForBooking(reference, userId);
  }

  /**
   * Webhooks. Public by necessity, authenticated by signature inside the
   * adapter. Never trust a redirect back from the browser instead of these.
   */
  @Public()
  @Post('webhook/stripe')
  @HttpCode(HttpStatus.OK)
  @ApiExcludeEndpoint()
  stripeWebhook(@Req() req: RawBodyRequest, @Headers() headers: Record<string, string>) {
    return this.payments.handleWebhook('STRIPE', req.rawBody ?? Buffer.from(''), headers);
  }

  @Public()
  @Post('webhook/paypal')
  @HttpCode(HttpStatus.OK)
  @ApiExcludeEndpoint()
  paypalWebhook(@Req() req: RawBodyRequest, @Headers() headers: Record<string, string>) {
    return this.payments.handleWebhook('PAYPAL', req.rawBody ?? Buffer.from(''), headers);
  }

  @Public()
  @Post('webhook/chapa')
  @HttpCode(HttpStatus.OK)
  @ApiExcludeEndpoint()
  chapaWebhook(@Req() req: RawBodyRequest, @Headers() headers: Record<string, string>) {
    return this.payments.handleWebhook('CHAPA', req.rawBody ?? Buffer.from(''), headers);
  }

  @Public()
  @Post('webhook/telebirr')
  @HttpCode(HttpStatus.OK)
  @ApiExcludeEndpoint()
  telebirrWebhook(@Req() req: RawBodyRequest, @Headers() headers: Record<string, string>) {
    return this.payments.handleWebhook('TELEBIRR', req.rawBody ?? Buffer.from(''), headers);
  }
}

@ApiTags('admin: refunds')
@ApiBearerAuth()
@Controller('admin/refunds')
@Roles('ADMIN', 'FINANCE_MANAGER')
export class AdminRefundsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post(':id/decide')
  @ApiOperation({ summary: 'Approve or reject a refund request' })
  decide(
    @CurrentUser('sub') actorId: string,
    @Param('id') id: string,
    @Body() dto: DecideRefundDto,
  ) {
    return this.payments.decideRefund(id, dto.decision, actorId, dto.providerRef);
  }
}
