import {
  Body,
  Controller,
  Delete,
  Get,
  Module,
  NotFoundException,
  Param,
  Post,
  Query,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { Response } from 'express';
import { join } from 'node:path';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { MEDIA_FILE, MediaService } from './media.service';

const TYPES: Record<string, string> = { webp: 'image/webp', mp4: 'video/mp4', webm: 'video/webm' };

@ApiTags('media')
@Controller('media')
export class MediaFilesController {
  constructor(private readonly media: MediaService) {}

  /** Public file delivery. Only names this service generated can be read. */
  @Public()
  @SkipThrottle()
  @Get(':file')
  serve(@Param('file') file: string, @Res() res: Response) {
    if (!MEDIA_FILE.test(file)) throw new NotFoundException();
    res.setHeader('Content-Type', TYPES[file.split('.').pop()!]!);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(join(this.media.dir, file), { dotfiles: 'deny' }, (error) => {
      if (error && !res.headersSent) res.status(404).end();
    });
  }
}

@ApiTags('admin')
@ApiBearerAuth()
@Roles('ADMIN', 'CONTENT_MANAGER')
@Controller('admin/media')
export class MediaAdminController {
  constructor(private readonly media: MediaService) {}

  @Get()
  list(@Query('kind') kind?: string) {
    return this.media.list(kind);
  }

  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 100 * 1024 * 1024, files: 1 } }))
  upload(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body('alt') alt: string | undefined,
    @CurrentUser('sub') actorId: string,
  ) {
    return this.media.upload(file, alt, actorId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser('sub') actorId: string) {
    return this.media.remove(id, actorId);
  }
}

@Module({ controllers: [MediaFilesController, MediaAdminController], providers: [MediaService] })
export class MediaModule {}
