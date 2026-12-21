/**
 * Seed data for local development and demos.
 *
 * Everything written here is SAMPLE inventory: the prices, seat counts and
 * partner names are invented so the app has something to show, and a
 * `seed.sample` flag is written to settings so an environment that still has
 * seed data in it can be told apart from live inventory. Do not run this
 * against production.
 *
 *   npm run db:seed
 */
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const ROLES: Array<{ key: string; name: string; description: string }> = [
  { key: 'SUPER_ADMIN', name: 'Super administrator', description: 'Everything, including settings' },
  { key: 'ADMIN', name: 'Administrator', description: 'Platform operations' },
  { key: 'BOOKING_MANAGER', name: 'Booking manager', description: 'Bookings and customer care' },
  { key: 'CONTENT_MANAGER', name: 'Content manager', description: 'Destinations, blog, media' },
  { key: 'FINANCE_MANAGER', name: 'Finance manager', description: 'Payments, refunds, payouts' },
  { key: 'VENDOR', name: 'Partner', description: 'A listed travel business' },
  { key: 'CUSTOMER', name: 'Customer', description: 'A traveller' },
  { key: 'TOUR_GUIDE', name: 'Tour guide', description: 'Assigned to departures' },
];

const PERMISSIONS: Array<{ key: string; description: string }> = [
  { key: 'booking:read', description: 'View any booking' },
  { key: 'booking:cancel', description: 'Cancel a booking' },
  { key: 'payment:read', description: 'View payments' },
  { key: 'refund:decide', description: 'Approve or reject refunds' },
  { key: 'payout:approve', description: 'Approve vendor payouts' },
  { key: 'vendor:approve', description: 'Verify partner applications' },
  { key: 'content:publish', description: 'Publish destinations and posts' },
  { key: 'user:manage', description: 'Manage users and roles' },
  { key: 'settings:write', description: 'Change platform settings' },
];

const ROLE_PERMISSIONS: Record<string, string[]> = {
  SUPER_ADMIN: PERMISSIONS.map((permission) => permission.key),
  ADMIN: [
    'booking:read',
    'booking:cancel',
    'payment:read',
    'vendor:approve',
    'content:publish',
    'user:manage',
  ],
  BOOKING_MANAGER: ['booking:read', 'booking:cancel', 'payment:read'],
  CONTENT_MANAGER: ['content:publish'],
  FINANCE_MANAGER: ['payment:read', 'refund:decide', 'payout:approve'],
};

async function seedRoles(): Promise<Map<string, string>> {
  const ids = new Map<string, string>();

  for (const role of ROLES) {
    const record = await prisma.role.upsert({
      where: { key: role.key },
      create: { ...role, isSystem: true },
      update: { name: role.name, description: role.description },
    });
    ids.set(role.key, record.id);
  }

  for (const permission of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key: permission.key },
      create: permission,
      update: { description: permission.description },
    });
  }

  for (const [roleKey, permissionKeys] of Object.entries(ROLE_PERMISSIONS)) {
    const roleId = ids.get(roleKey);
    if (!roleId) continue;
    for (const permissionKey of permissionKeys) {
      const permission = await prisma.permission.findUnique({ where: { key: permissionKey } });
      if (!permission) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId, permissionId: permission.id } },
        create: { roleId, permissionId: permission.id },
        update: {},
      });
    }
  }

  return ids;
}

