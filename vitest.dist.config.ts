import { defineConfig } from 'vitest/config';

/** Tests that read the built site in dist/. Run `pnpm build` first. */
export default defineConfig({
  envPrefix: ['VITE_', 'PUBLIC_ENABLE_RSS'],
  test: {
    include: ['src/**/__tests__/built/**/*.test.ts'],
    environment: 'node',
  },
});
