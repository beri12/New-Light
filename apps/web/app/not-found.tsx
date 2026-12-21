import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-ivory px-6 py-28 text-center">
      <p className="mb-3.5 text-xs tracking-[0.26em] text-gold-ink">404</p>
      <h1 className="text-4xl text-ink">That page is not here</h1>
      <p className="mt-4 max-w-md text-base text-muted">
        The link may be old, or the tour may have been taken off sale.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/destinations" className="btn-primary">
          Browse destinations
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full border border-line px-6 text-sm font-medium text-ink"
        >
          Back home
        </Link>
      </div>
    </div>
  );
}
