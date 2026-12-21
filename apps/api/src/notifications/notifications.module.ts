import { Controller, Get, Injectable, Logger, Module, Param, Patch, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { NotificationChannel } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationQueryDto, paginate } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';

export interface NotifyInput {
  userId: string;
  type: string;
  title: string;
  body: string;
  channel?: NotificationChannel;
  data?: Record<string, unknown>;
}

/**
 * In-app notifications are written straight away. Email and SMS are queued for
 * the worker; the transport is configurable and may be absent in development,
 * which is why a missing transport logs rather than throws.
 */
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async notify(input: NotifyInput) {
    const notification = await this.prisma.notification.create({
      data: {
        userId: input.userId,
        channel: input.channel ?? 'IN_APP',
        type: input.type,
        title: input.title,
        body: input.body,
        data: (input.data ?? {}) as never,
        sentAt: input.channel && input.channel !== 'IN_APP' ? null : new Date(),
      },
    });

    if (input.channel === 'EMAIL' || input.channel === 'SMS') {
      this.logger.log(`Queued ${input.channel} notification ${notification.id} (${input.type})`);
      // TODO(worker): hand to BullMQ, which calls the mailer or SMS provider.
    }

    return notification;
  }

  async list(userId: string, query: PaginationQueryDto, unreadOnly = false) {
    const where = { userId, ...(unreadOnly ? { readAt: null } : {}) };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.perPage,
      }),
      this.prisma.notification.count({ where }),
    ]);
    return paginate(data, total, query);
  }

  markRead(userId: string, id: string) {
    return this.prisma.notification.updateMany({
      where: { id, userId },
      data: { readAt: new Date() },
    });
  }
}

@ApiTags('notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'My notifications' })
  list(
    @CurrentUser('sub') userId: string,
    @Query() query: PaginationQueryDto,
    @Query('unread') unread?: string,
  ) {
    return this.notifications.list(userId, query, unread === 'true');
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark one notification read' })
  markRead(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.notifications.markRead(userId, id);
  }
}

@Module({
  controllers: [NotificationsController],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
