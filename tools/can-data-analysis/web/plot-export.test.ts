import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  footerLines, wrapText, fileStem, sliceSeries, cursorReport, exportCaveats, reportHtml, viewerHtmlParts, viewerCsp, partsSize, REPORT_CSP, MADE_WITH,
} from "./plot-export.ts";
import type { ReportModel, ViewerCfg } from "./plot-export.ts";
import { SvgCtx } from "./plot-svg.ts";
import { renderStack, defaultStyle } from "./plot.ts";
import type { Series } from "./series.ts";

const ser = (t: number[], v: number[], extra: Partial<Series> = {}): Series => ({ key: "k", name: "speed", unit: "km/h", t: Float64Array.from(t), v: Float64Array.from(v), ...extra });

test("the footer names the files, the time shown, the cursors and the tool, in plain words", () => {
  const lines = footerLines({ files: ["a.asc", "b.blf"], view: { t0: 1e9, t1: 2.5e9 }, time: { kind: "relative" }, cursors: { a: 1.5e9 }, toolVersion: "0.8.0 (2026-12-22)", madeAt: "2026-12-22 14:03" });
  assert.deepEqual(lines, [
    "Files: a.asc, b.blf",
    "Time shown: 1.000000 s to 2.500000 s (seconds from the start); cursor A at 1.500000 s",
    "Made with halfbakedtools.com CAN data analysis, version 0.8.0 (2026-12-22), 2026-12-22 14:03. Lines hold each value until the next sample; nothing is interpolated.",
  ]);
  const abs = footerLines({ files: [], view: { t0: 0, t1: 1e9 }, time: { kind: "absolute", startMs: Date.UTC(2026, 11, 22, 10, 0, 0) }, cursors: {}, toolVersion: "v", madeAt: "m" });
  assert.equal(abs[0], "Files: none listed");
  assert.equal(abs[1], "Time shown: 2026-12-22 10:00:00.000000 to 2026-12-22 10:00:01.000000 (clock as recorded; no time zone)");
});

test("text wraps at spaces, and a word wider than the line is split", () => {
  const w = (s: string) => s.length; // one unit per character
  assert.deepEqual(wrapText("aa bb cc dd", 5, w), ["aa bb", "cc dd"]);
  assert.deepEqual(wrapText("abcdefghij", 4, w), ["abcd", "efgh", "ij"]);
  assert.deepEqual(wrapText("", 4, w), [""]);
});

test("file names from titles", () => {
  assert.equal(fileStem("CAN plots: run 3 (cold start)"), "can-plots-run-3-cold-start");
  assert.equal(fileStem("///"), "can-plots");
});

test("a time range keeps its samples, both ends included, and the sample before it that the step line holds in", () => {
  const s = ser([0, 10, 20, 30, 40], [1, 2, NaN, 4, 5]);
  const r = sliceSeries(s, 15, 30);
  assert.deepEqual([...r.t], [10, 20, 30]);
  assert.ok(Number.isNaN(r.v[1]));
  assert.deepEqual([...sliceSeries(s, 0, 0).t], [0]);
  assert.deepEqual([...sliceSeries(s, 50, 60).t], [40]);
  assert.deepEqual([...sliceSeries(s, -10, -5).t], []);
  assert.equal(r.unit, "km/h");
});

test("the cursor table: values at A and B as the step line shows them, and statistics from A to B", () => {
  // Hand-worked: samples at 0, 1, 2 s of 10, 20, 40. A at 0.5 s reads 10 (sample at 0 s), B at 2 s reads 40.
  const s = ser([0, 1e9, 2e9], [10, 20, 40]);
  const c = cursorReport([{ label: "Speed", series: s }], 0.5e9, 2e9, { kind: "relative" })!;
  assert.deepEqual(c.head, ["Signal", "A", "B", "B − A", "Time between the samples", "Samples", "Min", "Max", "Mean of samples", "Time-weighted mean"]);
  // From 0.5 s to 2 s: samples at 1 and 2 s (20, 40); step line 10 for 0.5 s, 20 for 1 s: (5 + 20) / 1.5.
  assert.deepEqual(c.rows[0], ["Speed", "10 km/h at 0.000000 s", "40 km/h at 2.000000 s", "30 km/h", "2.000000 s", "2", "20 km/h", "40 km/h", "30 km/h", `${Number((25 / 1.5).toPrecision(12))} km/h`]);
  const one = cursorReport([{ label: "Speed", series: s }], undefined, 0.5e9, { kind: "relative" })!;
  assert.deepEqual(one.rows[0], ["Speed", "no sample yet", "10 km/h at 0.000000 s", "NA", "NA"]);
  assert.equal(cursorReport([{ label: "Speed", series: s }], undefined, undefined, { kind: "relative" }), null);
  // Before the first sample there is no value, and an NA sample is "NA", never 0.
  const na = cursorReport([{ label: "x", series: ser([1e9, 2e9], [NaN, 3]) }], 0, 1.5e9, { kind: "relative" })!;
  assert.equal(na.rows[0][1], "no sample yet");
  assert.equal(na.rows[0][2], "NA at 1.000000 s");
  assert.equal(na.rows[0][5], "1 (1 NA)");
  assert.equal(na.rows[0][6], "NA");
});

