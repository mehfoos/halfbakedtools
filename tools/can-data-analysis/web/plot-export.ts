// "Export plots": the pure parts. The footer line of every exported picture, the report (one HTML file with the plots
// as pictures, the sources, the values at the cursors and the method), and the interactive page (one HTML file with the
// plotted samples and a small viewer built from this tool's own plot engine). No page access: ui-plot-export.ts draws
// the pictures and saves the files; viewer-main.ts is the viewer inside the interactive page.
//
// Both HTML files stand alone: no file, font, script or style from anywhere else, and a security policy of their own
// that blocks every connection (connect-src 'none', and default-src 'none' for everything else). The report has no
// script at all; the interactive page runs only its own inline viewer, allowed by its SHA-256 hash.

import type { Series } from "./series.ts";
import type { View, SignalStyle, LineMode } from "./plot.ts";
import { cursorTable, fmtNum, valueText } from "./plot.ts";
import { formatTime, formatDuration } from "./plot-axes.ts";
import type { TimeMode } from "./plot-axes.ts";
import { rangeStats, TW_GAP_TEXT } from "./plot-stats.ts";
import { lowerBound, upperBound } from "./plot-decimate.ts";
import { caveat } from "../../../site/src/lib/caveats.ts";
import type { CaveatKind } from "../../../site/src/lib/caveats.ts";

export const SITE_TOOL = "https://halfbakedtools.com/tools/can-data-analysis/";
export const MADE_WITH = "Made with halfbakedtools.com CAN data analysis";
/** Above this size the page warns before saving an interactive page (bytes). */
export const BIG_FILE = 50 * 1024 * 1024;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const nf = (n: number) => n.toLocaleString("en-GB");

// ---------------------------------------------------------------- footer of every picture

export interface FooterInfo {
  files: string[];
  view: View;
  time: TimeMode;
  cursors: { a?: number; b?: number };
  toolVersion: string;
  /** When the picture was made, as text. */
  madeAt: string;
}

/** The footer of an exported picture, as lines of text (each may still be wrapped to the picture's width). */
export function footerLines(f: FooterInfo): string[] {
  const t = (x: number) => formatTime(x, f.time, 6);
  const mode = f.time.kind === "relative" ? "seconds from the start" : "clock as recorded; no time zone";
  const cur = [f.cursors.a !== undefined ? `cursor A at ${t(f.cursors.a)}` : "", f.cursors.b !== undefined ? `cursor B at ${t(f.cursors.b)}` : ""].filter(Boolean);
  return [
    `Files: ${f.files.length ? f.files.join(", ") : "none listed"}`,
    `Time shown: ${t(f.view.t0)} to ${t(f.view.t1)} (${mode})${cur.length ? `; ${cur.join(", ")}` : ""}`,
    `${MADE_WITH}, version ${f.toolVersion}, ${f.madeAt}. Lines hold each value until the next sample; nothing is interpolated.`,
  ];
}

/** Splits text into lines no wider than width, at spaces (a word longer than the width is split by characters). */
export function wrapText(text: string, width: number, measure: (s: string) => number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (measure(next) <= width || !line) { line = next; } else { out.push(line); line = word; }
    while (measure(line) > width && line.length > 1) {
      let k = line.length - 1;
      while (k > 1 && measure(line.slice(0, k)) > width) k--;
      out.push(line.slice(0, k));
      line = line.slice(k);
    }
  }
  if (line || !out.length) out.push(line);
  return out;
}

/** A file name from a title: letters, digits and hyphens, at most 60 characters. */
export function fileStem(title: string, fallback = "can-plots"): string {
  const s = title.normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").toLowerCase().slice(0, 60).replace(/-$/, "");
  return s || fallback;
}

