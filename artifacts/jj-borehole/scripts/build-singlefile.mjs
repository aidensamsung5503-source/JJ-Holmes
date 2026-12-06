/**
 * Inlines the production build into one self-contained HTML file so it can be
 * opened directly from disk (double-click / file://) without a server.
 *
 * Usage: node scripts/build-singlefile.mjs  (run after `pnpm run build`)
 * Output: dist/JJ-Holmes-Borehole-Pumps.html
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "dist", "public");
const assetsDir = join(outDir, "assets");

const dataUri = (file) => {
  const buf = readFileSync(join(outDir, file));
  const ext = file.split(".").pop().toLowerCase();
  const mime =
    { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml" }[ext] ??
    "application/octet-stream";
  return `data:${mime};base64,${buf.toString("base64")}`;
};

let html = readFileSync(join(outDir, "index.html"), "utf8");

// Inline CSS
const cssFile = readdirSync(assetsDir).find((f) => f.endsWith(".css"));
if (cssFile) {
  const css = readFileSync(join(assetsDir, cssFile), "utf8");
  html = html.replace(
    new RegExp(`<link[^>]*href="[^"]*${cssFile.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`),
    () => `<style>\n${css}\n</style>`,
  );
}

// Inline JS
const jsFile = readdirSync(assetsDir).find((f) => f.endsWith(".js"));
if (jsFile) {
  let js = readFileSync(join(assetsDir, jsFile), "utf8");
  // Embed assets the bundle references by relative URL so file:// resolves them.
  js = js.replaceAll('"./logo-light.png"', `"${dataUri("logo-light.png")}"`);
  js = js.replaceAll('"./logo.png"', `"${dataUri("logo.png")}"`);
  js = js.replaceAll("</script", "<\\/script");
  html = html.replace(
    new RegExp(`<script[^>]*src="[^"]*${jsFile.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*></script>`),
    () => `<script type="module">\n${js}\n</script>`,
  );
}

// Inline favicon
if (html.includes('href="./favicon.png"')) {
  html = html.replace('href="./favicon.png"', `href="${dataUri("favicon.png")}"`);
}

const outFile = join(root, "dist", "JJ-Holmes-Borehole-Pumps.html");
mkdirSync(dirname(outFile), { recursive: true });

// Tell the app it is running as a single-file export (no server routes).
html = html.replace(
  "<head>",
  '<head>\n    <script>window.__JJ_SINGLE_FILE__ = true;</script>',
);

writeFileSync(outFile, html, "utf8");
console.log(`Single-file build written: ${outFile} (${(html.length / 1024).toFixed(0)} kB)`);
