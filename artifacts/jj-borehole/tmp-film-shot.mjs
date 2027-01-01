/* TEMP structure-agent verification: film section renders, plays, controls work. */
import { chromium } from "@playwright/test";

const [, , W = "1440", H = "900", OUT_A = "shot-a.png", OUT_B = "shot-b.png", OUT_C = ""] =
  process.argv;

const url = "http://localhost:5183/?site=1&preview=1984";
const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: Number(W), height: Number(H) },
});
page.on("console", (m) => {
  if (m.type() === "error") errors.push(`console: ${m.text().slice(0, 160)}`);
});
page.on("pageerror", (e) => errors.push(`pageerror: ${String(e).slice(0, 160)}`));

await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
await page.waitForTimeout(3_000);

/* video element must NOT exist before the film is approached */
const before = await page.evaluate(() => ({
  videoMounted: !!document.querySelector('#film video'),
  hasFilm: !!document.getElementById("film"),
}));
console.log("PRE-APPROACH", JSON.stringify(before));

await page.evaluate(() => document.getElementById("film")?.scrollIntoView({ block: "start" }));
await page.waitForTimeout(4_500);

const stateA = await page.evaluate(() => {
  const v = document.querySelector("#film video");
  const btn = document.querySelector("#film [data-film-sound]");
  return {
    videoMounted: !!v,
    paused: v ? v.paused : null,
    muted: v ? v.muted : null,
    t: v ? Number(v.currentTime.toFixed(2)) : null,
    soundLabel: btn ? btn.textContent.trim() : null,
    ls: localStorage.getItem("jj-film-sound"),
  };
});
console.log("AT_FILM_START", JSON.stringify(stateA));
await page.screenshot({ path: OUT_A });

/* click the sound control (trusted gesture) → unmuted play must start */
await page.click("#film [data-film-sound]");
await page.waitForTimeout(1_200);
const stateB = await page.evaluate(() => {
  const v = document.querySelector("#film video");
  const btn = document.querySelector("#film [data-film-sound]");
  return {
    paused: v ? v.paused : null,
    muted: v ? v.muted : null,
    t: v ? Number(v.currentTime.toFixed(2)) : null,
    soundLabel: btn ? btn.textContent.trim() : null,
    ls: localStorage.getItem("jj-film-sound"),
  };
});
console.log("AFTER_SOUND_CLICK", JSON.stringify(stateB));
await page.screenshot({ path: OUT_B });

/* exit melt + caption at the film's lower edge */
await page.evaluate(() => window.scrollBy(0, Math.round(window.innerHeight * 0.65)));
await page.waitForTimeout(1_500);
await page.screenshot({ path: OUT_C || OUT_B + ".exit.png" });

/* persistence: reload → preference must survive */
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(2_000);
const stateC = await page.evaluate(() => {
  const btn = document.querySelector("#film [data-film-sound]");
  return {
    ls: localStorage.getItem("jj-film-sound"),
    soundLabel: btn ? btn.textContent.trim() : null,
  };
});
console.log("AFTER_RELOAD", JSON.stringify(stateC));

console.log("ERRORS", JSON.stringify(errors));
await browser.close();
