import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

// The same aliases as tsconfig.json: Studio's modules come from the pinned submodule.
export default defineConfig({
  resolve: {
    alias: {
      '@shared': resolve('studio/src/shared'),
      '@engine': resolve('studio/src/engine'),
      '@pipeline': resolve('studio/src/pipeline'),
      '@generator': resolve('studio/src/generator'),
      '@catalogue': resolve('studio/src/catalogue'),
      '@agent': resolve('studio/src/agent'),
      '@runtime': resolve('studio/src/runtime'),
      '@builder-scripts': resolve('studio/scripts'),
      '@builder': resolve('studio/src'),
      '@themes': resolve('themes')
    }
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    // Many tests build or load every theme's release (tests/content.test.ts, site-grid, ship-readiness,
    // sample-defaults), which takes a minute or more on a developer machine and grows with every theme added. These are
    // ceilings for a hang, not expected durations.
    testTimeout: 120_000,
    hookTimeout: 300_000
  }
});
