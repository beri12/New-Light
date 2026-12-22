'use client';

import type { FaqView } from '@selam/content/types';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useId, useState } from 'react';

/** Accessible accordion: buttons with aria-expanded controlling labelled regions. */
export function FaqList({ items }: { items: FaqView[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  const base = useId();
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((item) => {
        const expanded = open === item.id;
        const panel = `${base}-${item.id}`;
        return (
          <li key={item.id}>
            <h3>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={panel}
                id={`${panel}-q`}
                onClick={() => setOpen(expanded ? null : item.id)}
                className="flex w-full items-center justify-between gap-6 py-6 text-start text-lg font-medium text-ink"
              >
                {item.question}
                <span className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-line transition-all duration-500 ${expanded ? 'rotate-45 border-forest bg-forest text-ivory' : ''}`}>
                  <Plus className="size-4" aria-hidden="true" />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {expanded ? (
                <motion.div
                  id={panel}
                  role="region"
                  aria-labelledby={`${panel}-q`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="max-w-3xl pb-7 leading-relaxed text-muted">{item.answer}</p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
