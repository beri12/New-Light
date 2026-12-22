'use client';

import { CABINS } from '@selam/content/enquiry';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { ConsentAndSubmit, PersonFields } from './common';
import { EnquirySuccess } from './enquiry-success';
import { SelectField, TextAreaField, TextField } from './fields';
import { useEnquiry } from './use-enquiry';

export function FlightForm({ whatsappNumber }: { whatsappNumber: string | null }) {
  const t = useTranslations('flights');
  const { errors, status, result, submit, reset } = useEnquiry('FLIGHT');
  const [tripType, setTripType] = useState<'return' | 'oneWay'>('return');
  const [depart, setDepart] = useState('');
  const today = new Date().toISOString().slice(0, 10);

  if (result) return <EnquirySuccess {...result} whatsappNumber={whatsappNumber} onReset={reset} />;

  return (
    <form
      method="post"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit(event.currentTarget, { tripType });
      }}
      className="relative grid gap-5 sm:grid-cols-2"
    >
      <fieldset className="sm:col-span-2">
        <legend className="field-label">{t('tripType')}</legend>
        <div className="inline-flex rounded-full bg-sand p-1">
          {(['return', 'oneWay'] as const).map((value) => (
            <label
              key={value}
              className={`cursor-pointer rounded-full px-5 py-2 text-sm font-medium transition-colors ${
                tripType === value ? 'bg-ink text-ivory' : 'text-ink'
              }`}
            >
              <input
                type="radio"
                name="tripTypeChoice"
                value={value}
                checked={tripType === value}
                onChange={() => setTripType(value)}
                className="sr-only"
              />
              {t(value)}
            </label>
          ))}
        </div>
      </fieldset>
      <TextField name="from" label={t('from')} placeholder={t('fromPlaceholder')} required error={errors.from} />
      <TextField name="to" label={t('to')} placeholder={t('toPlaceholder')} required error={errors.to} />
      <TextField name="departDate" type="date" min={today} label={t('departDate')} required error={errors.departDate} onChange={(e) => setDepart(e.target.value)} />
      {tripType === 'return' ? (
        <TextField name="returnDate" type="date" min={depart || today} label={t('returnDate')} required error={errors.returnDate} />
      ) : (
        <div />
      )}
      <TextField name="passengers" type="number" inputMode="numeric" min={1} max={20} defaultValue={1} label={t('passengers')} required error={errors.passengers} limits={{ min: 1, max: 20 }} />
      <SelectField name="cabin" label={t('cabin')} options={CABINS.map((value) => ({ value, label: t(value) }))} />
      <PersonFields errors={errors} />
      <TextAreaField name="message" label={t('requests')} error={errors.message} className="sm:col-span-2" />
      <ConsentAndSubmit errors={errors} status={status} />
    </form>
  );
}
