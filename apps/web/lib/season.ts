/** "October to March", "Year round", from month numbers, using the months messages. */
export function seasonLabel(
  t: (key: string, values?: Record<string, string>) => string,
  months: (key: string) => string,
  from: number | null,
  to: number | null,
): string {
  if (!from || !to) return t('yearRound');
  return t('seasonRange', { from: months(String(from)), to: months(String(to)) });
}
