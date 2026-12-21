import Image from 'next/image';

interface PictureSlotProps {
  src?: string | null;
  alt: string;
  /** Shown when there is no image yet, so a missing photo is obvious in review. */
  label?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

/**
 * An image with a labelled placeholder. Seed data ships without photography, so
 * every card has a visible slot rather than a broken image.
 */
export function PictureSlot({
  src,
  alt,
  label,
  className = '',
  priority = false,
  sizes = '(min-width: 1024px) 33vw, 100vw',
}: PictureSlotProps) {
  if (!src) {
    return (
      <div
        className={`flex items-center justify-center bg-[#e2dccb] text-center text-xs text-[#7b7256] ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="px-3">{label ?? alt}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}
