import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/__tests__/**/*.test.ts'],
    // Tests of the built site; run with `pnpm test:dist` after `pnpm build`.
    exclude: ['**/node_modules/**', 'src/**/__tests__/built/**'],
    environment: 'node',
  },
});
