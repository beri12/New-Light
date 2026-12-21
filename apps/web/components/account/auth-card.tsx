import type { ReactNode } from 'react';

export function AuthCard({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <div className="grain relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-forest px-6 pb-20 pt-36">
      <div className="relative w-full max-w-md rounded-[var(--radius-card)] bg-ivory p-8 shadow-2xl sm:p-10">
        <h1 className="text-3xl text-ink">{title}</h1>
        <p className="mt-2 text-sm text-muted">{body}</p>
        {children}
      </div>
    </div>
  );
}
