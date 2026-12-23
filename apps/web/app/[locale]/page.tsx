import { DEFAULT_SETTINGS } from '@selam/content';
import type { AppLocale } from '@selam/content/locales';
import type { TourCategory } from '@selam/content/types';
import { ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { DestinationRail } from '@/components/home/destination-rail';
import { GalleryStrip } from '@/components/home/gallery-strip';
import { Hero } from '@/components/home/hero';
import { IntroStats } from '@/components/home/intro-stats';
import { SearchPanel } from '@/components/home/search-panel';
import { StoryBand } from '@/components/home/story-band';
import { Testimonials } from '@/components/home/testimonials';
import { TravelStyles } from '@/components/home/travel-styles';
import { VisitingMoments } from '@/components/home/visiting-moments';
import { DestinationMap } from '@/components/map/destination-map';
import { Magnetic } from '@/components/motion/magnetic';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal';
import { SplitWords } from '@/components/motion/split-words';
import { Img } from '@/components/ui/img';
import { PostCard } from '@/components/ui/post-card';
import { SectionHeading } from '@/components/ui/section-heading';
import { TourCard } from '@/components/ui/tour-card';
import { Link } from '@/i18n/navigation';
import { getDestinations, getGallery, getPosts, getSettings, getTestimonials, getTours } from '@/lib/content';
import { existingMedia } from '@/lib/media';
import { alternatesFor } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: AppLocale }> }): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: alternatesFor(locale, '') };
}

