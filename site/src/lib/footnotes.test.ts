import { test } from "node:test";
import assert from "node:assert/strict";
import { fnMark, footnote, SYMBOLS } from "./footnotes.ts";

test("a mark links to its note and is not a number", () => {
  const m = fnMark("fn-x", "†", "translated");
  assert.match(m, /^<a class="fn-mark" href="#fn-x" aria-label="Note †: translated"><sup>†<\/sup><\/a>$/);
  for (const s of SYMBOLS) assert.doesNotMatch(s, /\d/);
});

test("a note carries the id its marks link to", () => {
  assert.match(footnote("fn-x", "*", "Once."), /id="fn-x"/);
  assert.match(footnote("fn-x", "*", "Once."), /<span class="fn-sym" aria-hidden="true">\*<\/span> Once\./);
});

test("attribute values are escaped", () => {
  assert.match(fnMark('a"b', "*", "<x>"), /href="#a&quot;b" aria-label="Note \*: &lt;x>"/);
});
