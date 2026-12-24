// Build-time HTML of the table pages, and what other pages say about the tables.
/// <reference types="astro/client" />
import katex from "katex";
import { cite, entryUrl, toolUrl } from "../render.ts";
import { ENTRIES } from "../records.ts";
import { toSIValue } from "../model.ts";
import { parseExpr } from "../expr.ts";
import { toTeX } from "../print.ts";
import { esc } from "../format.ts";
import index from "../../data/tables/index.json";
import { PROPERTIES } from "./properties.ts";
import { USES } from "./uses.ts";
import { columnName, find, isShape, nameHtml, readValue, unitOf, unitText, valueText, wanted } from "./tables.ts";
import type { Sheet, Table, TableInfo } from "./tables.ts";

export const INDEX = index as TableInfo[];
const files = import.meta.glob<{ default: Table }>("../../data/tables/*.json", { eager: true });
export const tableOf = (id: string): Table => files[`../../data/tables/${id}.json`].default;
export const tableUrl = (id: string): string => `${toolUrl}table-${id}/`;
export const shapesUrl = `${toolUrl}shapes/`;
export const tex = (f: string): string => katex.renderToString(toTeX(parseExpr(f)), { output: "htmlAndMathml" });

/** How the tables are grouped on their contents page. Every table is in one group (tables.test.ts). */
export { GROUPS } from "./groups.ts";

const LETTER = (i: number): string => (i < 26 ? "" : String.fromCharCode(96 + Math.floor(i / 26))) + String.fromCharCode(97 + (i % 26));

/** The name of a property inside a sentence. */
const inText = (s: string): string => /^(Young|Poisson|Manning|Hazen)/.test(s) ? s : s[0].toLowerCase() + s.slice(1);

/** One table. `only` cuts it to that column and the first few rows, for another page. */
export function sheetHtml(s: Sheet, only?: { col: number; rows: number }): string {
  const cols = s.cols.map((c, i) => ({ c, i })).filter(({ i }) => !only || i === only.col);
  const rows = only ? s.rows.filter((r) => r.v[only.col] !== null && !r.f?.[only.col]).slice(0, only.rows) : s.rows;
  const conds = rows.some((r) => r.c), long = rows.some((r) => (r.c ?? "").length > 50), sort = (i: number, label: string): string => (only ? label : `<button type="button" data-sort="${i}">${label}</button>`);
  const aside: string[] = [];
  const head = `<tr><th scope="col">${sort(0, esc(s.first))}</th>${conds ? `<th scope="col"${long ? ` class="tb-long"` : ""}>Condition</th>` : ""}${cols.map(({ c }, i) => `<th scope="col" class="num">${sort(i + (conds ? 2 : 1), `${esc(columnName(c))}${unitText(c.u) ? ` <span class="tb-unit">${esc(unitText(c.u))}</span>` : ""}`)}</th>`).join("")}</tr>`;
  const bodies: { g?: string; html: string }[] = [];
  for (const r of rows) {
    const g = only ? undefined : r.g;
    if (!bodies.length || bodies.at(-1)!.g !== g) bodies.push({ g, html: "" });
    bodies.at(-1)!.html += `<tr><th scope="row">${nameHtml(r.l)}</th>${conds ? `<td>${nameHtml(r.c ?? "")}</td>` : ""}${cols.map(({ i }) => {
      const v = r.v[i];
      if (v === null) return `<td class="num tb-na" title="The source gives no value">NA</td>`;
      const u = unitOf(s, r, i), own = u !== s.cols[i].u ? ` ${esc(unitText(u))}` : "", why = r.f?.[i];
      const all = why && Object.values(r.f!).length === s.cols.length; // the whole row is in doubt: one line for it
      const line = why ? `<b>${nameHtml(r.l)}</b>${all ? "" : `, ${esc(inText(columnName(s.cols[i])))}`}: ${esc(why)}` : "";
      if (why && aside.at(-1) !== line) aside.push(line);
      return `<td class="num${why ? " tb-aside" : ""}" data-v="${Number(toSIValue(Number(readValue(v).lo), u).toPrecision(8))}">${esc(valueText(v))}${own}${why ? `<sup>${LETTER(aside.length - 1)}</sup>` : ""}</td>`;
    }).join("")}</tr>`;
  }
  const width = 1 + Number(conds) + cols.length;
  const body = bodies.map((b) => `<tbody>${b.g ? `<tr class="tb-group"><th colspan="${width}" scope="rowgroup"><span>${nameHtml(b.g)}</span></th></tr>` : ""}${b.html}</tbody>`).join("");
  return `<div class="table-scroll tb-scroll" tabindex="0" role="region" aria-label="${esc(s.title)}"><table class="tb"><thead>${head}</thead>${body}</table></div>`
    + (aside.length ? `<div class="tb-asides"><p>Printed in the source, but not offered to the calculators:</p><ol type="a">${aside.map((a) => `<li>${a}</li>`).join("")}</ol></div>` : "");
}

