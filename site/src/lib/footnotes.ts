// Footnotes: a note that would otherwise repeat on many items of a page is written once and marked on each item.
// A mark is a superscript symbol in the accent colour (never a number, so it can't be mistaken for a [3] reference),
// linking to the note. A tap shows the note in place (components/RefPopup.astro), so the note can sit wherever the
// page keeps such notes. Use fnMark() and footnote() in TypeScript, <Footnote> in Astro pages. See AGENTS.md.

/** The symbols, in the order a page uses them: one per note, the same note keeping its symbol on every item. */
export const SYMBOLS = ["*", "†", "‡", "§", "¶"] as const;
export type FnSymbol = (typeof SYMBOLS)[number];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** The mark put on each item the note applies to. `label` says in words what the note is about (for screen readers). */
export function fnMark(id: string, sym: FnSymbol, label: string): string {
  return `<a class="fn-mark" href="#${esc(id)}" aria-label="${esc(`Note ${sym}: ${label}`)}"><sup>${sym}</sup></a>`;
}

/** The symbol at the start of the note itself. Put it first inside a caveat() when the note is a data caveat. */
export function fnSym(sym: FnSymbol): string {
  return `<span class="fn-sym" aria-hidden="true">${sym}</span>`;
}

/** A plain note (not a data caveat). `html` is trusted markup written by the site. */
export function footnote(id: string, sym: FnSymbol, html: string): string {
  return `<p class="footnote small" id="${esc(id)}">${fnSym(sym)} ${html}</p>`;
}