async function seedUsers(roles: Map<string, string>) {
  const password = await bcrypt.hash('ChangeMe123!', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@selamvoyages.test' },
    create: {
      email: 'admin@selamvoyages.test',
      passwordHash: password,
      status: 'ACTIVE',
      emailVerifiedAt: new Date(),
      profile: { create: { firstName: 'Platform', lastName: 'Admin', country: 'Ethiopia' } },
      roles: { create: [{ roleId: roles.get('SUPER_ADMIN')! }] },
    },
    update: {},
  });

  const finance = await prisma.user.upsert({
    where: { email: 'finance@selamvoyages.test' },
    create: {
      email: 'finance@selamvoyages.test',
      passwordHash: password,
      status: 'ACTIVE',
      emailVerifiedAt: new Date(),
      profile: { create: { firstName: 'Finance', lastName: 'Manager', country: 'Ethiopia' } },
      roles: { create: [{ roleId: roles.get('FINANCE_MANAGER')! }] },
    },
    update: {},
  });

  const partnerUser = await prisma.user.upsert({
    where: { email: 'partner@selamvoyages.test' },
    create: {
      email: 'partner@selamvoyages.test',
      phone: '+251911000001',
      passwordHash: password,
      status: 'ACTIVE',
      emailVerifiedAt: new Date(),
      profile: { create: { firstName: 'Sample', lastName: 'Operator', country: 'Ethiopia' } },
      roles: { create: [{ roleId: roles.get('VENDOR')! }] },
    },
    update: {},
  });

  const customer = await prisma.user.upsert({
    where: { email: 'traveller@selamvoyages.test' },
    create: {
      email: 'traveller@selamvoyages.test',
      passwordHash: password,
      status: 'ACTIVE',
      emailVerifiedAt: new Date(),
      profile: {
        create: {
          firstName: 'Sample',
          lastName: 'Traveller',
          nationality: 'Netherlands',
          country: 'Netherlands',
          currency: 'USD',
          preferences: { interests: ['HISTORICAL', 'HIKING_TREKKING'], pace: 'moderate' },
        },
      },
      roles: { create: [{ roleId: roles.get('CUSTOMER')! }] },
    },
    update: {},
  });

  return { admin, finance, partnerUser, customer };
}

async function seedVendor(userId: string) {
  return prisma.vendor.upsert({
    where: { userId },
    create: {
      userId,
      type: 'TOUR_OPERATOR',
      businessName: 'Sample Highland Tours',
      slug: 'sample-highland-tours',
      registrationNumber: 'SAMPLE-0001',
      contactEmail: 'partner@selamvoyages.test',
      contactPhone: '+251911000001',
      city: 'Addis Ababa',
      region: 'Addis Ababa',
      description: 'Sample partner account created by the seed script.',
      status: 'APPROVED',
      verifiedAt: new Date(),
      commissionRate: 12,
      services: { create: [{ type: 'TOUR' }, { type: 'EXPERIENCE' }] },
    },
    update: { status: 'APPROVED' },
  });
}

