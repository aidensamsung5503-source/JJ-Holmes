/* TEMP diagnostic — hero blend check (delete after use) */
const { chromium } = require("@playwright/test");

(async () => {
  const mobile = process.argv.includes("--mobile");
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 } });
  await p.goto("http://localhost:5184/?site=1&preview=1984", { waitUntil: "networkidle" });
  await p.waitForTimeout(6000);
  await p.evaluate(() => document.querySelector(".jj-hero-blend")?.scrollIntoView({ block: "center" }));
  await p.waitForTimeout(2500);

  const info = await p.evaluate(() => {
    const el = document.querySelector(".jj-hero-blend");
    if (!el) return { found: false };
    const r = el.getBoundingClientRect();
    const img = el.querySelector("img");
    const canvas = el.querySelector("canvas");
    return {
      found: true,
      kind: canvas ? "3d" : img ? "fallback-img" : "empty",
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
    };
  });
  console.log(JSON.stringify(info, null, 2));

  const r = await p.evaluate(() => {
    const b = document.querySelector(".jj-hero-blend").getBoundingClientRect();
    return { x: b.x, y: b.y, w: b.width, h: b.height };
  });
  await p.screenshot({
    path: process.env.TEMP + "\\opencode\\blend-fallback.png",
    clip: {
      x: Math.max(0, r.x - 30),
      y: Math.max(0, r.y - 40),
      width: Math.min(390, r.w + 60),
      height: Math.min(844, r.h + 80),
    },
  });
  await b.close();
})();
