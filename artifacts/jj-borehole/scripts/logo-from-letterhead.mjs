/**
 * logo-from-letterhead.mjs — rebuild EVERY logo asset from the ORIGINAL
 * artwork embedded in the letterhead PDF (extracted pixel-exact by
 * extract-pdf-images.mjs into _local/extracted/p1-00-img_p0_1.png).
 *
 * Outputs (same filenames as before, so references don't churn):
 *   public/logo.png             navy full lockup, transparent
 *   public/logo-light.png       white full lockup, transparent
 *   public/logo-compact-light.png  white headline+spray crop, transparent
 *   public/logo-full-navy.png   navy lockup + the two credential lines,
 *                               letterhead-true (Calibri subsets pulled from
 *                               the PDF itself, black + #2f5597)
 *   public/favicon.png          dark tile + white spray + JJ from original art
 *   public/opengraph.jpg        1200×630 share card, true white mark
 *
 * Nothing but the six public/ assets is written outside _local/extracted/.
 * The letterhead PDF itself is never copied anywhere.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import sharp from "sharp";
import { createCanvas, GlobalFonts, loadImage } from "@napi-rs/canvas";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/, ""));
const PUB = path.join(ROOT, "public");
const EXT = path.join(ROOT, "_local", "extracted");
const NATIVE = path.join(EXT, "p1-00-img_p0_1.png"); // 314×144 RGB from the PDF
mkdirSync(EXT, { recursive: true });

/* ------------------------------------------------------------------ fonts */
const FONTS = [
  [path.join(EXT, "calibri-subset-54.ttf"), "LH Calibri Bold"], // letterhead's own bold subset
  [path.join(EXT, "calibri-subset-52.ttf"), "LH Calibri"],
  [path.join(os.tmpdir(), "opencode", "fonts", "fredoka-600.ttf"), "Fredoka"],
  [path.join(os.tmpdir(), "opencode", "fonts", "baloo2-700.ttf"), "Baloo 2"],
  [path.join(os.tmpdir(), "opencode", "fonts", "baloo2-800.ttf"), "Baloo 2 X"],
  [path.join(os.tmpdir(), "opencode", "fonts", "lato-regular.ttf"), "Lato"],
];
for (const [p, alias] of FONTS) {
  try { GlobalFonts.registerFromPath(p, alias); } catch (e) { console.log(`font ${alias}: ${e.message}`); }
}
const sysMono = GlobalFonts.families.find((f) => /consolas|cascadia|lucida console/i.test(f.familyName))?.familyName;
const sysSans = GlobalFonts.families.find((f) => /segoe ui|arial/i.test(f.familyName))?.familyName;
console.log(`fonts ready. system mono=${sysMono ?? "none"} sans=${sysSans ?? "none"}`);

