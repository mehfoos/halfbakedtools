// What the table pages do in the browser: narrow and sort one table page, and find a material across all the tables.
import { esc } from "../format.ts";
import { PROPERTIES } from "./properties.ts";
import { columnName, conditionOf, matches, nameHtml, nameText, plain, unitOf, unitText, valueText } from "./tables.ts";
import type { Row, Sheet, Table } from "./tables.ts";

const files = import.meta.glob<{ default: Table }>("../../data/tables/*.json");

/** A table page: the box at the top hides the rows that do not match; a press on a column's name sorts by it. */
export function tablePage(): void {
  const box = document.querySelector<HTMLInputElement>("[data-narrow]");
  const count = document.querySelector<HTMLElement>("[data-count]");
  const narrow = (): void => {
    const words = plain(box!.value).split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const section of document.querySelectorAll<HTMLElement>("[data-sheet]")) {
      let here = 0;
      for (const body of section.querySelectorAll("tbody")) {
        const group = body.querySelector(".tb-group")?.textContent ?? "";
        let any = 0;
        for (const tr of body.querySelectorAll<HTMLElement>("tr:not(.tb-group)")) {
          const text = plain(`${tr.dataset.group ?? group} ${tr.querySelector("th")!.textContent} ${tr.querySelector("td:not(.num)")?.textContent ?? ""}`);
          tr.hidden = !words.every((w) => text.includes(w));
          if (!tr.hidden) any++;
        }
        body.hidden = !any;
        here += any;
      }
      section.hidden = !here;
      shown += here;
    }
    count!.textContent = words.length ? `${shown} ${shown === 1 ? "row" : "rows"}` : "";
  };
  if (box) {
    box.value = new URLSearchParams(location.search).get("find")?.slice(0, 80) ?? "";
    box.closest<HTMLElement>("[hidden]")?.removeAttribute("hidden");
    box.addEventListener("input", narrow);
    if (box.value) narrow();
  }
  for (const table of document.querySelectorAll<HTMLTableElement>("table.tb")) {
    const bodies = [...table.tBodies], home = bodies.map((b) => [...b.rows]);
    for (const [i, rows] of home.entries()) for (const r of rows) r.dataset.group = bodies[i].querySelector(".tb-group")?.textContent ?? "";
    let by = -1, down = false;
    table.tHead!.addEventListener("click", (ev) => {
      const b = (ev.target as Element).closest<HTMLElement>("[data-sort]");
      if (!b) return;
      const col = Number(b.dataset.sort);
      if (by !== col) { by = col; down = false; } else if (!down) down = true; else by = -1; // up, down, then the source's own order
      for (const th of table.tHead!.rows[0].cells) th.removeAttribute("aria-sort");
      if (by < 0) { bodies.forEach((x, i) => x.append(...home[i])); table.classList.remove("tb-sorted"); narrow(); return; }
      b.closest("th")!.setAttribute("aria-sort", down ? "descending" : "ascending");
      const rows = home.flat().filter((r) => !r.classList.contains("tb-group")), key = (r: HTMLTableRowElement): number => (r.cells[col].dataset.v === undefined ? NaN : Number(r.cells[col].dataset.v));
      rows.sort((x, y) => {
        if (col === 0) return x.cells[0].textContent!.localeCompare(y.cells[0].textContent!, "en") * (down ? -1 : 1);
        const p = key(x), q = key(y);
        return Number.isNaN(p) || Number.isNaN(q) ? Number(Number.isNaN(p)) - Number(Number.isNaN(q)) : (p - q) * (down ? -1 : 1); // no value: last
      });
      bodies[0].append(...rows);
      table.classList.add("tb-sorted");
      narrow();
    });
  }
}

