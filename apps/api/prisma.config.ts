import path from 'node:path';
import { config } from 'dotenv';
import { defineConfig } from 'prisma/config';

/**
 * Prisma 7 reads connection details from here, not from schema.prisma.
 * The runtime client gets its connection through the pg driver adapter in
 * PrismaService, so this file only serves the CLI (migrate, seed, studio).
 */
// The API reads .env from the repository root; a local apps/api/.env wins.
config({ path: ['.env', path.join('..', '..', '.env')], quiet: true });

export default defineConfig({
  schema: path.join('prisma', 'schema.prisma'),
  migrations: {
    path: path.join('prisma', 'migrations'),
    seed: 'ts-node --transpile-only prisma/seed.ts',
  },
  datasource: {
    // Not env(): that throws when unset, and `prisma generate` runs in builds
    // that have no database. Commands that connect still fail without it.
    url: process.env.DATABASE_URL ?? '',
  },
});
