import { SplitWords } from '../motion/split-words';
import { Reveal } from '../motion/reveal';

export function SectionHeading({
  eyebrow,
  title,
  body,
  align = 'start',
  tone = 'dark',
  action,
}: {
  eyebrow: string;
  title: string;
  body?: string;
  align?: 'start' | 'center';
  tone?: 'dark' | 'light';
  action?: React.ReactNode;
}) {
  const centered = align === 'center';
  return (
    <div className={`flex flex-wrap items-end justify-between gap-6 ${centered ? 'flex-col items-center text-center' : ''}`}>
      <div className={`max-w-3xl ${centered ? 'mx-auto' : ''}`}>
        <Reveal y={14}>
          <p className={`eyebrow ${tone === 'light' ? 'text-gold' : ''}`}>{eyebrow}</p>
        </Reveal>
        <SplitWords text={title} className={`display-lg mt-5 ${tone === 'light' ? 'text-ivory' : 'text-ink'}`} />
        {body ? (
          <Reveal delay={0.15} y={18}>
            <p className={`mt-5 max-w-2xl text-lg leading-relaxed ${centered ? 'mx-auto' : ''} ${tone === 'light' ? 'text-ivory/75' : 'text-muted'}`}>
              {body}
            </p>
          </Reveal>
        ) : null}
      </div>
      {action ? <Reveal delay={0.2}>{action}</Reveal> : null}
    </div>
  );
}
