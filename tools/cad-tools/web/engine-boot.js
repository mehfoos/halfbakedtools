// Starts the engine worker from files held in memory. Plain JS with no imports: it runs inside the locked-down
// engine frame (pages/engine.astro, pasted in without the "export" words) and, in the single-file copy, in the page.
// The engine's modules import each other by relative names ("./types.js"); each is turned into a blob address
// with those names replaced, so nothing is loaded from any address.

/** Blob addresses for the engine's modules, from their texts ({ "index.js": "...", ... }). */
export function engineUrls(texts) {
  const urls = {};
  const make = (name) => {
    if (urls[name]) return urls[name];
    let text = texts[name];
    const deps = new Set([...text.matchAll(/(["'])\.\/([\w.-]+\.js)\1/g)].map((m) => m[2]).filter((d) => d !== name && d in texts));
    urls[name] = "pending";
    for (const d of deps) {
      if (urls[d] === "pending") throw new Error(`engine modules import each other in a loop (${name}, ${d})`);
      const u = JSON.stringify(make(d));
      text = text.split(`"./${d}"`).join(u).split(`'./${d}'`).join(u);
    }
    return (urls[name] = URL.createObjectURL(new Blob([text], { type: "text/javascript" })));
  };
  for (const name of Object.keys(texts)) make(name);
  return urls;
}

/** The array buffers inside a message, each once, so they can be handed over instead of copied. */
export function transfersOf(msg) {
  const out = new Set();
  const walk = (v, depth) => {
    if (!v || typeof v !== "object" || depth > 5) return;
    if (v instanceof ArrayBuffer) { out.add(v); return; }
    if (ArrayBuffer.isView(v)) { out.add(v.buffer); return; }
    for (const x of Array.isArray(v) ? v : Object.values(v)) walk(x, depth + 1);
  };
  walk(msg, 0);
  return [...out];
}

/**
 * Starts the worker from its code; replies go to reply(message, transfers). A classic worker, not a module one:
 * Chrome refuses module workers from blob addresses in a sandboxed frame (tested 5 Dec 2026), while classic
 * workers there can still import the engine's modules with import().
 */
export function engineWorker(code, reply) {
  const w = new Worker(URL.createObjectURL(new Blob([`const OCCT_BASE = "";\n${code}`], { type: "text/javascript" })));
  w.onmessage = (e) => reply(e.data, transfersOf(e.data));
  return w;
}

/** Sends a message to the worker; the start message carries the engine's files, which become blob addresses. */
export function engineSend(w, msg) {
  if (msg && msg.type === "init" && msg.files) {
    const wasm = msg.files.wasm.slice(0);
    w.postMessage({ type: "init", req: msg.req, urls: engineUrls(msg.files.texts), wasm }, [wasm]);
  } else w.postMessage(msg, transfersOf(msg));
}
