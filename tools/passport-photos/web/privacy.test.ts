// Guards the tool's central promise: photos are processed in the browser and never sent anywhere.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = fileURLToPath(new URL("..", import.meta.url));
const read = (sub: string) => readdirSync(join(DIR, sub)).filter((f) => !f.endsWith(".test.ts")).map((f) => ({ name: `${sub}/${f}`, text: readFileSync(join(DIR, sub, f), "utf8") }));
const SENDERS = /\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|RTCPeerConnection|RTCDataChannel|WebTransport|\.submit\s*\(|\bimportScripts\b|serviceWorker/;

test("passport-photos: its code has no way of sending data over the network", () => {
  for (const f of [...read("web"), ...read("pages")]) {
    const hit = SENDERS.exec(f.text);
    assert.equal(hit, null, `${f.name} contains "${hit?.[0]}"`);
  }
});

test("passport-photos: its pages load nothing from other sites", () => {
  for (const f of read("pages")) {
    const hit = /(?:src|action|srcset|poster)\s*=\s*["'{`]\s*(?:https?:)?\/\/|<link[^>]+href\s*=\s*["'](?:https?:)?\/\/|<form\b|<iframe\b|<object\b|<embed\b/i.exec(f.text);
    assert.equal(hit, null, `${f.name} contains "${hit?.[0]}"`);
  }
});

test("passport-photos: the tool page sets a security policy that blocks connections to other sites", () => {
  const page = readFileSync(join(DIR, "pages", "index.astro"), "utf8");
  assert.match(page, /<meta slot="head" http-equiv="Content-Security-Policy" content=\{policy\} \/>/);
  assert.match(page, /const policy = import\.meta\.env\.PROD \? CSP : "";/);
  const csp = /export const CSP\s*=\s*\[([\s\S]*?)\]\.join/.exec(readFileSync(join(DIR, "web", "csp.ts"), "utf8"))?.[1] ?? "";
  for (const rule of ["default-src 'self'", "connect-src 'self'", "form-action 'none'", "object-src 'none'", "frame-src 'none'"]) assert.ok(csp.includes(rule), `policy is missing: ${rule}`);
  assert.doesNotMatch(csp, /https?:|\*/, "the policy must not allow any other site");
  assert.doesNotMatch(csp, /script-src[^"]*unsafe-inline/, "scripts must come from files, not text in the page");
});

test("passport-photos: the face finder is a version without usage reporting", () => {
  // @mediapipe/tasks-vision 1.0.0 and later report usage to a Google address every minute (checked 13 Dec 2026);
  // 0.10.35 has no such code. The policy above would block it anyway, but the site promises no analytics at all.
  const pkg = JSON.parse(readFileSync(join(DIR, "..", "..", "package.json"), "utf8"));
  // Installed from the copy kept in packages/, not downloaded from npm.
  assert.equal(pkg.dependencies["@mediapipe/tasks-vision"], "file:tools/passport-photos/packages/mediapipe-tasks-vision-0.10.35.tgz");
  const mp = join(DIR, "..", "..", "node_modules", "@mediapipe", "tasks-vision");
  assert.equal(JSON.parse(readFileSync(join(mp, "package.json"), "utf8")).version, "0.10.35");
  for (const f of ["vision_bundle.mjs", "wasm/vision_wasm_internal.js", "wasm/vision_wasm_nosimd_internal.js"])
    assert.doesNotMatch(readFileSync(join(mp, f), "utf8"), /https?:\/\/[a-z0-9.-]*googleapis\.com|odml\.pa\./, f);
});

test("passport-photos: the kept copy of the face finder is the file npm published", async () => {
  const { createHash } = await import("node:crypto");
  const file = readFileSync(join(DIR, "packages", "mediapipe-tasks-vision-0.10.35.tgz"));
  // npm's own checksum for 0.10.35 (registry "integrity"), read 27 Dec 2026.
  assert.equal(createHash("sha512").update(file).digest("base64"), "HOvadwVRE6JC+45nyYhmnywnr5h/J8KZvOeUNVOG9q/0875pZgItznFB9bRTvLc264YSJqiZ1NsIpCStJw/egg==");
});

test("passport-photos: the model files are the ones recorded", async () => {
  const { createHash } = await import("node:crypto");
  const want: Record<string, string> = {
    "face_landmarker.task": "64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff",
    "selfie_multiclass_256x256.tflite": "c6748b1253a99067ef71f7e26ca71096cd449baefa8f101900ea23016507e0e0",
  };
  for (const [f, sha] of Object.entries(want))
    assert.equal(createHash("sha256").update(readFileSync(join(DIR, "public", "models", f))).digest("hex"), sha, f);
});
