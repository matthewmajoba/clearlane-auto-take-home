import { defineConfig } from "@playwright/test";

/**
 * End-to-end tests.
 *
 *   npm run test:e2e                 builds, starts on :3100 and runs
 *   BASE_URL=http://localhost:3000 npm run test:e2e   reuse a running server
 *   PW_CHANNEL=chrome npm run test:e2e                use installed Chrome
 *                                                     (or msedge) instead of
 *                                                     `npx playwright install`
 */
const PORT = Number(process.env.PORT ?? 3100);
const baseURL = process.env.BASE_URL ?? `http://localhost:${PORT}`;
const channel = process.env.PW_CHANNEL || undefined;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  // The mock API waits 1.2s on purpose; under a busy dev server it can take
  // a few seconds, so allow up to the app's own 10s request timeout.
  expect: { timeout: 10_000 },
  use: { baseURL, channel, trace: "retain-on-failure" },
  projects: [
    {
      name: "desktop-1440",
      use: { browserName: "chromium", channel, viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile-375",
      use: {
        browserName: "chromium",
        channel,
        viewport: { width: 375, height: 812 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `npm run build && npm run start -- --port ${PORT}`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 240_000,
      },
});
