import { DESTINATION_CATEGORIES, TOUR_CATEGORIES, GALLERY_CATEGORIES } from '@selam/content/types';

export type Option = [value: string, label: string];

export type CoreField =
  | { key: string; label: string; type: 'text' | 'slug' | 'url' | 'textarea'; hint?: string; nullable?: boolean; required?: boolean }
  | { key: string; label: string; type: 'number'; hint?: string; nullable?: boolean; step?: number }
  | { key: string; label: string; type: 'select'; options: Option[]; nullable?: boolean; hint?: string }
  | { key: string; label: string; type: 'checkbox'; hint?: string }
  | { key: string; label: string; type: 'chips'; options: Option[]; hint?: string }
  | { key: string; label: string; type: 'image' | 'video'; hint?: string }
  | { key: string; label: string; type: 'images'; hint?: string }
  | { key: string; label: string; type: 'lines'; hint?: string }
  | { key: string; label: string; type: 'destinations'; hint?: string }
  | { key: string; label: string; type: 'datetime'; hint?: string };

export type TextField =
  | { key: string; label: string; type: 'text' | 'textarea'; rows?: number; hint?: string }
  | { key: string; label: string; type: 'repeater'; fields: Array<{ key: string; label: string; type: 'text' | 'textarea' }>; hint?: string }
  | { key: string; label: string; type: 'itinerary' };

export interface EntitySpec {
  key: string;
  title: string;
  singular: string;
  description: string;
  endpoint: string;
  /** No GET-by-id endpoint: load the list and pick the record. */
  loadFromList?: boolean;
  publicPath?: (record: Record<string, unknown>) => string | null;
  core: CoreField[];
  text: TextField[];
  /** Fields that must be filled for a language to count as complete. */
  required: string[];
  /** English must be complete; other languages may be partial. */
  englishRequired: string[];
  defaults: Record<string, unknown>;
  columns: Array<{ key: string; label: string; render?: 'state' | 'coverage' | 'image' | 'date' | 'money' | 'bool' }>;
  labelOf: (record: Record<string, unknown>) => string;
  /** Adjusts a record from the API into the editor's shape. */
  fromApi?: (record: Record<string, unknown>) => Record<string, unknown>;
  /** Adjusts the editor's shape before sending. */
  toApi?: (record: Record<string, unknown>) => Record<string, unknown>;
}

const STATES: Option[] = [
  ['DRAFT', 'Draft'],
  ['PENDING_REVIEW', 'Pending review'],
  ['PUBLISHED', 'Published'],
  ['ARCHIVED', 'Archived'],
];
const DIFFICULTIES: Option[] = [
  ['EASY', 'Easy'],
  ['MODERATE', 'Moderate'],
  ['CHALLENGING', 'Challenging'],
  ['DEMANDING', 'Demanding'],
];
const MONTHS: Option[] = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => [String(i + 1), m]);
const label = (value: string) => value.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
const seoFields: TextField[] = [
  { key: 'seoTitle', label: 'SEO title', type: 'text', hint: 'Shown in search results and browser tabs. Leave empty to use the title.' },
  { key: 'seoDescription', label: 'SEO description', type: 'textarea', rows: 2, hint: 'About 150 characters.' },
];

