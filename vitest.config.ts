import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    include: ["lib/**/*.test.{ts,tsx}", "types/**/*.test.{ts,tsx}"],
    clearMocks: true,
    restoreMocks: true,
    setupFiles: ["./vitest-setup.ts"],
    env: {
      NEXT_PUBLIC_CORE_SERVICE_BASE_URL_API: "https://api.test.com",
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});
