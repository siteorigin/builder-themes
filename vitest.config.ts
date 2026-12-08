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
    ...(process.env.CI ? { testTimeout: 30_000, hookTimeout: 60_000 } : {})
  }
});
