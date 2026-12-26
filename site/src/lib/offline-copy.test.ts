// The offline copy (offline-copy.mjs), on a small made-up tool: links between pages, repeated ids, packed files.
import { test } from "node:test";
import assert from "node:assert/strict";
import { offlineCopy, offlineProblems } from "./offline-copy.mjs";

const refs = `<details class="references" id="references"><summary>References (1)</summary><div class="details-body"><ol class="ref-list"><li id="ref-a">A</li></ol></div></details>`;
const page = (title: string, body: string, extra = "") => `<!doctype html><html><head><title>${title}</title><style>.x{color:red}</style><link rel="stylesheet" href="/_astro/Base.css"></head><body><header></header>
<main id="main" class="wrap"><nav class="tool-bar sans"><ul class="tool-tabs"><li><a href="/tools/demo/">One</a></li><li><a href="/tools/demo/two/">Two</a></li></ul></nav>${body}${refs}</main>
<footer class="wrap site-footer"><a href="/about/">About</a><p data-offline><a href="/tools/demo/offline/">Download</a></p></footer>${extra}</body></html>`;
const files: Record<string, string> = {
  "/_astro/Base.css": `@font-face{src:url(/_astro/F.woff2)format("woff2")}`, "/_astro/F.woff2": "font",
  "/_astro/p.js": "start(`/tools/demo/data/d.json`)", "/tools/demo/data/d.json": `{"a":1}`,
};
const make = (two: string, script = "/_astro/p.js") => offlineCopy({
  slug: "demo", name: "Demo", site: "https://example.org", date: "1 January 2026", moved: ["old"],
  pages: [
    { page: "index", html: page("One", `<h2 id="help">H</h2><a href="two/#help">two</a><a href="#help">here</a><a href="old/">old</a><a href="/tools/other/">other</a><a href="#ref-a">[1]</a>`) },
    { page: "two", html: page("Two", two, `<script type="module" src="${script}"></script>`) },
  ],
  read: (p: string) => { assert.ok(p in files, p); return Buffer.from(files[p]); },
});
const html = make(`<h2 id="help">H</h2><input id="only"><label for="only">L</label><a href="../#help">back</a>`);

test("links between the tool's pages stay inside the file; other links go to the site", () => {
  for (const s of [`<h2 id="index--help">`, `<h2 id="two--help">`, `<a href="#two--help">two</a>`, `<a href="#index--help">here</a>`, `<a href="#index--help">back</a>`,
    `<a href="#page-index">old</a>`, `<a href="#page-two">Two</a>`, `<a href="https://example.org/tools/other/">other</a>`, `<a href="https://example.org/about/">`]) assert.ok(html.includes(s), s);
  assert.ok(html.includes(`<input id="only"><label for="only">`), "an id used on one page keeps its name");
});

test("the reference list appears once, and the download link is left out", () => {
  assert.equal(html.split(`id="ref-a"`).length, 2);
  assert.ok(html.includes(`<a href="#ref-a">[1]</a>`));
  assert.ok(!html.includes("/tools/demo/offline/"));
});

test("fonts and data are packed in, and the policy blocks other sites", () => {
  assert.ok(html.includes("url(data:font/woff2;base64,"));
  assert.ok(html.includes("start(\"data:application/json;base64,"));
  const csp = /Content-Security-Policy" content="([^"]*)"/.exec(html)![1];
  assert.match(csp, /default-src 'none'/);
  assert.match(csp, /connect-src data:;/);
  assert.ok(!/https?:|'self'|\*/.test(csp));
  assert.ok(!/script-src[^;]*unsafe/.test(csp));
});

test("it stops the build rather than make a file that doesn't work", () => {
  assert.throws(() => make(`<a href="#nowhere">x</a>`), /isn't in the file/);
  assert.throws(() => make(`<img src="/a.png">`), /needs the file/);
  files["/_astro/q.js"] = `import{a}from"./chunk.js";a()`;
  assert.throws(() => make("", "/_astro/q.js"), /loads another file/);
  assert.deepEqual(offlineProblems(html), []);
});
