'use client';

import { useTranslations } from 'next-intl';
import { ConsentAndSubmit, PersonFields } from './common';
import { EnquirySuccess } from './enquiry-success';
import { TextAreaField, TextField } from './fields';
import { useEnquiry } from './use-enquiry';

export function ContactForm({ whatsappNumber, initialSubject }: { whatsappNumber: string | null; initialSubject?: string }) {
  const t = useTranslations('contact');
  const { errors, status, result, submit, reset } = useEnquiry('CONTACT');

  if (result) return <EnquirySuccess {...result} whatsappNumber={whatsappNumber} onReset={reset} />;

  return (
    <form
      method="post"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit(event.currentTarget);
      }}
      className="relative grid gap-5 sm:grid-cols-2"
    >
      <PersonFields errors={errors} />
      <TextField
        name="subject"
        label={t('subject')}
        placeholder={t('subjectPlaceholder')}
        required
        defaultValue={initialSubject}
        error={errors.subject}
        className="sm:col-span-2"
        limits={{ max: 160 }}
      />
      <TextAreaField name="message" label={t('message')} required error={errors.message} className="sm:col-span-2" rows={6} />
      <ConsentAndSubmit errors={errors} status={status} />
    </form>
  );
}
