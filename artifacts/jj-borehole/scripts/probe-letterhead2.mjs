/**
 * probe2 — text fill colours from the operator list + full-page render
 * reference (tofu-prone, for spacing/colour reference only; stays in _local).
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/, ""));
const PDF = path.join(ROOT, "_local", "Company Letterhead.pdf");
mkdirSync(path.join(ROOT, "_local", "extracted"), { recursive: true });

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const OPS = pdfjs.OPS;

const doc = await pdfjs.getDocument({
  data: new Uint8Array(readFileSync(PDF)),
  useSystemFonts: true,
  isEvalSupported: false,
  disableFontFace: true,
}).promise;
const page = await doc.getPage(1);
const ops = await page.getOperatorList();

/* correlate text ops with preceding fill colour ops */
let fill = null;
const textRuns = [];
for (let i = 0; i < ops.fnArray.length; i++) {
  const fn = ops.fnArray[i];
  if (fn === OPS.setFillRGBColor) fill = ops.argsArray[i].slice();
  else if (fn === OPS.setFillGrayColor || fn === OPS.setFillGrayColorAlt) {
    const g = Array.isArray(ops.argsArray[i][0]) ? ops.argsArray[i][0][0] : ops.argsArray[i][0];
    fill = [g * 255, g * 255, g * 255];
  } else if (fn === OPS.setFillCMYKColor) {
    const [c, m, y2, k] = ops.argsArray[i];
    fill = [255 * (1 - Math.min(1, c + k)), 255 * (1 - Math.min(1, m + k)), 255 * (1 - Math.min(1, y2 + k))];
  } else if (fn === OPS.showText || fn === OPS.showSpacedText) {
    const glyphs = Array.isArray(ops.argsArray[0]) ? ops.argsArray[0] : [ops.argsArray[0]];
    let str = "";
    for (const g of glyphs) if (g && typeof g === "object" && "unicode" in g) str += g.unicode ?? "";
    if (str.trim()) textRuns.push({ str: str.slice(0, 60), fill: fill ? fill.map(v => Math.round(v)) : null });
  }
}
console.log("--- text runs with fill colours ---");
for (const t of textRuns) console.log(`rgb(${t.fill?.join(",")}) "${t.str}"`);

/* page render reference via @napi-rs/canvas */
try {
  const { createCanvas } = await import("@napi-rs/canvas");
  const canvasFactory = {
    create(width, height) {
      const canvas = createCanvas(width, height);
      return { canvas, context: canvas.getContext("2d") };
    },
    reset(canvasAndContext, width, height) {
      canvasAndContext.canvas.width = width;
      canvasAndContext.canvas.height = height;
    },
    destroy(canvasAndContext) {
      canvasAndContext.canvas.width = 0;
      canvasAndContext.canvas.height = 0;
      canvasAndContext.canvas = null;
      canvasAndContext.context = null;
    },
  };
  const scale = 3.0;
  const vp = page.getViewport({ scale });
  const canvas = createCanvas(Math.ceil(vp.width), Math.ceil(vp.height));
  const ctx = canvas.getContext("2d");
  await page.render({
    canvasContext: ctx,
    viewport: vp,
    canvasFactory,
    background: "#ffffff",
  }).promise;
  writeFileSync(path.join(ROOT, "_local", "extracted", "letterhead-render-3x.png"), canvas.toBuffer("image/png"));
  console.log(`render written: ${Math.ceil(vp.width)}x${Math.ceil(vp.height)}`);
} catch (e) {
  console.log("render failed:", e.message);
}
