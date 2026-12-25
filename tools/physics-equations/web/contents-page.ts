// The contents page in the browser: the search box, the foundations and key laws (contents-tree.ts), and everything in six orders, whose
// groups are filled when opened.
import type { ContentsEntry, ContentsFile } from "./contents-data.ts";
import { cardGrid, cardOf } from "./cards.ts";
import { esc } from "./format.ts";
import { plain, searcher } from "./search.ts";
import { homesOf, SHOWN } from "./maplinks.ts";
import type { ShownId } from "./maplinks.ts";
import { partOf, partsOf } from "./map-shared.ts";
import { OUTSIDE } from "./standing.ts";
import { stepName } from "./model.ts";
import { outward, startTree } from "./contents-tree.ts";

type Group = { title: string; note?: string; text?: string; entries: ContentsEntry[] };

export function startContents(root: HTMLElement, d: ContentsFile): void {
  const tool = root.dataset.tool!;
  const $ = <T extends HTMLElement>(sel: string): T => root.querySelector<T>(sel)!;
  const input = $<HTMLInputElement>("#pe-search"), results = $("#pe-results"), browse = $("#pe-browse"), status = $("#pe-count"), orders = $("#pe-orders");
  const buttons = [...root.querySelectorAll<HTMLButtonElement>("[data-order]")];
  const card = (e: ContentsEntry): HTMLElement => cardOf(e, tool);
  const byRest = (list: ContentsEntry[]): ContentsEntry[] => [...list].sort((a, b) => b.rest - a.rest);
  const params = new URLSearchParams(location.search);
  const keep = (key: string, value: string): void => {
    const p = new URLSearchParams(location.search);
    if (value) p.set(key, value); else p.delete(key);
    const q = p.toString();
    history.replaceState(history.state, "", location.pathname + (q ? `?${q}` : "") + location.hash);
  };

  // ---------- search ----------
  const search = searcher(d);
  function drawSearch(): void {
    const text = input.value.trim();
    browse.hidden = !!text;
    results.hidden = !text;
    keep("q", text.slice(0, 80));
    if (!text) { results.replaceChildren(); status.textContent = ""; return; }
    const f = search(text), out: HTMLElement[] = [];
    const line = (html: string): void => { const p = document.createElement("p"); p.className = "pe-hits"; p.innerHTML = html; out.push(p); };
    if (f.quantities.length) {
      const some = f.quantities.slice(0, 4);
      line(`<b>${some.length > 1 ? "Quantities" : "Quantity"}:</b> ${some.map((q) => `<a href="${tool}quantity-${q.id}/">${esc(q.name)}</a>`).join(", ")}. <a href="${tool}find/?want=${encodeURIComponent(some[0].id)}">Which equations give ${esc(some[0].name.toLowerCase())}?</a>`);
    }
    if (f.topics.length) line(`<b>${f.topics.length > 1 ? "Topics" : "Topic"}:</b> ${f.topics.slice(0, 6).map((t) => `<a href="${tool}${t.subject ? "topic" : "subject"}-${t.id}/">${esc(t.name)}</a>`).join(", ")}`);
    if (f.entries.length) out.push(cardGrid(f.entries.map((i) => d.entries[i]), card));
    results.replaceChildren(...out);
    status.textContent = f.entries.length ? `${f.entries.length} of ${d.entries.length.toLocaleString("en-GB")} equations match, the closest first.` : "No equation matches. Try a name, a quantity such as force, or a symbol such as E.";
  }

  // ---------- all equations, in groups ----------
  function groups(order: string): Group[] {
    const split = (key: (e: ContentsEntry) => string | number, list: { id: string | number; title: string; note?: string; text?: string }[]): Group[] => {
      const m = new Map<string | number, ContentsEntry[]>();
      for (const e of d.entries) { const k = key(e); (m.get(k) ?? m.set(k, []).get(k)!).push(e); }
      return list.map(({ id, ...g }) => ({ ...g, entries: byRest(m.get(id) ?? []) })).filter((g) => g.entries.length);
    };
    if (order === "theory") {
      const data = outward(d), homes = homesOf(data);
      return split((e) => partOf(data, homes[e.id]), partsOf(data).map((p) => ({ id: p.id, title: esc(p.name), text: data.theories.some((t) => t.id === p.id) ? `<a href="${tool}theory-${p.id}/">Open the theory's own page</a>` : p.id === data.principles.id ? `Conservation of energy, conservation of mass, the rule for identical particles and the spin of a particle, and what rests on them. <a href="${tool}principles/">Why they stand apart</a>` : esc(OUTSIDE.find((o) => o.id === p.id)!.text) })));
    }
    if (order === "level") return split((e) => e.level, d.levels.map((l) => ({ id: l.id, title: esc(l.name), text: l.text })));
    if (order === "subject") return split((e) => e.topic, d.subjects.flatMap((s) => s.topics.map((t) => ({ id: t.id, title: esc(`${s.name}: ${t.name}`), text: `<a href="${tool}topic-${t.id}/">Open the topic's own page</a>` }))));
    if (order === "dimensions") return split((e) => e.dim, d.dims.map((x, id) => ({ id, title: x.text, note: x.of.split(", ").slice(0, 2).join(", ").toLowerCase(), text: esc(x.of) || "Both sides have no dimensions." }))).sort((a, b) => Number(a.title === "Pure numbers") - Number(b.title === "Pure numbers") || b.entries.length - a.entries.length);
    return split((e) => e.depth, [...new Set(d.entries.map((e) => e.depth))].sort((a, b) => a - b).map((i) => ({ id: i, title: stepName(i) })));
  }
  /** The quantities from A to Z, each a link to its own page, which lists its equations. */
  function quantities(): HTMLElement[] {
    const uses = new Map<string, number>(), letters = new Map<string, ContentsFile["quantities"]>();
    for (const e of d.entries) for (const q of e.quantities) uses.set(q, (uses.get(q) ?? 0) + 1);
    for (const q of [...d.quantities].sort((a, b) => a.name.localeCompare(b.name, "en-GB"))) { const l = plain(q.name)[0].toUpperCase(); (letters.get(l) ?? letters.set(l, []).get(l)!).push(q); }
    return [...letters].map(([l, list]) => {
      const box = document.createElement("details");
      box.innerHTML = `<summary><span>${esc(l)}</span> <span class="summary-note">${esc(list[0].name)}${list.length > 1 ? ` to ${esc(list.at(-1)!.name)}, ${list.length} quantities` : ""}</span></summary><div class="details-body"><ul class="pe-qlist">${list.map((q) => `<li><a href="${tool}quantity-${q.id}/">${esc(q.name)}</a> <span class="pe-qsym">${esc(q.symbol).replace(/_(.+)$/, "<sub>$1</sub>")}</span> <span class="pe-n">${q.unit ? esc(q.unit) + ", " : ""}${uses.get(q.id)} ${uses.get(q.id) === 1 ? "equation" : "equations"}</span></li>`).join("")}</ul></div>`;
      return box;
    });
  }
  const intros: Record<string, string> = JSON.parse(orders.dataset.intros!);
  function drawOrder(order: string): void {
    for (const b of buttons) { const on = b.dataset.order === order; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }
    const intro = document.createElement("p");
    intro.textContent = intros[order] ?? "";
    orders.replaceChildren(...(intros[order] ? [intro] : []), ...(order === "quantity" ? quantities() : groups(order).map((g) => {
      const box = document.createElement("details");
      box.innerHTML = `<summary><span>${g.title}</span> <span class="summary-note">${g.note ? `${esc(g.note)}: ` : ""}${g.entries.length} ${g.entries.length === 1 ? "equation" : "equations"}</span></summary><div class="details-body">${g.text ? `<p class="muted">${g.text}</p>` : ""}</div>`;
      box.addEventListener("toggle", () => { const body = box.querySelector(".details-body")!; if (box.open && !body.querySelector(".pe-cards")) body.append(cardGrid(g.entries, card)); });
      return box;
    })));
  }

  const first = buttons[0].dataset.order!, asked = params.get("order") ?? "", known = buttons.some((b) => b.dataset.order === asked);
  for (const b of buttons) b.addEventListener("click", () => { drawOrder(b.dataset.order!); keep("order", b.dataset.order === first ? "" : b.dataset.order!); keep("show", "all"); });
  for (const x of root.querySelectorAll<HTMLElement>("[data-js]")) x.hidden = false;
  drawOrder(known ? asked : first);

  // ---------- how much to show ----------
  const tree = startTree($("#pe-tree"), d, tool), everything = $("#all"), hint = $("#pe-treehint");
  const amounts = [...root.querySelectorAll<HTMLButtonElement>("[data-amount]")];
  function drawAmount(amount: ShownId): void {
    for (const b of amounts) { const on = b.dataset.amount === amount; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }
    everything.hidden = amount !== "all";
    $("#pe-tree").hidden = amount === "all";
    if (amount === "all") return;
    hint.textContent = amount === "laws" ? "Each key law stands under the one it follows from. A number folds or unfolds what hangs from an equation." : "Press the number beside an equation to see what follows from it, one step at a time.";
    tree.draw(amount === "laws");
  }
  const wanted = SHOWN.find((s) => s.id === params.get("show"))?.id ?? (known ? "all" : "foundations");
  for (const b of amounts) b.addEventListener("click", () => { const a = b.dataset.amount as ShownId; drawAmount(a); keep("show", a === "foundations" ? "" : a); if (a !== "all") keep("order", ""); });
  drawAmount(wanted);
  input.addEventListener("input", drawSearch);
  if (params.get("q")) input.value = params.get("q")!;
  if (input.value) drawSearch(); else if (known) everything.scrollIntoView();
}