export default async function HomePage({ params }: { params: Promise<{ locale: AppLocale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, destinations, tours, gallery, posts, testimonials, settings] = await Promise.all([
    getTranslations('home'),
    getDestinations(locale),
    getTours(locale),
    getGallery(locale),
    getPosts(locale),
    getTestimonials(locale),
    getSettings(),
  ]);

  const featuredDestinations = destinations.filter((item) => item.isFeatured);
  const railDestinations = (featuredDestinations.length >= 4 ? featuredDestinations : destinations).slice(0, 8);
  const featuredTours = [...tours].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured)).slice(0, 6);
  const categories = Array.from(new Set(tours.map((tour) => tour.category))) as TourCategory[];
  const styles = categories.map((category) => {
    const sample = tours.find((tour) => tour.category === category);
    return { category, image: sample?.image ?? null, count: tours.filter((tour) => tour.category === category).length };
  });
  const byName = new Map(destinations.map((item) => [item.slug, item.name]));
  const image = (slug: string) => destinations.find((item) => item.slug === slug)?.image ?? null;
  const galleryImage = (id: string) => gallery.find((item) => item.id === id)?.url ?? null;

  return (
    <>
      <Hero
        videoUrl={existingMedia(settings.heroVideoUrl, DEFAULT_SETTINGS.heroVideoUrl)}
        mobileVideoUrl={existingMedia(settings.heroVideoMobileUrl, DEFAULT_SETTINGS.heroVideoMobileUrl)}
        posterUrl={existingMedia(settings.heroPosterUrl, DEFAULT_SETTINGS.heroPosterUrl)}
        fallbackVideoUrl={DEFAULT_SETTINGS.heroVideoUrl}
        fallbackMobileVideoUrl={DEFAULT_SETTINGS.heroVideoMobileUrl}
      />

      <div className="container-page">
        <SearchPanel
          destinations={destinations.map(({ slug, name }) => ({ slug, name }))}
          categories={categories}
        />
      </div>

      <IntroStats images={[image('lalibela'), image('omo-valley')]} />

      <DestinationRail
        destinations={railDestinations}
        intro={
          <>
            <p className="eyebrow">{t('destinationsEyebrow')}</p>
            <SplitWords text={t('destinationsTitle')} className="display-lg mt-6 text-ink" />
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">{t('destinationsBody')}</p>
          </>
        }
      />

      <VisitingMoments
        items={['oromia-winding-road', 'highland-viewpoint', 'oromia-beadwork', 'oromo-cultural-dress', 'oromia-farmland-aerial', 'oromia-olive-baboon']
          .map((id) => gallery.find((item) => item.id === id))
          .filter((item): item is (typeof gallery)[number] => Boolean(item))}
      />

      {/* Signature journeys */}
      <section className="bg-white py-28 sm:py-36">
        <div className="container-page">
          <SectionHeading
            eyebrow={t('toursEyebrow')}
            title={t('toursTitle')}
            body={t('toursBody')}
            action={
              <Link href="/tours" className="btn btn-outline">
                {t('toursCta')}
                <ArrowUpRight className="rtl-flip size-4" aria-hidden="true" />
              </Link>
            }
          />
          <Stagger className="mt-16 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {featuredTours.map((tour) => (
              <StaggerItem key={tour.slug} className="h-full">
                <TourCard
                  tour={tour}
                  locationLabel={tour.route.map((slug) => byName.get(slug)).filter(Boolean).slice(-2).join(' · ')}
                />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Travel styles */}
      <section className="grain relative overflow-hidden bg-ink py-28 text-ivory sm:py-36">
        <div className="container-page">
          <SectionHeading eyebrow={t('stylesEyebrow')} title={t('stylesTitle')} tone="light" />
          <div className="mt-16">
            <TravelStyles styles={styles} />
          </div>
        </div>
      </section>

      {/* Interactive map */}
      <section className="bg-[#0d3024] py-28 text-ivory sm:py-36">
        <div className="container-page">
          <SectionHeading eyebrow={t('mapEyebrow')} title={t('mapTitle')} body={t('mapBody')} tone="light" />
          <Reveal className="mt-14">
            <DestinationMap
              destinations={destinations}
              tours={tours.map(({ slug, title, route, durationDays }) => ({ slug, title, route, durationDays }))}
              initialTour="historic-north-circuit"
              initialSlug="lalibela"
            />
          </Reveal>
        </div>
      </section>

      <StoryBand images={[galleryImage('highland-viewpoint'), galleryImage('omo-valley-travellers'), galleryImage('blue-nile-falls')]} />

      {/* Gallery strip */}
      <section className="overflow-hidden bg-ivory py-28 sm:py-32">
        <div className="container-page mb-14">
          <SectionHeading
            eyebrow={t('galleryEyebrow')}
            title={t('galleryTitle')}
            action={
              <Link href="/gallery" className="btn btn-outline">
                {t('galleryCta')}
                <ArrowUpRight className="rtl-flip size-4" aria-hidden="true" />
              </Link>
            }
          />
        </div>
        <GalleryStrip items={gallery} />
      </section>

      {testimonials.length > 0 ? (
        <section className="grain relative overflow-hidden bg-forest py-28 text-ivory sm:py-32">
          <div className="container-page">
            <div className="mb-6 text-center">
              <p className="eyebrow justify-center text-gold">{t('testimonialsEyebrow')}</p>
              <h2 className="display-md mt-5">{t('testimonialsTitle')}</h2>
            </div>
            <Testimonials items={testimonials} />
          </div>
        </section>
      ) : null}

      {/* Journal */}
      {posts.length > 0 ? (
        <section className="bg-white py-28 sm:py-36">
          <div className="container-page">
            <SectionHeading
              eyebrow={t('journalEyebrow')}
              title={t('journalTitle')}
              action={
                <Link href="/blog" className="btn btn-outline">
                  {t('journalCta')}
                  <ArrowUpRight className="rtl-flip size-4" aria-hidden="true" />
                </Link>
              }
            />
            <Stagger className="mt-16 grid gap-10 lg:grid-cols-3">
              {posts.slice(0, 3).map((post) => (
                <StaggerItem key={post.slug}>
                  <PostCard post={post} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      ) : null}

      {/* Closing call to action */}
      <section className="relative isolate overflow-hidden bg-ink py-32 text-ivory sm:py-44">
        <Img src={galleryImage('lake-tana') ?? image('lake-tana')} alt="" className="absolute inset-0 -z-10 opacity-45" sizes="100vw" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />
        <div className="container-page text-center">
          <SplitWords text={t('ctaTitle')} className="display-lg mx-auto max-w-4xl" />
          <Reveal delay={0.2}>
            <p className="mx-auto mt-6 max-w-xl text-lg text-ivory/80">{t('ctaBody')}</p>
            <Magnetic className="mt-10">
              <Link href="/contact" className="btn btn-gold px-9 text-base">
                {t('ctaButton')}
                <ArrowUpRight className="rtl-flip size-5" aria-hidden="true" />
              </Link>
            </Magnetic>
          </Reveal>
        </div>
      </section>
    </>
  );
}
