import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    // Playwright specs live under tests/ and must not be picked up by vitest:
    // they use async test.describe()/page fixtures, which vitest cannot run.
    exclude: ['**/node_modules/**', '**/dist/**', '**/tests/**/*.spec.ts'],
  },
});
