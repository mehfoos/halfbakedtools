// "Export plan as HTML": one suggested option as a single web page that works offline. Pure functions; no page
// access (ui/export.ts gathers the parts from the page). The page carries its own styles, has no scripts, and sets a
// content security policy that blocks every connection, so opening it later loads nothing from anywhere. Links to
// sources stay as ordinary links: they work when the reader is online and chooses to follow one.

/** The policy of an exported page: no scripts, no fetching, no frames; only its own inline styles, and data: images and fonts. */
export const EXPORT_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'";

/** The reference ids cited in some HTML (`cite()` writes `href="#ref-<id>"`), each once, in order of first citation. */
export function citedIds(html: string): string[] {
  const ids: string[] = [];
  for (const m of html.matchAll(/href="#ref-([^"]+)"/g)) if (!ids.includes(m[1])) ids.push(m[1]);
  return ids;
}

/** One reference-list entry: its number on the tool's pages and its entry as HTML. */
export type RefEntry = { n: number; html: string };

/**
 * The reference list for the cited ids, numbered as on the tool's pages (so [12] means the same source in the file
 * and on the site), in number order. Each entry has id="ref-<id>", so the in-text citations link to it.
 */
export function referenceListHtml(ids: string[], entry: (id: string) => RefEntry | undefined): string {
  const list = ids.map((id) => ({ id, e: entry(id) })).filter((x): x is { id: string; e: RefEntry } => !!x.e).sort((a, z) => a.e.n - z.e.n);
  if (!list.length) return "";
  return `<ol class="references">${list.map(({ id, e }) => `<li id="ref-${id}" value="${e.n}">${e.html}</li>`).join("")}</ol>`;
}

/** CSS from the page's style sheets, without @font-face and @import rules (the file loads no fonts or files). */
export function cleanCss(rules: string[]): string {
  return rules.filter((r) => !/^\s*@(font-face|import)\b/i.test(r)).join("\n").replace(/<\/style/gi, "<\\/style");
}

/** Removes anything that could run or load: scripts, frames, objects, inline event handlers and javascript: links. */
export function inert(html: string): string {
  return html
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<\/?(iframe|object|embed|link|meta|base)\b[^>]*>/gi, "")
    // Attributes, inside tags only (text such as "once = 5 g" is left alone).
    .replace(/<[a-z][^>]*>/gi, (tag) => tag
      .replace(/\s(src|srcset)\s*=\s*("\s*https?:[^"]*"|'\s*https?:[^']*')/gi, "")
      .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/(href|src)\s*=\s*"\s*javascript:[^"]*"/gi, '$1="#"'));
}

/** One font face held inside the file. `url` must be a data: address (anything else is left out, so the file loads nothing). */
export type FontFace = { family: string; style: "normal" | "italic"; weight: number; adjust: number; url: string };

/** @font-face rules for fonts held inside the file, with the licence they are shared under. */
export function fontFaceCss(faces: FontFace[]): string {
  const ok = faces.filter((f) => /^data:(font\/woff2|application\/octet-stream|application\/font-woff2);base64,[A-Za-z0-9+/=]+$/.test(f.url));
  if (!ok.length) return "";
  return `/* Fonts: Alegreya (Copyright 2011 The Alegreya Project Authors) and Alegreya Sans (Copyright 2013 The Alegreya Sans
   Project Authors), under the SIL Open Font License 1.1, https://openfontlicense.org */
${ok.map((f) => `@font-face { font-family: "${f.family}"; font-style: ${f.style}; font-weight: ${f.weight}; size-adjust: ${f.adjust}%; src: url("${f.url}") format("woff2"); }`).join("\n")}`;
}

export type ExportParts = {
  title: string;        // the page title, e.g. "Nutrient plan, option 2"
  css: string;          // from cleanCss
  rootId: string;       // the id the tool's styles are written for ("planner")
  body: string;         // the option and its notes, as HTML
  references: string;   // from referenceListHtml
};

const escText = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** The whole exported page. */
export function offlinePage(p: ExportParts): string {
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${EXPORT_CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta name="color-scheme" content="light">
<title>${escText(p.title)}</title>
<style>
${p.css}
/* Exported page only */
html { color-scheme: light; background: #fff; }
body { margin: 0; }
.export-page { max-width: 60rem; margin: 0 auto; padding: 1rem 1rem 3rem; }
.export-page .references { font-size: .9rem; padding-left: 2.2rem; }
.export-page .references li { margin: .4rem 0; overflow-wrap: anywhere; }
.export-page .ref-meta { display: block; }
.export-page .export-part { border-top: 2px solid var(--line, #c9c5a8); margin-top: 2rem; padding-top: .5rem; }
.export-page .export-part > .result { margin-top: .5rem; }
.export-page .export-option-title { margin: 0 0 8px; }
.export-page .export-contents ol { padding-left: 1.6rem; }
.export-page .export-contents li { margin: .25rem 0; }
</style>
</head>
<body>
<main class="export-page"><div id="${escText(p.rootId)}">
${inert(p.body)}
${p.references ? `<section aria-labelledby="h-refs"><h2 id="h-refs">References</h2>${inert(p.references)}</section>` : ""}
</div></main>
</body>
</html>
`;
}

/** The file name: "nutrient-plan-option-2-2026-12-05.html". */
export const exportFileName = (k: number, date: Date) => `nutrient-plan-option-${k}-${date.toISOString().slice(0, 10)}.html`;

/** The file name of "Export all": "nutrient-plans-3-options-2026-12-10.html". */
export const allFileName = (n: number, date: Date) => `nutrient-plans-${n}-option${n === 1 ? "" : "s"}-${date.toISOString().slice(0, 10)}.html`;

/** Whether every value is the same (so it can be shown once for all options rather than under each). */
export const sameForAll = (xs: string[]) => xs.length > 0 && xs.every((x) => x === xs[0]);
