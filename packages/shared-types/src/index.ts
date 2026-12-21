/**
 * Types shared by the API and the web app.
 * Keep this package free of runtime dependencies: it is imported by both
 * a Node server and the browser bundle.
 */

export type Currency = 'USD' | 'ETB' | 'EUR' | 'GBP' | 'AED';
export type Locale = 'en' | 'am' | 'om' | 'ti' | 'ar' | 'fr';

export type ProductType =
  | 'TOUR'
  | 'HOTEL_ROOM'
  | 'VEHICLE'
  | 'EXPERIENCE'
  | 'EVENT_TICKET'
  | 'CUSTOM_ITINERARY';

export type BookingStatus =
  | 'DRAFT'
  | 'PENDING'
  | 'AWAITING_VENDOR'
  | 'CONFIRMED'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED';

export type PaymentProvider = 'STRIPE' | 'PAYPAL' | 'CHAPA' | 'TELEBIRR' | 'BANK_TRANSFER' | 'CASH';

export type PaymentStatus =
  | 'INITIATED'
  | 'PENDING'
  | 'AUTHORIZED'
  | 'SUCCEEDED'
  | 'FAILED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED';

export type RoleKey =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'BOOKING_MANAGER'
  | 'CONTENT_MANAGER'
  | 'FINANCE_MANAGER'
  | 'VENDOR'
  | 'CUSTOMER'
  | 'TOUR_GUIDE';

/** Shape of the JWT access token payload. */
export interface AccessTokenPayload {
  sub: string;
  email: string;
  roles: RoleKey[];
  vendorId?: string;
}

export interface Paginated<T> {
  data: T[];
  meta: {
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
  };
}

export interface MoneyDto {
  amount: string; // decimal as string, never a float
  currency: Currency;
}

export interface DestinationSummaryDto {
  id: string;
  slug: string;
  name: string;
  region: string;
  summary: string;
  coverImageUrl: string | null;
  categories: string[];
  isUnescoSite: boolean;
  recommendedDays: number | null;
  bestSeasonFrom: number | null;
  bestSeasonTo: number | null;
  tourCount?: number;
  latitude: string | null;
  longitude: string | null;
}

export interface TourSummaryDto {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  coverImageUrl: string | null;
  durationDays: number;
  basePrice: string;
  currency: Currency;
  difficulty: string;
  ratingAverage: string | null;
  ratingCount: number;
  nextDeparture?: {
    id: string;
    startDate: string;
    seatsAvailable: number;
    price: string;
  } | null;
}

export interface TourDepartureDto {
  id: string;
  startDate: string;
  endDate: string;
  seatsTotal: number;
  seatsAvailable: number;
  price: string;
  status: string;
  isFestival: boolean;
}

export interface BookingQuoteLineDto {
  label: string;
  amount: string;
}

export interface BookingQuoteDto {
  currency: Currency;
  lines: BookingQuoteLineDto[];
  subtotal: string;
  discountTotal: string;
  taxTotal: string;
  grandTotal: string;
  depositAmount: string;
  balanceDueAt: string | null;
}

export interface BookingDto {
  id: string;
  reference: string;
  status: BookingStatus;
  currency: Currency;
  subtotal: string;
  discountTotal: string;
  taxTotal: string;
  grandTotal: string;
  amountPaid: string;
  depositAmount: string | null;
  balanceDueAt: string | null;
  holdExpiresAt: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productType: ProductType;
    title: string;
    startDate: string | null;
    endDate: string | null;
    adults: number;
    children: number;
    quantity: number;
    unitPrice: string;
    lineTotal: string;
  }>;
}

/** What a payment adapter returns when a checkout is created. */
export interface CheckoutSessionDto {
  paymentId: string;
  provider: PaymentProvider;
  /** Where to send the customer. Null for providers that settle server side. */
  checkoutUrl: string | null;
  providerRef: string;
  expiresAt: string | null;
}

export const SUPPORTED_CURRENCIES: Currency[] = ['USD', 'ETB', 'EUR', 'GBP', 'AED'];
export const SUPPORTED_LOCALES: Locale[] = ['en', 'am', 'om', 'ti', 'ar', 'fr'];

/** Booking reference: SV- plus 6 unambiguous characters. */
export const BOOKING_REFERENCE_PATTERN = /^SV-[0-9A-HJ-NP-Z]{6}$/;
