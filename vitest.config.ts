import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    coverage: { reporter: ['text', 'lcov'], all: false },
    include: ['src/**/*.test.{ts,tsx}'],
  },
});

