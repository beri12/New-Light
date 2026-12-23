import { existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * A /media path from the settings that no longer exists on disk (an old
 * default, a file that was moved) is replaced by the fallback, so the page
 * never points at a missing file. Other URLs (uploads, https) pass through.
 */
export function existingMedia(url: string | null | undefined, fallback: string): string {
  if (!url) return fallback;
  if (!url.startsWith('/media/')) return url;
  const onDisk = (path: string) => existsSync(join(process.cwd(), 'public', path.split('?')[0]));
  if (onDisk(url)) return url;
  // If the fallback is not on disk either, the public folder is elsewhere: change nothing.
  return onDisk(fallback) ? fallback : url;
}
