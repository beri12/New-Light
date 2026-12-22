'use client';

import { HOTEL_CATEGORIES, ROOM_PREFERENCES } from '@selam/content/enquiry';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { ConsentAndSubmit, PersonFields } from './common';
import { EnquirySuccess } from './enquiry-success';
import { SelectField, TextAreaField, TextField } from './fields';
import { useEnquiry } from './use-enquiry';

const ROOM_KEYS: Record<(typeof ROOM_PREFERENCES)[number], string> = {
  any: 'roomAny',
  double: 'roomDouble',
  twin: 'roomTwin',
  single: 'roomSingle',
  family: 'roomFamily',
  suite: 'roomSuite',
};
const CATEGORY_KEYS: Record<(typeof HOTEL_CATEGORIES)[number], string> = {
  any: 'categoryAny',
  budget: 'categoryBudget',
  mid: 'categoryMid',
  luxury: 'categoryLuxury',
  lodge: 'categoryLodge',
};

export function HotelForm({
  destinations,
  whatsappNumber,
  initialDestination,
}: {
  destinations: Array<{ slug: string; name: string }>;
  whatsappNumber: string | null;
  initialDestination?: string;
}) {
  const t = useTranslations('hotels');
  const { errors, status, result, submit, reset } = useEnquiry('HOTEL');
  const today = new Date().toISOString().slice(0, 10);
  const [checkIn, setCheckIn] = useState('');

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
      <SelectField
        name="destination"
        label={t('destination')}
        required
        defaultValue={initialDestination}
        error={errors.destination}
        className="sm:col-span-2"
        options={destinations.map((item) => ({ value: item.name, label: item.name }))}
      />
      <TextField name="checkIn" type="date" min={today} label={t('checkIn')} required error={errors.checkIn} onChange={(e) => setCheckIn(e.target.value)} />
      <TextField name="checkOut" type="date" min={checkIn || today} label={t('checkOut')} required error={errors.checkOut} />
      <TextField name="guests" type="number" inputMode="numeric" min={1} max={40} defaultValue={2} label={t('guests')} required error={errors.guests} limits={{ min: 1, max: 40 }} />
      <TextField name="rooms" type="number" inputMode="numeric" min={1} max={20} defaultValue={1} label={t('rooms')} required error={errors.rooms} limits={{ min: 1, max: 20 }} />
      <SelectField
        name="roomPreference"
        label={t('roomPreference')}
        options={ROOM_PREFERENCES.map((value) => ({ value, label: t(ROOM_KEYS[value] as 'roomAny') }))}
      />
      <SelectField
        name="hotelCategory"
        label={t('category')}
        options={HOTEL_CATEGORIES.map((value) => ({ value, label: t(CATEGORY_KEYS[value] as 'categoryAny') }))}
      />
      <PersonFields errors={errors} />
      <TextAreaField name="message" label={t('special')} error={errors.message} className="sm:col-span-2" />
      <ConsentAndSubmit errors={errors} status={status} />
    </form>
  );
}
