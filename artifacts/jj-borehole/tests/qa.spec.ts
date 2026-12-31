import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

/**
 * QA suite — AGENTS.md §7 gates:
 *   per-route full-page screenshots at 3 viewports
 *   zero horizontal overflow
 *   zero console errors
 *   axe a11y — no critical/serious violations
 * Routes behind the Coming Soon gate use ?site=1&preview=1984.
 */

const PREVIEW = "?site=1&preview=1984";

const ROUTES = [
  { path: "/", name: "home", gated: false },
  { path: "/journal", name: "journal", gated: true },
  { path: "/journal/borehole-yield-testing", name: "article-yield", gated: true },
  { path: "/journal/solar-pump-array-sizing", name: "article-solar", gated: true },
  { path: "/journal/borehole-rehabilitation-roi", name: "article-roi", gated: true },
  { path: "/configurator", name: "configurator", gated: true },
  { path: "/insurance", name: "insurance", gated: true },
  { path: "/privacy", name: "privacy", gated: true },
  { path: "/terms", name: "terms", gated: true },
];

const SHOT_DIR = resolve(process.cwd(), "test-results", "qa-shots");
mkdirSync(SHOT_DIR, { recursive: true });

/** Collect console errors + uncaught exceptions on a page. */
function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text().slice(0, 200)}`);
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${String(e).slice(0, 200)}`));
  return errors;
}

/** Navigate and let the SPA, fonts and entrance animations settle. */
async function settle(page: Page, route: string) {
  await page.goto(route, { waitUntil: "networkidle", timeout: 60_000 });
  await page.waitForTimeout(2_500);
}

function urlFor(route: { path: string; gated: boolean }): string {
  return route.gated ? `${route.path}${PREVIEW}` : route.path;
}

for (const route of ROUTES) {
  test.describe(`route ${route.name}`, () => {
    test("overflow + console clean + screenshot", async ({ page }, testInfo) => {
      const errors = trackErrors(page);
      await settle(page, urlFor(route));

      const overflow = await page.evaluate(() => {
        const d = document.documentElement;
        return Math.max(0, d.scrollWidth - d.clientWidth);
      });
      expect(
        overflow,
        `${route.name} horizontal overflow @ ${testInfo.project.name}`,
      ).toBeLessThanOrEqual(1);

      expect(
        errors,
        `${route.name} console errors @ ${testInfo.project.name}`,
      ).toEqual([]);

      await page.screenshot({
        path: resolve(SHOT_DIR, `${route.name}-${testInfo.project.name}.png`),
        fullPage: true,
      });
    });

    test("axe: no critical/serious violations", async ({ page }, testInfo) => {
      await settle(page, urlFor(route));
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      const bad = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious",
      );
      const summary = bad
        .map((v) => `${v.id}(${v.nodes.length})`)
        .join(", ");
      expect(
        bad,
        `${route.name} axe violations @ ${testInfo.project.name}: ${summary}`,
      ).toEqual([]);
    });
  });
}

test.describe("launch gate", () => {
  test("public home without preview key shows the Coming Soon gate", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle", timeout: 60_000 });
    await expect(page).toHaveTitle(/Coming Soon/i);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("home freezes clean: no overflow, no console errors", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`/${PREVIEW}`, { waitUntil: "networkidle", timeout: 60_000 });
    await page.waitForTimeout(2_000);
    const overflow = await page.evaluate(() => {
      const d = document.documentElement;
      return Math.max(0, d.scrollWidth - d.clientWidth);
    });
    expect(overflow).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
});