const DESTINATIONS = [
  {
    slug: 'lalibela',
    name: 'Lalibela',
    region: 'Amhara',
    summary:
      'Eleven churches cut down into volcanic rock in the 12th and 13th centuries, still in daily use.',
    guide:
      'Lalibela sits in the Lasta mountains of northern Amhara. The churches were cut down into the rock rather than built up from it, each freed from the surrounding stone and then hollowed out, with drainage trenches and tunnels linking the clusters. Services run early, and a licensed site guide is required at the entrance.',
    categories: ['HISTORICAL', 'RELIGIOUS_HERITAGE', 'CULTURAL'] as const,
    latitude: 12.031389,
    longitude: 39.047222,
    bestSeasonFrom: 10,
    bestSeasonTo: 3,
    recommendedDays: 3,
    altitudeMeters: 2500,
    difficulty: 'MODERATE' as const,
    isUnescoSite: true,
    isFeatured: true,
    travelTips:
      'Site tickets cover a fixed number of days, so plan both church clusters before buying. Mornings are cold at this altitude.',
    attractions: [
      { name: 'Bete Giyorgis', description: 'The cross-shaped church, best seen from the rim at first light.' },
      { name: 'Northern cluster', description: 'Bete Medhane Alem, Bete Maryam and four others.' },
      { name: 'Asheton Maryam', description: 'A monastery above the town, half a day on foot or by mule.' },
    ],
  },
  {
    slug: 'simien-mountains',
    name: 'Simien Mountains',
    region: 'Amhara',
    summary: 'Escarpments above 4,000 m, home to gelada, walia ibex and the Ethiopian wolf.',
    guide:
      'The Simien Mountains National Park runs along an escarpment north east of Gondar. Day walks start from Sankaber and Geech; longer traverses reach Chennek and Ras Dashen. Scouts are required, and nights at altitude are cold.',
    categories: ['MOUNTAINS', 'NATIONAL_PARK', 'WILDLIFE', 'ADVENTURE'] as const,
    latitude: 13.1875,
    longitude: 38.0667,
    bestSeasonFrom: 10,
    bestSeasonTo: 1,
    recommendedDays: 5,
    altitudeMeters: 3600,
    difficulty: 'CHALLENGING' as const,
    isUnescoSite: true,
    isFeatured: true,
    travelTips: 'Acclimatise in Gondar first. Layers, a warm sleeping bag and sun protection matter here.',
    attractions: [
      { name: 'Geech abyss', description: 'A viewpoint over the escarpment, often with gelada nearby.' },
      { name: 'Chennek', description: 'Camp where walia ibex are regularly seen.' },
    ],
  },
  {
    slug: 'danakil-depression',
    name: 'Danakil Depression',
    region: 'Afar',
    summary: 'Sulphur springs, salt pans worked by Afar caravans, and the lava lake of Erta Ale.',
    guide:
      'One of the hottest inhabited places on earth, more than 100 m below sea level in parts. Travel is by guided convoy with permits arranged by the operator, and the lava lake requires an overnight walk.',
    categories: ['ADVENTURE', 'PHOTOGRAPHY'] as const,
    latitude: 14.2417,
    longitude: 40.3,
    bestSeasonFrom: 11,
    bestSeasonTo: 2,
    recommendedDays: 4,
    difficulty: 'DEMANDING' as const,
    isFeatured: true,
    travelTips: 'Guided convoys only. Carry far more water than you expect to need.',
    attractions: [
      { name: 'Dallol', description: 'Sulphur and potash springs in yellow, green and orange.' },
      { name: 'Erta Ale', description: 'An active shield volcano with a persistent lava lake.' },
    ],
  },
  {
    slug: 'gondar',
    name: 'Gondar',
    region: 'Amhara',
    summary: 'A 17th-century royal enclosure, Debre Berhan Selassie, and the largest Timkat celebration.',
    guide:
      'Gondar was the capital from the 1630s. Fasil Ghebbi holds the castles of several emperors inside one wall, and Debre Berhan Selassie keeps its painted ceiling of winged faces. The bath of Fasilides fills for Timkat each January.',
    categories: ['HISTORICAL', 'CULTURAL', 'RELIGIOUS_HERITAGE'] as const,
    latitude: 12.6075,
    longitude: 37.4592,
    bestSeasonFrom: 11,
    bestSeasonTo: 3,
    recommendedDays: 2,
    isUnescoSite: true,
    isFeatured: true,
    travelTips: 'Book accommodation months ahead for Timkat in January.',
    attractions: [
      { name: 'Fasil Ghebbi', description: 'The royal enclosure and its castles.' },
      { name: 'Debre Berhan Selassie', description: 'Church known for its painted ceiling.' },
    ],
  },
  {
    slug: 'axum',
    name: 'Axum',
    region: 'Tigray',
    summary: 'Stelae fields and the remains of an empire that traded across the Red Sea.',
    guide:
      'Axum was the centre of a kingdom that minted its own coins and traded with Rome and India. The stelae field holds monolithic granite obelisks, the tallest of which once stood over 30 m.',
    categories: ['HISTORICAL', 'RELIGIOUS_HERITAGE'] as const,
    latitude: 14.1211,
    longitude: 38.7245,
    bestSeasonFrom: 10,
    bestSeasonTo: 3,
    recommendedDays: 2,
    isUnescoSite: true,
    travelTips: 'Check current travel advice for Tigray before planning this leg.',
    attractions: [
      { name: 'Northern stelae field', description: 'Monolithic granite obelisks, carved as storeyed towers.' },
      { name: 'Saint Mary of Zion', description: 'Church compound central to Ethiopian Orthodox tradition.' },
    ],
  },
  {
    slug: 'lake-tana',
    name: 'Lake Tana and the Blue Nile Falls',
    region: 'Amhara',
    summary: 'Island monasteries reached by boat from Bahir Dar, and the falls at Tis Issat.',
    guide:
      'Lake Tana is the source of the Blue Nile. Monasteries on its islands and peninsulas hold painted churches and manuscripts, several of which admit visitors.',
    categories: ['LAKES', 'WATERFALLS', 'RELIGIOUS_HERITAGE'] as const,
    latitude: 11.6,
    longitude: 37.3833,
    recommendedDays: 2,
    travelTips: 'The falls run strongest after the rains, from September to early November.',
    attractions: [
      { name: 'Ura Kidane Mehret', description: 'A painted monastery church on the Zege peninsula.' },
      { name: 'Tis Issat', description: 'The Blue Nile Falls, an hour south of Bahir Dar.' },
    ],
  },
  {
    slug: 'harar',
    name: 'Harar',
    region: 'Harari',
    summary: 'A walled old town of narrow lanes, mosques and shrines in eastern Ethiopia.',
    guide:
      'Harar Jugol, the fortified historic town, holds dozens of mosques and shrines inside its walls. Hyenas are fed at the edge of town after dark, a practice tied to the city for generations.',
    categories: ['CULTURAL', 'HISTORICAL'] as const,
    latitude: 9.3131,
    longitude: 42.1181,
    recommendedDays: 2,
    isUnescoSite: true,
    attractions: [{ name: 'Harar Jugol', description: 'The walled old town and its gates.' }],
  },
  {
    slug: 'bale-mountains',
    name: 'Bale Mountains',
    region: 'Oromia',
    summary: 'Afro-alpine moorland on the Sanetti Plateau and cloud forest at Harenna.',
    guide:
      'Bale Mountains National Park holds the largest population of Ethiopian wolf, best looked for on the Sanetti Plateau in the early morning, and the Harenna forest on the southern descent.',
    categories: ['MOUNTAINS', 'NATIONAL_PARK', 'WILDLIFE'] as const,
    latitude: 6.8667,
    longitude: 39.75,
    recommendedDays: 4,
    difficulty: 'MODERATE' as const,
    attractions: [{ name: 'Sanetti Plateau', description: 'High moorland where Ethiopian wolf is seen.' }],
  },
  {
    slug: 'omo-valley',
    name: 'Omo Valley',
    region: 'South Ethiopia',
    summary: 'Communities of the lower Omo, visited through local guides and market days.',
    guide:
      'The lower Omo is home to many peoples, among them the Hamar, Karo and Mursi. Visits are arranged through local guides, and market days are the usual way to meet people on their own terms.',
    categories: ['CULTURAL', 'PHOTOGRAPHY'] as const,
    latitude: 5.1,
    longitude: 36.1,
    bestSeasonFrom: 6,
    bestSeasonTo: 9,
    recommendedDays: 5,
    travelTips: 'Agree photography and payment with your guide before you arrive at a village.',
    attractions: [{ name: 'Turmi market', description: 'A Hamar market, busiest on its market day.' }],
  },
  {
    slug: 'addis-ababa',
    name: 'Addis Ababa',
    region: 'Addis Ababa',
    summary: 'The capital, and the start of most itineraries: museums, markets and coffee.',
    guide:
      'Addis Ababa sits at about 2,350 m. The National Museum holds the Lucy fossil cast, Merkato is one of the largest markets on the continent, and the coffee is the reason many travellers stay an extra day.',
    categories: ['CULTURAL', 'HISTORICAL', 'FAMILY'] as const,
    latitude: 9.0292,
    longitude: 38.7469,
    recommendedDays: 2,
    isFeatured: true,
    attractions: [
      { name: 'National Museum', description: 'Home to the cast of the Lucy fossil.' },
      { name: 'Merkato', description: 'A very large open market, best visited with a guide.' },
    ],
  },
];