export const SPECS: Record<string, EntitySpec> = {
  destinations: {
    key: 'destinations',
    title: 'Destinations',
    singular: 'destination',
    description: 'Places on the map and in the destinations guide. Each language is published as soon as its text is filled in.',
    endpoint: '/admin/destinations',
    publicPath: (r) => `/destinations/${r.slug}`,
    core: [
      { key: 'slug', label: 'URL slug', type: 'slug', required: true, hint: 'Used in the address: /destinations/<slug>' },
      { key: 'state', label: 'Status', type: 'select', options: STATES },
      { key: 'isFeatured', label: 'Featured on the home page', type: 'checkbox' },
      { key: 'isUnescoSite', label: 'UNESCO World Heritage site', type: 'checkbox' },
      { key: 'coverImageUrl', label: 'Cover image', type: 'image' },
      { key: 'gallery', label: 'Gallery images', type: 'images' },
      { key: 'videoUrl', label: 'Video', type: 'video' },
      { key: 'latitude', label: 'Latitude', type: 'number', nullable: true, step: 0.0001 },
      { key: 'longitude', label: 'Longitude', type: 'number', nullable: true, step: 0.0001 },
      { key: 'categories', label: 'Categories', type: 'chips', options: DESTINATION_CATEGORIES.map((c) => [c, label(c)]) },
      { key: 'bestSeasonFrom', label: 'Best season from', type: 'select', options: MONTHS, nullable: true },
      { key: 'bestSeasonTo', label: 'Best season to', type: 'select', options: MONTHS, nullable: true },
      { key: 'recommendedDays', label: 'Recommended days', type: 'number', nullable: true },
      { key: 'altitudeMeters', label: 'Altitude (m)', type: 'number', nullable: true },
      { key: 'difficulty', label: 'Difficulty', type: 'select', options: DIFFICULTIES, nullable: true },
    ],
    text: [
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'region', label: 'Region', type: 'text' },
      { key: 'tagline', label: 'Tagline', type: 'text', hint: 'One short line shown on cards.' },
      { key: 'summary', label: 'Summary', type: 'textarea', rows: 3 },
      { key: 'guide', label: 'Travel guide', type: 'textarea', rows: 10, hint: 'Paragraphs separated by a blank line.' },
      { key: 'travelTips', label: 'Travel tips', type: 'textarea', rows: 4 },
      { key: 'bestSeasonNote', label: 'Best time to visit', type: 'textarea', rows: 2 },
      { key: 'attractions', label: 'Attractions', type: 'repeater', fields: [{ key: 'name', label: 'Name', type: 'text' }, { key: 'description', label: 'Description', type: 'textarea' }] },
      ...seoFields,
    ],
    required: ['name', 'region', 'tagline', 'summary', 'guide'],
    englishRequired: ['name', 'region', 'summary'],
    defaults: { slug: '', state: 'DRAFT', isFeatured: false, isUnescoSite: false, coverImageUrl: null, videoUrl: null, gallery: [], latitude: null, longitude: null, categories: [], bestSeasonFrom: null, bestSeasonTo: null, recommendedDays: null, altitudeMeters: null, difficulty: null, translations: { en: {} } },
    columns: [
      { key: 'coverImageUrl', label: '', render: 'image' },
      { key: 'name', label: 'Name' },
      { key: 'region', label: 'Region' },
      { key: 'state', label: 'Status', render: 'state' },
      { key: 'coverage', label: 'Languages', render: 'coverage' },
      { key: 'updatedAt', label: 'Updated', render: 'date' },
    ],
    labelOf: (r) => String((r.translations as Record<string, Record<string, string>>)?.en?.name || r.name || r.slug || 'New destination'),
  },

  tours: {
    key: 'tours',
    title: 'Tours & itineraries',
    singular: 'tour',
    description: 'Journeys with day-by-day itineraries, prices and inclusions. Prices are “from” prices; every booking is confirmed by enquiry.',
    endpoint: '/admin/tours',
    publicPath: (r) => `/tours/${r.slug}`,
    core: [
      { key: 'slug', label: 'URL slug', type: 'slug', required: true, hint: 'Used in the address: /tours/<slug>' },
      { key: 'state', label: 'Status', type: 'select', options: STATES },
      { key: 'isFeatured', label: 'Featured on the home page', type: 'checkbox' },
      { key: 'category', label: 'Category', type: 'select', options: TOUR_CATEGORIES.map((c) => [c, label(c)]) },
      { key: 'difficulty', label: 'Difficulty', type: 'select', options: DIFFICULTIES },
      { key: 'durationDays', label: 'Duration (days)', type: 'number' },
      { key: 'price', label: 'From price per person', type: 'number', step: 1 },
      { key: 'currency', label: 'Currency', type: 'select', options: [['USD', 'USD'], ['EUR', 'EUR'], ['GBP', 'GBP'], ['ETB', 'ETB']] },
      { key: 'childPrice', label: 'Child price', type: 'number', nullable: true },
      { key: 'singleSupplement', label: 'Single supplement', type: 'number', nullable: true },
      { key: 'maxTravellers', label: 'Maximum group size', type: 'number' },
      { key: 'coverImageUrl', label: 'Cover image', type: 'image' },
      { key: 'gallery', label: 'Gallery images', type: 'images' },
      { key: 'videoUrl', label: 'Video', type: 'video' },
      { key: 'route', label: 'Route on the map', type: 'destinations', hint: 'Destinations in visiting order.' },
      { key: 'included', label: 'Included', type: 'lines', hint: 'One per line. Standard items (guide, transport, accommodation…) are labelled in every language automatically — see Translations.' },
      { key: 'excluded', label: 'Not included', type: 'lines', hint: 'One per line.' },
    ],
    text: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'summary', label: 'Summary', type: 'textarea', rows: 3 },
      { key: 'description', label: 'Description', type: 'textarea', rows: 6 },
      { key: 'departureLocation', label: 'Starts in', type: 'text' },
      { key: 'arrivalLocation', label: 'Ends in', type: 'text' },
      { key: 'accommodation', label: 'Accommodation', type: 'textarea', rows: 3 },
      { key: 'transport', label: 'Transport', type: 'textarea', rows: 3 },
      { key: 'itinerary', label: 'Itinerary', type: 'itinerary' },
      { key: 'cancellationPolicy', label: 'Cancellation policy (leave empty for the standard policy)', type: 'textarea', rows: 3 },
      ...seoFields,
    ],
    required: ['title', 'summary', 'description', 'itinerary'],
    englishRequired: ['title', 'summary', 'departureLocation', 'arrivalLocation', 'itinerary'],
    defaults: { slug: '', state: 'DRAFT', isFeatured: false, category: 'CULTURAL', difficulty: 'MODERATE', durationDays: 1, price: 0, childPrice: null, singleSupplement: null, currency: 'USD', maxTravellers: 12, coverImageUrl: null, videoUrl: null, gallery: [], route: [], days: [null], included: [], excluded: [], translations: { en: { itinerary: [{ title: '', description: '' }] } } },
    columns: [
      { key: 'coverImageUrl', label: '', render: 'image' },
      { key: 'title', label: 'Title' },
      { key: 'durationDays', label: 'Days' },
      { key: 'price', label: 'From', render: 'money' },
      { key: 'state', label: 'Status', render: 'state' },
      { key: 'coverage', label: 'Languages', render: 'coverage' },
      { key: 'updatedAt', label: 'Updated', render: 'date' },
    ],
    labelOf: (r) => String((r.translations as Record<string, Record<string, string>>)?.en?.title || r.title || r.slug || 'New tour'),
  },

  posts: {
    key: 'posts',
    title: 'Blog',
    singular: 'post',
    description: 'Travel guides and stories. A post is public once published and its publish date has passed.',
    endpoint: '/admin/posts',
    publicPath: (r) => `/blog/${r.slug}`,
    core: [
      { key: 'slug', label: 'URL slug', type: 'slug', required: true },
      { key: 'state', label: 'Status', type: 'select', options: STATES },
      { key: 'isFeatured', label: 'Featured', type: 'checkbox' },
      { key: 'category', label: 'Category', type: 'select', options: [['travel-guide', 'Travel guide'], ['culture', 'Culture'], ['adventure', 'Adventure'], ['food', 'Food']] },
      { key: 'tags', label: 'Tags', type: 'lines', hint: 'One per line.' },
      { key: 'coverImageUrl', label: 'Cover image', type: 'image' },
      { key: 'publishedAt', label: 'Publish date', type: 'datetime', hint: 'Leave empty to publish now.' },
    ],
    text: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'excerpt', label: 'Excerpt', type: 'textarea', rows: 3 },
      { key: 'body', label: 'Body', type: 'textarea', rows: 18, hint: 'Paragraphs separated by a blank line. A line starting with "## " is a heading.' },
      ...seoFields,
    ],
    required: ['title', 'excerpt', 'body'],
    englishRequired: ['title', 'body'],
    defaults: { slug: '', state: 'DRAFT', isFeatured: false, category: 'travel-guide', tags: [], coverImageUrl: null, publishedAt: null, translations: { en: {} } },
    columns: [
      { key: 'coverImageUrl', label: '', render: 'image' },
      { key: 'title', label: 'Title' },
      { key: 'category', label: 'Category' },
      { key: 'state', label: 'Status', render: 'state' },
      { key: 'coverage', label: 'Languages', render: 'coverage' },
      { key: 'publishedAt', label: 'Published', render: 'date' },
    ],
    labelOf: (r) => String((r.translations as Record<string, Record<string, string>>)?.en?.title || r.title || r.slug || 'New post'),
  },

  faqs: {
    key: 'faqs',
    title: 'FAQ',
    singular: 'question',
    description: 'Questions on the FAQ page, grouped by category and sorted by position.',
    endpoint: '/admin/faqs',
    loadFromList: true,
    core: [
      { key: 'category', label: 'Category', type: 'select', options: [['planning', 'Planning'], ['booking', 'Booking'], ['travel', 'Travel']] },
      { key: 'position', label: 'Position', type: 'number', hint: 'Lower numbers come first.' },
      { key: 'state', label: 'Status', type: 'select', options: STATES },
    ],
    text: [
      { key: 'question', label: 'Question', type: 'text' },
      { key: 'answer', label: 'Answer', type: 'textarea', rows: 5 },
    ],
    required: ['question', 'answer'],
    englishRequired: ['question', 'answer'],
    defaults: { category: 'planning', position: 0, state: 'DRAFT', translations: { en: {} } },
    columns: [
      { key: 'question', label: 'Question' },
      { key: 'category', label: 'Category' },
      { key: 'position', label: 'Position' },
      { key: 'state', label: 'Status', render: 'state' },
      { key: 'coverage', label: 'Languages', render: 'coverage' },
    ],
    labelOf: (r) => String((r.translations as Record<string, Record<string, string>>)?.en?.question || 'New question'),
    toApi: ({ id: _id, coverage: _c, question: _q, answer: _a, createdAt: _ca, updatedAt: _u, ...rest }) => rest,
  },

  gallery: {
    key: 'gallery',
    title: 'Gallery',
    singular: 'gallery item',
    description: 'Photos and films on the gallery page. Credit the photographer for every image you did not make yourself.',
    endpoint: '/admin/gallery',
    loadFromList: true,
    core: [
      { key: 'kind', label: 'Type', type: 'select', options: [['IMAGE', 'Image'], ['VIDEO', 'Video']] },
      { key: 'category', label: 'Category', type: 'select', options: GALLERY_CATEGORIES.map((c) => [c, label(c)]) },
      { key: 'url', label: 'File', type: 'image', hint: 'For a video, choose the video file; set a poster image below.' },
      { key: 'posterUrl', label: 'Poster image (videos)', type: 'image' },
      { key: 'credit', label: 'Credit', type: 'text', hint: 'Photographer and licence.' },
      { key: 'width', label: 'Width (px)', type: 'number', nullable: true },
      { key: 'height', label: 'Height (px)', type: 'number', nullable: true },
      { key: 'position', label: 'Position', type: 'number' },
      { key: 'state', label: 'Status', type: 'select', options: STATES },
    ],
    text: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'alt', label: 'Alternative text', type: 'textarea', rows: 2, hint: 'Describe the picture for people who cannot see it.' },
    ],
    required: ['title', 'alt'],
    englishRequired: ['title', 'alt'],
    defaults: { kind: 'IMAGE', category: 'NATURE', url: '', posterUrl: null, credit: '', width: null, height: null, position: 0, state: 'DRAFT', translations: { en: {} } },
    columns: [
      { key: 'url', label: '', render: 'image' },
      { key: 'title', label: 'Title' },
      { key: 'category', label: 'Category' },
      { key: 'state', label: 'Status', render: 'state' },
      { key: 'coverage', label: 'Languages', render: 'coverage' },
    ],
    labelOf: (r) => String((r.translations as Record<string, Record<string, string>>)?.en?.title || 'New item'),
    fromApi: (r) => ({ ...r, credit: r.credit ?? '' }),
    toApi: ({ id: _id, coverage: _c, title: _t, alt: _a, createdAt: _ca, updatedAt: _u, ...rest }) => rest,
  },

  testimonials: {
    key: 'testimonials',
    title: 'Testimonials',
    singular: 'testimonial',
    description:
      'Only real words from real travellers, published with their consent. Never write or edit a testimonial on a customer’s behalf; translations of a quote should be faithful.',
    endpoint: '/admin/testimonials',
    loadFromList: true,
    core: [
      { key: 'customerName', label: 'Traveller’s name', type: 'text', required: true, hint: 'As they agreed to be named, e.g. “Ana G.”' },
      { key: 'country', label: 'Country', type: 'text' },
      { key: 'photoUrl', label: 'Photo (with permission)', type: 'image' },
      { key: 'rating', label: 'Rating they gave (1–5)', type: 'number' },
      { key: 'quote', label: 'Their words, exactly as written', type: 'textarea' },
      { key: 'tourSlug', label: 'Journey (slug)', type: 'text', nullable: true },
      { key: 'consentGiven', label: 'The traveller gave written consent to publish this', type: 'checkbox' },
      { key: 'verifiedBooking', label: 'Matches a completed enquiry (shows “verified”)', type: 'checkbox' },
      { key: 'position', label: 'Position', type: 'number' },
      { key: 'state', label: 'Status', type: 'select', options: STATES, hint: 'Publishing requires consent.' },
    ],
    text: [{ key: 'quote', label: 'Translated quote', type: 'textarea', rows: 4 }],
    required: ['quote'],
    englishRequired: [],
    defaults: { customerName: '', country: '', photoUrl: null, rating: 5, quote: '', tourSlug: null, consentGiven: false, verifiedBooking: false, position: 0, state: 'DRAFT', translations: {} },
    columns: [
      { key: 'customerName', label: 'Traveller' },
      { key: 'rating', label: 'Rating' },
      { key: 'consentGiven', label: 'Consent', render: 'bool' },
      { key: 'verifiedBooking', label: 'Verified', render: 'bool' },
      { key: 'state', label: 'Status', render: 'state' },
    ],
    labelOf: (r) => String(r.customerName || 'New testimonial'),
    fromApi: (r) => ({ ...r, country: r.country ?? '', tourSlug: (r.tour as { slug?: string } | null)?.slug ?? null }),
    toApi: ({ id: _id, tour: _t, tourId: _ti, createdAt: _ca, updatedAt: _u, ...rest }) => rest,
  },
};
