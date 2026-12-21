import Link from 'next/link';
import { PictureSlot } from './picture-slot';

interface DestinationCardProps {
  slug: string;
  name: string;
  region: string;
  summary?: string;
  coverImageUrl?: string | null;
  meta?: string;
}

export function DestinationCard({
  slug,
  name,
  region,
  summary,
  coverImageUrl,
  meta,
}: DestinationCardProps) {
  return (
    <Link href={`/destinations/${slug}`} className="group block">
      <PictureSlot
        src={coverImageUrl}
        alt={name}
        label={`${name}, ${region}`}
        className="aspect-4/3 w-full rounded-[14px]"
      />
      <h3 className="mt-4 text-2xl group-hover:text-forest">{name}</h3>
      <p className="mt-1.5 text-sm text-muted">{meta ?? region}</p>
      {summary ? <p className="mt-2 line-clamp-2 text-sm text-muted">{summary}</p> : null}
    </Link>
  );
}

interface TourCardProps {
  slug: string;
  title: string;
  category: string;
  durationDays: number;
  price: string;
  currency: string;
  coverImageUrl?: string | null;
  meta?: string;
}

export function TourCard({
  slug,
  title,
  category,
  durationDays,
  price,
  currency,
  coverImageUrl,
  meta,
}: TourCardProps) {
  return (
    <Link
      href={`/tours/${slug}`}
      className="group block overflow-hidden rounded-[16px] border border-line bg-[#fcfbf6]"
    >
      <PictureSlot
        src={coverImageUrl}
        alt={title}
        label={title}
        className="aspect-16/10 w-full"
      />
      <div className="p-5">
        <span className="inline-block rounded-full bg-[#e6efe8] px-3 py-1.5 text-[0.6875rem] tracking-[0.14em] text-forest">
          {category}
        </span>
        <h3 className="mt-3.5 text-[1.4rem] leading-tight group-hover:text-forest">{title}</h3>
        <p className="mt-2.5 text-sm text-muted">
          {durationDays} days{meta ? ` · ${meta}` : ''}
        </p>
        <p className="mt-4 text-ink">
          <strong className="font-[family-name:var(--font-display)] text-[1.4rem]">
            {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency,
              maximumFractionDigits: 0,
            }).format(Number(price))}
          </strong>{' '}
          <span className="text-sm text-muted">per person</span>
        </p>
      </div>
    </Link>
  );
}