async function seedDestinations() {
  const ids = new Map<string, string>();

  for (const entry of DESTINATIONS) {
    const { attractions, ...destination } = entry;
    const record = await prisma.destination.upsert({
      where: { slug: destination.slug },
      create: {
        ...destination,
        categories: [...destination.categories],
        state: 'PUBLISHED',
        seoTitle: `${destination.name}, Ethiopia - travel guide`,
        seoDescription: destination.summary,
      },
      update: { state: 'PUBLISHED', summary: destination.summary },
    });
    ids.set(destination.slug, record.id);

    for (const [index, attraction] of attractions.entries()) {
      const existing = await prisma.attraction.findFirst({
        where: { destinationId: record.id, name: attraction.name },
      });
      if (!existing) {
        await prisma.attraction.create({
          data: { ...attraction, destinationId: record.id, position: index },
        });
      }
    }
  }

  return ids;
}

/** Departure dates: the next six, two weeks apart, plus a festival date. */
function upcomingDepartures(count: number, durationDays: number) {
  const out: Array<{ startDate: Date; endDate: Date; isFestival: boolean }> = [];
  const base = new Date();
  base.setUTCHours(0, 0, 0, 0);
  for (let index = 0; index < count; index += 1) {
    const startDate = new Date(base.getTime() + (21 + index * 14) * 86_400_000);
    const endDate = new Date(startDate.getTime() + (durationDays - 1) * 86_400_000);
    out.push({ startDate, endDate, isFestival: false });
  }
  return out;
}

