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
import { config } from 'dotenv';
config({ path: ['.env', '../../.env'] });
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { seedContent } from './seed-content';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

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

  const content = await seedContent(prisma, vendor.id, users.admin.id);
  console.log(`  content in 6 languages: ${JSON.stringify(content)}`);
  const destinations = new Map(
    (await prisma.destination.findMany({ select: { id: true, slug: true } })).map((d) => [d.slug, d.id]),
  );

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
