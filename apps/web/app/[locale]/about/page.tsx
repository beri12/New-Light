import type { AppLocale } from '@selam/content/locales';
import { Compass, HeartHandshake, Leaf, Users } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { StoryBand } from '@/components/home/story-band';
import { ClipReveal } from '@/components/motion/clip-reveal';
import { Parallax } from '@/components/motion/parallax';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/reveal';
import { SplitWords } from '@/components/motion/split-words';
import { Img } from '@/components/ui/img';
import { PageHero } from '@/components/ui/page-hero';
import { Link } from '@/i18n/navigation';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: AppLocale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });
  return pageMetadata(locale, '/about', { title: t('metaTitle'), description: t('metaDescription'), image: '/media/photos/highland-viewpoint.webp' });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, nav] = await Promise.all([getTranslations('about'), getTranslations('nav')]);

  const chapters = [
    { title: t('philosophyTitle'), body: t('philosophyBody'), image: '/media/photos/simien-mountains.webp' },
    { title: t('expertiseTitle'), body: t('expertiseBody'), image: '/media/photos/lalibela.webp' },
    { title: t('guidesTitle'), body: t('guidesBody'), image: '/media/photos/omo-valley-travellers.webp' },
  ];
  const values = [
    { icon: Leaf, title: t('sustainabilityTitle'), body: t('sustainabilityBody') },
    { icon: HeartHandshake, title: t('responsibleTitle'), body: t('responsibleBody') },
  ];
  const why = [
    { icon: Compass, title: t('why1Title'), body: t('why1Body') },
    { icon: HeartHandshake, title: t('why2Title'), body: t('why2Body') },
    { icon: Users, title: t('why3Title'), body: t('why3Body') },
    { icon: Leaf, title: t('why4Title'), body: t('why4Body') },
  ];

  return (
    <>
      <PageHero
        eyebrow={t('eyebrow')}
        title={t('title')}
        intro={t('intro')}
        image="/media/photos/highland-viewpoint.webp"
        crumbs={[{ href: '/', label: nav('home') }, { label: nav('about') }]}
      />

      <section className="bg-ivory py-24">
        <div className="container-page grid gap-10 md:grid-cols-2">
          {[
            { title: t('missionTitle'), body: t('missionBody') },
            { title: t('visionTitle'), body: t('visionBody') },
          ].map((block, index) => (
            <Reveal key={block.title} delay={index * 0.1} className="rounded-[var(--radius-card)] border border-line bg-white p-10">
              <p className="eyebrow">{String(index + 1).padStart(2, '0')}</p>
              <h2 className="mt-5 text-3xl text-ink">{block.title}</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted">{block.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Alternating editorial chapters with layered images */}
      <section className="bg-white py-24">
        <div className="container-page space-y-28">
          {chapters.map((chapter, index) => (
            <div key={chapter.title} className="grid items-center gap-12 lg:grid-cols-2">
              <div className={`relative h-[28rem] ${index % 2 ? 'lg:order-2' : ''}`}>
                <ClipReveal className="absolute inset-0 overflow-hidden rounded-[var(--radius-card)]" direction={index % 2 ? 'side' : 'up'}>
                  <Parallax offset={50} className="h-[120%] -translate-y-[8%]">
                    <Img src={chapter.image} alt="" className="h-full w-full" sizes="(min-width: 1024px) 50vw, 100vw" />
                  </Parallax>
                </ClipReveal>
                <div aria-hidden="true" className="absolute -bottom-5 -end-5 -z-0 h-2/3 w-2/3 rounded-[var(--radius-card)] border border-gold/50" />
              </div>
              <div>
                <p className="eyebrow">{String(index + 1).padStart(2, '0')}</p>
                <SplitWords text={chapter.title} className="display-md mt-5 text-ink" />
                <Reveal delay={0.15}>
                  <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">{chapter.body}</p>
                </Reveal>
              </div>
            </div>
          ))}
        </div>
      </section>

      <StoryBand images={['/media/photos/oromo-cultural-dress.webp', '/media/photos/oromia-beadwork.webp', '/media/photos/blue-nile-gorge.webp']} />

      <section className="grain relative overflow-hidden bg-forest py-24 text-ivory">
        <div className="container-page grid gap-8 md:grid-cols-2">
          {values.map((value, index) => (
            <Reveal key={value.title} delay={index * 0.1} className="rounded-[var(--radius-card)] bg-ink/40 p-10">
              <value.icon className="size-8 text-gold" aria-hidden="true" />
              <h2 className="mt-5 text-3xl">{value.title}</h2>
              <p className="mt-4 text-lg leading-relaxed text-ivory/80">{value.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-ivory py-24">
        <div className="container-page">
          <SplitWords text={t('whyTitle')} className="display-lg max-w-3xl text-ink" />
          <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {why.map((item) => (
              <StaggerItem key={item.title} className="card-lift rounded-[var(--radius-card)] border border-line bg-white p-8">
                <span className="inline-flex size-12 items-center justify-center rounded-full bg-sand text-forest">
                  <item.icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl text-ink">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{item.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="mt-14">
            <Link href="/contact" className="btn btn-forest">
              {nav('bookNow')}
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
