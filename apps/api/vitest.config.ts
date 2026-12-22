import { defineConfig } from 'vitest/config';

/**
 * Vitest rather than Jest: NestJS 12 is published as ES modules (and
 * @nestjs/common uses import.meta), which Jest's CommonJS runtime cannot load.
 */
export default defineConfig({
  test: {
    root: 'src',
    include: ['**/*.spec.ts'],
    environment: 'node',
    globals: true,
    setupFiles: ['./test-setup.ts'],
    coverage: { reportsDirectory: '../coverage' },
  },
});
