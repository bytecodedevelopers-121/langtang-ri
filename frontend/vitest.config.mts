import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      // The real package throws outside a React Server Components build.
      "server-only": path.resolve(import.meta.dirname, "tests/shims/server-only.ts"),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["tests/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}", "tests/integration/**/*.test.{ts,tsx}"],
    env: { NEXT_PUBLIC_SITE_URL: "http://localhost:3000", API_URL: "http://api.test/api", REVALIDATION_SECRET: "test-secret" },
  },
});
