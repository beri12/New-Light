'use client';

import type { DestinationCategory, DestinationView, TourView } from '@selam/content/types';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, MapPin, Minus, Plus, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { ETHIOPIA_PATH, MAP_HEIGHT, MAP_WIDTH, NEIGHBOURS_PATH, project } from '@/lib/geo';
import { Img } from '../ui/img';

/** Space above the country so the filter controls never cover Tigray. */
const MAP_HEADROOM = 84;

type MapDestination = Pick<
  DestinationView,
  'slug' | 'name' | 'region' | 'summary' | 'image' | 'latitude' | 'longitude' | 'categories' | 'recommendedDays'
>;
type MapTour = Pick<TourView, 'slug' | 'title' | 'route' | 'durationDays'>;

const MIN_ZOOM = 1;
const MAX_ZOOM = 3.2;

/**
 * Self-contained interactive map of Ethiopia: markers, category filter, tour
 * routes, zoom and pan. It needs no map API key and works offline; the outline
 * comes from Natural Earth data. Selecting a marker updates the preview card,
 * and selecting a tour draws its route in order.
 */
export function DestinationMap({
  destinations,
  tours = [],
  initialSlug,
  initialTour,
  compact = false,
}: {
  destinations: MapDestination[];
  tours?: MapTour[];
  initialSlug?: string;
  initialTour?: string;
  compact?: boolean;
}) {
  const t = useTranslations('map');
  const tc = useTranslations('categories.destination');
  const tcommon = useTranslations('common');
  const reduced = useReducedMotion();
  const placed = destinations.filter((item) => item.latitude !== null && item.longitude !== null);

  const [selected, setSelected] = useState<string | null>(initialSlug ?? placed[0]?.slug ?? null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [category, setCategory] = useState<DestinationCategory | ''>('');
  const [tourSlug, setTourSlug] = useState<string>(initialTour ?? '');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const categories = useMemo(
    () => Array.from(new Set(placed.flatMap((item) => item.categories))) as DestinationCategory[],
    [placed],
  );
  const visible = placed.filter((item) => !category || item.categories.includes(category));
  const current = placed.find((item) => item.slug === selected) ?? null;
  const tour = tours.find((item) => item.slug === tourSlug) ?? null;

  const routePoints = useMemo(() => {
    if (!tour) return [];
    return tour.route
      .map((slug) => placed.find((item) => item.slug === slug))
      .filter((item): item is MapDestination => Boolean(item))
      .map((item) => project(item.latitude!, item.longitude!));
  }, [tour, placed]);

  const routePath = routePoints.length > 1
    ? routePoints.reduce((path, point, index) => {
        if (index === 0) return `M${point.x} ${point.y}`;
        const prev = routePoints[index - 1];
        const mx = (prev.x + point.x) / 2;
        const my = (prev.y + point.y) / 2 - 30;
        return `${path} Q${mx} ${my} ${point.x} ${point.y}`;
      }, '')
    : '';

  function clampPan(next: { x: number; y: number }, z = zoom) {
    const maxX = (MAP_WIDTH * (z - 1)) / 2;
    const maxY = (MAP_HEIGHT * (z - 1)) / 2;
    return { x: Math.max(-maxX, Math.min(maxX, next.x)), y: Math.max(-maxY, Math.min(maxY, next.y)) };
  }

  function setZoomTo(next: number) {
    const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, next));
    setZoom(z);
    setPan((value) => clampPan(value, z));
  }

  function focus(slug: string) {
    setSelected(slug);
    const item = placed.find((candidate) => candidate.slug === slug);
    if (item && zoom > 1) {
      const point = project(item.latitude!, item.longitude!);
      setPan(clampPan({ x: (MAP_WIDTH / 2 - point.x) * zoom, y: (MAP_HEIGHT / 2 - point.y) * zoom }));
    }
  }

  const markerScale = 1 / Math.sqrt(zoom);

  return (
    <div className={`grid gap-6 ${compact ? '' : 'lg:grid-cols-[1.6fr_1fr]'}`}>
      <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-[#0f3326] ring-1 ring-ivory/10">
        {/* Toolbar */}
        <div className="absolute inset-x-3 top-3 z-10 flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="map-category">
            {t('filter')}
          </label>
          <select
            id="map-category"
            value={category}
            onChange={(event) => setCategory(event.target.value as DestinationCategory | '')}
            className="glass min-h-10 rounded-full px-4 text-sm font-medium text-ink"
          >
            <option value="">{t('allPlaces')}</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {tc(item)}
              </option>
            ))}
          </select>
          {tours.length > 0 ? (
            <>
              <label className="sr-only" htmlFor="map-tour">
                {t('routeFor')}
              </label>
              <select
                id="map-tour"
                value={tourSlug}
                onChange={(event) => setTourSlug(event.target.value)}
                className="glass min-h-10 max-w-[14rem] rounded-full px-4 text-sm font-medium text-ink"
              >
                <option value="">{t('noRoute')}</option>
                {tours.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.title}
                  </option>
                ))}
              </select>
            </>
          ) : null}
        </div>
        <div className="absolute bottom-3 end-3 z-10 flex flex-col gap-1.5">
          <MapButton label={t('zoomIn')} onClick={() => setZoomTo(zoom + 0.5)}>
            <Plus className="size-4" aria-hidden="true" />
          </MapButton>
          <MapButton label={t('zoomOut')} onClick={() => setZoomTo(zoom - 0.5)}>
            <Minus className="size-4" aria-hidden="true" />
          </MapButton>
          <MapButton
            label={t('reset')}
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
          </MapButton>
        </div>

        <svg
          ref={svgRef}
          viewBox={`0 ${-MAP_HEADROOM} ${MAP_WIDTH} ${MAP_HEIGHT + MAP_HEADROOM}`}
          role="group"
          aria-label={t('label')}
          className={`block h-auto w-full touch-none select-none ${zoom > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}
          onWheel={(event) => {
            if (!event.ctrlKey && !event.metaKey) return;
            event.preventDefault();
            setZoomTo(zoom - event.deltaY * 0.004);
          }}
          onPointerDown={(event) => {
            if (zoom <= 1 || (event.target as Element).closest('[data-marker]')) return;
            (event.currentTarget as Element).setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y };
          }}
          onPointerMove={(event) => {
            if (!drag.current || !svgRef.current) return;
            const ratio = MAP_WIDTH / svgRef.current.getBoundingClientRect().width;
            setPan(
              clampPan({
                x: drag.current.panX + (event.clientX - drag.current.x) * ratio,
                y: drag.current.panY + (event.clientY - drag.current.y) * ratio,
              }),
            );
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
        >
          <defs>
            <radialGradient id="map-glow" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#1f5a42" />
              <stop offset="100%" stopColor="#0f3326" />
            </radialGradient>
            <pattern id="map-dots" width="14" height="14" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.1" fill="#f7f4ec" opacity="0.18" />
            </pattern>
          </defs>
          <rect y={-MAP_HEADROOM} width={MAP_WIDTH} height={MAP_HEIGHT + MAP_HEADROOM} fill="url(#map-glow)" />
          <g
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: `${MAP_WIDTH / 2}px ${MAP_HEIGHT / 2}px`,
              transition: drag.current || reduced ? 'none' : 'transform 0.6s cubic-bezier(.16,1,.3,1)',
            }}
          >
            <path d={NEIGHBOURS_PATH} fill="#f7f4ec" opacity="0.04" stroke="#f7f4ec" strokeOpacity="0.12" strokeWidth={1 / zoom} />
            <path d={ETHIOPIA_PATH} fill="#f7f4ec" fillOpacity="0.09" stroke="#d7a84b" strokeOpacity="0.8" strokeWidth={1.6 / zoom} />
            <path d={ETHIOPIA_PATH} fill="url(#map-dots)" />

            <AnimatePresence>
              {routePath ? (
                <motion.path
                  key={tourSlug}
                  d={routePath}
                  fill="none"
                  stroke="#d7a84b"
                  strokeWidth={3 / zoom}
                  strokeLinecap="round"
                  strokeDasharray={`${8 / zoom} ${8 / zoom}`}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 1.6, ease: [0.16, 1, 0.3, 1] }}
                />
              ) : null}
            </AnimatePresence>

            {visible.map((item) => {
              const point = project(item.latitude!, item.longitude!);
              const active = item.slug === selected;
              const onRoute = tour?.route.includes(item.slug) ?? false;
              const routeIndex = tour ? tour.route.indexOf(item.slug) : -1;
              return (
                <g
                  key={item.slug}
                  data-marker
                  transform={`translate(${point.x} ${point.y}) scale(${markerScale})`}
                  role="button"
                  tabIndex={0}
                  aria-label={item.name}
                  aria-pressed={active}
                  className="cursor-pointer outline-none"
                  onClick={() => focus(item.slug)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      focus(item.slug);
                    }
                  }}
                  onMouseEnter={() => setHovered(item.slug)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(item.slug)}
                  onBlur={() => setHovered(null)}
                >
                  {active ? (
                    <circle r="22" fill="#d7a84b" opacity="0.35" className={reduced ? '' : 'animate-pulse-ring'} style={{ transformOrigin: 'center', transformBox: 'fill-box' }} />
                  ) : null}
                  <circle r={active ? 11 : 8} fill={active || onRoute ? '#d7a84b' : '#f7f4ec'} stroke="#0b2b20" strokeWidth="3" />
                  {routeIndex >= 0 ? (
                    <text y="4" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0b2b20">
                      {routeIndex + 1}
                    </text>
                  ) : null}
                  {(hovered === item.slug || active) && (
                    <g transform="translate(0 -22)" pointerEvents="none">
                      <rect x={-item.name.length * 4.2 - 12} y="-24" width={item.name.length * 8.4 + 24} height="28" rx="14" fill="#f7f4ec" />
                      <text y="-5" textAnchor="middle" fontSize="14" fontWeight="600" fill="#0b2b20">
                        {item.name}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {!compact ? (
        <div aria-live="polite" className="min-h-[24rem]">
          <AnimatePresence mode="wait">
            {current ? (
              <motion.article
                key={current.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] bg-ivory text-charcoal"
              >
                <Img src={current.image} alt={current.name} className="aspect-[16/10]" sizes="(min-width: 1024px) 35vw, 100vw" />
                <div className="flex flex-1 flex-col p-6">
                  <p className="flex items-center gap-1.5 text-sm text-muted">
                    <MapPin className="size-4 text-gold-ink" aria-hidden="true" />
                    {current.region}
                  </p>
                  <h3 className="mt-2 text-3xl text-ink">{current.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{current.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {current.categories.slice(0, 3).map((item) => (
                      <span key={item} className="rounded-full bg-sand px-3 py-1 text-xs font-medium text-ink">
                        {tc(item)}
                      </span>
                    ))}
                  </div>
                  <Link href={`/destinations/${current.slug}`} className="btn btn-forest mt-auto self-start">
                    {tcommon('exploreDestination')}
                    <ArrowUpRight className="rtl-flip size-4" aria-hidden="true" />
                  </Link>
                </div>
              </motion.article>
            ) : (
              <p className="text-ivory/70">{t('selectHint')}</p>
            )}
          </AnimatePresence>
        </div>
      ) : null}
    </div>
  );
}

function MapButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="glass inline-flex size-10 items-center justify-center rounded-full text-ink transition-transform hover:scale-105"
    >
      {children}
    </button>
  );
}