async function seedTours(vendorId: string, destinations: Map<string, string>) {
  const tours = [
    {
      slug: 'northern-route-churches-and-castles',
      title: 'Churches, Castles and the Northern Route',
      summary:
        'The classic northern circuit, flown between stops so the days are spent at the sites.',
      description:
        'Nine days from Addis Ababa to Axum, taking in Lake Tana, Gondar, a Simien day walk, Lalibela and the Axum stelae field, with licensed site guides throughout.',
      category: 'HISTORICAL' as const,
      durationDays: 9,
      durationNights: 8,
      departureLocation: 'Addis Ababa',
      arrivalLocation: 'Axum',
      minParticipants: 2,
      maxParticipants: 12,
      basePrice: 2480,
      childPrice: 1860,
      difficulty: 'MODERATE' as const,
      destinationSlugs: ['addis-ababa', 'lake-tana', 'gondar', 'simien-mountains', 'lalibela', 'axum'],
      included: [
        'Domestic flights',
        '8 nights accommodation',
        'Breakfast daily and 4 dinners',
        'Site entry and licensed guides',
        'Private vehicle and driver',
        'Airport transfers',
      ],
      excluded: [
        'International flights',
        'Visa fee',
        'Travel insurance',
        'Lunches and drinks',
        'Tips',
      ],
      cancellationPolicy:
        'Free cancellation up to 45 days before departure. 50 percent between 45 and 15 days. No refund inside 15 days.',
      itinerary: [
        { dayNumber: 1, title: 'Arrive Addis Ababa', description: 'Airport pickup, National Museum, welcome dinner with a coffee ceremony.', destinationSlug: 'addis-ababa' },
        { dayNumber: 2, title: 'Fly to Bahir Dar', description: 'Boat to the Lake Tana monasteries, then the Blue Nile Falls at Tis Issat.', destinationSlug: 'lake-tana' },
        { dayNumber: 3, title: 'Drive to Gondar', description: 'Fasil Ghebbi royal enclosure, Debre Berhan Selassie and the bath of Fasilides.', destinationSlug: 'gondar' },
        { dayNumber: 4, title: 'Simien day walk', description: 'Sankaber to Geech rim walk with gelada, back to Gondar for the night.', destinationSlug: 'simien-mountains' },
        { dayNumber: 5, title: 'Fly to Lalibela', description: 'Northern church cluster in the afternoon, when the courtyards are quietest.', destinationSlug: 'lalibela' },
        { dayNumber: 6, title: 'Lalibela, second cluster', description: 'Eastern cluster and Bete Giyorgis at first light, Asheton Maryam on foot.', destinationSlug: 'lalibela' },
        { dayNumber: 7, title: 'Fly to Axum', description: 'Northern stelae field and the archaeological museum.', destinationSlug: 'axum' },
        { dayNumber: 8, title: 'Axum', description: 'Saint Mary of Zion compound, Queen of Sheba bath, Dungur ruins.', destinationSlug: 'axum' },
        { dayNumber: 9, title: 'Departure', description: 'Transfer to the airport for the flight home.', destinationSlug: 'axum' },
      ],
      pricingTiers: [
        { minTravellers: 4, pricePerPerson: 2290 },
        { minTravellers: 8, pricePerPerson: 2120 },
      ],
    },
    {
      slug: 'simien-highlands-traverse',
      title: 'Simien Highlands Traverse',
      summary: 'Seven days on the escarpment, Debark to Chennek, with scouts and mule support.',
      description:
        'A trekking itinerary across the Simien escarpment with nights at Sankaber, Geech and Chennek, and a rest day for the Imet Gogo viewpoint.',
      category: 'HIKING_TREKKING' as const,
      durationDays: 7,
      durationNights: 6,
      departureLocation: 'Gondar',
      arrivalLocation: 'Gondar',
      minParticipants: 2,
      maxParticipants: 10,
      basePrice: 1740,
      difficulty: 'CHALLENGING' as const,
      destinationSlugs: ['gondar', 'simien-mountains'],
      included: ['Park fees and scouts', 'Mule support', 'Camping equipment', 'All meals on trek', 'Transfers from Gondar'],
      excluded: ['Flights', 'Sleeping bag', 'Travel insurance', 'Tips'],
      cancellationPolicy:
        'Free cancellation up to 30 days before departure. 50 percent between 30 and 10 days. No refund inside 10 days.',
      itinerary: [
        { dayNumber: 1, title: 'Gondar to Debark', description: 'Park office registration, drive to the first camp at Sankaber.', destinationSlug: 'simien-mountains' },
        { dayNumber: 2, title: 'Sankaber to Geech', description: 'Rim walk past the Jinbar waterfall, gelada troops along the way.', destinationSlug: 'simien-mountains' },
        { dayNumber: 3, title: 'Imet Gogo', description: 'Day walk to the viewpoint and back to Geech.', destinationSlug: 'simien-mountains' },
        { dayNumber: 4, title: 'Geech to Chennek', description: 'High traverse with walia ibex on the cliffs below the camp.', destinationSlug: 'simien-mountains' },
        { dayNumber: 5, title: 'Bwahit pass', description: 'Climb to the pass for views toward Ras Dashen, return to Chennek.', destinationSlug: 'simien-mountains' },
        { dayNumber: 6, title: 'Descend to Debark', description: 'Walk out and drive back to Gondar.', destinationSlug: 'gondar' },
        { dayNumber: 7, title: 'Gondar', description: 'Castles in the morning, then departure.', destinationSlug: 'gondar' },
      ],
      pricingTiers: [{ minTravellers: 4, pricePerPerson: 1620 }],
    },
    {
      slug: 'danakil-and-erta-ale-expedition',
      title: 'Danakil and Erta Ale Expedition',
      summary: 'Five days by convoy through the Afar depression, with a night at the lava lake.',
      description:
        'A guided convoy from Mekele through Hamed Ela to Dallol and the salt flats, then the overnight walk up Erta Ale.',
      category: 'ADVENTURE' as const,
      durationDays: 5,
      durationNights: 4,
      departureLocation: 'Mekele',
      arrivalLocation: 'Mekele',
      minParticipants: 4,
      maxParticipants: 8,
      basePrice: 1180,
      difficulty: 'DEMANDING' as const,
      destinationSlugs: ['danakil-depression'],
      included: ['4x4 convoy', 'Permits and local guides', 'Camping equipment', 'All meals', 'Armed escort as required'],
      excluded: ['Flights to Mekele', 'Travel insurance with high altitude and remote cover', 'Tips'],
      cancellationPolicy: 'Permits are bought in advance: 50 percent is non-refundable inside 21 days.',
      itinerary: [
        { dayNumber: 1, title: 'Mekele to Hamed Ela', description: 'Descend into the depression, first night at the camp.', destinationSlug: 'danakil-depression' },
        { dayNumber: 2, title: 'Dallol and the salt flats', description: 'Sulphur springs in the morning, salt caravans in the afternoon.', destinationSlug: 'danakil-depression' },
        { dayNumber: 3, title: 'To Erta Ale', description: 'Afternoon drive, then the walk up to the crater rim after dark.', destinationSlug: 'danakil-depression' },
        { dayNumber: 4, title: 'Lava lake and return', description: 'Dawn at the crater, then the drive back toward Mekele.', destinationSlug: 'danakil-depression' },
        { dayNumber: 5, title: 'Mekele', description: 'Arrive late morning, trip ends.', destinationSlug: 'danakil-depression' },
      ],
      pricingTiers: [],
    },
  ];

  for (const entry of tours) {
    const { destinationSlugs, itinerary, pricingTiers, ...tour } = entry;

    const record = await prisma.tour.upsert({
      where: { slug: tour.slug },
      create: {
        ...tour,
        vendorId,
        state: 'PUBLISHED',
        isFeatured: true,
        currency: 'USD',
        seoTitle: `${tour.title} - Selam Voyages`,
        seoDescription: tour.summary,
        destinations: {
          connect: destinationSlugs
            .map((slug) => destinations.get(slug))
            .filter((id): id is string => Boolean(id))
            .map((id) => ({ id })),
        },
      },
      update: { state: 'PUBLISHED', basePrice: tour.basePrice },
    });

    for (const day of itinerary) {
      await prisma.tourItineraryDay.upsert({
        where: { tourId_dayNumber: { tourId: record.id, dayNumber: day.dayNumber } },
        create: {
          tourId: record.id,
          dayNumber: day.dayNumber,
          title: day.title,
          description: day.description,
          destinationId: destinations.get(day.destinationSlug) ?? null,
        },
        update: { title: day.title, description: day.description },
      });
    }

    for (const tier of pricingTiers) {
      await prisma.tourGroupPrice.upsert({
        where: { tourId_minTravellers: { tourId: record.id, minTravellers: tier.minTravellers } },
        create: { tourId: record.id, ...tier },
        update: { pricePerPerson: tier.pricePerPerson },
      });
    }

    for (const departure of upcomingDepartures(6, tour.durationDays)) {
      await prisma.tourDeparture.upsert({
        where: { tourId_startDate: { tourId: record.id, startDate: departure.startDate } },
        create: {
          tourId: record.id,
          startDate: departure.startDate,
          endDate: departure.endDate,
          seatsTotal: tour.maxParticipants,
          status: 'SCHEDULED',
          isFestival: departure.isFestival,
        },
        update: {},
      });
    }
  }
}

