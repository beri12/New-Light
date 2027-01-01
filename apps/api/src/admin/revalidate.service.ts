import { Injectable, Logger } from '@nestjs/common';

/**
 * Tells the web app to drop its cached content after an edit, so changes are
 * live at once instead of after the 60 second revalidation window. Optional:
 * needs WEB_INTERNAL_URL (or WEB_PUBLIC_URL) and REVALIDATE_SECRET on both sides.
 */
@Injectable()
export class RevalidateService {
  private readonly logger = new Logger(RevalidateService.name);

  async content(): Promise<void> {
    const base = process.env.WEB_INTERNAL_URL || process.env.WEB_PUBLIC_URL;
    const secret = process.env.REVALIDATE_SECRET;
    if (!base || !secret) return;
    try {
      await fetch(`${base.replace(/\/$/, '')}/api/revalidate`, {
        method: 'POST',
        headers: { 'x-revalidate-secret': secret },
        signal: AbortSignal.timeout(3000),
      });
    } catch (error) {
      this.logger.warn(`Web revalidation failed: ${(error as Error).message}`);
    }
  }
}
