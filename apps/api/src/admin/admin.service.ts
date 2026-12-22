import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { LOCALES } from '@selam/content/locales';
import { DEFAULT_SETTINGS } from '@selam/content';
import { Prisma, type EnquiryKind, type EnquiryStatus } from '@prisma/client';
import type { z } from 'zod';
import { AuditService } from '../common/audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { RevalidateService } from './revalidate.service';
import type {
  contentSettingsSchema,
  DestinationInput,
  enquiryUpdateSchema,
  faqSchema,
  gallerySchema,
  PostInput,
  siteSettingsSchema,
  testimonialSchema,
  TourInput,
} from './schemas';

type Json = Prisma.InputJsonValue;
type Translations = Record<string, Record<string, unknown> | undefined>;

/** Required fields per content type, used for the translation coverage report. */
export const REQUIRED: Record<string, string[]> = {
  destination: ['name', 'region', 'tagline', 'summary', 'guide'],
  tour: ['title', 'summary', 'description', 'itinerary'],
  post: ['title', 'excerpt', 'body'],
  faq: ['question', 'answer'],
  gallery: ['title', 'alt'],
};

function complete(translations: unknown, locale: string, fields: string[]): boolean {
  const text = ((translations ?? {}) as Translations)[locale];
  if (!text) return false;
  return fields.every((field) => {
    const value = text[field];
    return typeof value === 'string' ? value.trim().length > 0 : Array.isArray(value) ? value.length > 0 : value != null;
  });
}

const coverage = (translations: unknown, kind: string) =>
  Object.fromEntries(LOCALES.map((locale) => [locale, complete(translations, locale, REQUIRED[kind] ?? [])]));

