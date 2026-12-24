// The look-up window of the calculators: every row of the tables that has the property a field asks for. Fetched only when
// a visitor opens it, and then only the tables that hold the property.
import "./tables.css";
import type { Entry, Quantity } from "../records.ts";
import { toTeX } from "../print.ts";
import { parseExpr } from "../expr.ts";
import { esc } from "../format.ts";
import index from "../../data/tables/index.json";
import { PROPERTIES } from "./properties.ts";
import type { Body } from "./uses.ts";
import { conditionOf, digits, fills, find, fit, isShape, matches, nameHtml, partner, readValue, unitOf, unitText, valueText, wanted, withUnitText } from "./tables.ts";
import type { Fill, Found, Sheet, Table, TableInfo } from "./tables.ts";
import { shapesFor } from "./shapes.ts";
import { shapeById, shapeHtml, wireShape } from "./shapes-ui.ts";

const files = import.meta.glob<{ default: Table }>("../../data/tables/*.json");
const TOOL = `${import.meta.env.BASE_URL.replace(/\/?$/, "/")}tools/physics-equations/`;
const tableUrl = (id: string): string => `${TOOL}table-${id}/`;

export type Ask = {
  entry: Entry; body: Body; symbol: string;
  inputs: string[]; // the symbols that can be filled in now
  quantities: Record<string, Quantity>; // by symbol
  symHtml: (name: string) => string;
  cites: Record<string, string>;
  apply: (list: { symbol: string; value: string; unit: string }[], note: string) => void;
};

/** "at 20 °C" but "bulk", "blue light" as they are. */
const phrase = (c: string): string => (/^(about )?[−-]?\d/.test(c) ? `at ${c}` : c);
const place = (sheet: Sheet, f: Found, cites: Record<string, string>): string => { const c = conditionOf(sheet, f.row), col = sheet.cols[f.col].n; return `${esc(sheet.title)}${col ? `, column “${nameHtml(col)}”` : ""}${c ? `, ${nameHtml(phrase(c))}` : ""} ${cites[sheet.ref] ?? ""}`; };

/** The line under the calculator: what was filled in, the row it came from and the source. */
function noteOf(ask: Ask, list: Fill[]): string {
  const from = list[0].from.row;
  return `<b>${nameHtml(from.l)}</b>, from the tables: ` + list.map((x) => {
    const { sheet, row, col } = x.from, printed = row.v[col]!, own = row.l === from.l ? "" : `${nameHtml(row.l)}, `;
    const v = readValue(printed), u = unitOf(sheet, row, col);
    const value = v.hi && x === list[0] ? withUnitText(Number(x.value) === Number(fit(v.lo, u, ask.quantities[x.symbol]).value) ? v.lo : v.hi, u) : withUnitText(v.lo, u);
    return `${ask.symHtml(x.symbol)} = ${esc(value)} (${own}${place(sheet, x.from, ask.cites)})`;
  }).join("; ") + ".";
}

function open(title: string, inner: string): HTMLDialogElement {
  const box = document.createElement("dialog");
  box.className = "tl";
  box.setAttribute("aria-label", title.replace(/<[^>]*>/g, ""));
  box.innerHTML = `<div class="tl-head"><div class="tl-top"><h2>${title}</h2><button type="button" class="small" data-close>Close</button></div>${inner}`;
  document.body.append(box);
  box.addEventListener("close", () => box.remove());
  box.addEventListener("click", (ev) => { if (ev.target === box || (ev.target as Element).closest("[data-close]")) box.close(); });
  box.showModal();
  return box;
}

export async function lookUp(ask: Ask): Promise<void> {
  const use = ask.body[ask.symbol];
  return isShape(use) ? shapes(ask, use) : materials(ask, use);
}

