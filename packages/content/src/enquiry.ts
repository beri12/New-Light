import { z } from 'zod';
import { LOCALES } from './locales';

/**
 * Enquiry validation, shared by the browser (instant feedback) and the API
 * (the check that counts). Messages are i18n keys under form.errors, so the
 * site shows them in the visitor's language.
 */

const MAX_MESSAGE = 2000;

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'required');
const futureDate = isoDate.refine((value) => value >= todayIso(), 'dateFuture');
const optionalText = (max: number) => z.string().trim().max(max, 'tooLong').optional().default('');

const base = {
  locale: z.enum(LOCALES).default('en'),
  fullName: z.string().trim().min(2, 'required').max(120, 'tooLong'),
  email: z.string().trim().max(200, 'tooLong').pipe(z.email('email')),
  phone: z
    .string()
    .trim()
    .max(30, 'tooLong')
    .refine((value) => value === '' || /^\+?[0-9][0-9 ()-]{6,24}$/.test(value), 'phone')
    .optional()
    .default(''),
  country: optionalText(80),
  message: optionalText(MAX_MESSAGE),
  consent: z.literal(true, { error: 'consent' }),
  /** Honeypot: humans never see or fill this field. */
  website: z.string().max(0).optional().default(''),
};

const travellers = (max: number) =>
  z.coerce.number({ error: 'required' }).int('required').min(1, 'min').max(max, 'max');

export const tourEnquirySchema = z.object({
  kind: z.literal('TOUR'),
  ...base,
  tourSlug: z.string().trim().min(1, 'required').max(120),
  travellers: travellers(40),
  travelDate: futureDate,
});

export const ROOM_PREFERENCES = ['any', 'double', 'twin', 'single', 'family', 'suite'] as const;
export const HOTEL_CATEGORIES = ['any', 'budget', 'mid', 'luxury', 'lodge'] as const;

export const hotelEnquirySchema = z
  .object({
    kind: z.literal('HOTEL'),
    ...base,
    destination: z.string().trim().min(1, 'required').max(120, 'tooLong'),
    checkIn: futureDate,
    checkOut: isoDate,
    guests: travellers(40),
    rooms: z.coerce.number().int().min(1, 'min').max(20, 'max'),
    roomPreference: z.enum(ROOM_PREFERENCES).default('any'),
    hotelCategory: z.enum(HOTEL_CATEGORIES).default('any'),
  })
  .refine((value) => value.checkOut > value.checkIn, { path: ['checkOut'], message: 'dateOrder' });

export const CABINS = ['economy', 'premium', 'business', 'first'] as const;

export const flightEnquirySchema = z
  .object({
    kind: z.literal('FLIGHT'),
    ...base,
    tripType: z.enum(['return', 'oneWay']).default('return'),
    from: z.string().trim().min(2, 'required').max(120, 'tooLong'),
    to: z.string().trim().min(2, 'required').max(120, 'tooLong'),
    departDate: futureDate,
    returnDate: z.union([isoDate, z.literal('')]).optional().default(''),
    passengers: travellers(20),
    cabin: z.enum(CABINS).default('economy'),
  })
  .refine((value) => value.tripType === 'oneWay' || Boolean(value.returnDate), { path: ['returnDate'], message: 'required' })
  .refine((value) => value.tripType === 'oneWay' || !value.returnDate || value.returnDate > value.departDate, {
    path: ['returnDate'],
    message: 'dateOrder',
  });

export const contactEnquirySchema = z.object({
  kind: z.literal('CONTACT'),
  ...base,
  subject: z.string().trim().min(2, 'required').max(160, 'tooLong'),
  message: z.string().trim().min(5, 'required').max(MAX_MESSAGE, 'tooLong'),
});

export const enquirySchemas = {
  TOUR: tourEnquirySchema,
  HOTEL: hotelEnquirySchema,
  FLIGHT: flightEnquirySchema,
  CONTACT: contactEnquirySchema,
} as const;

export type EnquiryKindKey = keyof typeof enquirySchemas;
export type TourEnquiry = z.infer<typeof tourEnquirySchema>;
export type HotelEnquiry = z.infer<typeof hotelEnquirySchema>;
export type FlightEnquiry = z.infer<typeof flightEnquirySchema>;
export type ContactEnquiry = z.infer<typeof contactEnquirySchema>;
export type AnyEnquiry = TourEnquiry | HotelEnquiry | FlightEnquiry | ContactEnquiry;

/** Every message a schema above can produce; anything else (a missing or wrongly typed field) reads as "required". */
const ERROR_KEYS = new Set(['required', 'email', 'phone', 'tooLong', 'min', 'max', 'dateFuture', 'dateOrder', 'consent']);

/** Validates any enquiry by its kind. Returns field errors as i18n keys. */
export function validateEnquiry(
  input: unknown,
): { ok: true; data: AnyEnquiry } | { ok: false; errors: Record<string, string> } {
  const kind = (input as { kind?: unknown } | null)?.kind;
  const schema = typeof kind === 'string' && kind in enquirySchemas ? enquirySchemas[kind as EnquiryKindKey] : null;
  if (!schema) return { ok: false, errors: { kind: 'required' } };
  const result = schema.safeParse(input);
  if (result.success) return { ok: true, data: result.data as AnyEnquiry };
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!errors[key]) errors[key] = ERROR_KEYS.has(issue.message) ? issue.message : 'required';
  }
  return { ok: false, errors };
}

export const newsletterSchema = z.object({
  email: z.string().trim().max(200).pipe(z.email('email')),
  locale: z.enum(LOCALES).default('en'),
  source: z.string().max(40).optional(),
});