async function seedStays(vendorId: string, destinations: Map<string, string>) {
  const hotel = await prisma.hotel.upsert({
    where: { slug: 'sample-escarpment-lodge-lalibela' },
    create: {
      vendorId,
      destinationId: destinations.get('lalibela') ?? null,
      slug: 'sample-escarpment-lodge-lalibela',
      name: 'Sample Escarpment Lodge',
      summary: 'Sample lodge record on the ridge above Lalibela, created by the seed script.',
      starRating: 4,
      city: 'Lalibela',
      facilities: ['Restaurant', 'Wifi in public areas', 'Airport transfer', 'Laundry'],
      state: 'PUBLISHED',
      policies: 'Check in from 14:00. Children welcome. No smoking indoors.',
      rooms: {
        create: [
          {
            name: 'Valley view double',
            description: 'Double room facing the escarpment.',
            maxAdults: 2,
            maxChildren: 1,
            roomsTotal: 8,
            basePrice: 120,
            breakfastIncluded: true,
            amenities: ['Private bathroom', 'Balcony', 'Heating'],
          },
          {
            name: 'Family suite',
            description: 'Two rooms with a shared sitting area.',
            maxAdults: 4,
            maxChildren: 2,
            roomsTotal: 3,
            basePrice: 210,
            breakfastIncluded: true,
            amenities: ['Private bathroom', 'Sitting area', 'Heating'],
          },
        ],
      },
    },
    update: { state: 'PUBLISHED' },
  });

  await prisma.vehicle.upsert({
    where: { slug: 'sample-landcruiser-with-driver' },
    create: {
      vendorId,
      slug: 'sample-landcruiser-with-driver',
      name: 'Toyota Land Cruiser with driver',
      class: 'FOUR_BY_FOUR',
      mode: 'WITH_DRIVER',
      passengerSeats: 4,
      luggageCapacity: 4,
      dailyRate: 190,
      pickupLocations: ['Addis Ababa', 'Mekele', 'Gondar'],
      features: ['Air conditioning', 'Roof rack', 'Long range tank'],
      rentalTerms: 'Fuel and driver accommodation are charged separately. Sample record.',
      state: 'PUBLISHED',
    },
    update: { state: 'PUBLISHED' },
  });

  await prisma.experience.upsert({
    where: { slug: 'coffee-ceremony-addis' },
    create: {
      vendorId,
      destinationId: destinations.get('addis-ababa') ?? null,
      slug: 'coffee-ceremony-addis',
      title: 'Coffee ceremony in a family home',
      summary: 'Green beans roasted, ground and brewed over charcoal, three rounds, with snacks.',
      durationHours: 2,
      pricePerPerson: 28,
      maxParticipants: 8,
      meetingPoint: 'Bole, Addis Ababa',
      included: ['Coffee', 'Snacks', 'Host and interpreter'],
      languages: ['en', 'am'],
      state: 'PUBLISHED',
    },
    update: { state: 'PUBLISHED' },
  });

  return hotel;
}

