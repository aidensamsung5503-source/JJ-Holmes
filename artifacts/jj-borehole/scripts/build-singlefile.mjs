/**
 * Inlines the production build into one self-contained HTML file so it can be
 * opened directly from disk (double-click / file://) without a server.
 *
 * Usage: node scripts/build-singlefile.mjs  (run after `npm run build`)
 * Output: dist/JJ-Holmes-Borehole-Pumps.html
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "dist", "public");
const assetsDir = join(outDir, "assets");

const MIME = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml",
  ico: "image/x-icon",
};

/** Return a data URI for a file in `dist/public`, or null when it is missing. */
function dataUriFor(rel) {
  const clean = rel.split(/[?#]/)[0];
  if (!clean || clean.endsWith("/")) return null;
  const file = join(outDir, clean);
  if (!existsSync(file)) return null;
  if (!statSync(file).isFile()) return null;
  const ext = clean.split(".").pop().toLowerCase();
  const buf = readFileSync(file);
  return `data:${MIME[ext] ?? "application/octet-stream"};base64,${buf.toString("base64")}`;
}

let html = readFileSync(join(outDir, "index.html"), "utf8");

// The deployed base path (e.g. "/JJ-Holmes/") — derived from the built asset URL.
const baseMatch = html.match(/<script[^>]*src="([^"]*?)assets\//);
const base = baseMatch ? baseMatch[1] : "/";
const baseEsc = base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Inline CSS (and any url(...) images it references).
const cssFile = readdirSync(assetsDir).find((f) => f.endsWith(".css"));
if (cssFile) {
  let css = readFileSync(join(assetsDir, cssFile), "utf8");
  css = css.replace(/url\((['"]?)([^'")]+)\1\)/g, (match, _q, url) => {
    if (/^(data:|https?:|#)/i.test(url)) return match;
    const rel = url.startsWith(base) ? url.slice(base.length) : url.replace(/^\/+/, "");
    const uri = dataUriFor(rel);
    return uri ? `url("${uri}")` : match;
  });
  html = html.replace(
    new RegExp(`<link[^>]*href="[^"]*${cssFile.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`),
    () => `<style>\n${css}\n</style>`,
  );
}

// Inline JS (and every image it references, in either string or template form).
const jsFile = readdirSync(assetsDir).find((f) => f.endsWith(".js"));
if (jsFile) {
  let js = readFileSync(join(assetsDir, jsFile), "utf8");

  // `"/JJ-Holmes/images/foo.jpg"` style literals.
  js = js.replace(new RegExp(`"${baseEsc}([^"\\\\]+)"`, "g"), (match, rel) => {
    const uri = dataUriFor(rel);
    return uri ? `"${uri}"` : match;
  });

  // `${base}logo-light.png` style template literals.
  js = js.replace(/`\$\{[A-Za-z0-9_$]+\}([^`\n]+)`/g, (match, rel) => {
    const uri = dataUriFor(rel);
    return uri ? `\`${uri}\`` : match;
  });

  js = js.replaceAll("</script", "<\\/script");
  html = html.replace(
    new RegExp(`<script[^>]*src="[^"]*${jsFile.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*></script>`),
    () => `<script type="module">\n${js}\n</script>`,
  );
}

// Inline favicon.
const iconRe = new RegExp(`href="${baseEsc}favicon\\.png"`);
if (iconRe.test(html)) {
  const uri = dataUriFor("favicon.png");
  if (uri) html = html.replace(iconRe, `href="${uri}"`);
}

const outFile = join(root, "dist", "JJ-Holmes-Borehole-Pumps.html");
mkdirSync(dirname(outFile), { recursive: true });

// Tell the app it is running as a single-file export (no server routes).
html = html.replace(
  "<head>",
  '<head>\n    <script>window.__JJ_SINGLE_FILE__ = true;</script>',
);

writeFileSync(outFile, html, "utf8");
console.log(`Single-file build written: ${outFile} (${(html.length / 1024 / 1024).toFixed(2)} MB)`);
