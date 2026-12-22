import Image from 'next/image';

/**
 * An image that degrades to a tinted panel with a landscape motif when no
 * photograph has been uploaded yet, so a missing picture never shows as a
 * broken icon.
 */
export function Img({
  src,
  alt,
  className = '',
  sizes = '(min-width: 1024px) 33vw, 100vw',
  priority = false,
  imgClassName = '',
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  imgClassName?: string;
}) {
  if (!src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${/(^|\s)(absolute|fixed|sticky)(\s|$)/.test(className) ? '' : 'relative '}overflow-hidden bg-gradient-to-br from-forest via-ink to-[#1d3b2d] ${className}`}
      >
        <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <circle cx="300" cy="80" r="34" fill="#d7a84b" opacity="0.55" />
          <path d="M0 200 90 110 150 160 230 70 320 170 400 120V250H0Z" fill="#f7f4ec" opacity="0.08" />
          <path d="M0 230 70 180 140 215 220 150 300 210 400 170V250H0Z" fill="#f7f4ec" opacity="0.12" />
        </svg>
      </div>
    );
  }
  // Only add `relative` when the caller has not positioned the wrapper itself,
  // otherwise it would override `absolute inset-0` and collapse the box.
  const positioned = /(^|\s)(absolute|fixed|sticky)(\s|$)/.test(className);
  return (
    <div className={`${positioned ? '' : 'relative '}overflow-hidden ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${imgClassName}`} />
    </div>
  );
}
