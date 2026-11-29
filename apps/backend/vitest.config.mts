import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    // Les tests d'intégration partagent une base PostgreSQL réelle : exécution séquentielle.
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 60_000,
    globalSetup: ['tests/global-setup.ts'],
    setupFiles: ['tests/setup-env.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**'],
      exclude: ['src/scripts/**', 'src/server.ts'],
      thresholds: { lines: 80 },
    },
  },
});
