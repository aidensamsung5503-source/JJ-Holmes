/* TEMP pass 2: entry seam, reduced motion, persisted-sound blocked path. */
import { chromium } from "@playwright/test";

const url = "http://localhost:5183/?site=1&preview=1984";
const browser = await chromium.launch();

/* the preloader holds scroll for ~6.5s on first visit — wait it out */
async function loadAndSettle(page) {
  for (let i = 0; i < 4; i++) {
    await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
    await page.waitForSelector(".pl-root", { state: "detached", timeout: 30_000 }).catch(() => {});
    /* the parallel three-agent edits BoreholeScene mid-flight — a fetch
       during a write 500s and Vite overlays the page; retry once cleanly */
    const broken = await page.evaluate(
      () => !!document.querySelector("vite-error-overlay"),
    );
    if (!broken) break;
    await page.waitForTimeout(8_000);
  }
  await page.waitForTimeout(1_500);
}


/* --- desktop: entry seam (ticker just above the film) --- */
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
  await page.waitForTimeout(2_500);
  await page.evaluate(() => {
    const film = document.getElementById("film");
    if (film) window.scrollTo(0, film.getBoundingClientRect().top + window.scrollY - 260);
  });
  await page.waitForTimeout(2_000);
  await page.screenshot({ path: process.env.OUT_ENTRY });
  await page.close();
}

/* --- reduced motion: poster + play control, no autoplay --- */
{
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
  await page.waitForTimeout(2_500);
  await page.evaluate(() => document.getElementById("film")?.scrollIntoView({ block: "start" }));
  await page.waitForTimeout(2_000);
  const st = await page.evaluate(() => {
    const v = document.querySelector("#film video");
    return {
      paused: v ? v.paused : null,
      t: v ? Number(v.currentTime.toFixed(2)) : null,
      hasPlayControl: !!Array.from(document.querySelectorAll("#film button")).find((b) =>
        b.textContent.includes("Play film"),
      ),
    };
  });
  console.log("REDUCED", JSON.stringify(st));
  await page.screenshot({ path: process.env.OUT_REDUCE });
  await page.close();
}

/* --- persisted sound=1: film must NOT autoplay unmuted; play control shows --- */
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
  await page.evaluate(() => localStorage.setItem("jj-film-sound", "1"));
  for (let i = 0; i < 5; i++) {
    await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
    await page.waitForSelector(".pl-root", { state: "detached", timeout: 30_000 }).catch(() => {});
    await page.waitForTimeout(4_000); /* let the lazy hero chunk resolve/overlay */
    const broken = await page.evaluate(
      () => !!document.querySelector("vite-error-overlay"),
    );
    if (!broken) break;
    await page.waitForTimeout(10_000);
  }
  await page.evaluate(() => document.getElementById("film")?.scrollIntoView({ block: "start" }));
  await page.waitForTimeout(2_500);
  const st = await page.evaluate(() => {
    const v = document.querySelector("#film video");
    const play = Array.from(document.querySelectorAll("#film button")).find((b) =>
      b.textContent.includes("Play"),
    );
    return {
      muted: v ? v.muted : null,
      paused: v ? v.paused : null,
      playControlLabel: play ? play.textContent.trim() : null,
    };
  });
  console.log("PERSISTED_SOUND", JSON.stringify(st));
  await page.evaluate(() => localStorage.removeItem("jj-film-sound"));
  await page.screenshot({ path: process.env.OUT_PERSIST });
  await page.close();
}

await browser.close();
