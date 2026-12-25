// The foundations on the contents page: twelve equations in five theories, and the starting principles beside them, that unfold in place, one step at a time, into what follows
// from them; or the same with all key laws already laid out.
import type { ContentsEntry, ContentsFile } from "./contents-data.ts";
import type { MapData } from "./mapdata.ts";
import { formulaIn } from "./cards.ts";
import { esc } from "./format.ts";
import { condition, homesOf, isCase, linkUp, onlyRank } from "./maplinks.ts";
import { partOf } from "./map-shared.ts";
import { bandOf } from "./standing.ts";

const FIRST = 8;     // rows shown when an equation is unfolded; a button brings the rest
const SENTENCE = (text: string): string => (/[.!?]$/.test(text) ? text : `${text}.`);

const listed = (names: string[]): string => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]);

/** The set read from the foundations outwards. */
export const outward = (d: ContentsFile): MapData => linkUp({ ...d, entries: d.entries.map((e) => ({ ...e, from: e.up ?? e.from })) });

/** What follows directly from an equation and stands as it does: its special cases, then the key laws, then those on which the most others
 *  rest. What also needs something weaker is left out, because it does not go back to a foundation alone. */
export function stepsFrom(data: MapData, id: string): string[] {
  const rest = (x: string): number => (data.byId[x] as ContentsEntry).rest, rank = (x: string): number => (isCase(data.byId[x], id) ? 0 : data.byId[x].rank);
  const band = bandOf(data.byId[id].standing);
  return data.children[id].filter((x) => bandOf(data.byId[x].standing) === band).sort((a, b) => rank(a) - rank(b) || rest(b) - rest(a));
}

/** The reason for the step from `parent` to an entry, in a line: the condition, or what else it takes. */
export function reason(data: MapData, id: string, parent: string): string {
  const e = data.byId[id], c = e.cases?.find((x) => x.of === parent);
  if (c) return SENTENCE(esc(condition(c.when)));
  const others = e.from.filter((p) => p !== parent).map((p) => esc(data.byId[p].name));
  if (e.links?.of.includes(parent)) { const also = e.links.of.filter((p) => p !== parent && e.from.includes(p)).map((p) => esc(data.byId[p].name)); return SENTENCE(`${esc(condition(e.links.when))}${also.length ? `; together with ${listed(also)}` : ""}`); }
  if (e.approxOf === parent) return "A simpler version of it, for the conditions on its page.";
  return others.length ? `Together with ${listed(others)}.` : "";
}

export function startTree(root: HTMLElement, d: ContentsFile, tool: string): { draw(laws: boolean): void } {
  const all = outward(d), some = linkUp(onlyRank(all, "laws")), homes = homesOf(some), whole = homesOf(all);
  const panels = [...root.querySelectorAll<HTMLElement>("[data-part]")];
  const starts = (part: string, from: MapData): string[] => all.theories.find((t) => t.id === part)?.equations ?? (part === all.principles.id ? all.principles.equations : from.entries.filter((e) => !homes[e.id].up && partOf(from, homes[e.id]) === part).map((e) => e.id));
  let laws = false;

  /** The equations left out between a key law and the one it stands under. */
  const between = (id: string, parent: string): string[] => { const way: string[] = []; for (let x = whole[id].up; x && x !== parent; x = whole[x].up) way.unshift(esc(all.byId[x].name)); return way; };
  const nextOf = (id: string): string[] => (laws ? some.entries.filter((e) => homes[e.id].up === id).map((e) => e.id).sort((a, b) => stepsFrom(all, b).length - stepsFrom(all, a).length) : stepsFrom(all, id));
  /** One equation as a row, with a button that unfolds what follows from it. `trail` holds the rows above it. */
  function row(id: string, trail: string[]): HTMLLIElement {
    const li = document.createElement("li"), e = all.byId[id], parent = trail.at(-1), next = nextOf(id);
    const why = !parent ? "" : laws && !e.from.includes(parent) ? `Through ${listed(between(id, parent))}.` : reason(all, id, parent);
    li.innerHTML = `<div class="pe-row"><span class="pe-row-name">${next.length ? `<button type="button" class="pe-unfold" aria-expanded="false" aria-label="What follows from ${esc(e.name)}: ${next.length}">${next.length}</button>` : `<span class="pe-unfold-none"></span>`}<a href="${tool}${id}/">${esc(e.name)}</a></span><span class="pe-row-formula"></span>${why ? `<p>${why}</p>` : ""}</div>`;
    formulaIn(li.querySelector<HTMLElement>(".pe-row-formula")!, e.tex);
    const button = li.querySelector<HTMLButtonElement>(".pe-unfold");
    const open = (on: boolean): void => {
      button!.setAttribute("aria-expanded", String(on));
      li.querySelector(":scope > ul")?.remove();
      if (!on) return;
      const ul = document.createElement("ul"), rows = next.map((x) => () => row(x, [...trail, id]));
      const add = (from: number, n: number): void => {
        ul.append(...rows.slice(from, from + n).map((make) => make()));
        const left = rows.length - from - n;
        if (left <= 0) return;
        const more = document.createElement("li"), b = document.createElement("button");
        b.type = "button"; b.className = "pe-more-rows"; b.textContent = `Show ${left} more`;
        b.addEventListener("click", () => { more.remove(); add(from + n, left); (ul.children[from + n]?.querySelector("button, a") as HTMLElement | null)?.focus({ preventScroll: true }); });
        more.append(b); ul.append(more);
      };
      add(0, laws || rows.length <= FIRST + 1 ? rows.length : FIRST);
      li.append(ul);
    };
    button?.addEventListener("click", () => open(button.getAttribute("aria-expanded") !== "true"));
    if (laws && button) open(true);
    return li;
  }
  return {
    draw(on) {
      laws = on;
      for (const x of root.querySelectorAll<HTMLElement>("[data-laws-only]")) x.hidden = !on;
      for (const p of panels) p.querySelector(".pe-tree")!.replaceChildren(...(on || !p.closest("[data-laws-only]") ? starts(p.dataset.part!, some).map((id) => row(id, [])) : []));
    },
  };
}
