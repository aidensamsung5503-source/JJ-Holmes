/**
 * logo-compose.mjs — build the FULL letterhead lockup (splash + wordmark +
 * "Borehole Pumps (Pty) Ltd" + the two credential lines) as transparent PNGs.
 *
 * The letterhead PDF's small text renders as tofu through node PDF rasterisers,
 * but the repo already carries the font-rebuilt art (public/logo.png,
 * logo-light.png). This script composes that art with the two credential lines
 * rendered in the real fonts (Lato), matching the letterhead's layout and
 * colours — letterhead-true, no gen-models, fully transparent output.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";

const root = path.resolve(new URL("..", import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/, ""));
const pub = path.join(root, "public");
const fontDir = path.join(os.tmpdir(), "opencode", "fonts");

GlobalFonts.registerFromPath(path.join(fontDir, "lato-light.ttf"), "Lato Light");
GlobalFonts.registerFromPath(path.join(fontDir, "lato-regular.ttf"), "Lato");

const BASE = readFileSync(path.join(pub, "logo.png"));      // navy art, transparent
const LIGHT = readFileSync(path.join(pub, "logo-light.png")); // light art, transparent

/* letterhead metrics, scaled off the 1420px-wide art */
const ART_W = 1420;
const PAD_X = 70;
const CRED_FONT = 40;         // credential line font size
const CRED1_GAP = 68;         // art bottom -> line 1 top
const CRED_LINE_GAP = 58;     // line 1 bottom -> line 2 top
const CANVAS_W = ART_W + PAD_X * 2;

const CRED1 = "Member of the Borehole Water Association of Southern Africa";
const CRED2 = "Insurance Approved Service Providers";

function measure(text, font, size) {
  const c = createCanvas(10, 10);
  const ctx = c.getContext("2d");
  ctx.font = `${size}px "${font}"`;
  return ctx.measureText(text).width;
}

const w1 = measure(CRED1, "Lato Light", CRED_FONT);
const w2 = measure(CRED2, "Lato", CRED_FONT + 2);
console.log(`cred widths @${CRED_FONT}px: ${w1.toFixed(0)} / ${w2.toFixed(0)} (canvas ${CANVAS_W})`);

function compose(art, cred1Color, cred2Color) {
  const h1 = 48, h2 = 50;
  const height =
    art.height + CRED1_GAP + h1 + CRED_LINE_GAP + h2 + 40;

  const c = createCanvas(CANVAS_W, Math.round(height));
  const ctx = c.getContext("2d");

  ctx.drawImage(art, PAD_X, 0, art.width, art.height);

  const cx = CANVAS_W / 2;
  let y = art.height + CRED1_GAP + h1 - 6;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = cred1Color;
  ctx.font = `${CRED_FONT}px "Lato Light"`;
  ctx.fillText(CRED1, cx, y);

  y += h1 - 14 + CRED_LINE_GAP;
  ctx.fillStyle = cred2Color;
  ctx.font = `${CRED_FONT + 2}px "Lato"`;
  ctx.fillText(CRED2, cx, y);

  /* trim to ink bbox */
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  let minX = c.width, minY = c.height, maxX = 0, maxY = 0;
  for (let py = 0; py < c.height; py++) {
    for (let px2 = 0; px2 < c.width; px2++) {
      if (d[(py * c.width + px2) * 4 + 3] > 10) {
        if (px2 < minX) minX = px2;
        if (py < minY) minY = py;
        if (px2 > maxX) maxX = px2;
        if (py > maxY) maxY = py;
      }
    }
  }
  const pad = 14;
  minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
  maxX = Math.min(c.width - 1, maxX + pad); maxY = Math.min(c.height - 1, maxY + pad);
  const w = maxX - minX + 1, h = maxY - minY + 1;

  const out = createCanvas(w, h);
  out.getContext("2d").drawImage(c, minX, minY, w, h, 0, 0, w, h);
  return out;
}

/* @napi-rs/canvas ships its own Image class */
const { loadImage } = await import("@napi-rs/canvas");
const art1 = await loadImage(BASE);
const art2 = await loadImage(LIGHT);

const navyC = compose(art1, "#58595b", "#2a6ebb");
const lightC = compose(art2, "#a7b0d8", "#bcc8ff");

writeFileSync(path.join(pub, "logo-full-navy.png"), navyC.toBuffer("image/png"));
writeFileSync(path.join(pub, "logo-full-light.png"), lightC.toBuffer("image/png"));
console.log(`navy: ${navyC.width}x${navyC.height}`);
console.log(`light: ${lightC.width}x${lightC.height}`);

/* web-sized light variant for the hero brand moment */
const web = createCanvas(1100, Math.round((lightC.height / lightC.width) * 1100));
web.getContext("2d").drawImage(lightC, 0, 0, web.width, web.height);
writeFileSync(path.join(pub, "logo-full-light-web.png"), web.toBuffer("image/png"));
console.log(`web: ${web.width}x${web.height} ${(web.toBuffer("image/png").length / 1024).toFixed(0)} KB`);