const en = (input: { translations: Record<string, unknown> }) => input.translations.en as Record<string, string | undefined>;

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly revalidate: RevalidateService,
  ) {}

  private async changed(actorId: string, action: string, entityType: string, entityId: string, after?: unknown, before?: unknown) {
    await this.audit.record({ actorId, action, entityType, entityId, after, before });
    void this.revalidate.content();
  }

  // --- Overview -------------------------------------------------------------

  async overview() {
    const since = new Date(Date.now() - 30 * 86_400_000);
    const [byStatus, byKind, recent, subscribers, destinations, tours, posts, faqs, gallery, testimonials, latest] = await Promise.all([
      this.prisma.enquiry.groupBy({ by: ['status'], _count: true }),
      this.prisma.enquiry.groupBy({ by: ['kind'], _count: true, where: { createdAt: { gte: since } } }),
      this.prisma.enquiry.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true, locale: true } }),
      this.prisma.newsletterSubscriber.count({ where: { unsubscribedAt: null } }),
      this.prisma.destination.findMany({ where: { deletedAt: null }, select: { translations: true, state: true } }),
      this.prisma.tour.findMany({ where: { deletedAt: null }, select: { translations: true, state: true } }),
      this.prisma.blogPost.findMany({ select: { translations: true, state: true } }),
      this.prisma.faq.findMany({ select: { translations: true, state: true } }),
      this.prisma.galleryItem.findMany({ select: { translations: true, state: true } }),
      this.prisma.testimonial.count({ where: { state: 'PUBLISHED' } }),
      this.prisma.enquiry.findMany({ orderBy: { createdAt: 'desc' }, take: 6, select: { id: true, reference: true, kind: true, status: true, fullName: true, createdAt: true } }),
    ]);

    const days: Record<string, number> = {};
    for (let i = 29; i >= 0; i -= 1) days[new Date(Date.now() - i * 86_400_000).toISOString().slice(0, 10)] = 0;
    const byLocale: Record<string, number> = {};
    for (const row of recent) {
      const day = row.createdAt.toISOString().slice(0, 10);
      if (day in days) days[day] += 1;
      byLocale[row.locale] = (byLocale[row.locale] ?? 0) + 1;
    }

    const groups = { destination: destinations, tour: tours, post: posts, faq: faqs, gallery };
    const translation = Object.fromEntries(
      LOCALES.map((locale) => [
        locale,
        Object.fromEntries(
          Object.entries(groups).map(([kind, rows]) => [kind, { complete: rows.filter((row) => complete(row.translations, locale, REQUIRED[kind])).length, total: rows.length }]),
        ),
      ]),
    );

    return {
      enquiries: {
        byStatus: Object.fromEntries(byStatus.map((row) => [row.status, row._count])),
        last30ByKind: Object.fromEntries(byKind.map((row) => [row.kind, row._count])),
        last30ByLocale: byLocale,
        daily: Object.entries(days).map(([date, count]) => ({ date, count })),
        latest,
      },
      subscribers,
      content: {
        destinations: destinations.length,
        tours: tours.length,
        posts: posts.length,
        faqs: faqs.length,
        gallery: gallery.length,
        publishedTestimonials: testimonials,
      },
      translation,
    };
  }

  // --- Enquiries and customers ------------------------------------------------

  async enquiries(query: { status?: string; kind?: string; q?: string; page?: string }) {
    const page = Math.max(1, Number(query.page) || 1);
    const where: Prisma.EnquiryWhereInput = {
      ...(query.status ? { status: query.status as EnquiryStatus } : {}),
      ...(query.kind ? { kind: query.kind as EnquiryKind } : {}),
      ...(query.q
        ? {
            OR: [
              { reference: { contains: query.q, mode: 'insensitive' } },
              { fullName: { contains: query.q, mode: 'insensitive' } },
              { email: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [total, data] = await Promise.all([
      this.prisma.enquiry.count({ where }),
      this.prisma.enquiry.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * 25,
        take: 25,
        include: { tour: { select: { slug: true, title: true } } },
      }),
    ]);
    return { data, total, page, pages: Math.max(1, Math.ceil(total / 25)) };
  }

  async enquiry(id: string) {
    const row = await this.prisma.enquiry.findUnique({ where: { id }, include: { tour: { select: { slug: true, title: true } } } });
    if (!row) throw new NotFoundException();
    const history = await this.prisma.auditLog.findMany({
      where: { entityType: 'Enquiry', entityId: id },
      orderBy: { createdAt: 'desc' },
      include: { actor: { select: { email: true } } },
    });
    const others = await this.prisma.enquiry.findMany({
      where: { email: row.email, id: { not: id } },
      orderBy: { createdAt: 'desc' },
      select: { id: true, reference: true, kind: true, status: true, createdAt: true },
    });
    return { ...row, history, others };
  }

  async updateEnquiry(id: string, input: z.infer<typeof enquiryUpdateSchema>, actorId: string) {
    const before = await this.prisma.enquiry.findUnique({ where: { id } });
    if (!before) throw new NotFoundException();
    const statusChanged = input.status && input.status !== before.status;
    const row = await this.prisma.enquiry.update({
      where: { id },
      data: {
        ...(input.status ? { status: input.status } : {}),
        ...(input.adminNotes !== undefined ? { adminNotes: input.adminNotes || null } : {}),
        ...(statusChanged ? { statusChangedAt: new Date() } : {}),
      },
    });
    await this.audit.record({
      actorId,
      action: statusChanged ? `enquiry.status.${input.status!.toLowerCase()}` : 'enquiry.notes',
      entityType: 'Enquiry',
      entityId: id,
      before: { status: before.status },
      after: { status: row.status },
    });
    return row;
  }

  async enquiriesCsv() {
    const rows = await this.prisma.enquiry.findMany({ orderBy: { createdAt: 'desc' }, take: 5000, include: { tour: { select: { slug: true } } } });
    const cell = (value: unknown) => {
      const text = value == null ? '' : value instanceof Date ? value.toISOString() : String(value);
      // Neutralise spreadsheet formulas.
      const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const header = ['reference', 'kind', 'status', 'locale', 'createdAt', 'fullName', 'email', 'phone', 'country', 'travellers', 'travelDate', 'tour', 'message'];
    const lines = rows.map((r) =>
      [r.reference, r.kind, r.status, r.locale, r.createdAt, r.fullName, r.email, r.phone, r.country, r.travellers, r.travelDate?.toISOString().slice(0, 10), r.tour?.slug, r.message]
        .map(cell)
        .join(','),
    );
    return [header.join(','), ...lines].join('\n');
  }

  async customers(q?: string) {
    const rows = await this.prisma.enquiry.groupBy({
      by: ['email'],
      where: q ? { OR: [{ email: { contains: q, mode: 'insensitive' } }, { fullName: { contains: q, mode: 'insensitive' } }] } : {},
      _count: true,
      _max: { createdAt: true },
      orderBy: { _max: { createdAt: 'desc' } },
      take: 200,
    });
    const details = await this.prisma.enquiry.findMany({
      where: { email: { in: rows.map((row) => row.email) } },
      orderBy: { createdAt: 'desc' },
      distinct: ['email'],
      select: { email: true, fullName: true, phone: true, country: true, locale: true },
    });
    const subscribers = new Set(
      (await this.prisma.newsletterSubscriber.findMany({ where: { email: { in: rows.map((r) => r.email) }, unsubscribedAt: null }, select: { email: true } })).map((s) => s.email),
    );
    return rows.map((row) => ({
      ...details.find((detail) => detail.email === row.email),
      email: row.email,
      enquiries: row._count,
      lastEnquiryAt: row._max.createdAt,
      subscribed: subscribers.has(row.email),
    }));
  }

  newsletter() {
    return this.prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: 'desc' }, take: 1000 });
  }

  auditLog(page = 1) {
    return this.prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      skip: (Math.max(1, page) - 1) * 50,
      take: 50,
      include: { actor: { select: { email: true } } },
    });
  }

  // --- Destinations -------------------------------------------------------------

  async destinations() {
    const rows = await this.prisma.destination.findMany({
      where: { deletedAt: null },
      orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
      select: { id: true, slug: true, name: true, region: true, state: true, isFeatured: true, coverImageUrl: true, updatedAt: true, translations: true },
    });
    return rows.map(({ translations, ...row }) => ({ ...row, coverage: coverage(translations, 'destination') }));
  }

  async destination(id: string) {
    const row = await this.prisma.destination.findFirst({ where: { id, deletedAt: null }, include: { images: { orderBy: { position: 'asc' } } } });
    if (!row) throw new NotFoundException();
    return {
      id: row.id,
      slug: row.slug,
      state: row.state,
      isFeatured: row.isFeatured,
      isUnescoSite: row.isUnescoSite,
      coverImageUrl: row.coverImageUrl,
      videoUrl: row.videoUrl,
      gallery: row.images.map((image) => image.url),
      latitude: row.latitude === null ? null : Number(row.latitude),
      longitude: row.longitude === null ? null : Number(row.longitude),
      categories: row.categories,
      bestSeasonFrom: row.bestSeasonFrom,
      bestSeasonTo: row.bestSeasonTo,
      recommendedDays: row.recommendedDays,
      altitudeMeters: row.altitudeMeters,
      difficulty: row.difficulty,
      translations: row.translations,
      updatedAt: row.updatedAt,
    };
  }

  async saveDestination(id: string | null, input: DestinationInput, actorId: string) {
    const text = en(input);
    const data = {
      slug: input.slug,
      state: input.state,
      isFeatured: input.isFeatured,
      isUnescoSite: input.isUnescoSite,
      coverImageUrl: input.coverImageUrl,
      videoUrl: input.videoUrl,
      latitude: input.latitude,
      longitude: input.longitude,
      categories: input.categories,
      bestSeasonFrom: input.bestSeasonFrom,
      bestSeasonTo: input.bestSeasonTo,
      recommendedDays: input.recommendedDays,
      altitudeMeters: input.altitudeMeters,
      difficulty: input.difficulty,
      name: text.name!,
      region: text.region!,
      summary: text.summary!,
      guide: text.guide ?? null,
      travelTips: text.travelTips ?? null,
      bestSeasonNote: text.bestSeasonNote ?? null,
      seoTitle: text.seoTitle ?? null,
      seoDescription: text.seoDescription ?? null,
      translations: input.translations as Json,
    };
    const row = await this.prisma.$transaction(async (tx) => {
      const saved = id ? await tx.destination.update({ where: { id }, data }) : await tx.destination.create({ data });
      await tx.destinationImage.deleteMany({ where: { destinationId: saved.id } });
      await tx.destinationImage.createMany({ data: input.gallery.map((url, position) => ({ destinationId: saved.id, url, position })) });
      return saved;
    });
    await this.changed(actorId, id ? 'destination.update' : 'destination.create', 'Destination', row.id, { slug: row.slug, state: row.state });
    return { id: row.id };
  }

  async deleteDestination(id: string, actorId: string) {
    const row = await this.prisma.destination.update({
      where: { id },
      // Free the slug so it can be reused.
      data: { deletedAt: new Date(), state: 'ARCHIVED', slug: `deleted-${Date.now()}-${id.slice(-6)}` },
    });
    await this.changed(actorId, 'destination.delete', 'Destination', id, undefined, { name: row.name });
  }

  // --- Tours -------------------------------------------------------------

  async tours() {
    const rows = await this.prisma.tour.findMany({
      where: { deletedAt: null },
      orderBy: [{ isFeatured: 'desc' }, { title: 'asc' }],
      select: { id: true, slug: true, title: true, category: true, durationDays: true, basePrice: true, currency: true, state: true, isFeatured: true, coverImageUrl: true, updatedAt: true, translations: true },
    });
    return rows.map(({ translations, basePrice, ...row }) => ({ ...row, price: basePrice.toString(), coverage: coverage(translations, 'tour') }));
  }

  async tour(id: string) {
    const row = await this.prisma.tour.findFirst({
      where: { id, deletedAt: null },
      include: {
        images: { orderBy: { position: 'asc' } },
        itinerary: { orderBy: { dayNumber: 'asc' }, include: { destination: { select: { slug: true } } } },
      },
    });
    if (!row) throw new NotFoundException();
    return {
      id: row.id,
      slug: row.slug,
      state: row.state,
      isFeatured: row.isFeatured,
      category: row.category,
      difficulty: row.difficulty,
      durationDays: row.durationDays,
      price: Number(row.basePrice),
      childPrice: row.childPrice === null ? null : Number(row.childPrice),
      singleSupplement: row.singleSupplement === null ? null : Number(row.singleSupplement),
      currency: row.currency,
      maxTravellers: row.maxParticipants,
      coverImageUrl: row.coverImageUrl,
      videoUrl: row.videoUrl,
      gallery: row.images.map((image) => image.url),
      route: row.route,
      days: row.itinerary.map((day) => day.destination?.slug ?? null),
      included: row.included,
      excluded: row.excluded,
      translations: row.translations,
      updatedAt: row.updatedAt,
    };
  }

  /** Tours belong to the house operator account (the first approved vendor). */
  private async houseVendorId(): Promise<string> {
    const vendor = await this.prisma.vendor.findFirst({ where: { status: 'APPROVED' }, orderBy: { createdAt: 'asc' }, select: { id: true } });
    if (!vendor) throw new BadRequestException('Create an approved operator account before adding tours');
    return vendor.id;
  }

  async saveTour(id: string | null, input: TourInput, actorId: string) {
    const text = en(input) as Record<string, unknown>;
    const itinerary = (text.itinerary as Array<{ title: string; description: string }>) ?? [];
    if (itinerary.length !== input.days.length) {
      throw new BadRequestException({ message: 'Invalid tour', errors: { days: 'The English itinerary must have one entry per day' } });
    }
    const slugs = [...new Set([...input.route, ...input.days.filter((d): d is string => Boolean(d))])];
    const destinations = await this.prisma.destination.findMany({ where: { slug: { in: slugs }, deletedAt: null }, select: { id: true, slug: true } });
    const missing = slugs.filter((slug) => !destinations.some((d) => d.slug === slug));
    if (missing.length) throw new BadRequestException({ message: 'Invalid tour', errors: { route: `Unknown destinations: ${missing.join(', ')}` } });
    const idOf = (slug: string | null) => (slug ? destinations.find((d) => d.slug === slug)!.id : null);

    const policy = await this.prisma.setting.findUnique({ where: { key: 'content.cancellationPolicy' } });
    const data = {
      slug: input.slug,
      state: input.state,
      isFeatured: input.isFeatured,
      category: input.category,
      difficulty: input.difficulty,
      durationDays: input.durationDays,
      durationNights: Math.max(0, input.durationDays - 1),
      basePrice: input.price,
      childPrice: input.childPrice,
      singleSupplement: input.singleSupplement,
      currency: input.currency,
      maxParticipants: input.maxTravellers,
      coverImageUrl: input.coverImageUrl,
      videoUrl: input.videoUrl,
      route: input.route,
      included: input.included,
      excluded: input.excluded,
      title: text.title as string,
      summary: text.summary as string,
      description: (text.description as string) ?? null,
      departureLocation: text.departureLocation as string,
      arrivalLocation: text.arrivalLocation as string,
      accommodationNote: (text.accommodation as string) ?? null,
      transportNote: (text.transport as string) ?? null,
      cancellationPolicy: (text.cancellationPolicy as string) || ((policy?.value as Record<string, string> | null)?.en ?? ''),
      seoTitle: (text.seoTitle as string) ?? null,
      seoDescription: (text.seoDescription as string) ?? null,
      translations: input.translations as Json,
    };
    const connect = input.route.map((slug) => ({ id: idOf(slug)! }));
    const vendorId = id ? undefined : await this.houseVendorId();
    const row = await this.prisma.$transaction(async (tx) => {
      const saved = id
        ? await tx.tour.update({ where: { id }, data: { ...data, destinations: { set: connect } } })
        : await tx.tour.create({ data: { ...data, vendorId: vendorId!, destinations: { connect } } });
      await tx.tourItineraryDay.deleteMany({ where: { tourId: saved.id } });
      await tx.tourItineraryDay.createMany({
        data: itinerary.map((day, index) => ({ tourId: saved.id, dayNumber: index + 1, title: day.title, description: day.description, destinationId: idOf(input.days[index]) })),
      });
      await tx.tourImage.deleteMany({ where: { tourId: saved.id } });
      await tx.tourImage.createMany({ data: input.gallery.map((url, position) => ({ tourId: saved.id, url, position })) });
      return saved;
    });
    await this.changed(actorId, id ? 'tour.update' : 'tour.create', 'Tour', row.id, { slug: row.slug, state: row.state, price: input.price });
    return { id: row.id };
  }

  async deleteTour(id: string, actorId: string) {
    const row = await this.prisma.tour.update({ where: { id }, data: { deletedAt: new Date(), state: 'ARCHIVED', slug: `deleted-${Date.now()}-${id.slice(-6)}` } });
    await this.changed(actorId, 'tour.delete', 'Tour', id, undefined, { title: row.title });
  }

  // --- Blog posts -------------------------------------------------------------

  async posts() {
    const rows = await this.prisma.blogPost.findMany({
      orderBy: { createdAt: 'desc' },
      select: { id: true, slug: true, title: true, category: true, state: true, isFeatured: true, publishedAt: true, coverImageUrl: true, updatedAt: true, translations: true },
    });
    return rows.map(({ translations, ...row }) => ({ ...row, coverage: coverage(translations, 'post') }));
  }

  async post(id: string) {
    const row = await this.prisma.blogPost.findUnique({ where: { id } });
    if (!row) throw new NotFoundException();
    const { id: _, authorId: __, title: ___, excerpt: ____, body: _____, seoTitle: ______, seoDescription: _______, ...rest } = row;
    return { id: row.id, ...rest, publishedAt: row.publishedAt?.toISOString() ?? null };
  }

  async savePost(id: string | null, input: PostInput, actorId: string) {
    const text = en(input);
    const publishedAt = input.publishedAt ? new Date(input.publishedAt) : input.state === 'PUBLISHED' ? new Date() : null;
    const data = {
      slug: input.slug,
      state: input.state,
      isFeatured: input.isFeatured,
      category: input.category,
      tags: input.tags,
      coverImageUrl: input.coverImageUrl,
      publishedAt,
      title: text.title!,
      excerpt: text.excerpt ?? null,
      body: text.body!,
      seoTitle: text.seoTitle ?? null,
      seoDescription: text.seoDescription ?? null,
      translations: input.translations as Json,
    };
    const row = id ? await this.prisma.blogPost.update({ where: { id }, data }) : await this.prisma.blogPost.create({ data: { ...data, authorId: actorId } });
    await this.changed(actorId, id ? 'post.update' : 'post.create', 'BlogPost', row.id, { slug: row.slug, state: row.state });
    return { id: row.id };
  }

  async deletePost(id: string, actorId: string) {
    const row = await this.prisma.blogPost.delete({ where: { id } });
    await this.changed(actorId, 'post.delete', 'BlogPost', id, undefined, { title: row.title });
  }

  // --- FAQs, gallery, testimonials -------------------------------------------

  async faqs() {
    const rows = await this.prisma.faq.findMany({ orderBy: { position: 'asc' } });
    return rows.map((row) => ({ ...row, coverage: coverage(row.translations, 'faq') }));
  }

  async saveFaq(id: string | null, input: z.infer<typeof faqSchema>, actorId: string) {
    const text = en(input);
    const data = { category: input.category, position: input.position, state: input.state, question: text.question!, answer: text.answer!, translations: input.translations as Json };
    const row = id ? await this.prisma.faq.update({ where: { id }, data }) : await this.prisma.faq.create({ data });
    await this.changed(actorId, id ? 'faq.update' : 'faq.create', 'Faq', row.id, { state: row.state });
    return { id: row.id };
  }

  async deleteFaq(id: string, actorId: string) {
    await this.prisma.faq.delete({ where: { id } });
    await this.changed(actorId, 'faq.delete', 'Faq', id);
  }

  async gallery() {
    const rows = await this.prisma.galleryItem.findMany({ orderBy: [{ position: 'asc' }, { createdAt: 'desc' }] });
    return rows.map((row) => ({ ...row, coverage: coverage(row.translations, 'gallery') }));
  }

  async saveGalleryItem(id: string | null, input: z.infer<typeof gallerySchema>, actorId: string) {
    const text = en(input);
    const data = {
      kind: input.kind,
      category: input.category,
      url: input.url,
      posterUrl: input.posterUrl,
      credit: input.credit || null,
      width: input.width ?? null,
      height: input.height ?? null,
      position: input.position,
      state: input.state,
      title: text.title!,
      alt: text.alt!,
      translations: input.translations as Json,
    };
    const row = id ? await this.prisma.galleryItem.update({ where: { id }, data }) : await this.prisma.galleryItem.create({ data });
    await this.changed(actorId, id ? 'gallery.update' : 'gallery.create', 'GalleryItem', row.id, { state: row.state });
    return { id: row.id };
  }

  async deleteGalleryItem(id: string, actorId: string) {
    await this.prisma.galleryItem.delete({ where: { id } });
    await this.changed(actorId, 'gallery.delete', 'GalleryItem', id);
  }

  async testimonials() {
    return this.prisma.testimonial.findMany({ orderBy: [{ position: 'asc' }, { createdAt: 'desc' }], include: { tour: { select: { slug: true, title: true } } } });
  }

  async saveTestimonial(id: string | null, input: z.infer<typeof testimonialSchema>, actorId: string) {
    const tour = input.tourSlug ? await this.prisma.tour.findUnique({ where: { slug: input.tourSlug }, select: { id: true } }) : null;
    if (input.tourSlug && !tour) throw new BadRequestException({ message: 'Invalid testimonial', errors: { tourSlug: 'Unknown tour' } });
    const data = {
      customerName: input.customerName,
      country: input.country || null,
      photoUrl: input.photoUrl,
      rating: input.rating,
      quote: input.quote,
      tourId: tour?.id ?? null,
      verifiedBooking: input.verifiedBooking,
      consentGiven: input.consentGiven,
      state: input.state,
      position: input.position,
      translations: input.translations as Json,
    };
    const row = id ? await this.prisma.testimonial.update({ where: { id }, data }) : await this.prisma.testimonial.create({ data });
    await this.changed(actorId, id ? 'testimonial.update' : 'testimonial.create', 'Testimonial', row.id, { state: row.state, consentGiven: row.consentGiven });
    return { id: row.id };
  }

  async deleteTestimonial(id: string, actorId: string) {
    await this.prisma.testimonial.delete({ where: { id } });
    await this.changed(actorId, 'testimonial.delete', 'Testimonial', id);
  }

  // --- Settings ---------------------------------------------------------------

  async siteSettings() {
    const row = await this.prisma.setting.findUnique({ where: { key: 'site' } });
    return { ...DEFAULT_SETTINGS, ...((row?.value as object) ?? {}) };
  }

  async saveSiteSettings(input: z.infer<typeof siteSettingsSchema>, actorId: string) {
    const before = await this.siteSettings();
    await this.prisma.setting.upsert({ where: { key: 'site' }, create: { key: 'site', value: input as Json }, update: { value: input as Json } });
    await this.changed(actorId, 'settings.update', 'Setting', 'site', input, before);
    return input;
  }

  async contentSettings() {
    const rows = await this.prisma.setting.findMany({ where: { key: { in: ['content.inclusions', 'content.cancellationPolicy'] } } });
    const get = (key: string) => rows.find((row) => row.key === key)?.value ?? {};
    return { inclusions: get('content.inclusions'), cancellationPolicy: get('content.cancellationPolicy') };
  }

  async saveContentSettings(input: z.infer<typeof contentSettingsSchema>, actorId: string) {
    for (const [key, value] of [
      ['content.inclusions', input.inclusions],
      ['content.cancellationPolicy', input.cancellationPolicy],
    ] as const) {
      await this.prisma.setting.upsert({ where: { key }, create: { key, value: value as Json }, update: { value: value as Json } });
    }
    await this.changed(actorId, 'settings.content.update', 'Setting', 'content');
    return input;
  }

  /** Destinations for pickers in the tour editor. */
  async destinationOptions() {
    return this.prisma.destination.findMany({ where: { deletedAt: null }, select: { slug: true, name: true }, orderBy: { name: 'asc' } });
  }
}
