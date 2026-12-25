// Shared pieces of the map page's four views: cards, colours, groupings, and the contract each view follows.
import katex from "katex";
import type { MapData, MapEntry } from "./mapdata.ts";
import { homesOf } from "./maplinks.ts";
import type { Home } from "./maplinks.ts";
import { BAND_COLOURS, OUTSIDE, standingHtml } from "./standing.ts";

export const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const has = (data: MapData, id: unknown): id is string => typeof id === "string" && Object.hasOwn(data.byId, id);

export type ViewId = "atlas" | "steps" | "one" | "key";
/** The four views in the order they are offered: on the map page, in its details sheet and on each equation's page. The first one opens. */
export const VIEW_NAMES: [ViewId, string][] = [["key", "From the foundations"], ["atlas", "The whole picture"], ["steps", "Step by step"], ["one", "Around one equation"]];
/** What every view gets from the page. */
export type Api = {
  /** The tool's own address, ending in a slash. */
  tool: string;
  /** Opens the details sheet for one entry. */
  openEntry(id: string): void;
  /** Tells the page the view's state changed, so it can keep it and update the address. */
  changed(): void;
};
/** What every view gives back from mount(). */
export type Mounted = {
  /** Brings one entry into view and marks it. */
  focus(id: string): void;
  /** The entry the view is about now, for the address. */
  current(): string | null;
  /** Plain data that restores the view (grouping, zoom, where the visitor was). */
  snapshot(): unknown;
  /** Removes listeners and timers. The page empties the root itself. */
  destroy(): void;
};
export type Mount = (root: HTMLElement, data: MapData, api: Api, saved?: unknown) => Mounted;

// Subject colours: ColorBrewer "Set3", 12 classes (a named qualitative scheme made for filled areas).
// Colour never carries meaning alone: every card and group also shows the subject's name.
const SET3 = ["#8dd3c7", "#ffffb3", "#bebada", "#fb8072", "#80b1d3", "#fdb462", "#b3de69", "#fccde5", "#d9d9d9", "#bc80bd", "#ccebc5", "#ffed6f"];
export const subjectColour = (data: MapData, subjectId: string): string => SET3[data.subjects.findIndex((s) => s.id === subjectId) % SET3.length];
// Theory colours: ColorBrewer "Set2", in its own order. The other bands have the paler colours of standing.ts.
const SET2 = ["#66c2a5", "#fc8d62", "#8da0cb", "#e78ac3", "#a6d854"];
const SHORT: Record<string, string> = { "general-relativity": "General rel.", electromagnetism: "Electromagn.", "quantum-mechanics": "Quantum", "statistical-mechanics": "Statistical", "special-relativity": "Special rel." };
/** A group beside the theories: the principles, or what rests on something other than these and the foundations. */
export type Apart = "principle" | "outside";
export type Part = { id: string; name: string; short: string; colour: string; apart?: Apart };
/** The five theories, the starting principles, then what rests on anything weaker. Every entry is in one part: that of its Home. */
export const partsOf = (data: MapData): Part[] => [
  ...data.theories.map((t, i) => ({ id: t.id, name: t.name, short: SHORT[t.id] ?? t.name, colour: SET2[i] })),
  { id: data.principles.id, name: data.principles.name, short: "Principles", colour: BAND_COLOURS.principle, apart: "principle" },
  ...OUTSIDE.map((b) => ({ id: b.id, name: b.name, short: b.short, colour: BAND_COLOURS[b.id], apart: "outside" as const })),
];
export const partOf = (data: MapData, h: Home): string => (h.sort === "foundation" ? data.theories.find((t) => t.equations.includes(h.root))!.id : h.sort === "principle" ? data.principles.id : h.sort);

export const shortSubject = (data: MapData, e: MapEntry): string => data.subjects.find((s) => s.id === e.subject)!.short;
export const kindTag = (e: MapEntry): string => `<span class="tag tag-${e.tag.id}">${esc(e.tag.label)}</span>`;

