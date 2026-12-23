import { LOCALES } from '@selam/content/locales';
import { z } from 'zod';

/**
 * Admin payloads. Every public text field is stored per language in
 * `translations`; English is required, the other languages may be partial and
 * are published independently (a missing field falls back to English and the
 * page is flagged as not fully translated).
 */

// Strip control characters other than newline and tab; text is always
// rendered as text (never HTML), so this is hygiene, not the XSS defence.
// eslint-disable-next-line no-control-regex -- stripping control characters is the point
const clean = (value: string) => value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
const text = (max: number) => z.string().max(max).transform(clean);
const opt = (max: number) => text(max).optional();
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens').max(120);
// Site-relative paths (/media/…, /api/media/…) or https URLs only.
const url = z
  .string()
  .max(600)
  .refine((value) => value === '' || /^\/(?!\/)[\w\-./%]*$/.test(value) || /^https:\/\/[^\s<>"]+$/.test(value), 'Use a /path or https:// URL');
const nullableUrl = url.nullable().optional().transform((value) => (value ? value : null));
const state = z.enum(['DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'ARCHIVED']);

function translations<T extends z.ZodRawShape>(shape: T, required: (keyof T)[]) {
  const partial = z.object(shape).partial();
  const english = z.object(shape).partial().required(Object.fromEntries(required.map((key) => [key, true])) as never);
  return z
    .object(Object.fromEntries(LOCALES.map((locale) => [locale, locale === 'en' ? english : partial.optional()])) as unknown as Record<
      (typeof LOCALES)[number],
      typeof partial
    >)
    .strict();
}

const seo = { seoTitle: opt(120), seoDescription: opt(300) };

export const destinationSchema = z.object({
  slug,
  state,
  isFeatured: z.boolean().default(false),
  isUnescoSite: z.boolean().default(false),
  coverImageUrl: nullableUrl,
  videoUrl: nullableUrl,
  gallery: z.array(url).max(40).default([]),
  latitude: z.number().min(-90).max(90).nullable(),
  longitude: z.number().min(-180).max(180).nullable(),
  categories: z.array(z.enum(['HISTORICAL', 'MOUNTAINS', 'NATIONAL_PARK', 'WILDLIFE', 'LAKES', 'WATERFALLS', 'CULTURAL', 'RELIGIOUS_HERITAGE', 'ADVENTURE', 'FAMILY', 'PHOTOGRAPHY'])).max(11),
  bestSeasonFrom: z.number().int().min(1).max(12).nullable(),
  bestSeasonTo: z.number().int().min(1).max(12).nullable(),
  recommendedDays: z.number().int().min(1).max(60).nullable(),
  altitudeMeters: z.number().int().min(-500).max(6000).nullable(),
  difficulty: z.enum(['EASY', 'MODERATE', 'CHALLENGING', 'DEMANDING']).nullable(),
  translations: translations(
    {
      name: text(120),
      region: text(120),
      tagline: text(200),
      summary: text(600),
      guide: text(20_000),
      travelTips: text(4000),
      bestSeasonNote: text(600),
      attractions: z.array(z.object({ name: text(160), description: text(1200) })).max(30),
      ...seo,
    },
    ['name', 'region', 'summary'],
  ),
});

export const tourSchema = z.object({
  slug,
  state,
  isFeatured: z.boolean().default(false),
  category: z.enum(['ADVENTURE', 'CULTURAL', 'HISTORICAL', 'WILDLIFE_SAFARI', 'HIKING_TREKKING', 'LUXURY', 'FAMILY', 'PHOTOGRAPHY', 'RELIGIOUS', 'FOOD_COFFEE']),
  difficulty: z.enum(['EASY', 'MODERATE', 'CHALLENGING', 'DEMANDING']),
  durationDays: z.number().int().min(1).max(60),
  price: z.number().min(0).max(1_000_000),
  childPrice: z.number().min(0).max(1_000_000).nullable(),
  singleSupplement: z.number().min(0).max(1_000_000).nullable(),
  currency: z.enum(['USD', 'ETB', 'EUR', 'GBP']).default('USD'),
  maxTravellers: z.number().int().min(1).max(200),
  coverImageUrl: nullableUrl,
  videoUrl: nullableUrl,
  gallery: z.array(url).max(40).default([]),
  /** Destination slugs in visiting order. */
  route: z.array(slug).max(30).default([]),
  /** Destination slug for each itinerary day (null for travel days). Its length is the number of days. */
  days: z.array(slug.nullable()).max(60),
  /** Inclusion keys (labelled per language in Settings) or free text. */
  included: z.array(text(200)).max(40).default([]),
  excluded: z.array(text(200)).max(40).default([]),
  translations: translations(
    {
      title: text(160),
      summary: text(600),
      description: text(8000),
      departureLocation: text(120),
      arrivalLocation: text(120),
      accommodation: text(2000),
      transport: text(2000),
      cancellationPolicy: text(4000),
      itinerary: z.array(z.object({ title: text(160), description: text(3000) })).max(60),
      ...seo,
    },
    ['title', 'summary', 'departureLocation', 'arrivalLocation', 'itinerary'],
  ),
});

export const postSchema = z.object({
  slug,
  state,
  isFeatured: z.boolean().default(false),
  category: z.enum(['travel-guide', 'culture', 'adventure', 'food']),
  tags: z.array(text(40)).max(20).default([]),
  coverImageUrl: nullableUrl,
  publishedAt: z.iso.datetime().nullable().optional(),
  translations: translations({ title: text(200), excerpt: text(600), body: text(60_000), ...seo }, ['title', 'body']),
});

export const faqSchema = z.object({
  category: z.enum(['planning', 'booking', 'travel']),
  position: z.number().int().min(0).max(10_000).default(0),
  state,
  translations: translations({ question: text(300), answer: text(4000) }, ['question', 'answer']),
});

export const gallerySchema = z.object({
  kind: z.enum(['IMAGE', 'VIDEO']),
  category: z.enum(['NATURE', 'CULTURE', 'ADVENTURE', 'HISTORICAL', 'WILDLIFE', 'FOOD', 'FESTIVALS']),
  url,
  posterUrl: nullableUrl,
  credit: opt(200),
  width: z.number().int().min(1).max(20_000).nullable().optional(),
  height: z.number().int().min(1).max(20_000).nullable().optional(),
  position: z.number().int().min(0).max(10_000).default(0),
  state,
  translations: translations({ title: text(160), alt: text(300) }, ['title', 'alt']),
});

export const testimonialSchema = z
  .object({
    customerName: text(120).pipe(z.string().min(2)),
    country: opt(80),
    photoUrl: nullableUrl,
    rating: z.number().int().min(1).max(5),
    /** The customer's words exactly as given, in the language they wrote. */
    quote: text(1500).pipe(z.string().min(10)),
    tourSlug: slug.nullable().optional(),
    verifiedBooking: z.boolean().default(false),
    consentGiven: z.boolean(),
    state,
    position: z.number().int().min(0).max(10_000).default(0),
    /** Human translations of the quote; each language is optional. */
    translations: z.object(Object.fromEntries(LOCALES.map((l) => [l, z.object({ quote: opt(1500) }).optional()]))).strict().default({}),
  })
  .refine((value) => value.state !== 'PUBLISHED' || value.consentGiven, {
    path: ['state'],
    message: 'A testimonial can only be published with the customer’s consent',
  });

const phone = z
  .string()
  .max(30)
  .transform((value) => value.replace(/[^\d+]/g, ''))
  .refine((value) => value === '' || /^\+?\d{8,15}$/.test(value), 'Use the full international number, e.g. +251…');

export const siteSettingsSchema = z.object({
  whatsappNumber: phone.nullable().transform((value) => value || null),
  contactEmail: z.union([z.email(), z.literal('')]).nullable().transform((value) => value || null),
  contactPhone: phone.nullable().transform((value) => value || null),
  address: opt(300).nullable().transform((value) => value || null),
  addressTranslations: z
    .object(Object.fromEntries(LOCALES.filter((l) => l !== 'en').map((l) => [l, opt(300)])))
    .default({})
    .transform((value) => Object.fromEntries(Object.entries(value).filter(([, v]) => v))),
  heroVideoUrl: nullableUrl,
  heroVideoMobileUrl: nullableUrl,
  heroPosterUrl: nullableUrl,
  mapUrl: z
    .union([z.literal(''), z.string().max(500).regex(/^https:\/\/[^\s<>"]+$/, 'Use an https:// link')])
    .nullable()
    .default(null)
    .transform((value) => value || null),
  mapQuery: opt(200).nullable().default(null).transform((value) => value || null),
  social: z
    .object(Object.fromEntries(['instagram', 'facebook', 'x', 'youtube', 'tiktok'].map((key) => [key, z.union([z.literal(''), z.string().regex(/^https:\/\/[^\s<>"]+$/)]).optional()])))
    .default({}),
});

export const contentSettingsSchema = z.object({
  inclusions: z.object(Object.fromEntries(LOCALES.map((l) => [l, z.record(z.string().max(60), text(200)).optional()]))),
  cancellationPolicy: z.object(Object.fromEntries(LOCALES.map((l) => [l, opt(4000)]))),
});

export const enquiryUpdateSchema = z.object({
  status: z.enum(['PENDING', 'CONTACTED', 'CONFIRMED', 'CANCELLED', 'COMPLETED']).optional(),
  adminNotes: opt(5000),
});

export type DestinationInput = z.infer<typeof destinationSchema>;
export type TourInput = z.infer<typeof tourSchema>;
export type PostInput = z.infer<typeof postSchema>;