async function seedEvents(destinations: Map<string, string>) {
  const year = new Date().getUTCFullYear() + 1;

  const events = [
    {
      slug: `timkat-gondar-${year}`,
      title: 'Timkat in Gondar',
      summary: 'Epiphany processions and the blessing of the water at the bath of Fasilides.',
      startsAt: new Date(Date.UTC(year, 0, 19, 6, 0, 0)),
      venue: 'Bath of Fasilides, Gondar',
      destinationSlug: 'gondar',
      category: 'Religious festival',
    },
    {
      slug: `genna-lalibela-${year}`,
      title: 'Genna in Lalibela',
      summary: 'Ethiopian Christmas, with an all night vigil at the rock-hewn churches.',
      startsAt: new Date(Date.UTC(year, 0, 7, 4, 0, 0)),
      venue: 'Lalibela churches',
      destinationSlug: 'lalibela',
      category: 'Religious festival',
    },
    {
      slug: `meskel-addis-${year}`,
      title: 'Meskel at Meskel Square',
      summary: 'The Demera bonfire marking the finding of the True Cross.',
      startsAt: new Date(Date.UTC(year, 8, 27, 15, 0, 0)),
      venue: 'Meskel Square, Addis Ababa',
      destinationSlug: 'addis-ababa',
      category: 'Religious festival',
    },
  ];

  for (const event of events) {
    const { destinationSlug, ...data } = event;
    await prisma.event.upsert({
      where: { slug: data.slug },
      create: {
        ...data,
        destinationId: destinations.get(destinationSlug) ?? null,
        state: 'PUBLISHED',
        tickets: {
          create: [
            { name: 'Standard viewing', price: 15, quantity: 200 },
            { name: 'Guided group', price: 45, quantity: 40 },
          ],
        },
      },
      update: { state: 'PUBLISHED' },
    });
  }
}

