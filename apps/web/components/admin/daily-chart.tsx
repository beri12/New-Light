'use client';

import { useState } from 'react';

/**
 * Enquiries per day for the last 30 days: one series, so one colour and no
 * legend. Each column has a hover/focus tooltip, and the same numbers are
 * available as a table for screen readers and exact reading.
 */
export function DailyChart({ data }: { data: Array<{ date: string; count: number }> }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.count));
  const ticks = max <= 4 ? Array.from({ length: max + 1 }, (_, i) => i) : [0, Math.round(max / 2), max];
  const W = 600;
  const H = 160;
  const gap = 2;
  const barW = W / data.length - gap;
  const label = (iso: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(iso));

  return (
    <div>
      <div className="relative">
        <svg viewBox={`0 -8 ${W + 30} ${H + 30}`} className="w-full" role="img" aria-label={`Enquiries per day, last 30 days. Peak ${max}.`}>
          {ticks.map((tick) => {
            const y = H - (tick / max) * H;
            return (
              <g key={tick}>
                <line x1={30} x2={W + 30} y1={y} y2={y} stroke="#e7e2d6" strokeWidth={1} />
                <text x={24} y={y + 4} textAnchor="end" fontSize={10} fill="#6b7a70">
                  {tick}
                </text>
              </g>
            );
          })}
          {data.map((d, i) => {
            const h = (d.count / max) * H;
            const x = 30 + i * (barW + gap);
            return (
              <g key={d.date} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}>
                {/* Hit target taller and wider than the mark */}
                <rect x={x - gap / 2} y={0} width={barW + gap} height={H} fill="transparent" />
                {d.count > 0 ? (
                  <path
                    d={`M${x} ${H} V${H - h + Math.min(4, h)} Q${x} ${H - h} ${x + Math.min(4, barW / 2)} ${H - h} H${x + barW - Math.min(4, barW / 2)} Q${x + barW} ${H - h} ${x + barW} ${H - h + Math.min(4, h)} V${H} Z`}
                    fill={active === i ? '#2c6a4d' : '#174d35'}
                  />
                ) : null}
              </g>
            );
          })}
          <line x1={30} x2={W + 30} y1={H} y2={H} stroke="#b9b3a4" strokeWidth={1} />
          {[0, Math.floor(data.length / 2), data.length - 1].map((i, n) => (
            <text key={i} x={n === 2 ? W + 30 : 30 + i * (barW + gap) + barW / 2} y={H + 16} textAnchor={n === 2 ? 'end' : 'middle'} fontSize={10} fill="#6b7a70">
              {data[i] ? label(data[i].date) : ''}
            </text>
          ))}
        </svg>
        {active !== null && data[active] ? (
          <div
            className="pointer-events-none absolute -top-2 rounded-lg bg-ink px-2.5 py-1.5 text-xs text-ivory shadow-lg"
            style={{ left: `${((30 + active * (barW + gap) + barW / 2) / (W + 30)) * 100}%`, transform: 'translate(-50%, -100%)' }}
          >
            {label(data[active].date)}: <strong>{data[active].count}</strong>
          </div>
        ) : null}
      </div>
      <details className="mt-2 text-xs text-muted">
        <summary className="cursor-pointer">Show as table</summary>
        <table className="mt-2 w-full max-w-xs">
          <thead>
            <tr className="text-start"><th className="text-start">Day</th><th className="text-end">Enquiries</th></tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.date}><td>{label(d.date)}</td><td className="text-end">{d.count}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
