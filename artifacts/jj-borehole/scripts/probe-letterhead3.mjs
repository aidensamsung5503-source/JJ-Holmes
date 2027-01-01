import { readFileSync } from "node:fs";
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const OPS = pdfjs.OPS;
const doc = await pdfjs.getDocument({ data: new Uint8Array(readFileSync("_local/Company Letterhead.pdf")), useSystemFonts: true, isEvalSupported: false, disableFontFace: true }).promise;
const page = await doc.getPage(1);
const ops = await page.getOperatorList();
let fill = null;
const fills = [];
for (let i = 0; i < ops.fnArray.length; i++) {
  const fn = ops.fnArray[i];
  if (fn === OPS.setFillRGBColor) fill = ops.argsArray[i].map(v => Math.round(v));
  else if (fn === OPS.setFillGrayColor || fn === OPS.setFillGrayColorAlt) {
    const g = Array.isArray(ops.argsArray[i][0]) ? ops.argsArray[i][0][0] : ops.argsArray[i][0];
    fill = [Math.round(g * 255), Math.round(g * 255), Math.round(g * 255)];
  } else if (fn === OPS.setFillCMYKColor) {
    const [c, m, y2, k] = ops.argsArray[i];
    fill = [Math.round(255 * (1 - Math.min(1, c + k))), Math.round(255 * (1 - Math.min(1, m + k))), Math.round(255 * (1 - Math.min(1, y2 + k)))];
  } else if (fn === OPS.showText || fn === OPS.showSpacedText) {
    fills.push(fill);
  }
}
const tc = await page.getTextContent({ includeMarkedContent: false });
const items = tc.items.filter(it => it.str && it.str.trim());
console.log("showText ops:", fills.length, "text items:", items.length);
items.forEach((it, i) => {
  const f = fills[i];
  const col = f ? `rgb(${f.join(",")}) #${f.map(v => v.toString(16).padStart(2, "0")).join("")}` : "?";
  console.log(`${col}  size=${it.transform[3].toFixed(1)} y=${it.transform[5].toFixed(1)} x=${it.transform[4].toFixed(1)}  "${it.str.slice(0, 55)}"`);
});