async function materials(ask: Ask, use: string): Promise<void> {
  const others = Object.entries(ask.body).filter(([s, u]) => s !== ask.symbol && ask.inputs.includes(s) && !isShape(u));
  const need = new Set([use, ...others.map(([, u]) => u)].flatMap((u) => wanted(u).props));
  const infos = (index as TableInfo[]).filter((t) => t.props.some((p) => need.has(p)));
  const tables = await Promise.all(infos.map(async (t) => (await files[`../../data/tables/${t.id}.json`]()).default));
  const sheets = tables.flatMap((t) => t.sheets), rows = find(sheets, use);
  const names = wanted(use).props.map((p) => PROPERTIES[p].name);
  const also = others.map(([s, u]) => `${PROPERTIES[wanted(u).props[0]].name.toLowerCase().replace("young", "Young").replace("poisson", "Poisson")} ${ask.symHtml(s)}`);
  const home = (f: Found): Table => tables.find((t) => t.sheets.includes(f.sheet))!;

  const item = (f: Found, i: number): string => {
    const text = f.row.v[f.col]!, v = readValue(text), u = unitOf(f.sheet, f.row, f.col), unit = unitText(u), cond = conditionOf(f.sheet, f.row), c = cond === f.sheet.cond ? "" : cond; // the heading has the table's own
    const extra = others.flatMap(([s, w]) => { const p = partner(sheets, f, w); return p ? [`${ask.symHtml(s)} ${esc(withUnitText(readValue(p.row.v[p.col]!).lo, unitOf(p.sheet, p.row, p.col)))}`] : []; });
    const col = f.sheet.cols[f.col].n;
    const name = `<span class="tl-name">${nameHtml(f.row.l)}${c || col ? ` <small>${nameHtml([col, c].filter(Boolean).join(", "))}</small>` : ""}${extra.length ? `<small class="tl-plus">also fills ${extra.join(", ")}</small>` : ""}</span>`;
    const value = `<span class="tl-value">${esc(valueText(text))}${unit ? ` ${esc(unit)}` : ""}</span>`;
    if (v.mark === "<" || v.mark === ">") return `<li class="tl-row tl-split">${name}${value}<small>only a limit is printed</small></li>`;
    if (v.hi) return `<li class="tl-row tl-split">${name}${value}<span class="tl-ends"><button type="button" class="small" data-i="${i}" data-end="lo">Use ${esc(digits(v.lo))}</button><button type="button" class="small" data-i="${i}" data-end="hi">Use ${esc(digits(v.hi))}</button></span></li>`;
    return `<li><button type="button" class="tl-row" data-i="${i}">${name}${value}</button></li>`;
  };
  const box = open(`Look up ${esc(names[0].toLowerCase().replace("young", "Young").replace("poisson", "Poisson"))} ${ask.symHtml(ask.symbol)}`, `
      <input type="search" placeholder="Type a name, such as ${esc(example(rows))}" aria-label="Find a row by name" autocomplete="off">
      ${also.length ? `<p class="tl-also">Choosing a row also fills in ${also.join(" and ")}, where the tables have it for the same material.</p>` : ""}
    </div><div class="tl-list" tabindex="-1"></div>`);
  const list = box.querySelector<HTMLElement>(".tl-list")!, search = box.querySelector<HTMLInputElement>("input")!;
  const draw = (): void => {
    let h = "", sheet: Sheet | undefined, group: string | undefined;
    rows.forEach((f, i) => {
      if (!matches(f, search.value)) return;
      if (f.sheet !== sheet) {
        if (sheet) h += "</ul></section>";
        sheet = f.sheet; group = undefined;
        h += `<section><h3><a href="${tableUrl(home(f).id)}#${sheet.id}" target="_blank" rel="noopener">${esc(sheet.title)}</a>${sheet.cond ? ` <small>${esc(sheet.cond)}</small>` : ""} <small>${esc(sheet.where.split(",")[0])} ${ask.cites[sheet.ref] ?? ""}</small></h3><ul>`;
      }
      if (f.row.g && f.row.g !== group) { group = f.row.g; h += `<li class="tl-group">${nameHtml(group)}</li>`; }
      h += item(f, i);
    });
    list.innerHTML = h ? `${h}</ul></section>` : `<p class="muted">No row has a name like that. The tables hold ${rows.length} values of this property.</p>`;
    list.scrollTop = 0;
  };
  search.addEventListener("input", draw);
  list.addEventListener("click", (ev) => {
    const t = ev.target as Element, cite = t.closest("a.cite"), b = t.closest<HTMLElement>("[data-i]");
    if (cite) box.close(); // the reference list is on the page behind
    if (!b) return;
    const f = rows[Number(b.dataset.i)], v = readValue(f.row.v[f.col]!);
    const got = fills(sheets, ask.body, ask.symbol, f, b.dataset.end === "hi" ? v.hi! : v.lo, ask.quantities, ask.inputs);
    ask.apply(got, noteOf(ask, got));
    box.close();
  });
  draw();
  if (matchMedia("(pointer: fine)").matches) search.focus(); else list.focus();
}
/** A common name to show in the search box: one that is really there. */
const example = (rows: Found[]): string => { for (const k of ["water", "copper", "steel", "Mars", "air"]) { const f = rows.find((r) => r.row.l.toLowerCase().startsWith(k.toLowerCase())); if (f) return k; } return rows[0]?.row.l.replace(/[\^_]\{[^}]*\}|,.*|\(.*/g, "").trim() ?? ""; };

async function shapes(ask: Ask, use: string): Promise<void> {
  const katex = (await import("katex")).default;
  const tex = (f: string): string => katex.renderToString(toTeX(parseExpr(f)), { output: "htmlAndMathml", throwOnError: false });
  const kind = use.replace("shape:", ""), all = shapesFor(use);
  const box = open(`Work out ${ask.symHtml(ask.symbol)} from a shape`, `<p class="tl-also">Choose a shape, give its sizes, then use the result. <a href="${TOOL}shapes/" target="_blank" rel="noopener">All the shapes</a></p></div>
    <div class="tl-list"><div class="sh-pick">${all.map((s) => `<button type="button" data-pick-shape="${s.id}"><svg class="sh-art" viewBox="0 0 160 120" aria-hidden="true">${s.art}</svg><span>${esc(s.name)}</span></button>`).join("")}</div></div>`);
  const list = box.querySelector<HTMLElement>(".tl-list")!, first = list.innerHTML;
  list.addEventListener("click", (ev) => {
    const t = ev.target as Element, pick = t.closest<HTMLElement>("[data-pick-shape]");
    if (t.closest("[data-back]")) { list.innerHTML = first; return; }
    if (t.closest("a.cite")) box.close();
    if (!pick) return;
    const s = shapeById(pick.dataset.pickShape!);
    list.innerHTML = `<p class="tl-back"><button type="button" class="link" data-back>All shapes</button></p><h3>${esc(s.name)}</h3>${shapeHtml(s, tex, kind)}<p class="muted">${esc(s.where)} ${ask.cites[s.ref] ?? ""}</p>`;
    wireShape(list.querySelector<HTMLElement>(".sh")!, (r, got) => {
      const f = fit(got.value, got.unit, ask.quantities[ask.symbol]);
      ask.apply([{ symbol: ask.symbol, ...f }], `<b>${esc(s.name)}</b>${s.axis ? `, axis ${esc(s.axis)}` : ""}: ${ask.symHtml(ask.symbol)} is the ${esc(r.name[0].toLowerCase() + r.name.slice(1))} for ${got.sizes} ${ask.cites[s.ref] ?? ""}.`);
      box.close();
    });
    list.querySelector<HTMLInputElement>("input")?.focus();
  });
}
