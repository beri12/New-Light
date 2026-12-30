/**
 * First-run setup for a real deployment. Runs before every API start and only
 * fills in what is missing:
 *
 * - roles and permissions
 * - the first administrator, from ADMIN_EMAIL and ADMIN_PASSWORD
 * - the starter website content, once, so edits made in the admin are kept
 *
 * Unlike seed.ts it creates no sample accounts, hotels, events or coupons.
 */
import { config } from 'dotenv';
config({ path: ['.env', '../../.env'], quiet: true });
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { DEFAULT_SETTINGS } from '@selam/content';
import * as bcrypt from 'bcrypt';
import { seedContent } from './seed-content';
import { seedRoles } from './seed-roles';

const CONTENT_KEY = 'bootstrap.content';
const MIN_PASSWORD = 12;

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function ensureAdmin(superAdminRoleId: string) {
  const existing = await prisma.user.findFirst({
    where: { deletedAt: null, roles: { some: { roleId: superAdminRoleId } } },
    orderBy: { createdAt: 'asc' },
  });
  if (existing) return existing;

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (!email) {
    console.warn('Bootstrap: no administrator yet. Set ADMIN_EMAIL and ADMIN_PASSWORD, then restart.');
    return null;
  }
  if (password.length < MIN_PASSWORD) {
    throw new Error(`ADMIN_PASSWORD must be at least ${MIN_PASSWORD} characters`);
  }
  // Never promote an account someone registered on the public site.
  if (await prisma.user.findUnique({ where: { email } })) {
    throw new Error('ADMIN_EMAIL already belongs to an account without administrator rights');
  }
  const admin = await prisma.user.create({
    data: {
      email,
      passwordHash: await bcrypt.hash(password, 12),
      status: 'ACTIVE',
      emailVerifiedAt: new Date(),
      profile: { create: { firstName: 'Site', lastName: 'Administrator', country: 'Ethiopia' } },
      roles: { create: [{ roleId: superAdminRoleId }] },
    },
  });
  console.log('Bootstrap: administrator created');
  return admin;
}

async function ensureContent(adminId: string) {
  const marker = await prisma.setting.findUnique({ where: { key: CONTENT_KEY } });
  const state = (marker?.value as { state?: string } | undefined)?.state;
  if (state === 'done') return;
  // Content without a marker came from somewhere else: leave it alone.
  if (!marker && (await prisma.destination.count()) > 0) return;

  // "started" lets an interrupted first run resume instead of being skipped.
  await prisma.setting.upsert({
    where: { key: CONTENT_KEY },
    create: { key: CONTENT_KEY, value: { state: 'started' } },
    update: {},
  });
  // The agency itself is the operator of its own journeys.
  const vendor = await prisma.vendor.upsert({
    where: { userId: adminId },
    create: {
      userId: adminId,
      type: 'TOUR_OPERATOR',
      businessName: 'New Light Tour and Travel',
      slug: 'new-light-tour-and-travel',
      contactEmail: DEFAULT_SETTINGS.contactEmail,
      contactPhone: DEFAULT_SETTINGS.contactPhone,
      status: 'APPROVED',
      verifiedAt: new Date(),
      commissionRate: 0,
      services: { create: [{ type: 'TOUR' }] },
    },
    update: {},
  });
  const counts = await seedContent(prisma, vendor.id, adminId);
  await prisma.setting.update({ where: { key: CONTENT_KEY }, data: { value: { state: 'done' } } });
  console.log(`Bootstrap: starter content created ${JSON.stringify(counts)}`);
}

async function main(): Promise<void> {
  const roles = await seedRoles(prisma);
  const admin = await ensureAdmin(roles.get('SUPER_ADMIN')!);
  if (admin) await ensureContent(admin.id);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
