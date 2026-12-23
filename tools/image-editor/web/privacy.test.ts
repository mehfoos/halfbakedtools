// Guards the tool's central promise: pictures are handled in the browser and never sent anywhere.
// These checks fail the build if this tool's own code gains a way to send data, or loses its browser security
// policy. (The libraries it uses are covered by that policy, not by this scan.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = fileURLToPath(new URL("..", import.meta.url));
const read = (sub: string) => readdirSync(join(DIR, sub)).filter((f) => !f.endsWith(".test.ts")).map((f) => ({ name: `${sub}/${f}`, text: readFileSync(join(DIR, sub, f), "utf8") }));
const SENDERS = /\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|RTCPeerConnection|RTCDataChannel|WebTransport|\.submit\s*\(|\bimportScripts\b|serviceWorker/;

// engine.ts reads one file, the engine, from this site: `fetch(ENGINE_URL)`, where ENGINE_URL is a path on this
// site. That one call is allowed; the test checks it is exactly that.
const ENGINE_READ = "fetch(ENGINE_URL)";

test("image-editor: its code has no way of sending data over the network", () => {
  const engine = readFileSync(join(DIR, "web", "engine.ts"), "utf8");
  assert.equal(engine.split(ENGINE_READ).length - 1, 1, "engine.ts reads the engine file once");
  assert.match(engine, /const ENGINE_URL = `\$\{import\.meta\.env\.BASE_URL\}tools\/image-editor\/vendor\/magick\/magick\.wasm\.gz`;/, "and only from this site");
  for (const f of [...read("web"), ...read("pages")]) {
    const text = f.name === "web/engine.ts" ? f.text.replace(ENGINE_READ, "") : f.text;
    const hit = SENDERS.exec(text);
    assert.equal(hit, null, `${f.name} contains "${hit?.[0]}"`);
  }
});

test("image-editor: its pages load nothing from other sites", () => {
  for (const f of read("pages")) {
    const hit = /(?:src|action|srcset|poster)\s*=\s*["'{`]\s*(?:https?:)?\/\/|<link[^>]+href\s*=\s*["'](?:https?:)?\/\/|<form\b|<iframe\b|<object\b|<embed\b/i.exec(f.text);
    assert.equal(hit, null, `${f.name} contains "${hit?.[0]}"`);
  }
});

test("image-editor: every page that opens pictures sets a policy blocking connections to other sites", () => {
  for (const f of read("pages")) {
    if (f.name === "pages/methods.astro") continue;
    assert.match(f.text, /<meta slot="head" http-equiv="Content-Security-Policy" content=\{policy\} \/>/, `${f.name} must set the security policy`);
    assert.match(f.text, /const policy = import\.meta\.env\.PROD \? CSP : "";/, f.name);
  }
  const csp = /export const CSP\s*=\s*\[([\s\S]*?)\]\.join/.exec(readFileSync(join(DIR, "web", "csp.ts"), "utf8"))?.[1] ?? "";
  for (const rule of ["default-src 'self'", "connect-src 'self'", "form-action 'none'", "object-src 'none'", "frame-src 'none'"]) assert.ok(csp.includes(rule), `policy is missing: ${rule}`);
  assert.doesNotMatch(csp, /https?:|\*/, "the policy must not allow any other site");
  assert.doesNotMatch(csp, /script-src[^"]*unsafe-inline/, "scripts must come from files, not text in the page");
});

test("image-editor: background workers are started from memory, so the security policy binds them", () => {
  // Measured in Chrome on 2026-11-16 for the PDF tools, and for this tool on 2026-12-22 (VERIFICATION.md): a worker
  // started from a web address ignores the page's policy; one started from a blob is held to it. Vite's
  // "?worker&inline" builds the worker into the page and starts it from a blob.
  for (const f of read("web")) {
    for (const m of f.text.matchAll(/\?worker[^"'\s]*/g)) assert.equal(m[0], "?worker&inline", `${f.name}: workers must be inlined (${m[0]})`);
    assert.doesNotMatch(f.text, /new\s+(?:Shared)?Worker\s*\(/, `${f.name} must not start a worker from a web address`);
  }
});
