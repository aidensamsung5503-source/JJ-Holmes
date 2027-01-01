/** probe7 — scan raw PDF bytes for embedded font streams (FontFile2/3) */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/, ""));
const buf = readFileSync(path.join(ROOT, "_local", "Company Letterhead.pdf"));
const s = buf.toString("latin1");

const hits = [];
let idx = 0;
while ((idx = s.indexOf("FontFile", idx)) !== -1) {
  hits.push(idx);
  idx += 8;
}
console.log("FontFile occurrences:", hits.length);

for (const h of hits) {
  // find the following "stream" keyword and stream dict header before it
  const window = s.slice(Math.max(0, h - 300), h + 400);
  console.log("---- context ----");
  console.log(window.replace(/[^\x20-\x7e\n]/g, "."));
}