const drawn = new Map<string, string>();
/** The formula, drawn the first time a card shows it. */
export function formulaHtml(e: MapEntry): string {
  let h = drawn.get(e.tex);
  if (h === undefined) drawn.set(e.tex, (h = katex.renderToString(e.tex, { displayMode: false, throwOnError: false, output: "html" })));
  return h;
}
/** Sets each formula that is wider than its card smaller, rather than cutting it off. All are read before any is changed. */
export function fitFormulas(boxes: Iterable<HTMLElement>): void {
  const all = [...boxes];
  for (const b of all) b.style.fontSize = "";
  const sizes = all.map((b) => ({ need: b.scrollWidth, room: b.clientWidth, type: parseFloat(getComputedStyle(b).fontSize) }));
  all.forEach((b, i) => { const { need, room, type } = sizes[i]; if (room && need > room) b.style.fontSize = `${((type * room * 0.97) / need).toFixed(2)}px`; });
}

/** One entry as a card. It always carries data-id, the subject colour as the CSS variable --subj, and class "pcard". */
export function cardHtml(e: MapEntry, data: MapData, opts: { tag?: "div" | "button" | "a"; href?: string; extra?: string; cls?: string; formula?: boolean } = {}): string {
  const tag = opts.tag ?? "button";
  const attrs = tag === "a" ? ` href="${esc(opts.href ?? "#")}"` : tag === "button" ? ` type="button"` : "";
  return `<${tag} class="pcard${opts.cls ? " " + opts.cls : ""}" data-id="${e.id}"${attrs} style="--subj:${subjectColour(data, e.subject)}">`
    + `<span class="pcard-top"><span class="pcard-kind">${kindTag(e)}${standingHtml(e.standing, "", true)}</span><span class="pcard-subj">${esc(shortSubject(data, e))}</span></span>`
    + `<span class="pcard-name">${esc(e.name)}</span>`
    + `<span class="pcard-formula">${opts.formula === false ? "" : formulaHtml(e)}</span>`
    + (opts.extra ?? "") + `</${tag}>`;
}

export type GroupingId = "theory" | "subject" | "topic" | "level" | "quantity" | "steps";
export type Group = { id: string; name: string; colour?: string; apart?: Apart; entries: MapEntry[]; sub: { id: string; name: string; entries: MapEntry[] }[] };
export const GROUPINGS: { id: GroupingId; name: string }[] = [
  { id: "theory", name: "By theory" }, { id: "subject", name: "By subject" }, { id: "topic", name: "By topic" }, { id: "level", name: "By level" }, { id: "quantity", name: "By quantity" }, { id: "steps", name: "By steps from the start" },
];
const STEP_NAMES = ["Starting points", "One step on", "Two steps on", "Three steps on", "Four steps on", "Five steps on", "Six steps on", "Seven steps on", "Eight steps on"];
export const stepName = (d: number): string => STEP_NAMES[d] ?? `${d} steps on`;
/** The entries split into groups, each with sub-groups (topics inside a subject; subjects inside any other group).
 *  Every entry is in exactly one group; by quantity, that is the first one it lists,
 *  and by theory, the one with the shortest way to it. */
