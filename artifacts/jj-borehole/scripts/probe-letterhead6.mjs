/**
 * probe6 — extract embedded font binaries for g_d0_f1/f2 (letterhead's own
 * type) + sample exact text colours from the 3x render. All output stays in
 * _local/extracted/.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/, ""));
const OUT = path.join(ROOT, "_local", "extracted");

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const doc = await pdfjs.getDocument({
  data: new Uint8Array(readFileSync(path.join(ROOT, "_local", "Company Letterhead.pdf"))),
  useSystemFonts: true,
  isEvalSupported: false,
  disableFontFace: true,
}).promise;
const page = await doc.getPage(1);
await page.getOperatorList();

for (const id of ["g_d0_f1", "g_d0_f2"]) {
  try {
    const font = page.commonObjs.get(id);
    console.log(`${id}: keys=${Object.keys(font).join(",")}`);
    console.log(`  name=${font.name} loadedName=${font.loadedName} fontMatrix? data?`);
    for (const k of ["data", "font", "buf", "binaryData"]) {
      const v = font[k];
      if (v) {
        if (v instanceof Uint8Array || ArrayBuffer.isView(v)) {
          console.log(`  ${k}: typed len=${v.byteLength ?? v.length}`);
          writeFileSync(path.join(OUT, `font-${id}.${"bin"}`), Buffer.from(v.buffer ?? v, v.byteOffset ?? 0, v.byteLength ?? v.length));
        } else if (Array.isArray(v)) {
          console.log(`  ${k}: array len=${v.length} [0]=${v[0]}`);
          const buf = Buffer.from(v);
          writeFileSync(path.join(OUT, `font-${id}-${k}.bin`), buf);
        } else console.log(`  ${k}: ${typeof v}`);
      }
    }
    console.log(`  dataLen? ${font.dataLen}`);
  } catch (e) {
    console.log(`${id}: ${e.message}`);
  }
}

/* colour sampling from render */
const img = sharp(path.join(OUT, "letterhead-render-3x.png"));
const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
const sample = (label, x0, x1, y0, y1) => {
  // darkest pixel in band
  let best = null, bl = 1e9;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y * info.width + x) * info.channels;
    const l = data[i] + data[i + 1] + data[i + 2];
    if (l < bl) { bl = l; best = [data[i], data[i + 1], data[i + 2]]; }
  }
  console.log(`${label}: rgb(${best.join(",")}) #${best.map(v => v.toString(16).padStart(2, "0")).join("")}`);
};
// Member line: y ≈ (841.9-713.6)*3 ≈ 385 ± 10; x 543..1245
sample("Member of BWA line", 543, 1245, 370, 395);
// footer insurance: y ≈ (841.9-14.2)*3 ≈ 2483 ± 12; x 686..1100
sample("footer Insurance line", 686, 1100, 2470, 2495);
// email line: y ≈ (841.9-675.8)*3 ≈ 498; x 671..1345
sample("email line", 671, 1345, 485, 510);
// address line: y ≈ (841.9-686.8)*3 ≈ 465; x 671..1345
sample("address line", 671, 1345, 452, 477);
// rules y≈(841.9-642.8)*3≈597
sample("rule above address", 130, 1660, 590, 604);
sample("rule above footer ins", 130, 1660, 2465, 2478);
