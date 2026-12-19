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
  // One exception: engine-host.ts reads the engine's own files from this site's vendor folder (a GET; the
  // viewer's policy allows no other address). Every fetch there must be of base + a file name.
  for (const f of [...read("web"), ...read("pages")]) {
    let text = f.text;
    if (f.name === "web/engine-host.ts") {
      const calls = [...text.matchAll(/\bfetch\s*\(([^)]*)\)/g)];
      assert.equal(calls.length, 1, "engine-host.ts fetches in one place only");
      assert.equal(calls[0][1], "base + name", "engine-host.ts fetches only the engine's files");
      text = text.replace(/\bfetch\s*\(base \+ name\)/, "");
    }
    const hit = SENDERS.exec(text); assert.equal(hit, null, `${f.name} contains "${hit?.[0]}"`);
  }
});

test("cad-tools: its pages load nothing from other sites", () => {
  for (const f of read("pages")) {
    const hit = /(?:src|action|srcset|poster)\s*=\s*["'{`]\s*(?:https?:)?\/\/|<link[^>]+href\s*=\s*["'](?:https?:)?\/\/|<form\b|<iframe\b|<object\b|<embed\b/i.exec(f.text);
    assert.equal(hit, null, `${f.name} contains "${hit?.[0]}"`);
  }
});

test("cad-tools: the viewer sets a security policy that blocks connections to other sites and run-time code", () => {
  const page = readFileSync(join(DIR, "pages", "index.astro"), "utf8");
  assert.match(page, /<meta slot="head" http-equiv="Content-Security-Policy" content=\{policy\} \/>/);
  assert.match(page, /const policy = import\.meta\.env\.PROD \? CSP : "";/);
  const csp = /export const CSP\s*=\s*\[([\s\S]*?)\]\.join/.exec(readFileSync(join(DIR, "web", "csp.ts"), "utf8"))?.[1] ?? "";
  for (const rule of ["default-src 'self'", "script-src 'self'\"", "connect-src 'self' blob: data:\"", "form-action 'none'", "object-src 'none'", "frame-src 'self'\"", "worker-src 'none'"]) assert.ok(csp.includes(rule), `policy is missing: ${rule}`);
  assert.doesNotMatch(csp, /https?:|\*|unsafe-eval/, "the policy must not allow any other site or run-time code");
  assert.doesNotMatch(csp, /script-src[^"]*unsafe-inline/, "scripts must come from files, not text in the page");
});

test("cad-tools: the engine runs in a sandboxed frame whose policy blocks every connection", () => {
  const host = readFileSync(join(DIR, "web", "engine-host.ts"), "utf8");
  assert.match(host, /frame\.sandbox\.add\("allow-scripts"\);/);
  assert.doesNotMatch(host, /allow-same-origin|allow-top-navigation|allow-popups|allow-forms|allow-downloads|allow-modals/, "the frame gets scripts only");
  const workers = [...(host + readFileSync(join(DIR, "web", "engine-boot.js"), "utf8")).matchAll(/new\s+(?:Shared)?Worker\s*\(([^)]*\))/g)];
  assert.equal(workers.length, 1); assert.match(workers[0][1], /createObjectURL/, "start workers from a blob");
  const engine = readFileSync(join(DIR, "pages", "engine.astro"), "utf8");
  assert.match(engine, /<meta http-equiv="Content-Security-Policy" content=\{policy\} \/>/);
  const csp = /const ENGINE_CSP\s*=\s*\[([\s\S]*?)\]\.join/.exec(engine)?.[1] ?? "";
  for (const rule of ["default-src 'none'", "connect-src 'none'", "worker-src blob:", "form-action 'none'", "base-uri 'none'"]) assert.ok(csp.includes(rule), `engine policy is missing: ${rule}`);
  assert.doesNotMatch(csp, /'self'|https?:|\*|unsafe-inline/, "the engine frame must reach no address, not even this site");
  const worker = readFileSync(join(DIR, "web", "worker.js"), "utf8");
  for (const m of worker.matchAll(/import\s*\(([^)]*\)?)\)/g)) assert.match(m[1], /^engineUrl\("[a-z-]+\.js"\)$/, `worker imports only the engine's own files: ${m[1]}`);
  assert.doesNotMatch(worker + readFileSync(join(DIR, "web", "samples.js"), "utf8") + readFileSync(join(DIR, "web", "engine-boot.js"), "utf8"), /^\s*import\s/m, "code pasted into blobs must not import modules statically");
});

test("cad-tools: the single-file copy blocks every connection", () => {
  const page = readFileSync(join(DIR, "pages", "offline.astro"), "utf8");
  assert.match(page, /<meta http-equiv="Content-Security-Policy" content=\{OFFLINE_CSP\} \/>/);
  const csp = /const OFFLINE_CSP\s*=\s*\[([\s\S]*?)\]\.join/.exec(page)?.[1] ?? "";
  for (const rule of ["default-src 'none'", "connect-src blob: data:\"", "worker-src blob:", "form-action 'none'", "frame-src 'none'", "base-uri 'none'"]) assert.ok(csp.includes(rule), `offline policy is missing: ${rule}`);
  assert.doesNotMatch(csp, /'self'|https?:|\*|unsafe-inline'[^;]*script|script-src[^"]*unsafe-inline/, "the offline copy must reach no address and allow only its own scripts");
});

test("cad-tools: glTF compression runs in a sandboxed frame whose policy blocks every connection", () => {
  const host = readFileSync(join(DIR, "web", "codec-host.ts"), "utf8");
  assert.match(host, /frame\.sandbox\.add\("allow-scripts"\);/);
  assert.doesNotMatch(host, /allow-same-origin|allow-top-navigation|allow-popups|allow-forms|allow-downloads|allow-modals/, "the frame gets scripts only");
  for (const w of host.matchAll(/new\s+(?:Shared)?Worker\s*\(([^)]*\))/g)) assert.match(w[1], /createObjectURL/, "start workers from a blob");
  const page = readFileSync(join(DIR, "pages", "codec.astro"), "utf8");
  assert.match(page, /<meta http-equiv="Content-Security-Policy" content=\{policy\} \/>/);
  const csp = /const CODEC_CSP\s*=\s*\[([\s\S]*?)\]\.join/.exec(page)?.[1] ?? "";
  for (const rule of ["default-src 'none'", "connect-src 'none'", "worker-src blob:", "form-action 'none'", "base-uri 'none'"]) assert.ok(csp.includes(rule), `codec policy is missing: ${rule}`);
  assert.doesNotMatch(csp, /'self'|https?:|\*|unsafe-inline|'unsafe-eval'/, "the codec frame must reach no address and allow WebAssembly only, not other run-time code");
});
