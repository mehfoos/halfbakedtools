import { test } from "node:test";
import assert from "node:assert/strict";
import { ANIMATIONS } from "./animations.ts";
import { EXPORT_CSP, FRAMES, exportDocument, exportFileName, framesSvg } from "./export.ts";

const doc = exportDocument({
  title: "Exercise plan: option 1 <b>", date: "5 Dec 2026", choicesHtml: "<h2>Your choices</h2>", introHtml: "",
  planHtml: `<section class="card">${framesSvg(ANIMATIONS[0], "side", "Side view")}</section>`, referencesHtml: "<ol></ol>",
  liveUrl: "https://halfbakedtools.com/tools/exercise-planner/?t=chest",
});

test("the exported file blocks every load and connection and has no scripts", () => {
  assert.match(EXPORT_CSP, /default-src 'none'/);
  assert.doesNotMatch(EXPORT_CSP, /script-src|connect-src|https?:/);
  assert.ok(doc.includes(`<meta http-equiv="Content-Security-Policy" content="${EXPORT_CSP}">`));
  assert.ok(doc.indexOf("Content-Security-Policy") < doc.indexOf("<style>"), "the policy comes before anything else is loaded");
  assert.doesNotMatch(doc, /<script|\son[a-z]+\s*=|javascript:/i, "no scripts or event handlers");
  assert.doesNotMatch(doc, /\ssrc\s*=|<link\b|<iframe|<object|<embed|@import|url\(\s*["']?(https?:|\/\/)/i, "nothing loaded from elsewhere");
});

test("the exported file escapes its title", () => {
  assert.ok(!doc.includes("option 1 <b>"));
});

test("each animation view is drawn as a full set of frames", () => {
  for (const a of ANIMATIONS) {
    const svg = framesSvg(a, "front", "Front view");
    assert.equal((svg.match(/<g>/g) ?? []).length, FRAMES, a.exercise);
  }
});

test("export file names are plain", () => {
  assert.equal(exportFileName(2, "2026-12-05"), "exercise-plan-option-2-2026-12-05.html");
});
