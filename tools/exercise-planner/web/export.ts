// "Export plan as HTML": one self-contained file a visitor can keep and open later without internet. Pure code
// (no DOM): the page (ui.ts) supplies the plan's markup and this wraps it in a document with its own styles, the
// animations as pre-drawn frames played by CSS, and a security policy that lets the file load nothing at all.
// The file has no JavaScript, so it can't send anything anywhere; only links the reader clicks go online.
import { PERIOD, positionAt, type Animation } from "./animations.ts";
import { BOX, viewSvg } from "./figure.ts";

export const SITE_URL = "https://halfbakedtools.com";
export const METHODS_URL = `${SITE_URL}/tools/exercise-planner/methods/`;
/** Frames drawn per animation cycle (PERIOD ms): 32 is 10 frames a second, smooth enough for a slow movement. */
export const FRAMES = 32;
/** Nothing may be loaded or sent: no scripts, fonts, frames or connections; only the file's own styles and inline images. */
export const EXPORT_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * One view of an animation as `FRAMES` pre-drawn poses, each in its own <g>. CSS shows one at a time while the
 * reader has pressed Play; otherwise only the first (the middle of the movement, where the page's player starts).
 */
export function framesSvg(a: Animation, view: "side" | "front", label: string): string {
  const box = a.box ?? BOX;
  let g = "";
  for (let k = 0; k < FRAMES; k++) {
    const at = PERIOD / 2 + (k * PERIOD) / FRAMES;
    g += `<g>${viewSvg(a.pose(positionAt(a, at)), view, box)}</g>`;
  }
  return `<svg viewBox="0 0 ${box} ${box}" role="img" aria-label="${esc(label)}"><g class="frames">${g}</g></svg>`;
}

/** CSS that steps through the frames: frame k is shown for the k-th 1/FRAMES of each cycle. */
function frameCss(): string {
  const step = PERIOD / FRAMES;
  let css = `@keyframes ep-frame { 0% { opacity: 1; } ${(100 / FRAMES).toFixed(4)}% { opacity: 0; } 100% { opacity: 0; } }
.frames > g { opacity: 0; }
.frames > g:first-child { opacity: 1; }
.play:checked ~ .anim .frames > g { animation: ep-frame ${PERIOD}ms step-end infinite; }
`;
  for (let k = 1; k < FRAMES; k++) css += `.play:checked ~ .anim .frames > g:nth-child(${k + 1}) { animation-delay: -${Math.round((FRAMES - k) * step)}ms; }\n`;
  return css;
}

// A cut-down copy of the site's look (site/src/styles/global.css and the planner page's styles), using fonts already
// on the reader's device so nothing has to be bundled.
const CSS = `
:root { --text: #111; --muted: #555; --navy: #000080; --navy-deep: #161650; --beige: #f7f5ea; --beige-deep: #ebe8c8;
  --line: #c9c5a8; --line-soft: #e4e1cc; --warn: #8a5a00; --warn-soft: #fbefd2; --bad: #a3271c; --bad-soft: #f8e0dc;
  --serif: Georgia, "Times New Roman", serif; --sans: system-ui, -apple-system, "Segoe UI", Arial, sans-serif; }
* { box-sizing: border-box; }
body { margin: 0; color: var(--text); background: #fff; font-family: var(--serif); font-size: 17px; line-height: 1.5; }
main { max-width: 860px; margin: 0 auto; padding: 16px 18px 40px; }
h1, h2, h3, h4 { font-family: var(--sans); color: var(--navy); line-height: 1.25; }
h1 { font-size: 1.7rem; margin: 0.3em 0; } h2 { font-size: 1.3rem; margin-top: 1.6em; } h3 { font-size: 1.1rem; }
a { color: var(--navy); } a.cite { text-decoration: none; white-space: nowrap; }
.site { font-family: var(--sans); font-weight: 700; margin: 0; color: var(--muted); }
.small { font-size: 0.88rem; } .sans { font-family: var(--sans); } .muted { color: var(--muted); }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.notice { border-left: 4px solid var(--warn); background: var(--warn-soft); padding: 10px 12px; margin: 10px 0; font-family: var(--sans); font-size: 0.92rem; }
.notice.info { border-color: var(--navy); background: #eef0fb; }
.caveat-kind { display: inline-block; font-weight: 700; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--warn); border: 1px solid var(--warn); border-radius: 3px; padding: 0 5px; margin-right: 4px; background: #fff; }
.card { border: 1px solid var(--line-soft); border-radius: 4px; padding: 16px; margin: 16px 0; }
.choices { font-family: var(--sans); font-size: 0.92rem; display: grid; grid-template-columns: max-content 1fr; gap: 2px 14px; margin: 0; }
.choices dt { font-weight: 700; } .choices dd { margin: 0; }
details { background: var(--beige); margin: 10px 0; border-radius: 2px; }
details > summary { cursor: pointer; font-weight: 700; color: var(--navy); background: #fff; padding: 6px 10px; font-family: var(--sans); }
details[open] > summary { background: var(--navy); color: #fff; }
details[open] > summary .summary-note { color: #dcdcf5; }
.summary-note { font-weight: 400; font-size: 0.86rem; color: var(--muted); }
.details-body { padding: 10px 14px 12px; }
table { border-collapse: collapse; font-family: var(--sans); font-size: 0.9rem; }
th, td { text-align: left; padding: 3px 14px 3px 0; border-bottom: 1px solid var(--line-soft); }
.ex-list { padding-left: 1.2em; } .ex-list li { margin-bottom: 0.9em; } .ex-name { font-weight: 700; }
figure.chart { margin: 8px 0; } svg.radar { width: 100%; max-width: 520px; height: auto; display: block; }
.anim { display: flex; flex-wrap: wrap; gap: 8px; margin: 6px 0 2px; }
.anim figure { margin: 0; flex: 1; max-width: 200px; }
.anim svg { width: 100%; height: auto; aspect-ratio: 1; display: block; background: #fff; border: 1px solid var(--beige-deep); border-radius: 6px; }
.anim figcaption { font-family: var(--sans); font-size: 0.8rem; text-align: center; color: #555; }
.anim-pair { display: flex; gap: 8px; flex: 0 1 408px; }
.mmap { display: flex; gap: 8px; flex: none; } .anim .mmap figure { flex: none; width: 100px; }
.anim figure.mm svg { aspect-ratio: 1 / 2; }
.mm-legend { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; margin: 4px 0; } .mm-swatch { vertical-align: middle; flex: none; }
.cues { margin: 4px 0; padding-left: 1.2em; }
.play { position: absolute; opacity: 0; width: 1px; height: 1px; }
.play + label { display: inline-block; font-family: var(--sans); font-size: 0.88rem; font-weight: 700; color: var(--navy); border: 1px solid var(--navy); border-radius: 3px; padding: 3px 10px; cursor: pointer; background: #fff; margin: 4px 0; }
.play + label::before { content: "Play"; } .play:checked + label::before { content: "Pause"; }
.play:checked + label { background: var(--navy); color: #fff; }
.play:focus-visible + label { outline: 2px solid #00005a; outline-offset: 2px; }
.ref-list { list-style: none; padding: 0; margin: 0.5rem 0 0; font-size: 0.9rem; }
.ref-list li { display: grid; grid-template-columns: 2.6em 1fr; gap: 0 0.4em; margin: 0 0 0.8em; overflow-wrap: anywhere; }
.ref-n { font-family: var(--sans); font-weight: 700; }
.ref-meta { display: block; font-family: var(--sans); font-size: 0.82rem; margin-top: 2px; }
.how-list { font-size: 0.9rem; overflow-wrap: anywhere; }
code { font-size: 0.88em; background: var(--beige); padding: 1px 4px; }
@media print { .play + label { display: none; } details > summary { background: #fff !important; color: var(--navy) !important; } }
`;

export type ExportParts = {
  title: string;
  /** Plain text, e.g. "5 Dec 2026". */
  date: string;
  /** Trusted markup written by ui.ts: the choices, the counting explanation, the plan itself, the reference lists. */
  choicesHtml: string; introHtml: string; planHtml: string; referencesHtml: string;
  /** The planner with the same choices, for opening the plan online again. */
  liveUrl: string;
};

/** The whole exported file. */
export function exportDocument(p: ExportParts): string {
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${EXPORT_CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>${esc(p.title)} · Half-Baked Tools</title>
<style>${CSS}${frameCss()}</style>
</head>
<body>
<main>
<p class="site">Half-Baked Tools · Exercise planner</p>
<h1>${esc(p.title)}</h1>
<p class="small sans">Saved from the exercise planner on ${esc(p.date)}. This file works without internet: the exercises, animations, muscle maps,
charts and the list of sources are all inside it. The how-to pages and sources it links to are on other websites and need internet.
<a href="${esc(p.liveUrl)}">Open these choices in the planner</a> (needs internet) to see any changes made since.</p>
${p.choicesHtml}
${p.introHtml}
${p.planHtml}
${p.referencesHtml}
<h2>About this file</h2>
<p class="small sans">Made by the exercise planner on <a href="${SITE_URL}/">Half-Baked Tools</a> (open source, MIT licence; <a href="${METHODS_URL}">methods and sources</a>).
The file contains no scripts and tells your browser to load nothing from anywhere, so opening it sends nothing; links open only when you click them.
Animations play only when you press Play.</p>
</main>
</body>
</html>
`;
}

/** A safe file name for the download, e.g. exercise-plan-option-1-2026-12-05.html. */
export const exportFileName = (option: number, isoDate: string) => `exercise-plan-option-${option}-${isoDate}.html`;