async function seedCoupons() {
  await prisma.coupon.upsert({
    where: { code: 'TIMKAT26' },
    create: {
      code: 'TIMKAT26',
      description: 'Sample festival season discount',
      type: 'PERCENTAGE',
      value: 10,
      maxDiscount: 300,
      appliesTo: ['TOUR'],
      endsAt: new Date(Date.UTC(new Date().getUTCFullYear() + 1, 1, 28)),
      usageLimit: 200,
      perUserLimit: 1,
      active: true,
    },
    update: { active: true },
  });

  await prisma.coupon.upsert({
    where: { code: 'WELCOME50' },
    create: {
      code: 'WELCOME50',
      description: 'Sample fixed discount on a first booking',
      type: 'FIXED_AMOUNT',
      value: 50,
      currency: 'USD',
      minSpend: 500,
      usageLimit: 500,
      perUserLimit: 1,
      active: true,
    },
    update: { active: true },
  });
}

async function main(): Promise<void> {
  console.log('Seeding sample data');

  const roles = await seedRoles();
  console.log(`  roles and permissions: ${roles.size} roles`);

  const users = await seedUsers(roles);
  console.log('  users: admin, finance, partner, traveller (password ChangeMe123!)');

  const vendor = await seedVendor(users.partnerUser.id);
  console.log(`  partner: ${vendor.businessName}`);

  const destinations = await seedDestinations();
  console.log(`  destinations: ${destinations.size}`);

  await seedTours(vendor.id, destinations);
  console.log('  tours: 3, each with itinerary, group prices and 6 departures');

  await seedStays(vendor.id, destinations);
  console.log('  stays: 1 lodge with 2 room types, 1 vehicle, 1 experience');

  await seedEvents(destinations);
  console.log('  events: 3 festivals with ticket types');

  await seedCoupons();
  console.log('  coupons: TIMKAT26, WELCOME50');

  await prisma.setting.upsert({
    where: { key: 'seed.sample' },
    create: { key: 'seed.sample', value: { seeded: true, at: new Date().toISOString() } },
    update: { value: { seeded: true, at: new Date().toISOString() } },
  });

  console.log('Done. This data is sample inventory, not live.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
