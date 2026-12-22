import { Injectable, NotFoundException } from '@nestjs/common';
import { DEFAULT_SETTINGS, readingMinutes } from '@selam/content';
import type { AppLocale } from '@selam/content/locales';
import type {
  DestinationView,
  FaqView,
  GalleryView,
  PostView,
  SiteSettings,
  TestimonialView,
  TourView,
} from '@selam/content/types';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { num, resolveText, str } from './localize';

const DESTINATION_FIELDS = ['name', 'region', 'tagline', 'summary', 'guide', 'travelTips', 'bestSeasonNote', 'attractions', 'seoTitle', 'seoDescription'] as const;
const TOUR_FIELDS = ['title', 'summary', 'description', 'departureLocation', 'arrivalLocation', 'accommodation', 'transport', 'itinerary', 'included', 'excluded', 'cancellationPolicy', 'seoTitle', 'seoDescription'] as const;
const POST_FIELDS = ['title', 'excerpt', 'body', 'seoTitle', 'seoDescription'] as const;

const tourInclude = {
  itinerary: { orderBy: { dayNumber: 'asc' }, include: { destination: { select: { slug: true } } } },
  images: { orderBy: { position: 'asc' } },
} satisfies Prisma.TourInclude;
type TourRow = Prisma.TourGetPayload<{ include: typeof tourInclude }>;

const destinationInclude = { images: { orderBy: { position: 'asc' } } } satisfies Prisma.DestinationInclude;
type DestinationRow = Prisma.DestinationGetPayload<{ include: typeof destinationInclude }>;

/**
 * Public, already-localized content. Only PUBLISHED records are returned, and
 * the shapes are exactly the view types the web app renders.
 */
@Injectable()
export class ContentService {
  constructor(private readonly prisma: PrismaService) {}

  // --- Destinations -------------------------------------------------------

