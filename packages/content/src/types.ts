/**
 * Content shapes.
 *
 * Two layers: the catalog holds everything that does not depend on language
 * (coordinates, prices, images), and one text file per locale holds every
 * word. The text type is keyed by the catalog's slugs, so a locale file that
 * misses a destination, a tour day or a FAQ fails the type check.
 */
import type { AppLocale } from './locales';

export type DestinationCategory =
  | 'HISTORICAL'
  | 'MOUNTAINS'
  | 'NATIONAL_PARK'
  | 'WILDLIFE'
  | 'LAKES'
  | 'WATERFALLS'
  | 'CULTURAL'
  | 'RELIGIOUS_HERITAGE'
  | 'ADVENTURE'
  | 'FAMILY'
  | 'PHOTOGRAPHY';

export type TourCategory =
  | 'ADVENTURE'
  | 'CULTURAL'
  | 'HISTORICAL'
  | 'WILDLIFE_SAFARI'
  | 'HIKING_TREKKING'
  | 'LUXURY'
  | 'FAMILY'
  | 'PHOTOGRAPHY'
  | 'RELIGIOUS'
  | 'FOOD_COFFEE';

export const TOUR_CATEGORIES: TourCategory[] = [
  'ADVENTURE',
  'CULTURAL',
  'HISTORICAL',
  'WILDLIFE_SAFARI',
  'HIKING_TREKKING',
  'LUXURY',
  'FAMILY',
  'PHOTOGRAPHY',
  'RELIGIOUS',
  'FOOD_COFFEE',
];

export const DESTINATION_CATEGORIES: DestinationCategory[] = [
  'HISTORICAL',
  'RELIGIOUS_HERITAGE',
  'MOUNTAINS',
  'NATIONAL_PARK',
  'WILDLIFE',
  'LAKES',
  'CULTURAL',
  'ADVENTURE',
];

export type Difficulty = 'EASY' | 'MODERATE' | 'CHALLENGING' | 'DEMANDING';

export type GalleryCategory =
  | 'NATURE'
  | 'CULTURE'
  | 'ADVENTURE'
  | 'HISTORICAL'
  | 'WILDLIFE'
  | 'FOOD'
  | 'FESTIVALS';

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'NATURE',
  'CULTURE',
  'ADVENTURE',
  'HISTORICAL',
  'WILDLIFE',
  'FOOD',
  'FESTIVALS',
];

export type InclusionKey =
  | 'guide'
  | 'transport'
  | 'accommodation'
  | 'mealsFull'
  | 'mealsBreakfast'
  | 'entranceFees'
  | 'domesticFlights'
  | 'scout'
  | 'camping'
  | 'water'
  | 'coffeeTastings'
  | 'festivalAccess'
  | 'airportTransfers'
  | 'internationalFlights'
  | 'visa'
  | 'insurance'
  | 'tips'
  | 'drinks'
  | 'personalExpenses'
  | 'cameraFees';

// ---------------------------------------------------------------------------
// Catalog: language independent
// ---------------------------------------------------------------------------

export interface DestinationEntry {
  slug: string;
  latitude: number;
  longitude: number;
  categories: DestinationCategory[];
  image: string;
  gallery: string[];
  bestSeasonFrom: number | null;
  bestSeasonTo: number | null;
  recommendedDays: number;
  altitudeMeters: number | null;
  isUnescoSite: boolean;
  isFeatured: boolean;
  difficulty: Difficulty;
}

export interface TourEntry {
  slug: string;
  category: TourCategory;
  difficulty: Difficulty;
  durationDays: number;
  price: number;
  childPrice: number | null;
  singleSupplement: number | null;
  currency: 'USD';
  maxTravellers: number;
  image: string;
  gallery: string[];
  /** Destinations visited, in order. Drives the route on the map. */
  route: string[];
  /** Destination of each itinerary day, by index. null for travel days. */
  days: Array<string | null>;
  included: InclusionKey[];
  excluded: InclusionKey[];
  isFeatured: boolean;
}

export interface PostEntry {
  slug: string;
  category: 'travel-guide' | 'culture' | 'adventure' | 'food';
  image: string;
  publishedAt: string;
  isFeatured: boolean;
  tags: string[];
  destinations: string[];
}

export interface GalleryEntry {
  id: string;
  kind: 'IMAGE' | 'VIDEO';
  category: GalleryCategory;
  url: string;
  posterUrl?: string;
  width: number;
  height: number;
  /** Photographer or source, and licence: shown with the image. */
  credit?: string;
}

