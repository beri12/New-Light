'use client';

import { useTranslations } from 'next-intl';
import { ConsentAndSubmit, PersonFields } from './common';
import { EnquirySuccess } from './enquiry-success';
import { TextAreaField, TextField } from './fields';
import { useEnquiry } from './use-enquiry';

/** Tour booking enquiry: stored with a reference, confirmed later by staff. */
export function BookingForm({
  tours,
  selected,
  maxTravellers = 40,
  whatsappNumber,
}: {
  tours: Array<{ slug: string; title: string }>;
  selected?: string;
  maxTravellers?: number;
  whatsappNumber: string | null;
}) {
  const t = useTranslations('form');
  const { errors, status, result, submit, reset } = useEnquiry('TOUR');
  const today = new Date().toISOString().slice(0, 10);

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
      <div className="sm:col-span-2">
        <label htmlFor="f-tourSlug" className="field-label">
          {t('tour')}
          <span className="text-clay" aria-hidden="true"> *</span>
        </label>
        <select id="f-tourSlug" name="tourSlug" defaultValue={selected} className="field" required>
          {tours.map((tour) => (
            <option key={tour.slug} value={tour.slug}>
              {tour.title}
            </option>
          ))}
        </select>
      </div>
      <PersonFields errors={errors} />
      <TextField
        name="travellers"
        type="number"
        inputMode="numeric"
        min={1}
        max={maxTravellers}
        defaultValue={2}
        label={t('travellers')}
        required
        error={errors.travellers}
        limits={{ min: 1, max: 40 }}
      />
      <TextField name="travelDate" type="date" min={today} label={t('travelDate')} required error={errors.travelDate} />
      <TextAreaField name="message" label={t('message')} placeholder={t('messagePlaceholder')} error={errors.message} className="sm:col-span-2" />
      <ConsentAndSubmit errors={errors} status={status} />
    </form>
  );
}
