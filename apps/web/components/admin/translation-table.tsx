'use client';

import { LOCALE_META, LOCALES } from '@selam/content/locales';

export type Coverage = Record<string, Record<string, { complete: number; total: number }>>;

export function TranslationTable({ translation }: { translation: Coverage }) {
  const kinds = Object.keys(translation.en ?? {});
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-xs uppercase tracking-wider text-muted">
            <th className="py-2 text-start font-medium">Language</th>
            {kinds.map((kind) => (
              <th key={kind} className="py-2 text-end font-medium">{kind}s</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {LOCALES.map((locale) => (
            <tr key={locale} className="border-t border-line">
              <td className="py-2">{LOCALE_META[locale].english} <span className="text-muted">{LOCALE_META[locale].label}</span></td>
              {kinds.map((kind) => {
                const cell = translation[locale]?.[kind] ?? { complete: 0, total: 0 };
                const full = cell.complete === cell.total;
                return (
                  <td key={kind} className={`py-2 text-end tabular-nums ${full ? 'text-emerald-800' : 'font-semibold text-red-700'}`}>
                    {cell.complete}/{cell.total}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
