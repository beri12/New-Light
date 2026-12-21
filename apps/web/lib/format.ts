const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** Money comes from the API as a decimal string, so it is never parsed to a float for display. */
export function formatMoney(amount: string | number, currency = 'USD'): string {
  const value = typeof amount === 'number' ? amount : Number.parseFloat(amount);
  if (Number.isNaN(value)) return `${currency} ${amount}`;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export function formatDate(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateRange(start: string | Date, end?: string | Date | null): string {
  if (!end) return formatDate(start);
  return `${formatDate(start)} to ${formatDate(end)}`;
}

export function seasonLabel(from: number | null, to: number | null): string {
  if (!from || !to) return 'Year round';
  return `${MONTHS[from - 1].slice(0, 3)} to ${MONTHS[to - 1].slice(0, 3)}`;
}

export function titleCase(value: string): string {
  return value
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
