/** Digits only, in international form, as wa.me expects. Returns null for anything unusable. */
export function normalizeWhatsappNumber(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/[^\d]/g, '');
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

export function whatsappLink(number: string | null | undefined, message: string): string | null {
  const digits = normalizeWhatsappNumber(number);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Lets a page tell the floating button what the visitor is looking at. */
export function setWhatsappContext(message: string | null): void {
  window.dispatchEvent(new CustomEvent('whatsapp-context', { detail: message }));
}
