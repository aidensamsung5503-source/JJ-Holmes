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
  if (fn === OPS.setFillRGBColor) fill = ops.argsArray[i][0];
  else if (fn === OPS.setFillGray) { const g = ops.argsArray[i][0]; fill = g < 1 ? `#${Math.round(g*255).toString(16).padStart(2,"0").repeat(3)}` : g; }
  else if (fn === OPS.showText || fn === OPS.showSpacedText) fills.push(fill);
}
const tc = await page.getTextContent({ includeMarkedContent: false });
const items = tc.items.filter(it => it.str && it.str.trim());
console.log("showText ops:", fills.length, "text items:", items.length);
items.forEach((it, i) => {
  console.log(`${String(fills[i]).padEnd(10)} size=${it.transform[3].toFixed(1)} y=${it.transform[5].toFixed(1)} x=${it.transform[4].toFixed(1)} font=${it.fontName}  "${it.str.slice(0, 55)}"`);
});
