import js from '@eslint/js';
import tseslint from 'typescript-eslint';

/**
 * One flat config for both apps. Type-aware rules are deliberately off: they
 * need the generated Prisma client, so they would fail on a fresh clone before
 * `npm run db:generate`. Turn them on in CI after the generate step if you want
 * them.
 */
export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.next/**',
      '**/coverage/**',
      'apps/api/prisma/migrations/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'smart'],
    },
  },
  {
    // The seed and setup scripts and tests are allowed to log and to use loose types.
    files: ['apps/api/prisma/seed.ts', 'apps/api/prisma/bootstrap.ts', '**/*.spec.ts'],
    rules: { 'no-console': 'off', '@typescript-eslint/no-explicit-any': 'off' },
  },
  {
    // Node build and check scripts: Node globals, and logging is their output.
    files: ['scripts/**/*.{js,mjs}', 'packages/*/scripts/**/*.ts'],
    languageOptions: { globals: { Buffer: 'readonly', process: 'readonly', console: 'readonly', URL: 'readonly' } },
    rules: { 'no-console': 'off' },
  },
);
