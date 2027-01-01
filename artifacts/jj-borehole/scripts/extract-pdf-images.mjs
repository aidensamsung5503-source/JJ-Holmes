/**
 * extract-pdf-images.mjs — pull every embedded raster image out of the
 * letterhead PDF at its NATIVE bitmap (pixel-exact), plus a high-DPI page
 * render for layout reference. Writes into _local/extracted/ (gitignored).
 *
 * Nothing here touches public/ — the letterhead itself never leaves _local/.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/, ""));
const PDF = path.join(ROOT, "_local", "Company Letterhead.pdf");
const OUT = path.join(ROOT, "_local", "extracted");
mkdirSync(OUT, { recursive: true });

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const OPS = pdfjs.OPS;

const data = new Uint8Array(readFileSync(PDF));
const doc = await pdfjs.getDocument({
  data,
  useSystemFonts: true,
  isEvalSupported: false,
  disableFontFace: true,
}).promise;

console.log(`pages: ${doc.numPages}`);

/** Decode a pdfjs internal image object into a PNG buffer. */
function imageToPng(img, tag) {
  const { width: w, height: h } = img;
  if (img.bitmap) {
    // ImageBitmap path (browser only) — shouldn't happen in node
    console.log(`${tag}: bitmap (unsupported here) ${w}x${h}`);
    return null;
  }
  const kind = img.kind;
  const d = img.data;
  if (!d) return null;
  let out;
  if (kind === 2) {
    // RGB_24BPP
    out = Buffer.from(d.buffer, d.byteOffset, d.byteLength);
    return sharp(out, { raw: { width: w, height: h, channels: 3 } }).png().toBuffer();
  }
  if (kind === 3) {
    // RGBA_32BPP
    out = Buffer.from(d.buffer, d.byteOffset, d.byteLength);
    return sharp(out, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
  }
  if (kind === 1) {
    // GRAYSCALE_1BPP (packed bits, rows padded to byte boundary)
    const rowBytes = w >> 3;
    const extra = (w & 7) === 0 ? 0 : 1;
    const gray = Buffer.alloc(w * h, 255);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const byte = d[y * (rowBytes + extra) + (x >> 3)];
        const bit = (byte >> (7 - (x & 7))) & 1;
        gray[y * w + x] = bit ? 255 : 0;
      }
    }
    return sharp(gray, { raw: { width: w, height: h, channels: 1 } }).png().toBuffer();
  }
  console.log(`${tag}: unknown kind ${kind}`);
  return null;
}

for (let pno = 1; pno <= doc.numPages; pno++) {
  const page = await doc.getPage(pno);
  const opList = await page.getOperatorList();

  // Collect image object ids in draw order
  const entries = [];
  for (let i = 0; i < opList.fnArray.length; i++) {
    const fn = opList.fnArray[i];
    const args = opList.argsArray[i];
    if (fn === OPS.paintImageXObject || fn === OPS.paintJpegXObject) {
      const id = typeof args[0] === "string" ? args[0] : args[0]?.obj ?? args[0];
      entries.push({ fn, id, i });
    } else if (fn === OPS.paintInlineImageXObject) {
      entries.push({ fn, inline: args[0], i });
    } else if (fn === OPS.paintImageMaskXObject) {
      entries.push({ fn, mask: args[0], i });
    }
  }

  console.log(`page ${pno}: ${entries.length} image draw op(s)`);

  for (let k = 0; k < entries.length; k++) {
    const e = entries[k];
    try {
      let img = null;
      let label = "";
      if (e.id != null) {
        img = await page.objs.get(e.id);
        label = e.id;
      } else if (e.inline) {
        img = e.inline;
        label = "inline";
      } else if (e.mask) {
        img = e.mask;
        label = "mask";
      }
      if (!img) { console.log(`  [${k}] ${label}: no image object`); continue; }
      console.log(`  [${k}] id=${label} ${img.width}x${img.height} kind=${img.kind} dataLen=${img.data?.length} hasBitmap=${!!img.bitmap} count=${img.dataLen ?? ""}`);
      const png = await imageToPng(img, label);
      if (png) {
        const f = path.join(OUT, `p${pno}-${String(k).padStart(2, "0")}-${label.replace(/[^A-Za-z0-9_-]/g, "_")}.png`);
        writeFileSync(f, png);
        console.log(`     -> ${f}`);
      }
    } catch (err) {
      console.log(`  [${k}] FAILED: ${err.message}`);
    }
  }

  // Also record the CTM around each image draw so we know placement scale
  // (kept simple: dump ops sequence for reference)
}

// High-DPI render of page 1 for layout inspection
const page1 = await doc.getPage(1);
const vp = page1.getViewport({ scale: 3.0 });
console.log(`page size: ${page1.getViewport({ scale: 1 }).width}x${page1.getViewport({ scale: 1 }).height} pt, render ${vp.width}x${vp.height}`);
if (!existsSync(path.join(OUT, "page1-render.png"))) {
  console.log("NOTE: full-page render skipped in this pass (no canvas factory).");
}
console.log("done");
