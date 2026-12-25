// Cards drawn in the browser as they are needed, from the data the page carries. They look like those made at build time.
import type { ContentsEntry } from "./contents-data.ts";
import { tagsHtml } from "./model.ts";
import { esc } from "./format.ts";

let katexLoading: Promise<typeof import("katex").default> | undefined;
/** KaTeX is fetched (from this site) when the first card has to be drawn. */
const loadKatex = () => (katexLoading ??= import("katex").then((m) => m.default));

/** One equation's card. The formula is filled in as soon as KaTeX is there; until then the name stands alone. */
export function cardOf(e: ContentsEntry, tool: string, opts: { query?: string; extra?: string } = {}): HTMLAnchorElement {
  const a = document.createElement("a");
  a.className = "pe-card";
  a.href = `${tool}${e.id}/${opts.query ?? ""}`;
  a.innerHTML = `<span>${tagsHtml(e.tag, !!e.empirical, !!e.statement, e.standing)}</span><span class="pe-card-name">${esc(e.name)}</span><span class="pe-card-formula"></span>${opts.extra ?? ""}`;
  const box = a.querySelector<HTMLElement>(".pe-card-formula")!;
  loadKatex().then((k) => { box.innerHTML = k.renderToString(e.tex, { displayMode: true, throwOnError: false, output: "htmlAndMathml" }); }).catch(() => { box.textContent = "Open the page to see the formula."; });
  return a;
}

/** A formula in a line of text, filled in as soon as KaTeX is there. */
export function formulaIn(box: HTMLElement, tex: string): void {
  loadKatex().then((k) => { box.innerHTML = k.renderToString(tex, { throwOnError: false, output: "htmlAndMathml" }); }).catch(() => {});
}

/** A grid of cards that starts with `first` of them and a button for the next ones. */
export function cardGrid<T>(items: T[], make: (x: T) => HTMLElement, first = 24): HTMLElement {
  const root = document.createElement("div"), grid = document.createElement("div");
  grid.className = "pe-cards";
  root.append(grid);
  let shown = 0;
  const more = document.createElement("button"), row = document.createElement("p");
  more.type = "button";
  row.className = "pe-more-row";
  row.append(more);
  const add = (n: number): void => {
    const from = shown;
    grid.append(...items.slice(shown, shown + n).map(make));
    shown = Math.min(items.length, shown + n);
    const left = items.length - shown;
    if (left) { more.textContent = `Show ${Math.min(left, 48)} more of ${left}`; root.append(row); } else row.remove();
    if (from) (grid.children[from] as HTMLElement | undefined)?.focus({ preventScroll: true });
  };
  more.addEventListener("click", () => add(48));
  add(first);
  return root;
}
