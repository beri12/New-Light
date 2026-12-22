import { Check, Info } from 'lucide-react';
import { Reveal, Stagger, StaggerItem } from '../motion/reveal';

/** Layout shared by the hotel and flight enquiry pages: promise list beside the form. */
export function EnquiryLayout({
  honesty,
  perks,
  children,
}: {
  honesty: string;
  perks: string[];
  children: React.ReactNode;
}) {
  return (
    <section className="bg-ivory py-20">
      <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <Reveal className="flex gap-3 rounded-[var(--radius-card)] border border-gold/40 bg-gold/10 p-6 text-[0.95rem] leading-relaxed text-[#5d4a1a]">
            <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <p>{honesty}</p>
          </Reveal>
          <Stagger as="ul" className="space-y-4">
            {perks.map((perk) => (
              <StaggerItem as="li" key={perk} className="flex items-center gap-3 text-ink">
                <span className="inline-flex size-9 items-center justify-center rounded-full bg-forest text-ivory">
                  <Check className="size-4" aria-hidden="true" />
                </span>
                {perk}
              </StaggerItem>
            ))}
          </Stagger>
        </div>
        <Reveal className="rounded-[var(--radius-card)] bg-white p-6 shadow-[0_40px_80px_-50px_rgba(11,43,32,0.5)] sm:p-10">
          {children}
        </Reveal>
      </div>
    </section>
  );
}
