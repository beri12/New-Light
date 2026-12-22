import { BadRequestException, Injectable, NotFoundException, PayloadTooLargeException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { isAbsolute, join, resolve } from 'node:path';
import sharp from 'sharp';
import type { AppConfig } from '../config/configuration';
import { AuditService } from '../common/audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';

export const MEDIA_FILE = /^[a-f0-9-]{36}\.(webp|mp4|webm)$/;

/** File signatures. The declared MIME type is never trusted on its own. */
function sniff(buffer: Buffer): 'image' | 'mp4' | 'webm' | null {
  const hex = buffer.subarray(0, 12).toString('hex');
  if (hex.startsWith('ffd8ff')) return 'image'; // JPEG
  if (hex.startsWith('89504e470d0a1a0a')) return 'image'; // PNG
  if (hex.startsWith('52494646') && buffer.subarray(8, 12).toString('ascii') === 'WEBP') return 'image';
  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buffer.subarray(8, 12).toString('ascii');
    if (brand === 'avif' || brand === 'avis' || brand === 'heic') return 'image';
    return 'mp4';
  }
  if (hex.startsWith('1a45dfa3')) return 'webm';
  return null;
}

/**
 * The media library. Files live on local disk under UPLOAD_DIR and are served
 * at /api/media/<file>. Swap this service for S3/Cloudinary storage by keeping
 * the same `url` contract.
 */
@Injectable()
export class MediaService {
  readonly dir: string;
  private readonly limits: AppConfig['uploads'];

  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {
    this.limits = config.get<AppConfig['uploads']>('uploads')!;
    this.dir = isAbsolute(this.limits.dir) ? this.limits.dir : resolve(process.cwd(), this.limits.dir);
  }

  async upload(file: Express.Multer.File | undefined, alt: string | undefined, actorId: string) {
    if (!file?.buffer?.length) throw new BadRequestException('No file');
    const type = sniff(file.buffer);
    if (!type) throw new BadRequestException('Only JPEG, PNG, WebP, AVIF images and MP4 or WebM videos are accepted');
    await mkdir(this.dir, { recursive: true });

    const id = randomUUID();
    let name: string;
    let body: Buffer;
    let width: number | null = null;
    let height: number | null = null;

    if (type === 'image') {
      if (file.size > this.limits.maxImageBytes) throw new PayloadTooLargeException('Image too large');
      // Re-encoding strips EXIF (including GPS) and anything hidden in the file.
      const image = sharp(file.buffer, { limitInputPixels: 80_000_000 }).rotate().resize({ width: 2400, withoutEnlargement: true });
      const result = await image.webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
      body = result.data;
      width = result.info.width;
      height = result.info.height;
      name = `${id}.webp`;
    } else {
      if (file.size > this.limits.maxVideoBytes) throw new PayloadTooLargeException('Video too large');
      body = file.buffer;
      name = `${id}.${type}`;
    }

    await writeFile(join(this.dir, name), body, { flag: 'wx' });
    const asset = await this.prisma.mediaAsset.create({
      data: {
        uploadedById: actorId,
        kind: type === 'image' ? 'IMAGE' : 'VIDEO',
        url: `/api/media/${name}`,
        key: name,
        mimeType: type === 'image' ? 'image/webp' : `video/${type}`,
        sizeBytes: body.length,
        width,
        height,
        alt: alt?.slice(0, 300) || null,
      },
    });
    await this.audit.record({ actorId, action: 'media.upload', entityType: 'MediaAsset', entityId: asset.id, after: { key: name } });
    return asset;
  }

  list(kind?: string) {
    return this.prisma.mediaAsset.findMany({
      where: kind === 'IMAGE' || kind === 'VIDEO' ? { kind } : {},
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  async remove(id: string, actorId: string) {
    const asset = await this.prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) throw new NotFoundException();
    await this.prisma.mediaAsset.delete({ where: { id } });
    if (MEDIA_FILE.test(asset.key)) await unlink(join(this.dir, asset.key)).catch(() => undefined);
    await this.audit.record({ actorId, action: 'media.delete', entityType: 'MediaAsset', entityId: id, before: { key: asset.key } });
  }
}