/* --------------------------------------------------- 1. master RGBA unmix */
// Native bitmap: white background, two navy inks. Build straight-alpha RGBA by
// unmixing against white with per-band ink colours (kills JPEG mottling while
// preserving antialiasing exactly).
{
  const { data, info } = await sharp(NATIVE).raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;

  // dominant ink colour per horizontal band (spray / headline / subline)
  const bands = [[8, 33], [38, 96], [114, 136]];
  const inks = [];
  for (const [y0, y1] of bands) {
    const hist = new Map();
    for (let y = y0; y <= y1; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * C;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (255 - Math.min(r, g, b) < 60) continue; // white-ish
      const k = `${r >> 3 & ~0},${g >> 3},${b >> 3}`;
      hist.set(k, (hist.get(k) || 0) + 1);
    }
    const [k] = [...hist.entries()].sort((a, b) => b[1] - a[1])[0];
    const [kr, kg, kb] = k.split(",").map(Number);
    inks.push([kr * 8 + 4, kg * 8 + 4, kb * 8 + 4]);
  }
  console.log("inks:", inks.map((c) => `#${c.map(v => v.toString(16).padStart(2, "0")).join("")}`).join(" "));

  const rgba = Buffer.alloc(W * H * 4);
  for (let p = 0; p < W * H; p++) {
    const r = data[p * C], g = data[p * C + 1], b = data[p * C + 2];
    const dWhite = 255 - Math.min(r, g, b);
    if (dWhite < 10) { rgba[p * 4 + 3] = 0; continue; }
    // nearest ink
    let bi = 0, bd = Infinity;
    for (let k = 0; k < inks.length; k++) {
      const [kr, kg, kb] = inks[k];
      const d = (r - kr) ** 2 + (g - kg) ** 2 + (b - kb) ** 2;
      if (d < bd) { bd = d; bi = k; }
    }
    const [kr, kg, kb] = inks[bi];
    // least-squares alpha over channels (white=255 background)
    const wr = 255 - kr, wg = 255 - kg, wb = 255 - kb;
    const num = (255 - r) * wr + (255 - g) * wg + (255 - b) * wb;
    const den = wr * wr + wg * wg + wb * wb;
    let a = num / den;
    a = Math.max(0, Math.min(1, a));
    if (a < 0.04) a = 0;
    rgba[p * 4] = kr; rgba[p * 4 + 1] = kg; rgba[p * 4 + 2] = kb; rgba[p * 4 + 3] = Math.round(a * 255);
  }

  // trim to ink bbox (+ small pad), remembering band bounds for crops
  let minX = W, minY = H, maxX = 0, maxY = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (rgba[(y * W + x) * 4 + 3] > 0) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  console.log(`ink bbox native: x ${minX}..${maxX} y ${minY}..${maxY}`);
  const PAD = 4;
  const tx = Math.max(0, minX - PAD), ty = Math.max(0, minY - PAD);
  const tw = Math.min(W, maxX + PAD) - tx, th = Math.min(H, maxY + PAD) - ty;
  const trimmed = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
    .extract({ left: tx, top: ty, width: tw, height: th }).png().toBuffer();
  writeFileSync(path.join(EXT, "master-native-trimmed.png"), trimmed);
  console.log(`trimmed native: ${tw}x${th}`);

  // upscale ×4 with mild sharpen. sharp ≥0.34 removed explicit premultiply/
  // unpremultiply — resize on RGBA already premultiplies internally, so the
  // halo concern the old calls covered is handled by sharp itself now.
  const S = 4;
  const master = await sharp(trimmed)
    .resize(Math.round(tw * S), Math.round(th * S), { kernel: "lanczos3" })
    .sharpen({ sigma: 0.8, m1: 0.6, m2: 0.25 })
    .png().toBuffer();
  writeFileSync(path.join(EXT, "master.png"), master);
  const mm = await sharp(master).metadata();
  console.log(`master: ${mm.width}x${mm.height}`);

  const mw = mm.width, mh = mm.height;

  /* ------------------------------------------------- 2. logo.png (navy) */
  writeFileSync(path.join(PUB, "logo.png"), master);

  /* -------------------------------------------- 3. logo-light.png (white) */
  const white = await sharp(master).linear([0, 0, 0], [255, 255, 255]).png().toBuffer();
  writeFileSync(path.join(PUB, "logo-light.png"), white);

  /* --------------------------- 4. logo-compact-light.png (headline+spray) */
  // native bands (relative to untrimmed): spray y8..33, headline y38..96
  // after trim (ty = minY - PAD): convert then scale
  const cTop = Math.max(0, 8 - PAD) - ty, cBot = (96 + PAD) - ty;
  const ch = Math.round((cBot - cTop) * S);
  const compact = await sharp(white)
    .extract({ left: 0, top: Math.round(cTop * S), width: mw, height: ch })
    .png().toBuffer();
  writeFileSync(path.join(PUB, "logo-compact-light.png"), compact);
  const cm = await sharp(compact).metadata();
  console.log(`compact: ${cm.width}x${cm.height}`);

  /* --------------------------------------- 5. logo-full-navy.png (creds) */
  // letterhead metrics (art 267pt wide on the page):
  //   cred1 font 9pt, baseline 9pt below art bottom, width 233pt, black, bold
  //   cred2 width 137.7pt of 267 art, #2f5597, bold; line rhythm ~6.5% of artW
  const artW = mw;
  const cred1TargetW = artW * (233 / 267);
  const cred2TargetW = artW * (137.7 / 267);
  const cred1BaseY = mh + artW * (9 / 267);
  const cred2BaseY = cred1BaseY + artW * (92 / 1420);
  const CANW = Math.round(artW * 1.1);
  const credFont1 = artW * (9 / 267);
  const canvas = createCanvas(CANW, Math.round(cred2BaseY + credFont1 * 1.6));
  const ctx = canvas.getContext("2d");
  const art = await loadImage(master);
  ctx.drawImage(art, Math.round((CANW - artW) / 2), 0, artW, mh);

  const drawCred = (text, baseY, size0, targetW, color) => {
    ctx.fillStyle = color;
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    let size = size0;
    ctx.font = `${size}px "LH Calibri Bold"`;
    let w = ctx.measureText(text).width;
    size *= targetW / w; // match the letterhead's exact line width
    ctx.font = `${size}px "LH Calibri Bold"`;
    w = ctx.measureText(text).width;
    ctx.fillText(text, (CANW - w) / 2, baseY);
    return w;
  };
  const w1 = drawCred("Member of the Borehole Water Association of Southern Africa", cred1BaseY, credFont1, cred1TargetW, "#000000");
  const w2 = drawCred("Insurance Approved Service Providers", cred2BaseY, credFont1, cred2TargetW, "#2f5597");
  console.log(`cred widths: ${w1.toFixed(0)} / ${w2.toFixed(0)} (targets ${cred1TargetW.toFixed(0)} / ${cred2TargetW.toFixed(0)})`);

  // trim full-navy to ink bbox + pad
  const fullRaw = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let fx0 = canvas.width, fy0 = canvas.height, fx1 = 0, fy1 = 0;
  for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
    if (fullRaw.data[(y * canvas.width + x) * 4 + 3] > 8) {
      if (x < fx0) fx0 = x; if (x > fx1) fx1 = x;
      if (y < fy0) fy0 = y; if (y > fy1) fy1 = y;
    }
  }
  const fpad = Math.round(artW * 0.01);
  fx0 = Math.max(0, fx0 - fpad); fy0 = Math.max(0, fy0 - fpad);
  fx1 = Math.min(canvas.width - 1, fx1 + fpad); fy1 = Math.min(canvas.height - 1, fy1 + fpad);
  const fullPng = await sharp(fullRaw.data, { raw: { width: canvas.width, height: canvas.height, channels: 4 } })
    .extract({ left: fx0, top: fy0, width: fx1 - fx0 + 1, height: fy1 - fy0 + 1 })
    .png().toBuffer();
  writeFileSync(path.join(PUB, "logo-full-navy.png"), fullPng);
  const fm = await sharp(fullPng).metadata();
  console.log(`full-navy: ${fm.width}x${fm.height}`);

  /* ------------------------------------------------- 6. favicon.png */
  // measure current favicon geometry (tile radius + white-art placement)
  {
    const { data: fd, info: fi } = await sharp(path.join(PUB, "favicon.png")).raw().toBuffer({ resolveWithObject: true });
    const FW = fi.width, FCH = fi.channels;
    const at = (x, y) => { const i = (y * FW + x) * FCH; return [fd[i], fd[i + 1], fd[i + 2], fd[i + 3]]; };
    let rEdge = 0; for (let x = 0; x < FW; x++) if (at(x, FW >> 1)[3] > 128) { rEdge = x; break; }
    // white bbox rows
    const wrows = [], wcols = [];
    for (let y = 0; y < fi.height; y++) { let n = 0; for (let x = 0; x < FW; x++) { const [r, g, b, a] = at(x, y); if (a > 128 && r > 190 && g > 190 && b > 190) n++; } wrows.push(n); }
    for (let x = 0; x < FW; x++) { let n = 0; for (let y = 0; y < fi.height; y++) { const [r, g, b, a] = at(x, y); if (a > 128 && r > 190 && g > 190 && b > 190) n++; } wcols.push(n); }
    const bandsOf = (arr, min = 2) => {
      const b = []; let s = -1;
      arr.forEach((n, i) => { if (n >= min && s < 0) s = i; if (n < min && s >= 0) { b.push([s, i - 1]); s = -1; } });
      if (s >= 0) b.push([s, arr.length - 1]);
      return b;
    };
    console.log(`favicon radius-x=${rEdge}; white row bands=${JSON.stringify(bandsOf(wrows))} col bands=${JSON.stringify(bandsOf(wcols))}`);
  }

  // crops from the master (white fill): spray band and first headline col band
  // spray: native rows 8..33 → relative; cols computed within that band
  {
    const { data: nd, info: ni } = await sharp(NATIVE).raw().toBuffer({ resolveWithObject: true });
    const NW = ni.width, NC = ni.channels;
    const colBand = (y0, y1, gap = 4) => {
      const cols = [];
      for (let x = 0; x < NW; x++) { let n = 0; for (let y = y0; y <= y1; y++) { const i = (y * NW + x) * NC; if (255 - Math.min(nd[i], nd[i + 1], nd[i + 2]) > 60) n++; } cols.push(n); }
      const b = []; let s = -1, last = -gap - 1;
      cols.forEach((n, x) => {
        if (n > 0) { if (x - last > gap && s >= 0) { b.push([s, last]); s = -1; } if (s < 0) s = x; last = x; }
      });
      if (s >= 0) b.push([s, last]);
      return b;
    };
    const sprayCols = colBand(8, 33);
    const headCols = colBand(38, 96);
    console.log(`spray col bands: ${JSON.stringify(sprayCols)}; headline col bands: ${JSON.stringify(headCols.slice(0, 3))}`);
    const [sy0, sy1] = [8, 33];
    const [sx0, sx1] = sprayCols[0];
    const [hy0, hy1] = [38, 96];
    const [hx0, hx1] = headCols[0];
    const spray = await sharp(white).extract({
      left: Math.round((sx0 - PAD - tx) * S), top: Math.round((sy0 - PAD - ty) * S),
      width: Math.round((sx1 - sx0 + 1 + 2 * PAD) * S), height: Math.round((sy1 - sy0 + 1 + 2 * PAD) * S),
    }).png().toBuffer();
    const jj = await sharp(white).extract({
      left: Math.round((hx0 - PAD - tx) * S), top: Math.round((hy0 - PAD - ty) * S),
      width: Math.round((hx1 - hx0 + 1 + 2 * PAD) * S), height: Math.round((hy1 - hy0 + 1 + 2 * PAD) * S),
    }).png().toBuffer();
    writeFileSync(path.join(EXT, "crop-spray.png"), spray);
    writeFileSync(path.join(EXT, "crop-jj.png"), jj);
    const sm = await sharp(spray).metadata(), jm = await sharp(jj).metadata();
    console.log(`spray crop ${sm.width}x${sm.height}; jj crop ${jm.width}x${jm.height}`);

    // compose favicon: tile #0a0a13, spray top-centre, JJ below-centre
    const FS = 256;
    const fc = createCanvas(FS, FS);
    const fx = fc.getContext("2d");
    fx.fillStyle = "#0a0a13";
    // rounded rect (radius measured from current ≈ 56)
    const rad = 56;
    fx.beginPath();
    fx.moveTo(rad, 0); fx.arcTo(FS, 0, FS, FS, rad); fx.arcTo(FS, FS, 0, FS, rad);
    fx.arcTo(0, FS, 0, 0, rad); fx.arcTo(0, 0, FS, 0, rad); fx.closePath(); fx.fill();
    const sprayImg = await loadImage(spray);
    const jjImg = await loadImage(jj);
    const sprayW = 150;
    const sprayH = Math.round(sprayImg.height * (sprayW / sprayImg.width));
    fx.drawImage(sprayImg, (FS - sprayW) / 2, 34, sprayW, sprayH);
    const jjW = 96;
    const jjH = Math.round(jjImg.height * (jjW / jjImg.width));
    fx.drawImage(jjImg, (FS - jjW) / 2, 150, jjW, jjH);
    writeFileSync(path.join(PUB, "favicon.png"), fc.toBuffer("image/png"));
    console.log("favicon written");
  }

  /* ------------------------------------------------ 7. opengraph.jpg */
  {
    const W2 = 1200, H2 = 630;
    const oc = createCanvas(W2, H2);
    const ox = oc.getContext("2d");
    // bg: flat #080810 + soft teal glow bottom-right + faint lift behind logo
    ox.fillStyle = "#080810"; ox.fillRect(0, 0, W2, H2);
    const g1 = ox.createRadialGradient(1240, 660, 40, 1240, 660, 520);
    g1.addColorStop(0, "rgba(22,58,74,0.5)"); g1.addColorStop(1, "rgba(22,58,74,0)");
    ox.fillStyle = g1; ox.fillRect(0, 0, W2, H2);
    const g2 = ox.createRadialGradient(250, 120, 20, 250, 120, 420);
    g2.addColorStop(0, "rgba(110,110,150,0.07)"); g2.addColorStop(1, "rgba(110,110,150,0)");
    ox.fillStyle = g2; ox.fillRect(0, 0, W2, H2);

    // true white lockup, same slot as before (x78, top 57, h 143)
    const lightImg = await loadImage(white);
    const lh = 143, lw = Math.round(lightImg.width * (lh / lightImg.height));
    ox.drawImage(lightImg, 78, 57, lw, lh);

    // chip (mono, tracked, right-aligned to 1059, baseline 74)
    ox.fillStyle = "#a0a0ac";
    ox.textBaseline = "alphabetic";
    const chip = "EST. 1984 - ALBERTON, GAUTENG & SURROUNDINGS";
    ox.font = `15px "${sysMono ?? "monospace"}"`;
    const track = 2.4;
    let cw = 0; for (const ch2 of chip) cw += ox.measureText(ch2).width + track;
    let cx = 1059 - cw;
    for (const ch2 of chip) { ox.fillText(ch2, cx, 74); cx += ox.measureText(ch2).width + track; }

    // aqua rule
    ox.fillStyle = "#72d9e8"; ox.fillRect(80, 322, 64, 5);

    // headline (rounded bold) — white then periwinkle
    const HEAD = '"Fredoka", "Baloo 2", "LH Calibri Bold", sans-serif';
    ox.font = `58px ${HEAD}`;
    ox.fillStyle = "#ffffff"; ox.fillText("Clean water,", 80, 410);
    ox.fillStyle = "#b7b9fb"; ox.fillText("engineered to last.", 80, 481);

    // subline + domain
    ox.font = `24px "${sysSans ?? "sans-serif"}"`;
    ox.fillStyle = "#cfcfd9"; ox.fillText("Borehole, pump & solar water systems - Gauteng & surrounding areas", 80, 541);
    ox.font = `22px "${sysMono ?? "monospace"}"`;
    ox.fillStyle = "#8fd4e4"; ox.fillText("jjholmesboreholepumps.co.za", 80, 582);

    const ogBuf = oc.toBuffer("image/jpeg", 84);
    await sharp(ogBuf).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(PUB, "opengraph.jpg"));
    console.log("opengraph.jpg written");
  }
}

console.log("BUILD DONE");
