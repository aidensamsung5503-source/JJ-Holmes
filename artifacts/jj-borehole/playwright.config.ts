import { defineConfig, devices } from "@playwright/test";

/**
 * QA suite config — see AGENTS.md §7.
 * Runs against the dev server (fast, same layout code); the production
 * build is separately verified by `pnpm build` + preview + CDN checks.
 * Three viewports: 1440 desktop / 834 tablet / 390 mobile.
 */
const PORT = 5180;
// Dev servers intentionally serve at base "/" (vite.config.ts: production
// only moves to /JJ-Holmes/). Never add the production prefix here.
const baseURL = `http://localhost:${PORT}/`;

export default defineConfig({
  testDir: "./tests",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  retries: process.env.CI ? 2 : 1,
  reporter: [["list"], ["html", { open: "never" }]],
  outputDir: "./test-results",
  use: {
    baseURL,
    headless: true,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command: `pnpm exec vite --config vite.config.ts --port ${PORT} --strictPort`,
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "tablet",
      use: { ...devices["Desktop Chrome"], viewport: { width: 834, height: 1112 } },
    },
    {
      name: "mobile",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
