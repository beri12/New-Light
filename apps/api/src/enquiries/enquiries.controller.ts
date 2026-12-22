import { Body, Controller, HttpCode, Ip, Post, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { Public } from '../common/decorators/public.decorator';
import { EnquiriesService } from './enquiries.service';
import { NewsletterService } from './newsletter.service';

@ApiTags('enquiries')
@Public()
@Controller()
export class EnquiriesController {
  constructor(
    private readonly enquiries: EnquiriesService,
    private readonly newsletter: NewsletterService,
  ) {}

  /** Tour, hotel, flight and contact enquiries. Validated with the shared schema. */
  @Post('enquiries')
  @HttpCode(201)
  @Throttle({ default: { limit: 6, ttl: 10 * 60_000 } })
  create(@Body() body: unknown, @Ip() ip: string, @Req() request: Request) {
    return this.enquiries.create(body, {
      ip,
      userAgent: request.headers['user-agent'],
      source: typeof request.headers.referer === 'string' ? request.headers.referer : undefined,
    });
  }

  @Post('newsletter')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 10 * 60_000 } })
  subscribe(@Body() body: unknown) {
    return this.newsletter.subscribe(body);
  }
}
