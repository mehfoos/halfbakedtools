// Guards the tool's central promise: files are read in the browser and never sent anywhere.
// Fails the build if this tool's own code gains a way to send data, or its pages lose the security policy.
// (The libraries are covered by the policy, not by this scan.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = fileURLToPath(new URL("..", import.meta.url));
const read = (sub: string) => readdirSync(join(DIR, sub)).filter((f) => !f.endsWith(".test.ts")).map((f) => ({ name: `${sub}/${f}`, text: readFileSync(join(DIR, sub, f), "utf8") }));
const SENDERS = /\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|RTCPeerConnection|RTCDataChannel|WebTransport|\.submit\s*\(|\bimportScripts\b|serviceWorker/;

test("cad-tools: its code has no way of sending data over the network", () => {
  for (const f of [...read("web"), ...read("pages")]) { const hit = SENDERS.exec(f.text); assert.equal(hit, null, `${f.name} contains "${hit?.[0]}"`); }
});

test("cad-tools: its pages load nothing from other sites", () => {
  for (const f of read("pages")) {
    const hit = /(?:src|action|srcset|poster)\s*=\s*["'{`]\s*(?:https?:)?\/\/|<link[^>]+href\s*=\s*["'](?:https?:)?\/\/|<form\b|<iframe\b|<object\b|<embed\b/i.exec(f.text);
    assert.equal(hit, null, `${f.name} contains "${hit?.[0]}"`);
  }
});

test("cad-tools: the viewer sets a security policy that blocks connections to other sites", () => {
  const page = readFileSync(join(DIR, "pages", "index.astro"), "utf8");
  assert.match(page, /<meta slot="head" http-equiv="Content-Security-Policy" content=\{policy\} \/>/);
  assert.match(page, /const policy = import\.meta\.env\.PROD \? CSP : "";/);
  const csp = /export const CSP\s*=\s*\[([\s\S]*?)\]\.join/.exec(readFileSync(join(DIR, "web", "csp.ts"), "utf8"))?.[1] ?? "";
  for (const rule of ["default-src 'self'", "connect-src 'self' blob: data:\"", "form-action 'none'", "object-src 'none'", "frame-src 'none'"]) assert.ok(csp.includes(rule), `policy is missing: ${rule}`);
  assert.doesNotMatch(csp, /https?:|\*/, "the policy must not allow any other site");
});

test("cad-tools: the worker is started from memory and loads the engine only from this site", () => {
  const main = readFileSync(join(DIR, "web", "main.ts"), "utf8");
  const workers = [...main.matchAll(/new\s+(?:Shared)?Worker\s*\(([^)]*)/g)];
  assert.equal(workers.length, 1);
  assert.match(workers[0][1], /createObjectURL/, "start workers from a blob");
  assert.match(main, /const OCCT_BASE = new URL\(`\$\{import\.meta\.env\.BASE_URL\}tools\/cad-tools\/vendor\/occt\/`, location\.href\)\.href;/);
  const worker = readFileSync(join(DIR, "web", "worker.js"), "utf8");
  for (const m of worker.matchAll(/import\s*\(([^)]*)\)/g)) assert.match(m[1], /^OCCT_BASE \+ "[a-z-]+\.js"$/, `worker imports only the engine's own files: ${m[1]}`);
  assert.doesNotMatch(worker + readFileSync(join(DIR, "web", "samples.js"), "utf8"), /^\s*import\s/m, "worker code is pasted into a blob, so it must not import modules statically");
});
