// Guards the tool's central promise: log and database files are read in the browser and never sent anywhere.
// These checks fail the build if this tool's own code gains a way to send data, or loses its browser security policy.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = fileURLToPath(new URL("..", import.meta.url));
const read = (sub: string) => readdirSync(join(DIR, sub)).filter((f) => !f.endsWith(".test.ts")).map((f) => ({ name: `${sub}/${f}`, text: readFileSync(join(DIR, sub, f), "utf8") }));

const SENDERS = /\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|RTCPeerConnection|RTCDataChannel|WebTransport|\.submit\s*\(|\bimportScripts\b|serviceWorker|navigator\.serial|navigator\.usb/;

test("can-data-analysis: its code has no way of sending data over the network", () => {
  for (const f of [...read("web"), ...read("pages"), ...read("components")]) {
    const hit = SENDERS.exec(f.text);
    assert.equal(hit, null, `${f.name} contains "${hit?.[0]}"`);
  }
});

test("can-data-analysis: its pages load nothing from other sites", () => {
  for (const f of [...read("pages"), ...read("components")]) {
    const hit = /(?:src|action|srcset|poster)\s*=\s*["'{`]\s*(?:https?:)?\/\/|<link[^>]+href\s*=\s*["'](?:https?:)?\/\/|<form\b|<iframe\b|<object\b|<embed\b/i.exec(f.text);
    assert.equal(hit, null, `${f.name} contains "${hit?.[0]}"`);
  }
});

test("can-data-analysis: every page that opens files sets a policy that blocks all connections", () => {
  const csp = /export const CSP\s*=\s*\[([\s\S]*?)\]\.join/.exec(readFileSync(join(DIR, "web", "csp.ts"), "utf8"))?.[1] ?? "";
  for (const rule of ["default-src 'self'", "script-src 'self'\"", "connect-src 'none'", "worker-src blob:\"", "form-action 'none'", "object-src 'none'", "frame-src 'none'"]) assert.ok(csp.includes(rule), `policy is missing: ${rule}`);
  assert.doesNotMatch(csp, /https?:|\*|unsafe-eval/, "the policy must not allow any other site or turning text into code");
  assert.doesNotMatch(csp, /script-src[^"]*unsafe-inline/, "scripts must come from files, not text in the page");
  for (const f of read("pages")) {
    if (f.name === "pages/methods.astro" || f.name === "pages/offline.astro") continue;   // offline: its own policy, next test
    assert.match(f.text, /<meta slot="head" http-equiv="Content-Security-Policy" content=\{policy\} \/>/, `${f.name} must set the security policy`);
    assert.match(f.text, /const policy = import\.meta\.env\.PROD \? CSP : "";/, `${f.name} must use the policy from web/csp.ts`);
  }
});

test("can-data-analysis: the offline copy's policy blocks every connection and runs only its own script", () => {
  const page = readFileSync(join(DIR, "pages", "offline.astro"), "utf8");
  assert.match(page, /<meta http-equiv="Content-Security-Policy" content=\{OFFLINE_CSP\} \/>/);
  const csp = /const OFFLINE_CSP\s*=\s*\[([\s\S]*?)\]\.join/.exec(page)?.[1] ?? "";
  for (const rule of ["default-src 'none'", "connect-src 'none'", "worker-src blob:\"", "form-action 'none'", "object-src 'none'", "frame-src 'none'", "base-uri 'none'"]) assert.ok(csp.includes(rule), `offline policy is missing: ${rule}`);
  assert.match(csp, /`script-src \$\{sha\(appScript\)\}`/, "the offline copy's only script is allowed by its hash");
  assert.doesNotMatch(csp, /'self'|https?:|\*|unsafe-inline'[^;]*script|script-src[^"`]*(?:unsafe-inline|unsafe-eval|blob:)/, "the offline copy must reach no address and allow only its own script");
  // The same markup as the tool page, so every element id the code looks for is there.
  assert.match(page, /<CanApp methods=\{METHODS\} home=\{`\$\{SITE\}\/`\} \/>/);
  assert.match(readFileSync(join(DIR, "pages", "index.astro"), "utf8"), /<CanApp methods=\{methods\} home=\{base\} \/>/);
});

test("can-data-analysis: background workers are started from memory, so the security policy binds them", () => {
  // Measured in Chrome on 2026-11-16 for the PDF tools: a worker started from a web address ignored the page's
  // policy; a worker started from a blob was blocked. Vite's "?worker&inline" builds the worker into the page and
  // starts it from a blob.
  for (const f of read("web")) {
    for (const m of f.text.matchAll(/\?worker[^"'\s]*/g)) assert.equal(m[0], "?worker&inline", `${f.name}: workers must be inlined (${m[0]})`);
    assert.doesNotMatch(f.text, /new\s+(?:Shared)?Worker\s*\(\s*(?:new URL|["'`])/, `${f.name} must not start a worker from a web address`);
  }
});
