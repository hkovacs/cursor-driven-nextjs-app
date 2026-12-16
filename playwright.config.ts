import { defineConfig, devices } from "@playwright/test";
import { baseURL, loadTestEnv } from "./tests/support/env";

loadTestEnv();

const origin = baseURL();
const port = new URL(origin).port || "3000";

/**
 * Next.js 15 notes:
 * - App Router handlers are exercised over HTTP. Importing `route.ts` in a
 *   test does not run the request lifecycle.
 * - The dev server matches `npm run dev` (Turbopack). Playwright reuses a
 *   server that is already listening, and starts one otherwise.
 * - Browser tests use a fresh profile, so demo localStorage does not touch
 *   the developer's saved tasks. API tests share the server's in-memory list.
 */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: origin,
    trace: "on-first-retry",
  },
  webServer: {
    command: `env -u npm_config_devdir npx next dev --turbopack --port ${port}`,
    url: origin,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: "api",
      testDir: "./tests/api",
      use: {
        baseURL: origin,
      },
    },
    {
      name: "browser",
      testDir: "./tests/e2e",
      use: {
        ...devices["Desktop Chrome"],
        baseURL: origin,
      },
    },
  ],
});