type Hit = { table: Table; sheet: Sheet; row: Row };
/** The contents page: everything the tables say about one material. */
export function findPage(url: string, cites: Record<string, string>): void {
  const box = document.querySelector<HTMLInputElement>("[data-material]"), out = document.querySelector<HTMLElement>("[data-found]");
  if (!box || !out) return;
  box.closest<HTMLElement>("[hidden]")?.removeAttribute("hidden");
  let all: Promise<Table[]> | undefined;
  const load = (): Promise<Table[]> => (all ??= Promise.all(Object.entries(files).filter(([f]) => !f.endsWith("/index.json")).map(async ([, get]) => (await get()).default)));
  const run = async (): Promise<void> => {
    const words = box.value.trim();
    document.querySelector<HTMLElement>("[data-contents]")!.hidden = words !== "";
    if (!words) { out.innerHTML = ""; return; }
    const tables = await load();
    if (box.value.trim() !== words) return; // typed on while the tables were on their way
    const w = plain(words);
    const props = Object.entries(PROPERTIES).filter(([, p]) => ` ${plain(p.name)}`.includes(` ${w}`)).map(([id]) => id);
    const places = tables.flatMap((t) => t.sheets.filter((s) => s.cols.some((c) => props.includes(c.p))).map((s) => `<li><a href="${url}table-${t.id}/#${s.id}">${esc(s.title)}</a> <span class="muted">(${esc([...new Set(s.cols.filter((c) => props.includes(c.p)).map((c) => PROPERTIES[c.p].name.toLowerCase()))].join(", "))})</span></li>`));
    const groups = new Map<string, Hit[]>();
    for (const table of tables) for (const sheet of table.sheets) for (const row of sheet.rows) {
      if (!matches({ sheet, row }, words)) continue;
      for (const k of row.k ? row.k.split(" ") : [`=${plain(row.l)}`]) groups.set(k, [...(groups.get(k) ?? []), { table, sheet, row }]);
    }
    const nameOf = (hits: Hit[]): string => {
      // The name most rows use, and of those the one that says most like what was typed: "Aluminium", not "Al".
      const names = [...new Set(hits.map((h) => h.row.l))], score = (n: string): number => (plain(n).startsWith(w) ? 1000 : ` ${plain(n)}`.includes(` ${w}`) ? 500 : 0) + hits.filter((h) => h.row.l === n).length * 10 - n.length;
      return names.sort((a, b) => score(b) - score(a))[0];
    };
    const rank = (hits: Hit[]): number => { const n = plain(nameOf(hits)); return n === w ? 0 : n.startsWith(w) ? 1 : ` ${n}`.includes(` ${w}`) ? 2 : 3; };
    const found = [...groups.values()].sort((a, b) => rank(a) - rank(b) || b.length - a.length || nameText(nameOf(a)).localeCompare(nameText(nameOf(b)), "en"));
    const card = (hits: Hit[]): string => {
      const lines = hits.flatMap(({ table, sheet, row }) => sheet.cols.flatMap((c, i) => {
        const v = row.v[i];
        if (v === null || row.f?.[i]) return [];
        const cond = conditionOf(sheet, row), unit = unitText(unitOf(sheet, row, i)), own = plain(row.l) === plain(nameOf(hits)) ? "" : nameHtml(row.l);
        return [`<tr><td><a href="${url}table-${table.id}/#${sheet.id}">${esc(columnName(c))}</a></td><td class="num">${esc(valueText(v))}${unit ? ` ${esc(unit)}` : ""}</td><td>${[own, nameHtml(cond)].filter(Boolean).join(", ")}</td><td>${cites[sheet.ref]}</td></tr>`];
      }));
      return `<section class="tb-card"><h2>${nameHtml(nameOf(hits))}</h2><div class="table-scroll"><table><thead><tr><th scope="col">Property</th><th scope="col" class="num">Value</th><th scope="col">For</th><th scope="col">Ref.</th></tr></thead><tbody>${lines.join("")}</tbody></table></div></section>`;
    };
    out.innerHTML = (places.length ? `<h2>Tables with this property</h2><ul>${places.join("")}</ul>` : "")
      + found.slice(0, 6).map(card).join("")
      + (found.length > 6 ? `<p class="muted">${found.length - 6} more names match. Type more of the name to narrow it.</p>` : "")
      + (found.length || places.length ? "" : `<p class="muted">Nothing in the tables has a name like that.</p>`);
  };
  box.value = new URLSearchParams(location.search).get("find")?.slice(0, 80) ?? "";
  box.addEventListener("focus", () => void load(), { once: true });
  box.addEventListener("input", () => {
    void run();
    history.replaceState(history.state, "", location.pathname + (box.value.trim() ? `?find=${encodeURIComponent(box.value.trim())}` : ""));
  });
  if (box.value) void run();
}
