'use client';

import { motion } from 'framer-motion';
import { MessageCircle, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { whatsappLink } from '@/lib/whatsapp';

/** The animated confirmation shown once an enquiry is stored, with its reference. */
export function EnquirySuccess({
  reference,
  email,
  whatsappNumber,
  onReset,
}: {
  reference: string;
  email: string;
  whatsappNumber: string | null;
  onReset: () => void;
}) {
  const t = useTranslations('form');
  const tw = useTranslations('whatsapp');
  const wa = whatsappLink(whatsappNumber, tw('reference', { reference }));

  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center py-6 text-center"
    >
      <svg viewBox="0 0 80 80" className="size-24" aria-hidden="true">
        <motion.circle
          cx="40"
          cy="40"
          r="36"
          fill="none"
          stroke="#174d35"
          strokeWidth="3"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.path
          d="M24 41 L35 52 L57 29"
          fill="none"
          stroke="#d7a84b"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 0.7, ease: 'easeOut' }}
        />
      </svg>
      <h3 className="mt-6 text-3xl text-ink">{t('successTitle')}</h3>
      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-muted">{t('successReference')}</p>
      <p dir="ltr" className="mt-2 rounded-xl bg-sand px-5 py-2.5 font-mono text-2xl font-semibold tracking-[0.12em] text-forest">
        {reference}
      </p>
      <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-muted">{t('successBody', { reference, email })}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {wa ? (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn bg-[#25D366] text-white hover:bg-[#1fb457]">
            <MessageCircle className="size-4" aria-hidden="true" />
            {t('whatsappFollowUp')}
          </a>
        ) : null}
        <button type="button" onClick={onReset} className="btn btn-outline">
          <RotateCcw className="size-4" aria-hidden="true" />
          {t('newEnquiry')}
        </button>
      </div>
    </motion.div>
  );
}