  async destinations(locale: AppLocale): Promise<DestinationView[]> {
    const rows = await this.prisma.destination.findMany({
      where: { state: 'PUBLISHED', deletedAt: null },
      include: destinationInclude,
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'asc' }],
    });
    return rows.map((row) => this.destinationView(row, locale));
  }

  async destination(locale: AppLocale, slug: string): Promise<DestinationView> {
    const row = await this.prisma.destination.findFirst({
      where: { slug, state: 'PUBLISHED', deletedAt: null },
      include: destinationInclude,
    });
    if (!row) throw new NotFoundException('Destination not found');
    return this.destinationView(row, locale);
  }

  private destinationView(row: DestinationRow, locale: AppLocale): DestinationView {
    const { text, fallback } = resolveText(row.translations, locale, DESTINATION_FIELDS, {
      name: row.name,
      region: row.region,
      summary: row.summary,
      guide: row.guide,
      travelTips: row.travelTips,
      bestSeasonNote: row.bestSeasonNote,
      seoTitle: row.seoTitle,
      seoDescription: row.seoDescription,
    });
    const attractions = Array.isArray(text.attractions) ? (text.attractions as Array<{ name: string; description: string }>) : [];
    return {
      slug: row.slug,
      name: str(text.name),
      region: str(text.region),
      tagline: str(text.tagline),
      summary: str(text.summary),
      guide: str(text.guide),
      travelTips: str(text.travelTips),
      bestSeasonNote: str(text.bestSeasonNote),
      attractions,
      image: row.coverImageUrl,
      gallery: row.images.map((image) => image.url),
      videoUrl: row.videoUrl,
      latitude: num(row.latitude),
      longitude: num(row.longitude),
      categories: row.categories as DestinationView['categories'],
      bestSeasonFrom: row.bestSeasonFrom,
      bestSeasonTo: row.bestSeasonTo,
      recommendedDays: row.recommendedDays,
      altitudeMeters: row.altitudeMeters,
      isUnescoSite: row.isUnescoSite,
      isFeatured: row.isFeatured,
      difficulty: row.difficulty,
      seoTitle: (text.seoTitle as string | null) ?? null,
      seoDescription: (text.seoDescription as string | null) ?? null,
      fallback,
    };
  }

  // --- Tours -------------------------------------------------------------

  async tours(locale: AppLocale): Promise<TourView[]> {
    const [rows, labels] = await Promise.all([
      this.prisma.tour.findMany({
        where: { state: 'PUBLISHED', deletedAt: null },
        include: tourInclude,
        orderBy: [{ isFeatured: 'desc' }, { createdAt: 'asc' }],
      }),
      this.contentSetting(locale),
    ]);
    return rows.map((row) => this.tourView(row, locale, labels));
  }

  async tour(locale: AppLocale, slug: string): Promise<TourView> {
    const [row, labels] = await Promise.all([
      this.prisma.tour.findFirst({ where: { slug, state: 'PUBLISHED', deletedAt: null }, include: tourInclude }),
      this.contentSetting(locale),
    ]);
    if (!row) throw new NotFoundException('Tour not found');
    return this.tourView(row, locale, labels);
  }

  /** Inclusion labels and the default cancellation policy, per language. */
  private async contentSetting(locale: AppLocale) {
    const rows = await this.prisma.setting.findMany({
      where: { key: { in: ['content.inclusions', 'content.cancellationPolicy'] } },
    });
    const get = (key: string) => (rows.find((row) => row.key === key)?.value ?? {}) as Record<string, unknown>;
    const inclusions = get('content.inclusions');
    const policies = get('content.cancellationPolicy');
    return {
      inclusions: { ...((inclusions.en as Record<string, string>) ?? {}), ...((inclusions[locale] as Record<string, string>) ?? {}) },
      cancellationPolicy: (policies[locale] as string) || (policies.en as string) || '',
    };
  }

  private tourView(row: TourRow, locale: AppLocale, labels: { inclusions: Record<string, string>; cancellationPolicy: string }): TourView {
    const { text, fallback } = resolveText(row.translations, locale, TOUR_FIELDS, {
      title: row.title,
      summary: row.summary,
      description: row.description,
      departureLocation: row.departureLocation,
      arrivalLocation: row.arrivalLocation,
      accommodation: row.accommodationNote,
      transport: row.transportNote,
      seoTitle: row.seoTitle,
      seoDescription: row.seoDescription,
    });
    const dayText = (Array.isArray(text.itinerary) ? text.itinerary : []) as Array<{ title?: string; description?: string }>;
    // Inclusions are stored as keys and labelled per language; free text an
    // editor typed in English is shown as written.
    const label = (key: string) => labels.inclusions[key] ?? key;
    const list = (override: unknown, keys: string[]) =>
      Array.isArray(override) && override.length ? (override as string[]) : keys.map(label);
    return {
      slug: row.slug,
      title: str(text.title),
      summary: str(text.summary),
      description: str(text.description),
      category: row.category as TourView['category'],
      difficulty: row.difficulty,
      durationDays: row.durationDays,
      price: row.basePrice.toString(),
      childPrice: row.childPrice?.toString() ?? null,
      singleSupplement: row.singleSupplement?.toString() ?? null,
      currency: row.currency,
      maxTravellers: row.maxParticipants,
      image: row.coverImageUrl,
      gallery: row.images.map((image) => image.url),
      videoUrl: row.videoUrl,
      route: row.route,
      departureLocation: str(text.departureLocation),
      arrivalLocation: str(text.arrivalLocation),
      accommodation: str(text.accommodation),
      transport: str(text.transport),
      cancellationPolicy: str(text.cancellationPolicy) || labels.cancellationPolicy || row.cancellationPolicy,
      included: list(text.included, row.included),
      excluded: list(text.excluded, row.excluded),
      itinerary: row.itinerary.map((day, index) => ({
        day: day.dayNumber,
        title: dayText[index]?.title || day.title,
        description: dayText[index]?.description || day.description,
        destination: day.destination?.slug ?? null,
      })),
      rating: row.ratingCount > 0 && row.ratingAverage ? { average: Number(row.ratingAverage), count: row.ratingCount } : null,
      isFeatured: row.isFeatured,
      seoTitle: (text.seoTitle as string | null) ?? null,
      seoDescription: (text.seoDescription as string | null) ?? null,
      fallback: fallback || dayText.length < row.itinerary.length,
    };
  }

  // --- Blog --------------------------------------------------------------

  async posts(locale: AppLocale): Promise<PostView[]> {
    const rows = await this.prisma.blogPost.findMany({
      where: { state: 'PUBLISHED', publishedAt: { lte: new Date() } },
      orderBy: { publishedAt: 'desc' },
    });
    return rows.map((row) => this.postView(row, locale));
  }

  async post(locale: AppLocale, slug: string): Promise<PostView> {
    const row = await this.prisma.blogPost.findFirst({ where: { slug, state: 'PUBLISHED', publishedAt: { lte: new Date() } } });
    if (!row) throw new NotFoundException('Post not found');
    return this.postView(row, locale);
  }

  private postView(row: Prisma.BlogPostGetPayload<object>, locale: AppLocale): PostView {
    const { text, fallback } = resolveText(row.translations, locale, POST_FIELDS, {
      title: row.title,
      excerpt: row.excerpt,
      body: row.body,
      seoTitle: row.seoTitle,
      seoDescription: row.seoDescription,
    });
    const body = str(text.body);
    return {
      slug: row.slug,
      title: str(text.title),
      excerpt: str(text.excerpt),
      body,
      category: row.category,
      tags: row.tags,
      image: row.coverImageUrl,
      publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
      readingMinutes: readingMinutes(body),
      isFeatured: row.isFeatured,
      seoTitle: (text.seoTitle as string | null) ?? null,
      seoDescription: (text.seoDescription as string | null) ?? null,
      fallback,
    };
  }

  // --- FAQ, gallery, testimonials, settings --------------------------------

  async faqs(locale: AppLocale): Promise<FaqView[]> {
    const rows = await this.prisma.faq.findMany({ where: { state: 'PUBLISHED' }, orderBy: { position: 'asc' } });
    return rows.map((row) => {
      const { text, fallback } = resolveText(row.translations, locale, ['question', 'answer'], row);
      return { id: row.id, category: row.category, question: str(text.question), answer: str(text.answer), fallback };
    });
  }

  async gallery(locale: AppLocale): Promise<GalleryView[]> {
    const rows = await this.prisma.galleryItem.findMany({
      where: { state: 'PUBLISHED' },
      orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
    });
    return rows.map((row) => {
      const { text } = resolveText(row.translations, locale, ['title', 'alt'], row);
      return {
        id: row.id,
        kind: row.kind === 'VIDEO' ? 'VIDEO' : 'IMAGE',
        category: row.category,
        url: row.url,
        posterUrl: row.posterUrl,
        title: str(text.title),
        alt: str(text.alt),
        width: row.width,
        height: row.height,
        credit: row.credit,
      };
    });
  }

  /**
   * Only published testimonials whose author gave consent. A quote with no
   * translation is shown in the customer's own words and flagged, never
   * machine-rewritten.
   */
  async testimonials(locale: AppLocale): Promise<TestimonialView[]> {
    const rows = await this.prisma.testimonial.findMany({
      where: { state: 'PUBLISHED', consentGiven: true },
      orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
      include: { tour: { select: { slug: true, title: true, translations: true } } },
    });
    return rows.map((row) => {
      const translations = (row.translations ?? {}) as Record<string, { quote?: string } | undefined>;
      const quote = translations[locale]?.quote;
      const tourTitle = row.tour ? resolveText(row.tour.translations, locale, ['title'], { title: row.tour.title }).text.title : null;
      return {
        id: row.id,
        name: row.customerName,
        country: row.country,
        photoUrl: row.photoUrl,
        rating: row.rating,
        quote: quote || row.quote,
        tour: row.tour ? { slug: row.tour.slug, title: str(tourTitle) } : null,
        verified: row.verifiedBooking,
        fallback: !quote,
      };
    });
  }

  async settings(): Promise<SiteSettings> {
    const row = await this.prisma.setting.findUnique({ where: { key: 'site' } });
    const stored = (row?.value ?? {}) as Partial<SiteSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      addressTranslations: stored.addressTranslations ?? { ...DEFAULT_SETTINGS.addressTranslations },
      social: { ...DEFAULT_SETTINGS.social, ...(stored.social ?? {}) } };
  }
}
