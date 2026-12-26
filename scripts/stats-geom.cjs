/* Bento stats-row geometry check: 3+3 / 2+2+2 / full-width CTA. */
const http = require("http");
function fj(p) {
  return new Promise((res, rej) => {
    http.get({ host: "127.0.0.1", port: 9222, path: p }, (r) => {
      let b = "";
      r.on("data", (c) => (b += c));
      r.on("end", () => res(JSON.parse(b)));
    }).on("error", rej);
  });
}
(async () => {
  const t = (await fj("/json")).find((x) => x.type === "page");
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const p = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && p.has(m.id)) { p.get(m.id)(m); p.delete(m.id); }
  };
  const send = (me, pa = {}) => new Promise((r) => { const i = ++id; p.set(i, r); ws.send(JSON.stringify({ id: i, method: me, params: pa })); });
  await send("Page.enable");
  await send("Page.navigate", { url: "http://localhost:4173/JJ-Holmes/?site=1&preview=1984&layout=bento" });
  await new Promise((r) => setTimeout(r, 4200));
  const r = await send("Runtime.evaluate", {
    expression: `(() => {
      const cells = [...document.querySelectorAll('[data-stat-cell]')];
      return cells.map((c) => {
        const r = c.getBoundingClientRect();
        return { text: (c.innerText || '').split('\\n')[0].slice(0, 26), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width) };
      });
    })()`,
    awaitPromise: true,
    returnByValue: true,
  });
  console.log(JSON.stringify(r.result.result.value, null, 1));
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
