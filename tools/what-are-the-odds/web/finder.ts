// The finder: one question at a time, with the answers given so far above it. The path is kept in the address (q=0.1.2).
import { CALCULATORS, ENDINGS, TREE, calculatorText, direct, type Option, type Question } from "./content.ts";
import { calcHref, carrySkip } from "./links.ts";
import { el } from "./charts.ts";

interface Step { question: Question; option: Option }
/** Follows a path of option numbers as far as it goes. */
export function walk(path: number[]): { steps: Step[]; question?: Question; end?: Option } {
  const steps: Step[] = []; let question: Question | undefined = TREE;
  for (const i of path) {
    const option: Option | undefined = question?.options[i];
    if (!question || !option) break;
    steps.push({ question, option }); question = option.next;
  }
  return { steps, question, end: question ? undefined : steps.at(-1)?.option };
}
const isCalculator = (id: string) => CALCULATORS.some((c) => c.id === id);
const nameOf = (id: string) => (isCalculator(id) ? calculatorText(id).name : ENDINGS[id].heading);

export function mountFinder(root: HTMLElement) {
  const read = () => (new URLSearchParams(location.search).get("q") ?? "").split(".").filter((x) => /^\d+$/.test(x)).map(Number);
  const skipped = new URLSearchParams(location.search).get("g") === "0";
  const go = (path: number[]) => {
    const q = [path.length && `q=${path.join(".")}`, skipped && "g=0"].filter(Boolean).join("&");
    history.pushState(null, "", location.pathname + (q ? `?${q}` : "")); render(true);
  };

  // The other answers to the questions already answered, and where they lead. The first question is left out.
  const others = (steps: Step[]) => steps.slice(1).flatMap(({ question, option }) => question.options.filter((o) => o !== option).map(direct).filter((o) => o.to));

  function result(steps: Step[], end: Option): HTMLElement {
    const id = end.to!, rest = others(steps);
    if (!isCalculator(id)) {
      const e = ENDINGS[id];
      return el("section", { class: "found" }, el("h2", { id: "ask", tabindex: "-1" }, e.heading), el("p", {}, e.text), e.button && el("a", { class: "button primary", href: calcHref(e.button.to, e.button.state) }, e.button.label));
    }
    const c = calculatorText(id);
    return el("section", { class: "found" }, el("h2", { id: "ask", tabindex: "-1" }, c.name), el("p", { class: "muted sans" }, `Also called ${c.also}`), el("p", {}, c.what), end.extra && el("p", {}, end.extra),
      el("p", {}, el("a", { class: "button primary", href: calcHref(id, end.state) }, "Open the calculator")),
      rest.length > 0 && [el("h3", {}, "A different answer would change the method"), el("ul", {}, rest.map((o) => el("li", {}, `“${o.label}” would lead to: `, isCalculator(o.to!) ? el("a", { href: calcHref(o.to!, o.state) }, nameOf(o.to!)) : nameOf(o.to!))))]);
  }
  function render(move: boolean) {
    const path = read(), { steps, question, end } = walk(path);
    root.replaceChildren();
    if (steps.length) root.append(el("ul", { class: "answered", "aria-label": "Your answers" }, steps.map((s, i) => el("li", {}, el("div", {}, el("span", {}, s.question.ask), " ", el("b", {}, s.option.label)),
      el("button", { type: "button", class: "small", "aria-label": `Change: ${s.question.ask}`, onclick: () => go(path.slice(0, i)) }, "Change")))));
    if (question) root.append(el("h2", { id: "ask", tabindex: "-1" }, question.ask), el("div", { class: "options", role: "group", "aria-labelledby": "ask" },
      question.options.map((o, i) => el("button", { type: "button", onclick: () => go([...path.slice(0, steps.length), i]) }, o.label, o.hint && el("small", {}, o.hint)))));
    else if (end) root.append(result(steps, end));
    if (skipped) carrySkip();
    if (move) { const h = document.getElementById("ask"); h?.focus({ preventScroll: true }); h?.scrollIntoView({ block: "nearest" }); }
  }
  addEventListener("popstate", () => render(true));
  render(false);
}
