import { defineConfig } from 'vitest/config';

export default defineConfig({
  // The test files share one database, so they take turns.
  test: { fileParallelism: false, globalSetup: './tests/global-setup.ts', setupFiles: './tests/env.ts', include: ['tests/**/*.test.ts', 'src/**/*.test.ts'] },
});
