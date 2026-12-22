import type { GalleryView } from '@selam/content/types';
import { Img } from '../ui/img';

/** An endless, slowly drifting row of photographs. Paused for reduced motion by the global rule. */
export function GalleryStrip({ items }: { items: GalleryView[] }) {
  const photos = items.filter((item) => item.kind === 'IMAGE').slice(0, 10);
  if (photos.length === 0) return null;
  const loop = [...photos, ...photos];
  return (
    <div className="relative overflow-hidden" aria-hidden="true">
      <div className="animate-marquee flex w-max gap-5 hover:[animation-play-state:paused]">
        {loop.map((item, index) => (
          <div
            key={`${item.id}-${index}`}
            className={`relative shrink-0 overflow-hidden rounded-[18px] ${index % 3 === 0 ? 'h-80 w-64' : index % 3 === 1 ? 'h-64 w-96' : 'h-72 w-72'}`}
          >
            <Img src={item.url} alt="" className="h-full w-full" sizes="400px" />
          </div>
        ))}
      </div>
    </div>
  );
}
