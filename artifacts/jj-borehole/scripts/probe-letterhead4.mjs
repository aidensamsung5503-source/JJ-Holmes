import { readFileSync } from "node:fs";
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const OPS = pdfjs.OPS;
const doc = await pdfjs.getDocument({ data: new Uint8Array(readFileSync("_local/Company Letterhead.pdf")), useSystemFonts: true, isEvalSupported: false, disableFontFace: true }).promise;
const page = await doc.getPage(1);
const ops = await page.getOperatorList();
const names = Object.entries(OPS).filter(([k]) => /fill|Fill|color|Color/.test(k));
console.log(names.map(([k, v]) => `${k}=${v}`).join("\n"));
const seen = new Map();
for (let i = 0; i < ops.fnArray.length; i++) {
  const fn = ops.fnArray[i];
  if (names.some(([, v]) => v === fn)) {
    const key = `${fn}:${JSON.stringify(ops.argsArray[i]).slice(0, 60)}`;
    seen.set(key, (seen.get(key) || 0) + 1);
  }
}
console.log([...seen.keys()].join("\n"));
