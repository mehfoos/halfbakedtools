// The search by quantities on the contents page: two boxes with suggestions, the address, and the lines added to each card.
import { finder, termKey, termOf } from "./find.ts";
import type { FindData, Hit, Pair, Query, Suggestion, Term } from "./find.ts";
import { esc } from "./format.ts";

type Field = "want" | "have";
export type Section = { title: string; text?: string; hits: Hit[]; pairs?: Pair[]; folded?: boolean };

export function startFind(root: HTMLElement, d: FindData, changed: () => void) {
  const f = finder(d);
  const query: Query = { have: [], near: true };
  const typed: Record<Field, string> = { want: "", have: "" };
  const box = (field: Field) => root.querySelector<HTMLElement>(`[data-field="${field}"]`)!;
  const near = root.querySelector<HTMLInputElement>("[data-near]")!, clear = root.querySelector<HTMLButtonElement>("[data-clear]")!;

  const lower = (name: string): string => (/^(?:\p{Lu}(?:\p{Lu}| |-)|pH)/u.test(name) || /^(?:Avogadro|Alfvén|Biot|Boltzmann|Coulomb|Curie|Debye|Fresnel|Froude|Gibbs|Hamiltonian|Helmholtz|Hill|Knudsen|Lagrangian|Landé|Lorentz|Mach|Madelung|Manning|Poisson|Prandtl|Rayleigh|Reynolds|Sellmeier|Stanton|Toomre|Van|Young)/.test(name) ? name : name[0].toLowerCase() + name.slice(1));
  const quantityName = (q: number): string => esc(lower(d.quantities[q].name));
  const termName = (t: Term): string => ("q" in t ? lower(d.quantities.find((q) => q.id === t.q)!.name) : t.words);

  // ---------- the address ----------

  function readAddress(): void {
    const p = new URLSearchParams(location.search);
    query.want = termOf(p.get("want") ?? "", d);
    query.have = p.getAll("have").slice(0, 8).flatMap((k) => termOf(k, d) ?? []);
    query.near = p.get("near") !== "0";
  }
  function writeAddress(): void {
    const p = new URLSearchParams(location.search);
    for (const k of ["want", "have", "near"]) p.delete(k);
    if (query.want) p.set("want", termKey(query.want));
    for (const t of query.have) p.append("have", termKey(t));
    if (!query.near) p.set("near", "0");
    const q = p.toString();
    history.replaceState(history.state, "", location.pathname + (q ? `?${q}` : "") + location.hash);
  }

  // ---------- the boxes ----------

  /** Text still being typed counts as words to look for, so that the list follows every letter. */
  const pending = (field: Field): Term | undefined => {
    const text = typed[field].trim();
    if (text.length < 3) return undefined;
    const first = f.suggest(field, text, others(field), 1)[0];
    return first?.count ? first.term : undefined;
  };
  /** The search without what this box is adding now. */
  const others = (field: Field): Query => ({ ...query, want: field === "want" ? undefined : query.want });
  const present = (): Query => {
    const w = query.want ?? pending("want"), h = pending("have");
    return { want: w, have: h ? [...query.have, h] : query.have, near: query.near };
  };
  const active = (): boolean => { const q = present(); return !!q.want || q.have.length > 0; };

  function drawChips(): void {
    for (const field of ["want", "have"] as const) {
      const terms = field === "want" ? (query.want ? [query.want] : []) : query.have, b = box(field);
      b.querySelector(".pe-chips")!.replaceChildren(...terms.map((t, i) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "pe-chip";
        chip.innerHTML = `${esc(termName(t))} <span aria-hidden="true">×</span>`;
        chip.setAttribute("aria-label", `Remove ${termName(t)}`);
        chip.addEventListener("click", () => {
          if (field === "want") query.want = undefined; else query.have.splice(i, 1);
          update();
          b.querySelector("input")!.focus({ preventScroll: true });
          close(field);
        });
        return chip;
      }));
      // One quantity is wanted at a time: its box closes until the choice is removed.
      b.querySelector<HTMLElement>(".pe-entry")!.hidden = field === "want" && !!query.want;
    }
    near.checked = query.near;
    root.querySelector<HTMLElement>(".pe-find-foot")!.hidden = !active();
  }
  function update(): void { writeAddress(); drawChips(); changed(); }

  const lists: Record<Field, Suggestion[]> = { want: [], have: [] }, marked: Record<Field, number> = { want: -1, have: -1 };
  const parts = (field: Field) => ({ input: box(field).querySelector("input")!, list: box(field).querySelector<HTMLElement>("[role=listbox]")! });

  function close(field: Field): void {
    const { input, list } = parts(field);
    list.hidden = true;
    marked[field] = -1;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }
  function openList(field: Field): void {
    const { input, list } = parts(field), text = typed[field];
    lists[field] = f.suggest(field, text, others(field));
    marked[field] = -1;
    input.removeAttribute("aria-activedescendant");
    list.innerHTML = lists[field].map((s, i) => {
      const q = "q" in s.term ? d.quantities.find((x) => x.id === (s.term as { q: string }).q) : undefined;
      const name = q ? `${esc(q.name)}${s.also ? ` <span class="muted">(${esc(s.also)})</span>` : ""}` : `“${esc(s.label)}” <span class="muted">as described on the pages</span>`;
      return `<li role="option" id="pe-${field}-${i}" aria-selected="false" data-i="${i}"><span>${name}</span><span class="muted">${s.count}<span class="pe-hush"> equations</span></span></li>`;
    }).join("") || `<li class="muted" role="presentation">Nothing here is called that. Try another word, such as speed, energy or pressure.</li>`;
    list.hidden = false;
    list.scrollTop = 0;
    input.setAttribute("aria-expanded", "true");
  }
  function mark(field: Field, i: number): void {
    const { input, list } = parts(field), n = lists[field].length;
    if (!n) return;
    marked[field] = (i + n) % n;
    list.querySelectorAll("[role=option]").forEach((o, k) => o.setAttribute("aria-selected", String(k === marked[field])));
    const o = document.getElementById(`pe-${field}-${marked[field]}`)!;
    o.scrollIntoView({ block: "nearest" });
    input.setAttribute("aria-activedescendant", o.id);
  }
  function choose(field: Field, s: Suggestion | undefined): void {
    if (!s) return;
    if (field === "want") query.want = s.term; else if (query.have.length < 8) query.have.push(s.term);
    typed[field] = "";
    parts(field).input.value = "";
    close(field);
    update();
    if (field === "want") box("have").querySelector("input")!.focus({ preventScroll: true });
  }

  for (const field of ["want", "have"] as const) {
    const { input, list } = parts(field);
    input.addEventListener("focus", () => {
      openList(field);
      // On a phone the keyboard covers the lower half, so the box and its list go to the top.
      if (matchMedia("(pointer: coarse)").matches && list.getBoundingClientRect().bottom > innerHeight / 2) box(field).scrollIntoView({ block: "start" });
    });
    input.addEventListener("click", () => { if (list.hidden) openList(field); });
    input.addEventListener("input", () => { typed[field] = input.value; openList(field); drawChips(); changed(); });
    input.addEventListener("blur", () => close(field));
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (list.hidden) openList(field);
        mark(field, e.key === "ArrowDown" ? marked[field] + 1 : marked[field] < 0 ? -1 : marked[field] - 1);
      } else if (e.key === "Enter") {
        if (list.hidden) return;
        e.preventDefault();
        choose(field, lists[field][marked[field] < 0 && typed[field].trim() ? 0 : marked[field]]);
      } else if (e.key === "Escape") {
        if (!list.hidden) { e.preventDefault(); close(field); }
      } else if (e.key === "Backspace" && !input.value && field === "have" && query.have.length) {
        query.have.pop();
        update();
        openList(field);
      }
    });
    // Before the box loses focus, so that the list is still there to be chosen from.
    list.addEventListener("pointerdown", (e) => e.preventDefault());
    list.addEventListener("click", (e) => {
      const o = (e.target as Element).closest<HTMLElement>("[data-i]");
      if (o) choose(field, lists[field][Number(o.dataset.i)]);
    });
  }
  near.addEventListener("change", () => { query.near = near.checked; update(); });
  clear.addEventListener("click", () => {
    Object.assign(query, { want: undefined, have: [], near: true });
    for (const field of ["want", "have"] as const) { typed[field] = ""; parts(field).input.value = ""; }
    update();
  });

  // ---------- the results ----------

  let shown: Query = query; // the search whose results are on the page
  /** The hits in the order and under the headings they are shown with. */
  function sections(keep: (n: number) => boolean): { sections: Section[]; total: number } {
    const q = (shown = present()), all = f.find(q), hits = all.filter((h) => keep(h.n)), name = q.want ? termName(q.want) : "";
    const of = (g: Hit["group"]): Hit[] => hits.filter((h) => h.group === g);
    const out: Section[] = [];
    if (q.have.length) {
      out.push({ title: "You have everything these need", ...(q.want ? {} : { text: "Each gives the one quantity that is missing." }), hits: of("ready") });
      const pairs = f.pairs(q, all).filter((p) => keep(p.first.n) || keep(p.then.n));
      out.push({ title: "Two equations together", text: "The first gives a quantity the second needs. Check that it is the same thing in both, and that both hold in your case.", hits: [], pairs });
      out.push({ title: q.have.length > 1 ? "Use everything you have, and need more" : "Use what you have, and need more", hits: of("more") });
      out.push({ title: "Use some of what you have", hits: of("some") });
    } else {
      const some = hits.filter((h) => h.group === "ready" || h.group === "more");
      for (const k of [0, 1, 2, 3]) out.push({ title: k ? `Need ${k} other ${k > 1 ? "quantities" : "quantity"}` : "Need nothing else", hits: some.filter((h) => h.needs.length === k) });
      out.push({ title: "Need 4 or more other quantities", hits: some.filter((h) => h.needs.length > 3).sort((a, b) => a.needs.length - b.needs.length) });
    }
    out.push({ title: "Related, but the calculator cannot give it", text: "These link the same quantities. Each says why it gives no value.", hits: of("novalue") });
    const none = of("none");
    if (none.length && q.want) out.push({ title: `Use nothing you have (${none.length})`, text: `These have ${esc(name)} in them, but none of what you have.`, hits: none, folded: true });
    return { sections: out.filter((s) => s.hits.length || s.pairs?.length), total: hits.length - none.length };
  }

  /** The lines under a card's formula: what it finds, what it uses and what it still needs. */
  function lines(h: Hit): string {
    const q = shown, s = d.entries[h.n].symbols, sym = (i: number): string => `<i>${s[i][0]}</i>`;
    const named = (i: number): string => `${quantityName(s[i][1])} ${sym(i)}`;
    const out: string[] = [];
    if (h.finds.length && h.group !== "novalue") {
      const nearly = !h.exact && q.want ? ` (near to ${esc(termName(q.want))})` : "";
      out.push(`<b>Finds</b> ${quantityName(s[h.finds[0]][1])} ${h.finds.map(sym).join(" or ")}${nearly}${h.gives ? `: ${esc(s[h.finds[0]][2])}` : ""}`);
    }
    if (h.from !== undefined) out.push(`<b>Uses the first answer</b> as ${named(h.from)}: ${esc(s[h.from][2])}`);
    if (h.used.length) out.push(`<b>${h.from === undefined ? "Uses" : "Also uses"}</b> ${h.used.map((u) => `${named(u.symbol)}${u.near ? ` for ${esc(termName(q.have[u.have]))}` : ""}`).join(", ")}`);
    // Which of two temperatures the visitor has is not known, so the rest are counted, not named.
    const loose = new Set([...h.used.filter((u) => "q" in q.have[u.have]).map((u) => s[u.symbol][1]), ...(q.want && "q" in q.want && h.finds.length > 1 ? [s[h.finds[0]][1]] : [])]);
    const byQuantity = new Map<number, number[]>();
    if (q.want || h.group !== "ready") for (const i of h.needs) byQuantity.set(s[i][1], [...(byQuantity.get(s[i][1]) ?? []), i]);
    const needs = [...byQuantity].map(([k, list]) => (loose.has(k) ? `${list.length} more ${list.length > 1 ? "values" : "value"} of ${quantityName(k)}` : `${quantityName(k)} ${list.map(sym).join(", ")}`));
    if (needs.length) out.push(`<b>${h.used.length || h.from !== undefined ? "Also needs" : "Needs"}</b> ${needs.join(", ")}`);
    if (h.why) out.push(esc(h.why));
    return out.map((x) => `<span>${x}</span>`).join("");
  }
  /** The steps of a pair, in words. */
  const steps = (p: Pair): string => {
    const of = (h: Hit): string => quantityName(d.entries[h.n].symbols[h.finds[0]][1]);
    return `First ${of(p.first)}, then ${of(p.then)}`;
  };
  /** The address that opens the page with the wanted symbol already chosen in the calculator. */
  const ask = (h: Hit): string => (h.group !== "novalue" && h.finds.length ? `?find=${encodeURIComponent(d.entries[h.n].symbols[h.finds[0]][4])}` : "");

  readAddress();
  drawChips();
  return { active, sections, lines, steps, ask };
}