export function groupsFor(data: MapData, by: GroupingId): Group[] {
  const pick = (es: MapEntry[], key: (e: MapEntry) => string): ((id: string) => MapEntry[]) => {
    const m = new Map<string, MapEntry[]>();
    for (const e of es) { const k = key(e), l = m.get(k); if (l) l.push(e); else m.set(k, [e]); }
    return (id) => m.get(id) ?? [];
  };
  const inOrder = [...data.entries].sort((a, b) => a.depth - b.depth);
  const split = (key: (e: MapEntry) => string, names: { id: string; name: string }[]): Group[] => {
    const of = pick(inOrder, key);
    return names.map((n) => { const entries = of(n.id), s = pick(entries, (e) => e.subject); return { ...n, entries, sub: data.subjects.map((x) => ({ id: x.id, name: x.name, entries: s(x.id) })) }; });
  };
  let groups: Group[];
  if (by === "subject") {
    const topic = pick(inOrder, (e) => e.topic);
    groups = split((e) => e.subject, data.subjects).map((g, i) => ({ id: g.id, name: g.name, entries: g.entries, colour: subjectColour(data, g.id), sub: data.subjects[i].topics.map((t) => ({ id: t.id, name: t.name, entries: topic(t.id) })) }));
  } else if (by === "theory") {
    const homes = homesOf(data), parts = partsOf(data);
    groups = split((e) => partOf(data, homes[e.id]), parts).map((g, i) => ({ ...g, colour: parts[i].colour, apart: parts[i].apart }));
  } else if (by === "topic") {
    groups = split((e) => e.topic, data.subjects.flatMap((s) => s.topics)).map((g) => ({ ...g, colour: subjectColour(data, data.topics[g.id].subject) }));
  } else if (by === "level") groups = split((e) => String(e.level), data.levels.map((l) => ({ id: String(l.id), name: l.name })));
  else if (by === "quantity") groups = split((e) => e.quantities[0] ?? "", [...data.quantities, { id: "", name: "No quantity recorded" }]);
  else groups = split((e) => String(e.depth), [...new Set(inOrder.map((e) => e.depth))].map((d) => ({ id: String(d), name: stepName(d) })));
  return groups.filter((g) => g.entries.length).map((g) => ({ ...g, sub: g.sub.filter((s) => s.entries.length) }));
}

/** The bottom of a box, or of the window where the box runs on below it (px from the top of the window). */
export const seenBottom = (box: DOMRect): number => Math.min(box.bottom, window.innerHeight);
/** True while a details sheet is open over the map: then Escape belongs to the sheet. */
export const sheetOpen = (): boolean => !!document.querySelector("dialog[open]");
/** How far (px) the page must scroll before the map zooms: a turn towards a hidden edge of the map first brings that edge
 *  into the window. Down looks at the foot of the map, up at the top of the frame around it. */
export function pageFirst(dy: number, frameTop: number, stageBottom: number, windowHeight: number): number {
  const margin = 8;
  if (dy > 0 && stageBottom > windowHeight) return Math.min(dy, stageBottom + margin - windowHeight);
  if (dy < 0 && frameTop < 0) return Math.max(dy, frameTop - margin);
  return 0;
}
/** Shares the wheel between the page and the map. A turn that began outside the map goes on scrolling the page when the
 *  pointer meets the map. One on a map that is partly out of the window scrolls the page until that edge shows, and zooms
 *  only from the next turn on. A pinch always zooms. Ask mine() about each wheel event that lands on `view`. */
export function wheelGuard(view: HTMLElement): { mine(ev: WheelEvent): boolean; destroy(): void } {
  let last = 0, passing = false, scrolling = false;
  const frame = view.closest(".mp-frame") ?? view;
  const watch = (ev: WheelEvent): void => {
    if (ev.timeStamp - last > 250) { passing = !view.contains(ev.target as Node); scrolling = false; }
    last = ev.timeStamp;
  };
  window.addEventListener("wheel", watch, { capture: true, passive: true });
  return {
    mine(ev) {
      if (passing) return false;
      if (ev.ctrlKey) return true;
      const by = pageFirst(ev.deltaY * (ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? 200 : 1), frame.getBoundingClientRect().top, view.getBoundingClientRect().bottom, window.innerHeight);
      if (by) {
        const was = window.scrollY;
        window.scrollBy({ top: by, behavior: "instant" });
        if (window.scrollY !== was) scrolling = true;
      }
      if (scrolling) ev.preventDefault();
      return !scrolling;
    },
    destroy: () => window.removeEventListener("wheel", watch, true),
  };
}