/** The equations whose calculators can look something up in this table. */
export const usedBy = (id: string): { id: string; name: string; url: string }[] => {
  const props = new Set(INDEX.find((t) => t.id === id)!.props);
  return ENTRIES.filter((e) => (USES[e.id] ?? []).some((b) => Object.values(b).some((u) => !isShape(u) && wanted(u).props.some((p) => props.has(p))))).map((e) => ({ id: e.id, name: e.name, url: entryUrl(e.id) }));
};

/** The tables that hold this quantity: the first rows of the first one, and links to all. */
export function quantityTables(q: string): string {
  const props = new Set(Object.entries(PROPERTIES).filter(([, p]) => p.q === q).map(([id]) => id));
  const hits = INDEX.filter((t) => t.props.some((p) => props.has(p))).flatMap((t) => tableOf(t.id).sheets.flatMap((s) => s.cols.flatMap((c, col) => (props.has(c.p) ? [{ t, s, c, col, n: s.rows.filter((r) => r.v[col] !== null).length }] : [])))).sort((a, b) => b.n - a.n);
  const shapes = q === "moment-of-inertia" || q === "second-moment-of-area" || q === "polar-second-moment-of-area" ? `<p><a href="${shapesUrl}">Work it out from a shape</a>: rods, discs, balls, tubes and the cross-sections of beams.</p>` : "";
  if (!hits.length) return shapes && `<section><h2>Shapes</h2>${shapes}</section>`;
  const first = hits[0], more = new Map<string, string[]>();
  for (const h of hits) { const k = `${tableUrl(h.t.id)}#${h.s.id}`; more.set(k, [...(more.get(k) ?? [`${h.s.title}: `]), `${inText(columnName(h.c))}, ${h.n} ${h.n === 1 ? "row" : "rows"}`]); }
  return `<section><h2>In the tables</h2>${sheetHtml(first.s, { col: first.col, rows: 5 })}<p class="muted">The first rows of ${esc(first.s.title.toLowerCase())}. ${cite(first.s.ref)}</p><ul>${[...more].map(([url, [title, ...rest]]) => `<li><a href="${url}">${esc(title.slice(0, -2))}</a> <span class="muted">(${esc(rest.join("; "))})</span></li>`).join("")}</ul>${shapes}</section>`;
}

/** The tables that the calculators of these equations look values up in. */
export function tablesFor(ids: string[]): string {
  const uses = [...new Set(ids.flatMap((id) => (USES[id] ?? []).flatMap((b) => Object.values(b))))];
  const hits = INDEX.filter((t) => uses.some((u) => !isShape(u) && find(tableOf(t.id).sheets, u).length > 0));
  const links = [...hits.map((t) => `<a href="${tableUrl(t.id)}">${esc(t.title)}</a>`), ...(uses.some(isShape) ? [`<a href="${shapesUrl}">Shapes</a>`] : [])];
  return links.length ? `<section><h2>Tables used here</h2><p>The calculators of this topic can look values up in: ${links.join(", ")}.</p></section>` : "";
}
