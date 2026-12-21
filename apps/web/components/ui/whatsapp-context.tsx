'use client';

import { useEffect } from 'react';
import { setWhatsappContext } from '@/lib/whatsapp';

/** Gives the floating WhatsApp button a page-specific pre-filled message. */
export function WhatsappContext({ message }: { message: string }) {
  useEffect(() => {
    setWhatsappContext(message);
    return () => setWhatsappContext(null);
  }, [message]);
  return null;
}
