/**
 * probe-letterhead.mjs — dump the letterhead's image placement rect and
 * text layout (positions, sizes, colours) so the recomposed assets can be
 * metric-true to the original. Read-only; prints to stdout.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/, ""));
const PDF = path.join(ROOT, "_local", "Company Letterhead.pdf");

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const OPS = pdfjs.OPS;

const doc = await pdfjs.getDocument({
  data: new Uint8Array(readFileSync(PDF)),
  useSystemFonts: true,
  isEvalSupported: false,
  disableFontFace: true,
}).promise;
const page = await doc.getPage(1);
const vp1 = page.getViewport({ scale: 1 });

/* walk operator list, tracking CTM + fill colour */
const ops = await page.getOperatorList();
let ctm = [1, 0, 0, 1, 0, 0];
let fill = [0, 0, 0];
const mul = (m1, m2) => [
  m1[0] * m2[0] + m1[1] * m2[2],
  m1[0] * m2[1] + m1[1] * m2[3],
  m1[2] * m2[0] + m1[3] * m2[2],
  m1[2] * m2[1] + m1[3] * m2[3],
  m1[4] * m2[0] + m1[5] * m2[2] + m2[4],
  m1[4] * m2[1] + m1[5] * m2[3] + m2[5],
];
const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

const events = [];
for (let i = 0; i < ops.fnArray.length; i++) {
  const fn = ops.fnArray[i];
  const args = ops.argsArray[i];
  switch (fn) {
    case OPS.save: events.push({ t: "save", ctm: [...ctm] }); break;
    case OPS.restore: ctm = events.findLast?.(e => e.t === "save")?.ctm ?? ctm; events.push({ t: "restore" }); break;
    case OPS.transform: ctm = mul(ctm, args); break;
    case OPS.setFillRGBColor:
      fill = args.slice();
      events.push({ t: "fillColor", rgb: fill });
      break;
    case OPS.setFillGrayColor:
    case OPS.setFillDeviceGrayColor:
    case OPS.setFillGrayColorAlt: {
      const g = typeof args[0] === "number" ? args[0] : args[0][0];
      fill = [g * 255, g * 255, g * 255];
      events.push({ t: "fillColor", rgb: fill });
      break;
    }
    case OPS.setFillCMYKColor: {
      const [c, m, y2, k] = args;
      const r = 255 * (1 - Math.min(1, c + k));
      const g = 255 * (1 - Math.min(1, m + k));
      const b = 255 * (1 - Math.min(1, y2 + k));
      fill = [r, g, b];
      events.push({ t: "fillColor", rgb: fill });
      break;
    }
    case OPS.paintImageXObject: {
      // image unit square mapped through ctm
      const [x0, y0] = apply(ctm, 0, 0);
      const [x1, y1] = apply(ctm, 1, 1);
      events.push({
        t: "image",
        id: args[0],
        rect: { x0, y0, x1, y1 },
        ctm: [...ctm],
      });
      break;
    }
    case OPS.showText:
    case OPS.showSpacedText: {
      const glyphs = Array.isArray(args[0]) ? args[0] : [args[0]];
      let width = 0;
      for (const g of glyphs) {
        if (typeof g === "number") width += g / 1000; // spacing
        else if (g && typeof g.width === "number") width += g.width / 1000 * (g.fontChar ? 1 : 1);
      }
      const [ex, ey] = apply(ctm, 0, 0);
      events.push({ t: "text", x: ex, y: ey, fill: [...fill], nGlyphs: glyphs.length, widthUnits: width, ctm: [...ctm] });
      break;
    }
  }
}

// reconcile: pdfjs text uses text matrix, not ctm — easier via getTextContent for positions
const tc = await page.getTextContent({ includeMarkedContent: false });
console.log(`\npage ${vp1.width.toFixed(1)}x${vp1.height.toFixed(1)}pt (PDF y up)\n`);
console.log("--- images (CTM unit-square corners, PDF coords, y up) ---");
for (const e of events) if (e.t === "image") {
  console.log(`id=${e.id} rect: x ${Math.min(e.rect.x0, e.rect.x1).toFixed(1)}..${Math.max(e.rect.x0, e.rect.x1).toFixed(1)}  y ${Math.min(e.rect.y0, e.rect.y1).toFixed(1)}..${Math.max(e.rect.y0, e.rect.y1).toFixed(1)}  ctm=[${e.ctm.map(v => +v.toFixed(3))}]`);
}
console.log("--- text items (PDF coords, y up, from getTextContent) ---");
let lastY = null;
for (const item of tc.items) {
  if (!item.str || !item.str.trim()) continue;
  const [a, b, c, d, e, f] = item.transform;
  const x = e, yTop = f;
  const size = Math.hypot(b, d) || d || Math.abs(b);
  console.log(`y=${yTop.toFixed(1)} x=${x.toFixed(1)} size=${size.toFixed(2)} font=${item.fontName} w=${item.width.toFixed(1)} "${item.str.replace(/\s+/g, " ").slice(0, 80)}"`);
}

/* colour sample from the page render of image band via extracted bitmap? — skip */
/* Also: crop the native bitmap rows to find logo ink rows/cols profiles */
const img = sharp(path.join(ROOT, "_local", "extracted", "p1-00-img_p0_1.png"));
const raw = await img.raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = raw.info;
const inkRow = [], inkCol = [];
const isInk = (r, g, b) => (255 - Math.min(r, g, b)) > 60;
for (let y = 0; y < H; y++) {
  let n = 0;
  for (let x = 0; x < W; x++) if (isInk(raw.data[(y * W + x) * 3], raw.data[(y * W + x) * 3 + 1], raw.data[(y * W + x) * 3 + 2])) n++;
  inkRow.push(n);
}
for (let x = 0; x < W; x++) {
  let n = 0;
  for (let y = 0; y < H; y++) if (isInk(raw.data[(y * W + x) * 3], raw.data[(y * W + x) * 3 + 1], raw.data[(y * W + x) * 3 + 2])) n++;
  inkCol.push(n);
}
const rows = inkRow.map((n, y) => ({ y, n })).filter(r => r.n > 0);
const bands = [];
if (rows.length) {
  let start = rows[0].y, prev = rows[0].y;
  for (const r of rows.slice(1)) {
    if (r.y - prev > 2) { bands.push([start, prev]); start = r.y; }
    prev = r.y;
  }
  bands.push([start, prev]);
}
console.log("--- ink row bands (native 314x144) ---");
console.log(JSON.stringify(bands));
const cols = inkCol.map((n, x) => ({ x, n })).filter(r => r.n > 0);
const cbands = [];
if (cols.length) {
  let start = cols[0].x, prev = cols[0].x;
  for (const r of cols.slice(1)) {
    if (r.x - prev > 3) { cbands.push([start, prev]); start = r.x; }
    prev = r.x;
  }
  cbands.push([start, prev]);
}
console.log("--- ink col bands (gaps>3) ---");
console.log(JSON.stringify(cbands));

/* dominant ink colours */
const hist = new Map();
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = (y * W + x) * 3;
  const r = raw.data[i], g = raw.data[i + 1], b = raw.data[i + 2];
  if (!isInk(r, g, b)) continue;
  const k = `${r >> 3},${g >> 3},${b >> 3}`;
  hist.set(k, (hist.get(k) || 0) + 1);
}
console.log("--- dominant ink colours (top 8, /8 buckets) ---");
console.log([...hist.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)
  .map(([k, n]) => `${k} (${k.split(",").map(v => (v * 8 + 4).toString(16).padStart(2, "0")).join("")}): ${n}`).join("\n"));
