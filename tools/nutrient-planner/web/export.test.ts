// "Export plan as HTML": the exported page must load nothing and run nothing, and must carry every cited reference.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { EXPORT_CSP, allFileName, citedIds, fontFaceCss, cleanCss, exportFileName, inert, offlinePage, referenceListHtml, sameForAll } from "./export.ts";

const ref = (id: string) => `<a class="cite" href="#ref-${id}">[x]</a>`;

test("citedIds lists each cited reference once, in order of first citation", () => {
  assert.deepEqual(citedIds(`a ${ref("nhs")} b ${ref("usda-sr")} c ${ref("nhs")}`), ["nhs", "usda-sr"]);
  assert.deepEqual(citedIds("no citations"), []);
});

test("the reference list keeps the site's numbers, sorted by number, with anchors the citations link to", () => {
  const n: Record<string, number> = { a: 12, b: 3 };
  const html = referenceListHtml(["a", "b", "missing"], (id) => (n[id] ? { n: n[id], html: `entry ${id}` } : undefined));
  assert.equal(html, `<ol class="references"><li id="ref-b" value="3">entry b</li><li id="ref-a" value="12">entry a</li></ol>`);
  assert.equal(referenceListHtml([], () => undefined), "");
});

test("styles keep no font or file loads and can't close the style element", () => {
  const css = cleanCss([`@font-face { font-family: X; src: url(/x.woff2); }`, `@import url("/a.css");`, `p { color: red; }`, `a::after { content: "</style>"; }`]);
  assert.ok(!/font-face|@import/.test(css));
  assert.ok(css.includes("p { color: red; }"));
  assert.ok(!/<\/style/i.test(css));
});

test("inert removes scripts, frames, event handlers and javascript: links", () => {
  const out = inert(`<p onclick="x()">a</p><script>alert(1)</script><iframe src="https://e.com"></iframe><a href="javascript:x()">b</a><img src="https://e.com/t.gif" onerror='y()'>`);
  assert.ok(!/script|iframe|onclick|onerror|javascript:|e\.com/i.test(out), out);
  assert.equal(inert("<p>Cook once = 5 g, then on=off</p>"), "<p>Cook once = 5 g, then on=off</p>");
});

test("the page sets a policy that blocks every connection and holds no script", () => {
  const page = offlinePage({ title: "Plan <1>", css: "p{}", rootId: "planner", body: `<p>Body ${ref("a")}</p><script>bad()</script>`, references: `<ol><li id="ref-a">A</li></ol>` });
  assert.ok(page.startsWith("<!DOCTYPE html>"));
  const csp = page.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
  assert.ok(csp, "policy present");
  assert.equal(csp![1], EXPORT_CSP);
  assert.ok(page.indexOf("Content-Security-Policy") < page.indexOf("<style>"), "policy comes before anything else");
  for (const d of ["default-src 'none'", "base-uri 'none'", "form-action 'none'"]) assert.ok(EXPORT_CSP.includes(d), d);
  assert.ok(!/script-src|connect-src|unsafe-eval/.test(EXPORT_CSP));
  assert.ok(!/<script/i.test(page));
  assert.ok(!/\ssrc="https?:/i.test(page) && !/<link\b/i.test(page));
  assert.ok(page.includes("<title>Plan &#60;1&#62;</title>"));
  assert.ok(page.includes('<div id="planner">') && page.includes('id="ref-a"'));
});

test("file name has the option and the date", () => {
  assert.equal(exportFileName(2, new Date("2026-12-05T13:00:00Z")), "nutrient-plan-option-2-2026-12-05.html");
});

test("export all: file name has the number of options and the date", () => {
  assert.equal(allFileName(3, new Date("2026-12-10T13:00:00Z")), "nutrient-plans-3-options-2026-12-10.html");
  assert.equal(allFileName(1, new Date("2026-12-10T13:00:00Z")), "nutrient-plans-1-option-2026-12-10.html");
});

test("export all: settings are shown once only when every option has the same", () => {
  assert.equal(sameForAll(["a", "a"]), true);
  assert.equal(sameForAll(["a", "b"]), false);
  assert.equal(sameForAll([]), false);
});

test("fonts go inside the file as data: addresses only, with their licence", () => {
  const css = fontFaceCss([
    { family: "Alegreya", style: "normal", weight: 400, adjust: 102, url: "data:font/woff2;base64,d09GMgAB" },
    { family: "X", style: "normal", weight: 400, adjust: 100, url: "https://e.com/x.woff2" },
    { family: "Y", style: "normal", weight: 400, adjust: 100, url: "/x.woff2" },
  ]);
  assert.ok(css.includes('src: url("data:font/woff2;base64,d09GMgAB")'));
  assert.ok(!/e\.com|"\/x\.woff2/.test(css));
  assert.ok(css.includes("SIL Open Font License"));
  assert.equal(fontFaceCss([]), "");
  assert.ok(EXPORT_CSP.includes("font-src data:"));
});

test("the exported page asks for light colours", () => {
  const page = offlinePage({ title: "t", css: "", rootId: "planner", body: "", references: "" });
  assert.ok(page.includes('<meta name="color-scheme" content="light">') && page.includes("color-scheme: light"));
});

test("the export sends nothing: no fetch, XHR, beacon or socket in the export code", () => {
  for (const f of ["./export.ts", "./ui/export.ts", "./ui/export-fonts.ts"]) {
    const src = readFileSync(new URL(f, import.meta.url), "utf8");
    assert.ok(!/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/.test(src), f);
  }
});