export interface FaqEntry {
  id: string;
  category: 'planning' | 'booking' | 'travel';
}

// ---------------------------------------------------------------------------
// Text: one per locale
// ---------------------------------------------------------------------------

export interface DestinationText {
  name: string;
  region: string;
  tagline: string;
  summary: string;
  /** Paragraphs separated by a blank line. */
  guide: string;
  travelTips: string;
  bestSeasonNote: string;
  attractions: Array<{ name: string; description: string }>;
}

export interface TourText {
  title: string;
  summary: string;
  description: string;
  departureLocation: string;
  arrivalLocation: string;
  accommodation: string;
  transport: string;
  /** One entry per day, same length as the catalog's days. */
  itinerary: Array<{ title: string; description: string }>;
}

export interface PostText {
  title: string;
  excerpt: string;
  /** Paragraphs separated by a blank line; a line starting "## " is a heading. */
  body: string;
}

export interface FaqText {
  question: string;
  answer: string;
}

export interface GalleryText {
  title: string;
  alt: string;
}

export interface ContentText<
  D extends string = string,
  T extends string = string,
  P extends string = string,
  F extends string = string,
  G extends string = string,
> {
  destinations: Record<D, DestinationText>;
  tours: Record<T, TourText>;
  posts: Record<P, PostText>;
  faqs: Record<F, FaqText>;
  gallery: Record<G, GalleryText>;
  inclusions: Record<InclusionKey, string>;
  cancellationPolicy: string;
}

// ---------------------------------------------------------------------------
// Views: what a page renders, already resolved for one locale. The API returns
// exactly these shapes, so the site renders the same either way.
// ---------------------------------------------------------------------------

export interface DestinationView {
  slug: string;
  name: string;
  region: string;
  tagline: string;
  summary: string;
  guide: string;
  travelTips: string;
  bestSeasonNote: string;
  attractions: Array<{ name: string; description: string }>;
  image: string | null;
  gallery: string[];
  videoUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  categories: DestinationCategory[];
  bestSeasonFrom: number | null;
  bestSeasonTo: number | null;
  recommendedDays: number | null;
  altitudeMeters: number | null;
  isUnescoSite: boolean;
  isFeatured: boolean;
  difficulty: Difficulty | null;
  seoTitle: string | null;
  seoDescription: string | null;
  /** True when some text was not available in the requested language. */
  fallback: boolean;
}

export interface TourView {
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: TourCategory;
  difficulty: Difficulty;
  durationDays: number;
  price: string;
  childPrice: string | null;
  singleSupplement: string | null;
  currency: string;
  maxTravellers: number | null;
  image: string | null;
  gallery: string[];
  videoUrl: string | null;
  route: string[];
  departureLocation: string;
  arrivalLocation: string;
  accommodation: string;
  transport: string;
  cancellationPolicy: string;
  included: string[];
  excluded: string[];
  itinerary: Array<{ day: number; title: string; description: string; destination: string | null }>;
  /** Only real reviews: null until the tour has any. */
  rating: { average: number; count: number } | null;
  isFeatured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  fallback: boolean;
}

export interface PostView {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  tags: string[];
  image: string | null;
  publishedAt: string;
  readingMinutes: number;
  isFeatured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  fallback: boolean;
}

export interface FaqView {
  id: string;
  category: string;
  question: string;
  answer: string;
  fallback: boolean;
}

export interface GalleryView {
  id: string;
  kind: 'IMAGE' | 'VIDEO';
  category: GalleryCategory;
  url: string;
  posterUrl: string | null;
  title: string;
  alt: string;
  width: number | null;
  height: number | null;
  credit: string | null;
}

export interface TestimonialView {
  id: string;
  name: string;
  country: string | null;
  photoUrl: string | null;
  rating: number;
  quote: string;
  tour: { slug: string; title: string } | null;
  verified: boolean;
  fallback: boolean;
}

export interface SiteSettings {
  whatsappNumber: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  /** English address; the translations below are shown in the other languages. */
  address: string | null;
  addressTranslations: Partial<Record<AppLocale, string>>;
  heroVideoUrl: string | null;
  heroVideoMobileUrl: string | null;
  heroPosterUrl: string | null;
  /** Google Maps link for the office, opened from the address. */
  mapUrl: string | null;
  /** What the embedded map shows: "lat,lng" or a place name. */
  mapQuery: string | null;
  social: Partial<Record<'instagram' | 'facebook' | 'x' | 'youtube' | 'tiktok', string>>;
}

export type Localized<T> = Record<AppLocale, T>;
