/** The New Light mark: a sun rising inside a diamond, after the Ethiopian cross motifs. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
        <path d="M20 2 38 20 20 38 2 20Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M20 9 31 20 20 31 9 20Z" fill="var(--color-gold)" />
        <circle cx="20" cy="20" r="4.2" fill="currentColor" />
        <path d="M20 2v7M20 31v7M2 20h7M31 20h7" stroke="var(--color-gold)" strokeWidth="1.6" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="whitespace-nowrap font-[family-name:var(--font-fraunces),Georgia,serif] text-[1.1rem] font-semibold tracking-[0.14em]">
          NEW LIGHT
        </span>
        <span className="mt-1 whitespace-nowrap text-[0.52rem] font-semibold tracking-[0.3em] opacity-75">TOUR &amp; TRAVEL</span>
      </span>
    </span>
  );
}