function model(): ReportModel {
  const s = ser([0, 1e9], [1, 2]);
  return {
    title: "Run <3> & more", madeAt: "2026-12-22 14:03", toolVersion: "0.8.0 (2026-12-22)", time: { kind: "relative" }, view: { t0: 0, t1: 1e9 },
    files: [{ name: "log.asc", size: 1234, format: "asc", sha256: "ab".repeat(32), offsetS: 0.5 }],
    databases: [{ name: "car.dbc", kind: "dbc", sha256: "cd".repeat(32) }],
    plots: [{ png: "data:image/png;base64,AAAA", width: 800, height: 278, signals: [{ label: "ENGINE · rpm", unit: "rpm", samples: 2, line: "step", markers: false, hidden: false, states: false }, { label: "hid", unit: "", samples: 2, line: "step", markers: false, hidden: true, states: false }], notes: ["2 samples above the axis"] }],
    cursors: cursorReport([{ label: "ENGINE · rpm", series: s }], 0, 1e9, { kind: "relative" }),
    calculated: [{ name: "double", unit: "rpm", formula: "[ENGINE.rpm] * 2 < 5", trigger: "" }],
    caveats: exportCaveats({ j1939: true, annex: false }),
  };
}

test("the report is one HTML file with no script, its own policy, the sources, the plots, the cursor values and the method", () => {
  const html = reportHtml(model());
  assert.match(html, /^<!doctype html>/);
  assert.ok(html.includes(`<meta http-equiv="Content-Security-Policy" content="${REPORT_CSP}">`));
  assert.match(REPORT_CSP, /default-src 'none'/);
  assert.match(REPORT_CSP, /connect-src 'none'/);
  assert.doesNotMatch(REPORT_CSP, /script-src/);
  assert.doesNotMatch(html, /<script/i);
  // Nothing loaded from anywhere: pictures are inside the file; the only addresses are plain links.
  assert.doesNotMatch(html, /(?:src|href)\s*=\s*["'](?!data:|https:\/\/halfbakedtools\.com\/)/);
  assert.doesNotMatch(html, /<link\b|<iframe\b|<object\b|<embed\b|@import|url\(/i);
  assert.ok(html.includes("<title>Run &#60;3&#62; &#38; more</title>"));
  assert.ok(html.includes("ab".repeat(32)) && html.includes("cd".repeat(32)));
  assert.ok(html.includes('<img src="data:image/png;base64,AAAA"'));
  assert.ok(html.includes("hidden: not drawn"));
  assert.ok(html.includes("2 samples above the axis"));
  assert.ok(html.includes("Time-weighted mean"));
  assert.ok(html.includes("<code>[ENGINE.rpm] * 2 &#60; 5</code>"));
  assert.ok(html.includes("the first signal in the formula"));
  assert.ok(html.includes('data-caveat="alpha"') && html.includes('data-caveat="unverified"'));
  assert.ok(html.includes("Not yet checked against the SAE standard"));
  assert.ok(html.includes("nothing is averaged or made up"));
  assert.ok(html.includes(MADE_WITH));
  assert.ok(html.includes("0.5 s"));
});

test("caveats: the tool's status always, J1939 and the Digital Annex only when they apply", () => {
  assert.equal(exportCaveats({ j1939: false, annex: false }).length, 1);
  const all = exportCaveats({ j1939: true, annex: true });
  assert.equal(all.length, 3);
  assert.ok(all.every((c) => c.startsWith('<p class="notice caveat small" data-caveat=')));
});

test("the interactive page: its script allowed by hash, every connection blocked, the samples in a block that never runs", () => {
  const script = "console.log('viewer \u2212 one');";
  const sha = createHash("sha256").update(script, "utf8").digest("base64");
  const cfg: ViewerCfg = {
    kind: "halfbakedtools.com/can-data-analysis plot page", version: 1, title: "T </script> x", madeAt: "m", toolVersion: "v",
    files: [{ name: "a.asc", sha256: "ef".repeat(32) }], databases: [], time: { zeroMs: null, absolute: false },
    range: { whole: false, t0: 0, t1: 1e9 }, view: { t0: 0, t1: 1e9 }, cursors: { a: 5 },
    panels: [{ grid: true, axes: [{ id: "rpm", unit: "rpm", side: "left", limits: "auto" }], sigs: [{ series: 0, label: "</b>", axis: "rpm", style: defaultStyle(0), line: "step", markers: false, hidden: false }] }],
  };
  const parts = viewerHtmlParts({ cfg, data: ["QUJD", "REVG"], script, scriptSha256: sha, licences: [["fflate", "MIT <licence>"]], icons: { zoomIn: "<svg></svg>" }, caveats: exportCaveats({ j1939: false, annex: false }) });
  const html = parts.join("");
  const csp = viewerCsp(sha);
  assert.ok(html.includes(`content="${csp}"`));
  assert.ok(csp.includes(`script-src 'sha256-${sha}'`));
  for (const rule of ["default-src 'none'", "connect-src 'none'", "form-action 'none'", "object-src 'none'", "frame-src 'none'", "base-uri 'none'"]) assert.ok(csp.includes(rule), rule);
  assert.doesNotMatch(csp, /unsafe-eval|https?:|\*/);
  assert.doesNotMatch(csp, /script-src[^;]*unsafe-inline/);
  // Exactly one script that runs: the viewer, as given (so its hash matches).
  const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 3);
  assert.equal(scripts[0][1], ' type="application/json" id="cfg"');
  assert.equal(scripts[1][1], ' type="application/octet-stream" id="data"');
  assert.equal(scripts[1][2], "QUJDREVG");
  assert.equal(scripts[2][1], "");
  assert.equal(scripts[2][2], script);
  // The settings block can't end early, and reads back as given.
  assert.ok(!scripts[0][2].includes("<"));
  assert.deepEqual(JSON.parse(scripts[0][2]), cfg);
  assert.doesNotMatch(html, /(?:src|href)\s*=\s*["'](?!https:\/\/halfbakedtools\.com\/)/);
  assert.ok(html.includes("MIT &#60;licence&#62;"));
  assert.ok(html.includes("ef".repeat(32)));
  assert.equal(partsSize(parts), Buffer.byteLength(html, "utf8"));
});

test("the SVG drawing context: the plot engine draws into it, with clips, dashes, text and no script", () => {
  const ctx = new SvgCtx(600, 278, (t) => t.length * 6);
  const s = ser([0, 1e9, 2e9], [1, NaN, 3]);
  renderStack(ctx, [{ axes: [{ id: "km/h", label: "speed", unit: "km/h", side: "left", limits: "auto" }], signals: [{ series: s, axis: "km/h", style: { colour: "#0072B2", dash: [7, 4], marker: "circle" }, markers: true }], grid: true }],
    { x: 0, y: 0, w: 600, h: 278 }, { t0: 0, t1: 2e9 }, { time: { kind: "relative" } }, { a: 1e9 });
  const svg = ctx.toString();
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="600" height="278"/);
  assert.ok(svg.includes("<clipPath id="));
  assert.ok(svg.includes('stroke-dasharray="7 4"'));
  assert.ok(svg.includes(">speed (km/h)<"));
  assert.ok(svg.includes('stroke="#0072B2"'));
  assert.doesNotMatch(svg, /<script|on\w+=/i);
  // Rotated text keeps its turn.
  ctx.save(); ctx.translate(10, 20); ctx.rotate(-Math.PI / 2); ctx.fillText("y <axis>", 0, 0); ctx.restore();
  assert.ok(ctx.toString().includes('transform="matrix(0 -1 1 0 10 20)"'));
  assert.ok(ctx.toString().includes(">y &#60;axis&#62;<"));
});

test("the viewer is built into one script that can sit inside a page, with its hash and licences", async () => {
  const { viewerBundle } = await import("./viewer-build.ts");
  const v = await viewerBundle();
  assert.ok(v.code.length > 1000);
  assert.doesNotMatch(v.code, /<\/script|<!--|<script/i);
  assert.equal(v.sha256, createHash("sha256").update(v.code, "utf8").digest("base64"));
  assert.ok(v.licences[0][0].startsWith("halfbakedtools.com"));
  assert.ok(v.licences.some(([t]) => t.startsWith("fflate ")));
});
