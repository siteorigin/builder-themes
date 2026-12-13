import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

// The same aliases as tsconfig.json: Builder's modules come from the pinned submodule.
export default defineConfig({
  resolve: {
    alias: {
      '@shared': resolve('builder/src/shared'),
      '@engine': resolve('builder/src/engine'),
      '@pipeline': resolve('builder/src/pipeline'),
      '@generator': resolve('builder/src/generator'),
      '@catalogue': resolve('builder/src/catalogue'),
      '@agent': resolve('builder/src/agent'),
      '@runtime': resolve('builder/src/runtime'),
      '@builder-scripts': resolve('builder/scripts'),
      '@builder': resolve('builder/src'),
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
