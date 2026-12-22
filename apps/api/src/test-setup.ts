import 'reflect-metadata';
import { vi } from 'vitest';

// The specs were written for Jest; `vi` covers the parts they use (jest.fn).
(globalThis as unknown as { jest: typeof vi }).jest = vi;
