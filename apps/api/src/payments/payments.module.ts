import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BookingsModule } from '../bookings/bookings.module';
import { ChapaAdapter } from './adapters/chapa.adapter';
import { PaypalAdapter } from './adapters/paypal.adapter';
import { StripeAdapter } from './adapters/stripe.adapter';
import { TelebirrAdapter } from './adapters/telebirr.adapter';
import { AdminRefundsController, PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';

@Module({
  imports: [ConfigModule, BookingsModule],
  controllers: [PaymentsController, AdminRefundsController],
  providers: [PaymentsService, StripeAdapter, PaypalAdapter, ChapaAdapter, TelebirrAdapter],
  exports: [PaymentsService],
})
export class PaymentsModule {}
