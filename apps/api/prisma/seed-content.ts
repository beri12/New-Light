/**
 * Seeds the public site's content from @selam/content: 12 destinations,
 * 9 journeys, blog posts, FAQs, gallery and settings, with the text for all
 * six languages stored per record in `translations`.
 *
 * Re-running refreshes the starter text. Do not re-run it over content that
 * editors have since changed in the admin dashboard.
 */
import type { Prisma, PrismaClient } from '@prisma/client';
import {
  DEFAULT_SETTINGS,
  DESTINATIONS,
  FAQS,
  GALLERY,
  LOCALES,
  POSTS,
  TEXT,
  TOURS,
} from '@selam/content';

type Db = PrismaClient;

const perLocale = <T>(pick: (locale: (typeof LOCALES)[number]) => T): Prisma.InputJsonObject =>
  Object.fromEntries(LOCALES.map((locale) => [locale, pick(locale) as Prisma.InputJsonValue]));

export async function seedContent(prisma: Db, vendorId: string, authorId: string) {
  const en = TEXT.en;
  const destinationIds = new Map<string, string>();

  for (const entry of DESTINATIONS) {
    const text = en.destinations[entry.slug];
    const data = {
      name: text.name,
      region: text.region,
      summary: text.summary,
      guide: text.guide,
      travelTips: text.travelTips,
      bestSeasonNote: text.bestSeasonNote,
      coverImageUrl: entry.image,
      latitude: entry.latitude,
      longitude: entry.longitude,
      categories: [...entry.categories],
      bestSeasonFrom: entry.bestSeasonFrom,
      bestSeasonTo: entry.bestSeasonTo,
      recommendedDays: entry.recommendedDays,
      altitudeMeters: entry.altitudeMeters,
      isUnescoSite: entry.isUnescoSite,
      isFeatured: entry.isFeatured,
      difficulty: entry.difficulty,
      state: 'PUBLISHED' as const,
      translations: perLocale((locale) => TEXT[locale].destinations[entry.slug]),
    };
    const record = await prisma.destination.upsert({
      where: { slug: entry.slug },
      create: { slug: entry.slug, ...data },
      update: data,
    });
    destinationIds.set(entry.slug, record.id);
    await prisma.destinationImage.deleteMany({ where: { destinationId: record.id } });
    await prisma.destinationImage.createMany({
      data: entry.gallery.map((url, position) => ({ destinationId: record.id, url, position })),
    });
  }

  for (const entry of TOURS) {
    const text = en.tours[entry.slug];
    const data = {
      vendorId,
      title: text.title,
      summary: text.summary,
      description: text.description,
      category: entry.category,
      difficulty: entry.difficulty,
      coverImageUrl: entry.image,
      durationDays: entry.durationDays,
      durationNights: Math.max(0, entry.durationDays - 1),
      departureLocation: text.departureLocation,
      arrivalLocation: text.arrivalLocation,
      minParticipants: 1,
      maxParticipants: entry.maxTravellers,
      basePrice: entry.price,
      childPrice: entry.childPrice,
      singleSupplement: entry.singleSupplement,
      currency: entry.currency,
      included: [...entry.included],
      excluded: [...entry.excluded],
      accommodationNote: text.accommodation,
      transportNote: text.transport,
      cancellationPolicy: en.cancellationPolicy,
      isFeatured: entry.isFeatured,
      state: 'PUBLISHED' as const,
      route: [...entry.route],
      translations: perLocale((locale) => TEXT[locale].tours[entry.slug]),
    };
    const connect = entry.route.map((slug) => destinationIds.get(slug)).filter(Boolean).map((id) => ({ id: id! }));
    const record = await prisma.tour.upsert({
      where: { slug: entry.slug },
      create: { slug: entry.slug, ...data, destinations: { connect } },
      update: { ...data, destinations: { set: connect } },
    });
    await prisma.tourItineraryDay.deleteMany({ where: { tourId: record.id } });
    await prisma.tourItineraryDay.createMany({
      data: text.itinerary.map((day, index) => ({
        tourId: record.id,
        dayNumber: index + 1,
        title: day.title,
        description: day.description,
        destinationId: entry.days[index] ? (destinationIds.get(entry.days[index]!) ?? null) : null,
      })),
    });
    await prisma.tourImage.deleteMany({ where: { tourId: record.id } });
    await prisma.tourImage.createMany({
      data: entry.gallery.map((url, position) => ({ tourId: record.id, url, position })),
    });
  }

  for (const entry of POSTS) {
    const text = en.posts[entry.slug];
    const data = {
      title: text.title,
      excerpt: text.excerpt,
      body: text.body,
      coverImageUrl: entry.image,
      tags: [...entry.tags],
      category: entry.category,
      isFeatured: entry.isFeatured,
      state: 'PUBLISHED' as const,
      publishedAt: new Date(entry.publishedAt),
      translations: perLocale((locale) => TEXT[locale].posts[entry.slug]),
    };
    await prisma.blogPost.upsert({
      where: { slug: entry.slug },
      create: { slug: entry.slug, authorId, ...data },
      update: data,
    });
  }

  for (const [position, entry] of FAQS.entries()) {
    const text = en.faqs[entry.id];
    const data = {
      category: entry.category,
      question: text.question,
      answer: text.answer,
      position,
      state: 'PUBLISHED' as const,
      translations: perLocale((locale) => TEXT[locale].faqs[entry.id]),
    };
    await prisma.faq.upsert({ where: { id: entry.id }, create: { id: entry.id, ...data }, update: data });
  }

  for (const [position, entry] of GALLERY.entries()) {
    const text = en.gallery[entry.id];
    const data = {
      kind: entry.kind,
      category: entry.category,
      url: entry.url,
      posterUrl: 'posterUrl' in entry ? (entry.posterUrl ?? null) : null,
      credit: 'credit' in entry ? (entry.credit ?? null) : null,
      title: text.title,
      alt: text.alt,
      width: entry.width,
      height: entry.height,
      position,
      state: 'PUBLISHED' as const,
      translations: perLocale((locale) => TEXT[locale].gallery[entry.id]),
    };
    await prisma.galleryItem.upsert({ where: { id: entry.id }, create: { id: entry.id, ...data }, update: data });
  }

  const settings: Array<[string, unknown]> = [
    ['site', DEFAULT_SETTINGS],
    ['content.inclusions', perLocale((locale) => TEXT[locale].inclusions)],
    ['content.cancellationPolicy', perLocale((locale) => TEXT[locale].cancellationPolicy)],
  ];
  for (const [key, value] of settings) {
    // Site settings are only created, never overwritten: they hold the
    // operator's WhatsApp number and contact details.
    await prisma.setting.upsert({
      where: { key },
      create: { key, value: value as object },
      update: key === 'site' ? {} : { value: value as object },
    });
  }

  // The home film and poster moved to new file names (an old name stays
  // cached by browsers). Move a database still on a shipped default to the
  // new files; a film or poster the operator chose is left alone.
  const OLD_MEDIA: Record<string, string[]> = {
    heroVideoUrl: ['/media/hero.mp4'],
    heroVideoMobileUrl: ['/media/hero-mobile.mp4'],
    heroPosterUrl: ['/media/hero-poster.webp', '/media/simien-mountains.webp'],
  };
  const site = await prisma.setting.findUnique({ where: { key: 'site' } });
  if (site && site.value && typeof site.value === 'object' && !Array.isArray(site.value)) {
    const value = { ...(site.value as Record<string, unknown>) };
    let changed = false;
    for (const [field, oldUrls] of Object.entries(OLD_MEDIA)) {
      const current = value[field];
      if (typeof current === 'string' && oldUrls.includes(current)) {
        value[field] = DEFAULT_SETTINGS[field as keyof typeof DEFAULT_SETTINGS];
        changed = true;
      }
    }
    // Contact details and the map link: fill in what is still empty, never
    // overwrite what the operator saved in the admin.
    // The old placeholder address moves to the office address, in every language.
    if (value.address === 'Addis Ababa, Ethiopia') {
      value.address = DEFAULT_SETTINGS.address;
      value.addressTranslations = { ...DEFAULT_SETTINGS.addressTranslations };
      changed = true;
    }
    for (const field of ['whatsappNumber', 'contactEmail', 'contactPhone', 'mapUrl', 'mapQuery'] as const) {
      if ((value[field] === null || value[field] === undefined || value[field] === '') && DEFAULT_SETTINGS[field]) {
        value[field] = DEFAULT_SETTINGS[field];
        changed = true;
      }
    }
    if (changed) await prisma.setting.update({ where: { key: 'site' }, data: { value: value as object } });
  }

  return { destinations: DESTINATIONS.length, tours: TOURS.length, posts: POSTS.length, faqs: FAQS.length, gallery: GALLERY.length };
}