/** The date and time as "2026-12-22 14:03" (the page's clock and time zone). */
export function localStamp(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// ---------------------------------------------------------------- choosing the samples

/**
 * The samples of s with times from t0 to t1 (both included), plus the last sample before t0, which the step line
 * holds into the range. Copies; the series' other fields are kept.
 */
export function sliceSeries(s: Series, t0: number, t1: number): Series {
  const a = Math.max(0, lowerBound(s.t, t0) - 1), b = upperBound(s.t, t1);
  return { ...s, t: s.t.slice(a, Math.max(a, b)), v: s.v.slice(a, Math.max(a, b)) };
}

// ---------------------------------------------------------------- values at the cursors (report and viewer)

export interface CursorReport {
  caption: string;
  /** Column groups (only with both cursors): [label, span][]. */
  groups: [string, number][];
  head: string[];
  rows: string[][];
}

/** The table of values at cursors A and B, with statistics from A to B when both are placed; as plain text cells. */
export function cursorReport(sigs: { label: string; series: Series }[], a: number | undefined, b: number | undefined, time: TimeMode): CursorReport | null {
  if (!sigs.length || (a === undefined && b === undefined)) return null;
  const both = a !== undefined && b !== undefined;
  const t = (x: number | undefined) => (x === undefined ? "not placed" : formatTime(x, time, 6));
  const rows = cursorTable(sigs.map((s) => s.series), a, b);
  const num = (v: number, s: Series) => (Number.isNaN(v) ? "NA" : fmtNum(v) + (s.unit ? " " + s.unit : ""));
  const cell = (r: (typeof rows)[number]["a"], s: Series) => (r ? `${valueText(s, r.v)} at ${formatTime(r.t, time, 6)}` : "no sample yet");
  const head = ["Signal", "A", "B", "B − A", "Time between the samples"];
  if (both) head.push("Samples", "Min", "Max", "Mean of samples", "Time-weighted mean");
  const out = rows.map((r, k) => {
    const s = sigs[k].series;
    const row = [sigs[k].label, cell(r.a, s), cell(r.b, s), s.values?.length ? "states" : num(r.dv, s), Number.isNaN(r.dt) ? "NA" : formatDuration(r.dt)];
    if (both) {
      const st = rangeStats(s, a!, b!);
      const count = `${nf(st.count)}${st.na ? ` (${nf(st.na)} NA)` : ""}`;
      if (s.values?.length) row.push(count, "states: no minimum", "", "", "");
      else row.push(count, num(st.min, s), num(st.max, s), num(st.mean, s), st.twGap ? `NA (${TW_GAP_TEXT[st.twGap]})` : num(st.twMean, s));
    }
    return row;
  });
  const caption = `Each value is the last real sample at or before the cursor (what the step line shows there), with the time of that sample. A at ${t(a)}; B at ${t(b)}${both ? `; B − A = ${formatDuration(b! - a!)}` : ""}.` +
    (both ? " From A to B: the samples with times from A to B (both included), their lowest, highest and plain mean (NA samples left out), and the time-weighted mean of the step line, which also counts the value held into A; NA where the step line does not cover all of A to B." : "");
  return { caption, groups: both ? [["", 1], ["At the cursors", 4], ["From A to B", 5]] : [], head, rows: out };
}

function cursorTableHtml(c: CursorReport): string {
  return `<table class="data"><caption>${esc(c.caption)}</caption><thead>${c.groups.length ? `<tr>${c.groups.map(([l, n]) => (l ? `<th scope="colgroup" colspan="${n}">${esc(l)}</th>` : `<td colspan="${n}"></td>`)).join("")}</tr>` : ""}` +
    `<tr>${c.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>` +
    c.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("") + `</tbody></table>`;
}

// ---------------------------------------------------------------- notes and caveats

/** How the plots are drawn and read: the same rules the page states, for the report and the interactive page. */
export const METHOD_NOTES: readonly string[] = [
  "Lines hold each value until the next sample (step lines), as the bus carried it, unless a signal's line is set to straight lines between samples (said for each signal). Nothing is interpolated or filled in.",
  "For each pixel column the first, lowest, highest and last real sample in it are drawn, so peaks show and nothing is averaged or made up.",
  "NA (no data, not zero) breaks the line; an NA sample is never drawn as 0.",
  "Axes are linear. Signals with the same unit share one axis; fixed limits that hide samples say how many on the plot. Signals with a value table are drawn as bands of states in a lane of their own.",
  "A value at a cursor is the last real sample at or before the cursor, with the time of that sample; before a signal's first sample there is no value.",
  "All open log files are on one time line; a file's time offset, if set, is listed with the file.",
];

export interface CaveatNeed { j1939: boolean; annex: boolean }

/** The caveats the tool page shows that apply to what is plotted, as caveat() markup. */
export function exportCaveats(need: CaveatNeed): string[] {
  const methods = `${SITE_TOOL}methods/`;
  const out: [CaveatKind, string][] = [["alpha", `Under development. Keep your original files and check results against another tool before relying on them. See <a href="${methods}">Methods and limits</a>.`]];
  if (need.j1939) out.push(["unverified", `J1939: priority, PGN and addresses, transport sessions, DM1 and DM2, requests and address claims are read by rules from open descriptions (the Linux kernel's J1939 documentation, CSS Electronics' guides and the pretty_j1939 program), not from the SAE standards, which this project has not read. Not yet checked against the SAE standard. See <a href="${methods}">Methods and limits</a>.`]);
  if (need.annex) out.push(["unverified", `Signals from a J1939 Digital Annex are read from the visitor's own copy by rules that follow an open-source converter (pretty_j1939). Not yet checked against the SAE standard or a real Digital Annex file.`]);
  return out.map(([k, h]) => caveat(k, h));
}

// ---------------------------------------------------------------- the report

export interface SourceFile { name: string; size: number; format: string | null; sha256: string; offsetS: number }
export interface SourceDb { name: string; kind: "dbc" | "annex"; sha256: string }
export interface ReportSignal { label: string; unit: string; samples: number; line: LineMode; markers: boolean; hidden: boolean; states: boolean; note?: string }
export interface ReportPlot { png: string; width: number; height: number; signals: ReportSignal[]; notes: string[] }
export interface CalcUsed { name: string; unit: string; formula: string; trigger: string }

export interface ReportModel {
  title: string;
  madeAt: string;
  toolVersion: string;
  time: TimeMode;
  view: View;
  files: SourceFile[];
  databases: SourceDb[];
  plots: ReportPlot[];
  /** An XY plot (when the page shows one), with its pairing in words. */
  xy?: { png: string; width: number; height: number; note: string };
  cursors: CursorReport | null;
  calculated: CalcUsed[];
  caveats: string[];
}

export const REPORT_CSP = "default-src 'none'; img-src data:; style-src 'unsafe-inline'; connect-src 'none'; form-action 'none'; base-uri 'none'";

const REPORT_CSS = `
:root { color-scheme: light; }
body { margin: 0; background: #fff; color: #1a1a1a; font: 15px/1.45 system-ui, sans-serif; }
main { max-width: 1100px; margin: 0 auto; padding: 18px 20px 40px; }
h1 { font-size: 1.6rem; margin: 0 0 4px; }
h2 { font-size: 1.2rem; margin: 26px 0 6px; border-bottom: 1px solid #ccc; }
h3 { font-size: 1rem; margin: 18px 0 4px; }
.meta, .foot, caption, .small { font-size: 0.88rem; color: #444; }
caption { text-align: left; padding: 4px 0; caption-side: top; }
table.data { border-collapse: collapse; width: 100%; margin: 6px 0 10px; font-size: 0.85rem; }
table.data th, table.data td { border: 1px solid #c8c8c8; padding: 3px 6px; text-align: left; vertical-align: top; }
table.data thead th { background: #f1efe9; }
code, .mono { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 0.85em; overflow-wrap: anywhere; }
figure { margin: 10px 0 18px; break-inside: avoid; }
figure img { display: block; max-width: 100%; height: auto; border: 1px solid #ddd; }
figcaption { font-size: 0.88rem; color: #333; margin-top: 4px; }
.notice { border-left: 4px solid #b8860b; background: #fbf6e6; padding: 6px 10px; margin: 8px 0; }
.caveat-kind { font-weight: 700; margin-right: 4px; }
a { color: #1d4f91; }
@media print {
  @page { margin: 14mm; }
  body { font-size: 11pt; }
  main { max-width: none; padding: 0; }
  h2 { break-after: avoid; }
  table.data { break-inside: auto; }
  tr { break-inside: avoid; }
  a { color: inherit; }
}`;

const lineWords = (s: ReportSignal) => (s.states ? "bands of states" : s.line === "step" ? "steps (each value held)" : "straight lines between samples") + (s.markers ? ", sample markers" : "");

function sourcesHtml(m: ReportModel): string {
  const files = m.files.length ? `<table class="data"><thead><tr><th scope="col">File</th><th scope="col">Size (bytes)</th><th scope="col">Format</th><th scope="col">SHA-256</th><th scope="col">Time offset</th></tr></thead><tbody>${m.files.map((f) =>
    `<tr><th scope="row">${esc(f.name)}</th><td>${nf(f.size)}</td><td>${esc(f.format ?? "not known")}</td><td class="mono">${esc(f.sha256 || "not computed")}</td><td>${f.offsetS ? `${esc(String(f.offsetS))} s` : "none"}</td></tr>`).join("")}</tbody></table>` : "<p>No log files listed.</p>";
  const dbs = m.databases.length ? `<table class="data"><thead><tr><th scope="col">Database</th><th scope="col">Kind</th><th scope="col">SHA-256</th></tr></thead><tbody>${m.databases.map((d) =>
    `<tr><th scope="row">${esc(d.name)}</th><td>${d.kind === "annex" ? "J1939 Digital Annex (the visitor's copy)" : "DBC file"}</td><td class="mono">${esc(d.sha256 || "not computed")}</td></tr>`).join("")}</tbody></table>` : "<p>No databases.</p>";
  return `<h2>Source files</h2>${files}<h2>Databases</h2>${dbs}`;
}

/** The report: one HTML file, no scripts, pictures inside it, made to be read on screen or printed to PDF. */
export function reportHtml(m: ReportModel): string {
  const t = (x: number) => formatTime(x, m.time, 6);
  const mode = m.time.kind === "relative" ? "seconds from the start of the recording" : "the clock as recorded (no time zone)";
  const plots = m.plots.map((p, k) => {
    const sigs = `<table class="data"><thead><tr><th scope="col">Signal</th><th scope="col">Unit</th><th scope="col">Samples (whole log)</th><th scope="col">Drawn as</th><th scope="col">Note</th></tr></thead><tbody>${p.signals.map((s) =>
      `<tr><th scope="row">${esc(s.label)}</th><td>${esc(s.unit || "none")}</td><td>${nf(s.samples)}</td><td>${!s.samples ? "not drawn" : s.hidden ? "hidden: not drawn" : esc(lineWords(s))}</td><td>${esc(s.note ?? "")}</td></tr>`).join("")}</tbody></table>`;
    const notes = p.notes.length ? `<ul class="small">${p.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : "";
    return `<figure><img src="${p.png}" width="${p.width}" height="${p.height}" alt="Plot ${k + 1}: ${esc(p.signals.filter((s) => !s.hidden).map((s) => s.label).join(", "))}"><figcaption>Plot ${k + 1}.</figcaption></figure>${sigs}${notes}`;
  }).join("");
  const xy = m.xy ? `<h3>XY plot</h3><figure><img src="${m.xy.png}" width="${m.xy.width}" height="${m.xy.height}" alt="XY plot"><figcaption>${esc(m.xy.note)}</figcaption></figure>` : "";
  const calc = m.calculated.length ? `<h2>Calculated signals</h2><p class="small">Worked out by this tool at each sample of the trigger signal; every other input at its latest sample at or before that time (never a later one); NA before an input's first sample and where the formula has no value.</p><table class="data"><thead><tr><th scope="col">Name</th><th scope="col">Unit</th><th scope="col">Formula</th><th scope="col">Trigger</th></tr></thead><tbody>${m.calculated.map((c) =>
    `<tr><th scope="row">${esc(c.name)}</th><td>${esc(c.unit || "none")}</td><td><code>${esc(c.formula)}</code></td><td>${esc(c.trigger || "the first signal in the formula")}</td></tr>`).join("")}</tbody></table>` : "";
  return `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${REPORT_CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>${esc(m.title)}</title>
<style>${REPORT_CSS}</style></head>
<body><main>
<h1>${esc(m.title)}</h1>
<p class="meta">Made on ${esc(m.madeAt)} with <a href="${SITE_TOOL}">halfbakedtools.com CAN data analysis</a>, version ${esc(m.toolVersion)}. Times are ${mode}. The plots show ${esc(t(m.view.t0))} to ${esc(t(m.view.t1))}.</p>
${m.caveats.join("\n")}
${sourcesHtml(m)}
<h2>Plots</h2>
${plots || "<p>No plots.</p>"}
${xy}
<h2>Values at the cursors</h2>
${m.cursors ? cursorTableHtml(m.cursors) : "<p>No cursor was placed.</p>"}
${calc}
<h2>How the plots are drawn</h2>
<ul>${METHOD_NOTES.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
<p class="foot">${esc(MADE_WITH)}, version ${esc(m.toolVersion)}: <a href="${SITE_TOOL}">${SITE_TOOL}</a>. The log files were read in the browser and not uploaded. This report holds no script and loads nothing from anywhere.</p>
</main></body></html>
`;
}

// ---------------------------------------------------------------- the interactive page

export interface ViewerAxis { id: string; unit: string; side: "left" | "right"; limits: "auto" | { min: number | null; max: number | null } }
export interface ViewerSig { series: number; label: string; axis: string; style: SignalStyle; line: LineMode; markers: boolean; hidden: boolean }
export interface ViewerCfg {
  kind: "halfbakedtools.com/can-data-analysis plot page";
  version: 1;
  title: string;
  madeAt: string;
  toolVersion: string;
  files: { name: string; sha256: string }[];
  databases: { name: string; sha256: string }[];
  /** Calendar time of 0 ns on the time line (ms, wall clock read as UTC), or null; and whether the plots showed it. */
  time: { zeroMs: number | null; absolute: boolean };
  /** The samples included: the whole log, or a time range (plus the sample before it that the step line holds in). */
  range: { whole: boolean; t0: number; t1: number };
  view: View;
  cursors: { a?: number; b?: number };
  panels: { grid: boolean; axes: ViewerAxis[]; sigs: ViewerSig[] }[];
}

/** The security policy of the interactive page: its one script by hash, nothing from anywhere. */
export function viewerCsp(scriptSha256: string): string {
  return [
    "default-src 'none'",
    `script-src 'sha256-${scriptSha256}'`,
    "style-src 'unsafe-inline'",
    "img-src data: blob:",
    "connect-src 'none'",
    "form-action 'none'",
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'none'",
  ].join("; ");
}

const VIEWER_CSS = `
:root { color-scheme: light; }
body { margin: 0; background: #fff; color: #1a1a1a; font: 14px/1.45 system-ui, sans-serif; }
main { max-width: 1600px; margin: 0 auto; padding: 12px 16px 32px; }
h1 { font-size: 1.4rem; margin: 0 0 2px; }
.meta, .small { font-size: 0.85rem; color: #444; }
.bar { display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; padding: 6px 0; position: sticky; top: 0; background: #fff; z-index: 2; border-bottom: 1px solid #e2e2e2; }
.grp { display: inline-flex; gap: 2px; align-items: center; }
button, select { font: inherit; }
.bar button { min-width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center; gap: 4px; border: 1px solid #253858; background: #fff; color: #253858; border-radius: 4px; cursor: pointer; padding: 0 6px; }
.bar button:hover, .bar button:focus-visible { background: #f1efe9; }
.seg label { display: inline-flex; align-items: center; gap: 3px; border: 1px solid #253858; padding: 0 8px; height: 30px; cursor: pointer; }
.seg label:first-child { border-radius: 4px 0 0 4px; } .seg label:last-child { border-radius: 0 4px 4px 0; }
.seg input { position: absolute; opacity: 0; pointer-events: none; }
.seg label:has(input:checked) { background: #253858; color: #fff; }
.seg label:has(input:focus-visible) { outline: 2px solid #1d4f91; outline-offset: 1px; }
.ic { width: 1.25em; height: 1.25em; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
#wrap { position: relative; margin-top: 6px; }
canvas { display: block; touch-action: pan-y; outline: none; }
canvas:focus-visible { outline: 2px solid #1d4f91; }
#hint { position: absolute; left: 50%; transform: translateX(-50%); background: rgba(20,24,40,.85); color: #fff; padding: 4px 10px; border-radius: 4px; pointer-events: none; font-size: 0.85rem; }
.sigs { display: flex; flex-wrap: wrap; gap: 4px 18px; margin: 8px 0; font-size: 0.88rem; }
.sigs fieldset { border: 1px solid #ddd; padding: 2px 10px 6px; margin: 0; }
.sigs label { display: flex; gap: 6px; align-items: center; }
.sw { width: 34px; height: 14px; flex: none; }
table.data { border-collapse: collapse; margin: 6px 0; font-size: 0.85rem; }
table.data th, table.data td { border: 1px solid #c8c8c8; padding: 3px 6px; text-align: left; vertical-align: top; }
table.data thead th { background: #f1efe9; }
caption { text-align: left; font-size: 0.85rem; color: #444; padding: 4px 0; }
.tablewrap { overflow-x: auto; }
.notice { border-left: 4px solid #b8860b; background: #fbf6e6; padding: 6px 10px; margin: 8px 0; font-size: 0.88rem; }
.caveat-kind { font-weight: 700; margin-right: 4px; }
code, .mono { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 0.85em; overflow-wrap: anywhere; }
details { margin: 10px 0; } summary { cursor: pointer; font-weight: 600; }
pre { white-space: pre-wrap; font-size: 12px; }
kbd { border: 1px solid #aaa; border-radius: 3px; padding: 0 3px; font-size: 0.85em; }`;

export interface ViewerPage {
  cfg: ViewerCfg;
  /** The packed samples (plot-pack.ts), as base64 text in pieces. */
  data: string[];
  /** The viewer script and its SHA-256 (base64), from the site build (viewer-build.ts). */
  script: string;
  scriptSha256: string;
  /** [title, text] of every licence of code in the script. */
  licences: [string, string][];
  /** The toolbar's icons, as SVG markup (icons.ts). */
  icons: Record<string, string>;
  caveats: string[];
}

/**
 * The interactive page as pieces of text, to be joined into one file (a Blob takes the pieces as they are, so the
 * samples need not be one long string). The samples sit in a block the browser never runs; the viewer reads them.
 */
export function viewerHtmlParts(p: ViewerPage): string[] {
  const c = p.cfg, I = p.icons;
  const json = JSON.stringify(c).replace(/</g, "\\u003c");
  const time = c.range.whole ? "the whole log" : `${formatTime(c.range.t0, { kind: "relative" }, 6)} to ${formatTime(c.range.t1, { kind: "relative" }, 6)} from the start (and each signal's last sample before that, which its step line holds in)`;
  const btn = (id: string, ic: string, label: string, tip: string) => `<button type="button" id="${id}" aria-label="${esc(label)}" title="${esc(tip)}">${I[ic] ?? ""}</button>`;
  const head = `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${viewerCsp(p.scriptSha256)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>${esc(c.title)}</title>
<style>${VIEWER_CSS}</style></head>
<body><main>
<h1>${esc(c.title)}</h1>
<p class="meta">Interactive plots made on ${esc(c.madeAt)} with <a href="${SITE_TOOL}">halfbakedtools.com CAN data analysis</a>, version ${esc(c.toolVersion)}. Samples included: ${esc(time)}. This file runs on its own: it loads nothing, and its security policy blocks every connection.</p>
${p.caveats.join("\n")}
<noscript><p class="notice">The plots need JavaScript. The samples are in this file; the list of sources is under "About this file".</p></noscript>
<div class="bar" role="toolbar" aria-label="Plot view">
  <span class="grp" role="group" aria-label="Zoom and pan">${btn("zin", "zoomIn", "Zoom in", "Zoom in on time (I or +; Ctrl + scroll)")}${btn("zout", "zoomOut", "Zoom out", "Zoom out on time (O or −; Ctrl + scroll)")}${btn("panl", "prev", "Earlier", "Earlier: a quarter of the view (← a tenth)")}${btn("panr", "next", "Later", "Later: a quarter of the view (→ a tenth)")}${btn("fit", "fitAll", "Fit all", "Whole time range and every value (W or 0)")}${btn("fity", "fitY", "Fit the value axes", "Fit the value axes to what is in view (F)")}</span>
  <span class="grp seg" role="radiogroup" aria-label="Dragging on the plot"><label title="Drag pans"><input type="radio" name="drag" value="pan" checked>${I.pan ?? ""}<span class="sr-only">Drag pans</span></label><label title="Drag zooms to a box (or Shift+drag)"><input type="radio" name="drag" value="box">${I.boxZoom ?? ""}<span class="sr-only">Drag zooms to a box</span></label></span>
  <span class="grp seg" role="radiogroup" aria-label="A click places"><label title="A click places cursor A (key A)"><input type="radio" name="cur" value="a" checked>A</label><label title="A click places cursor B (key B)"><input type="radio" name="cur" value="b">B</label></span>
  ${btn("clr", "clearCursors", "Clear cursors", "Clear cursors A and B")}
  <label class="grp">Time <select id="tmode"><option value="rel">Seconds from the start</option><option value="abs">Clock as recorded</option></select></label>
</div>
<div id="wrap"><canvas id="cv" tabindex="0" role="img" aria-label="Plots of the signals in this file; the table of values at the cursors is below"></canvas><p id="hint" hidden>Use Ctrl + scroll to zoom (⌘ on Mac), or the zoom buttons</p></div>
<p class="small" id="hover" aria-live="polite"></p>
<div class="sigs" id="sigs"></div>
<div class="tablewrap"><table class="data" id="ctab" aria-label="Values at the cursors"></table></div>
<ul class="small" id="msgs"></ul>
<details><summary>How to use</summary><p class="small">The mouse wheel scrolls the page. Hold <kbd>Ctrl</kbd> (<kbd>⌘</kbd> on a Mac) while scrolling, or pinch, to zoom the time axis; <kbd>Shift</kbd> + scroll moves earlier or later. Drag to pan, or to zoom to a box (choose with the hand and box buttons, or hold Shift). A click places cursor A or B. Keys, with the plot selected: <kbd>←</kbd> <kbd>→</kbd> pan, <kbd>I</kbd> <kbd>O</kbd> zoom, <kbd>W</kbd> fit all, <kbd>F</kbd> fit the value axes, <kbd>A</kbd> <kbd>B</kbd> place a cursor at the middle. Tick a signal to show or hide it.</p></details>
<details><summary>About this file</summary>
<h2 class="small">Source files</h2><ul class="small">${c.files.map((f) => `<li>${esc(f.name)}, SHA-256 <span class="mono">${esc(f.sha256 || "not computed")}</span></li>`).join("") || "<li>none listed</li>"}</ul>
<h2 class="small">Databases</h2><ul class="small">${c.databases.map((f) => `<li>${esc(f.name)}, SHA-256 <span class="mono">${esc(f.sha256 || "not computed")}</span></li>`).join("") || "<li>none</li>"}</ul>
<h2 class="small">How the plots are drawn</h2><ul class="small">${METHOD_NOTES.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
<h2 class="small">Licences of the code in this file</h2><p class="small">The viewer is the plot engine of halfbakedtools.com CAN data analysis (MIT licence), built into this file.</p>
${p.licences.map(([t, x]) => `<h3 class="small">${esc(t)}</h3><pre>${esc(x)}</pre>`).join("\n")}
</details>
</main>
<script type="application/json" id="cfg">${json}</script>
<script type="application/octet-stream" id="data">`;
  return [head, ...p.data, `</script>\n<script>${p.script}</script>\n</body></html>\n`];
}

/** Bytes of a page made of these parts (UTF-8). */
export function partsSize(parts: string[]): number {
  const enc = new TextEncoder();
  let n = 0;
  for (const s of parts) n += /^[\x00-\x7f]*$/.test(s) ? s.length : enc.encode(s).length;
  return n;
}
