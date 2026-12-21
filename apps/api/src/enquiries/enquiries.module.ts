import { Module } from '@nestjs/common';
import { EnquiriesController } from './enquiries.controller';
import { EnquiriesService } from './enquiries.service';
import { NewsletterService } from './newsletter.service';

@Module({ controllers: [EnquiriesController], providers: [EnquiriesService, NewsletterService], exports: [EnquiriesService] })
export class EnquiriesModule {}
