import type {
  BookingDto,
  BookingQuoteDto,
  DestinationSummaryDto,
  Paginated,
  TourSummaryDto,
} from '@selam/shared-types';

const API_URL =
  typeof window === 'undefined'
    ? (process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api')
    : '/api';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions extends RequestInit {
  /** Seconds to cache on the server. 0 means always fresh. */
  revalidate?: number;
  token?: string;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { revalidate, token, headers, ...init } = options;

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    ...(revalidate === undefined
      ? { cache: 'no-store' as RequestCache }
      : { next: { revalidate } }),
  });

  if (!response.ok) {
    let message = `Request failed with ${response.status}`;
    try {
      const body = (await response.json()) as { message?: string | string[] };
      if (body.message) message = Array.isArray(body.message) ? body.message[0] : body.message;
    } catch {
      // keep the status line
    }
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  destinations: {
    list: (params: Record<string, string | number | boolean | undefined> = {}) =>
      request<Paginated<DestinationSummaryDto>>(`/destinations${toQuery(params)}`, {
        revalidate: 300,
      }),
    get: (slug: string) => request<DestinationDetail>(`/destinations/${slug}`, { revalidate: 300 }),
    map: () => request<MapMarker[]>('/destinations/map', { revalidate: 600 }),
  },
  tours: {
    list: (params: Record<string, string | number | boolean | undefined> = {}) =>
      request<Paginated<TourSummaryDto>>(`/tours${toQuery(params)}`, { revalidate: 60 }),
    get: (slug: string) => request<TourDetail>(`/tours/${slug}`, { revalidate: 60 }),
    calendar: (slug: string, year: number, month: number) =>
      request<DepartureSummary[]>(`/tours/${slug}/calendar/${year}/${month}`, { revalidate: 60 }),
  },
  events: {
    list: () => request<Paginated<EventSummary>>('/events?perPage=6', { revalidate: 300 }),
  },
  experiences: {
    list: () => request<Paginated<ExperienceSummary>>('/experiences?perPage=8', { revalidate: 300 }),
  },
  bookings: {
    quote: (body: unknown, token: string) =>
      request<BookingQuoteDto>('/bookings/quote', {
        method: 'POST',
        body: JSON.stringify(body),
        token,
      }),
    create: (body: unknown, token: string) =>
      request<BookingDto>('/bookings', { method: 'POST', body: JSON.stringify(body), token }),
    get: (reference: string, token: string) =>
      request<BookingDto>(`/bookings/${reference}`, { token }),
    mine: (token: string) => request<Paginated<BookingDto>>('/bookings', { token }),
  },
  payments: {
    providers: (country = 'ET') =>
      request<{ providers: string[] }>(`/payments/providers?country=${country}`, {
        revalidate: 600,
      }),
    checkout: (reference: string, body: unknown, token: string) =>
      request<{ checkoutUrl: string | null; paymentId: string }>(
        `/payments/bookings/${reference}/checkout`,
        { method: 'POST', body: JSON.stringify(body), token },
      ),
  },
  assistant: {
    itinerary: (body: unknown) =>
      request<AssistantPlan>('/assistant/itinerary', { method: 'POST', body: JSON.stringify(body) }),
  },
  auth: {
    login: (email: string, password: string) =>
      request<{ accessToken: string; refreshToken: string; expiresIn: number }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    register: (body: unknown) =>
      request<{ accessToken: string; refreshToken: string; expiresIn: number }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    me: (token: string) => request<AccountSummary>('/auth/me', { token }),
  },
};

function toQuery(params: Record<string, string | number | boolean | undefined>): string {
  const entries = Object.entries(params).filter(([, value]) => value !== undefined && value !== '');
  if (entries.length === 0) return '';
  return `?${entries.map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`).join('&')}`;
}

// ---------------------------------------------------------------------------
// Response shapes the web app uses. The API is the source of truth; these are
// the slices this front end reads.
// ---------------------------------------------------------------------------

export interface MapMarker {
  id: string;
  slug: string;
  name: string;
  region: string;
  latitude: string;
  longitude: string;
  categories: string[];
  isUnescoSite: boolean;
  coverImageUrl: string | null;
}

export interface DestinationDetail extends DestinationSummaryDto {
  guide: string | null;
  travelTips: string | null;
  altitudeMeters: number | null;
  difficulty: string | null;
  estimatedDailyBudget: string | null;
  attractions: Array<{ id: string; name: string; description: string | null }>;
  tours: TourSummaryDto[];
  hotels: Array<{ id: string; slug: string; name: string; starRating: number | null }>;
  experiences: Array<{
    id: string;
    slug: string;
    title: string;
    durationHours: string;
    pricePerPerson: string;
  }>;
}

export interface DepartureSummary {
  id: string;
  startDate: string;
  endDate?: string;
  seatsAvailable: number;
  price: string;
  isFestival?: boolean;
  status?: string;
}

export interface TourDetail extends TourSummaryDto {
  description: string | null;
  durationNights: number;
  departureLocation: string;
  arrivalLocation: string;
  minParticipants: number;
  maxParticipants: number;
  included: string[];
  excluded: string[];
  cancellationPolicy: string;
  childPrice: string | null;
  itinerary: Array<{
    id: string;
    dayNumber: number;
    title: string;
    description: string;
    destination: { name: string; slug: string } | null;
  }>;
  destinations: Array<{ id: string; name: string; slug: string; region: string }>;
  vendor: { id: string; businessName: string; slug: string; verifiedAt: string | null };
  departures: DepartureSummary[];
  reviews: Array<{
    id: string;
    rating: number;
    title: string | null;
    body: string;
    createdAt: string;
    user: { profile: { firstName: string } | null };
  }>;
}

export interface EventSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  startsAt: string;
  venue: string | null;
  tickets: Array<{ id: string; name: string; price: string; remaining: number }>;
}

export interface ExperienceSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  durationHours: string;
  pricePerPerson: string;
  currency: string;
}

export interface AssistantPlan {
  days: Array<{ day: number; destination: string; note: string }>;
  recommendedTours: Array<{
    slug: string;
    title: string;
    durationDays: number;
    departures: Array<{ startDate: string; seatsAvailable: number; price: string }>;
  }>;
  estimate: { currency: string; tours: string; perPerson: string | null; note: string };
  narrative: string | null;
  disclaimer: string;
}

export interface AccountSummary {
  id: string;
  email: string;
  profile: { firstName: string; lastName: string; currency: string } | null;
  roles: Array<{ key: string; name: string }>;
}
