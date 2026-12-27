// The calculator page: form pieces (FormKit), checking, guess-first, the answer, and loading examples.
// A calculator supplies plain data (calcs/types.ts); everything that touches the page for its answer is here.
import { calculatorText, examplesOf, type Example } from "./content.ts";
import { calcHref, carrySkip } from "./links.ts";
import { chart, el, type Chart } from "./charts.ts";
import { given, parseNumber } from "./format.ts";
import { blankItem, decode, defaults, encode, fieldAt, problems, queryText, setAt, valueAt, withPatch, type Chance, type ChoiceField, type ListField, type NumberField, type State } from "./state.ts";
import type { Answer, Block, Calculator, TableBlock } from "./calcs/types.ts";

type Label = string | (() => string);
const idOf = (path: string) => `f-${path.replaceAll(".", "-")}`;
const shown = (x: number | null) => (x === null || Number.isNaN(x) ? "" : given(x));

/** Builds a calculator's form. Every input is named by its path in the state: "n", "clues.0.hit". */
export class FormKit {
  /** Paths of the inputs now on the page: only these can stop the answer from showing. */
  readonly mounted = new Map<string, HTMLElement>();
  private readonly calc: Calculator;
  private readonly state: State;
  private readonly changed: () => void;
  private readonly rebuild: (focus?: string) => void;
  private readonly open: Set<string>;
  private readonly lives: (() => void)[] = [];

  constructor(calc: Calculator, state: State, open: Set<string>, changed: () => void, rebuild: (focus?: string) => void) {
    this.calc = calc; this.state = state; this.open = open; this.changed = changed; this.rebuild = rebuild;
  }

  /** Text that is worked out again after every change: kit.live(() => `Of ${...}`). */
  live(text: () => string): HTMLElement {
    const e = el("span", {}, text());
    this.lives.push(() => { const t = text(); if (e.textContent !== t) e.textContent = t; });
    return e;
  }
  refresh() { for (const f of this.lives) f(); }
  private label(path: string, label?: Label): string | HTMLElement {
    const l = label ?? fieldAt(this.calc.fields, path).label ?? "";
    return typeof l === "function" ? this.live(l) : l;
  }
  private error(path: string): HTMLElement {
    const e = el("p", { class: "err", id: `${idOf(path)}-err` });
    this.mounted.set(path, e);
    return e;
  }
  private hint(path: string, help?: string) {
    const h = help ?? fieldAt(this.calc.fields, path).help;
    return h ? el("p", { class: "help small muted", id: `${idOf(path)}-help` }, h) : null;
  }
  /** A box for one number. Text, not type=number, so that "1,000,000" can be typed and scrolling never changes it. */
  private box(id: string, path: string, value: number | null, set: (x: number | null) => void, more: Record<string, string | undefined> = {}): HTMLInputElement {
    const f = fieldAt(this.calc.fields, path) as NumberField, signed = f.type === "number" && f.min === undefined && f.above === undefined;
    return el("input", { type: "text", class: "num", id, value: shown(value), autocomplete: "off", inputmode: signed ? "text" : f.whole ? "numeric" : "decimal",
      "aria-describedby": `${idOf(path)}-err${f.help ? ` ${idOf(path)}-help` : ""}`, ...more,
      oninput: (e) => { set(parseNumber((e.target as HTMLInputElement).value)); this.changed(); } });
  }

  text(path: string, label?: Label): HTMLElement {
    const id = idOf(path);
    return el("div", { class: "field" }, el("label", { for: id }, this.label(path, label)),
      el("input", { type: "text", id, maxlength: "200", value: String(valueAt(this.state, path)), autocomplete: "off",
        oninput: (e) => { setAt(this.state, path, (e.target as HTMLInputElement).value); this.changed(); } }));
  }

  /** `help: false` leaves out the field's help, for a list that says it once above its items (kit.list's `help`). */
  number(path: string, label?: Label, { help = true }: { help?: boolean } = {}): HTMLElement {
    const id = idOf(path);
    return el("div", { class: "field" }, el("label", { for: id }, this.label(path, label)),
      this.box(id, path, valueAt(this.state, path) as number | null, (x) => setAt(this.state, path, x), help ? {} : { "aria-describedby": `${id}-err` }), help && this.hint(path), this.error(path));
  }

  /** A chance (with the "%" / "1 in" switch) or a plain amount, and "I'm not sure" where the field allows it. */
  chance(path: string, label?: Label, after?: string): HTMLElement {
    const id = idOf(path), f = fieldAt(this.calc.fields, path), c = valueAt(this.state, path) as Chance;
    if (f.type !== "chance" && f.type !== "amount") throw new Error(`${path} is not a chance`);
    const amount = f.type === "amount", before = c.unit === "in" ? "1 in " : null, end = c.unit === "%" ? "%" : amount ? after ?? null : null;
    const convert = (x: number | null) => (x === null || Number.isNaN(x) ? x : x === 0 ? null : Number((100 / x).toPrecision(6)));
    const unit = (u: "%" | "in", name: string, say: string) => el("label", {}, el("input", { type: "radio", name: `${id}-unit`, id: `${id}-unit-${u === "%" ? "pc" : "in"}`, checked: c.unit === u, "aria-label": say,
      onchange: () => { Object.assign(c, { v: convert(c.v), lo: convert(c.lo), hi: convert(c.hi), unit: u }); this.rebuild(`${id}-unit-${u === "%" ? "pc" : "in"}`); } }), el("span", { "aria-hidden": "true" }, name));
    return el("div", { class: "field" }, el("label", { for: id }, this.label(path, label)),
      el("div", { class: "row" },
        el("span", { class: "inline" }, before, this.box(id, path, c.v, (x) => (c.v = x)), end),
        !amount && el("span", { class: "segmented units", role: "radiogroup", "aria-label": "Type it as" }, unit("%", "%", "a percentage"), unit("in", "1 in", "1 in so many")),
        f.unsure && el("label", { class: "tick" }, el("input", { type: "checkbox", id: `${id}-unsure`, checked: c.unsure,
          onchange: (e) => { const on = (e.target as HTMLInputElement).checked; Object.assign(c, { unsure: on, lo: on ? c.v : null, hi: on ? c.v : null }); this.rebuild(`${id}-unsure`); } }), "I'm not sure")),
      c.unsure && el("div", { class: "row range", role: "group", "aria-label": "Range" },
        el("span", { class: "inline" }, el("label", { for: `${id}-lo` }, "from"), before, this.box(`${id}-lo`, path, c.lo, (x) => (c.lo = x)), end),
        el("span", { class: "inline" }, el("label", { for: `${id}-hi` }, "to"), before, this.box(`${id}-hi`, path, c.hi, (x) => (c.hi = x)), end)),
      this.hint(path), this.error(path));
  }

  /** One of several: radio buttons, or a drop-down list when `as` is "select". Changing it rebuilds the form. */
  choice(path: string, as: "radio" | "select" = "radio", { label, options }: { label?: Label; options?: [string, string][] } = {}): HTMLElement {
    const id = idOf(path), f = fieldAt(this.calc.fields, path) as ChoiceField, now = valueAt(this.state, path), list = options ?? f.options;
    const pick = (v: string, focus: string) => { setAt(this.state, path, v); this.rebuild(focus); };
    if (as === "select") return el("div", { class: "field" }, el("label", { for: id }, this.label(path, label)),
      el("select", { id, onchange: (e) => pick((e.target as HTMLSelectElement).value, id) }, list.map(([v, t]) => el("option", { value: v, selected: v === now }, t))), this.hint(path));
    return el("div", { class: "field", role: "radiogroup", "aria-labelledby": `${id}-q` }, el("span", { class: "q", id: `${id}-q` }, this.label(path, label)),
      el("div", { class: list.map(([, t]) => t).join("").length >= 40 ? "segmented stacked" : "segmented" }, list.map(([v, t]) => el("label", {}, el("input", { type: "radio", name: id, id: `${id}-${v}`, checked: v === now, onchange: () => pick(v, `${id}-${v}`) }), el("span", {}, t)))), this.hint(path));
  }

  /** Numbers inside a sentence: kit.sentence("Of {nT} cases, {cT}.", "clues.0"). Each box is named by its field's label. */
  sentence(text: string, base = ""): HTMLElement {
    const paths: string[] = [];
    const parts = text.split(/\{(\w+)\}/).map((part, i) => {
      if (i % 2 === 0) return part;
      const path = base ? `${base}.${part}` : part; paths.push(path);
      return this.box(idOf(path), path, valueAt(this.state, path) as number | null, (x) => setAt(this.state, path, x), { "aria-label": fieldAt(this.calc.fields, path).label });
    });
    return el("div", { class: "field" }, el("div", { class: "sentence" }, parts), paths.map((p) => this.hint(p)), paths.map((p) => this.error(p)));
  }

  /** A repeating part of the form with "add" and "remove" buttons (left out at the field's limits). */
  list(path: string, o: { item: (path: string, i: number) => (Node | null)[]; add: string; remove: string; title?: (i: number) => string; canAdd?: boolean; /** Input to focus in a new item; the first one if left out. */ focus?: string; onAdd?: (item: unknown) => void; /** Called after an item is taken out, with the place it had. */ onRemove?: (i: number) => void; /** Help that goes for every item, shown once above them. */ help?: string }): HTMLElement {
    const f = fieldAt(this.calc.fields, path) as ListField, items = valueAt(this.state, path) as unknown[], addId = `${idOf(path)}-add`;
    return el("div", { class: "list" }, o.help && this.help(o.help),
      items.map((_, i) => el("div", { class: "item", role: "group", "aria-label": o.title?.(i) ?? `${i + 1} of ${items.length}` },
        o.title && items.length > 1 && el("h2", {}, o.title(i)), o.item(`${path}.${i}`, i),
        items.length > f.min && el("p", { class: "remove" }, el("button", { type: "button", class: "small", "aria-label": `${o.remove} (${i + 1} of ${items.length})`, onclick: () => { items.splice(i, 1); o.onRemove?.(i); this.rebuild(addId); } }, o.remove)))),
      items.length < f.max && o.canAdd !== false && el("button", { type: "button", id: addId, class: "add", onclick: () => {
        const fresh = blankItem(f); o.onAdd?.(fresh); items.push(fresh);
        this.rebuild(idOf(`${path}.${items.length - 1}${o.focus ? `.${o.focus}` : ""}`));
      } }, o.add));
  }

  /** A button that changes the state and builds the form again. `focus` is the path of the input to go to. */
  button(text: string, act: () => void, focus?: string, small = false): HTMLElement {
    return el("p", {}, el("button", { type: "button", class: small ? "small" : "", onclick: () => { act(); this.rebuild(focus && idOf(focus)); } }, text));
  }
  /** A part of the form that starts closed. */
  more(title: string, ...kids: (Node | null)[]): HTMLElement {
    return el("details", { open: this.open.has(title), "data-part": title }, el("summary", {}, title), el("div", { class: "details-body" }, kids));
  }
  /** A line of help from the design's own text. */
  help = (text: string): HTMLElement => el("p", { class: "help small muted" }, text);
  /** A set of fields that belong together, marked off from the rest. */
  group = (...kids: Node[]): HTMLElement => el("div", { class: "item" }, kids);
  /** Two or more fields side by side where there is room. */
  pair = (...kids: Node[]): HTMLElement => el("div", { class: "pair" }, kids);
}

/* ---------- The answer ---------- */

const cellNode = (c: TableBlock["rows"][number][number]) => (typeof c === "string" ? [c] : [c.text, el("div", { class: "cell-bar", "aria-hidden": "true" }, c.bar > 0 && el("i", { style: `width:${(100 * c.bar).toFixed(2)}%` }))]);
function block(b: Block, charts: Chart[]): HTMLElement {
  if (b.kind === "p") return el("p", { class: b.small ? "small" : undefined }, b.text);
  if (b.kind === "h") return el("h3", {}, b.text);
  if (b.kind === "table") {
    const cls = (i: number) => (b.numeric?.includes(i) ? "num" : undefined);
    return el("div", { class: "table-scroll" }, el("table", {}, el("thead", {}, el("tr", {}, b.head.map((h, i) => el("th", { scope: "col", class: cls(i) }, h)))),
      el("tbody", {}, b.rows.map((r, j) => el("tr", { class: j === b.own ? "own" : undefined }, r.map((c, i) => (i ? el("td", { class: cls(i) }, cellNode(c)) : el("th", { scope: "row", class: cls(i) }, cellNode(c), j === b.own && " ◂"))))))));
  }
  const c = chart(b); charts.push(c);
  return c.node;
}

/** Sentences as numbered steps, with any tables or pictures between them. */
function workingNodes(steps: Answer["working"], charts: Chart[]): HTMLElement[] {
  const out: HTMLElement[] = []; let list: HTMLOListElement | null = null, n = 0;
  for (const s of steps) {
    if (typeof s !== "string") { out.push(block(s, charts)); list = null; continue; }
    if (!list) out.push((list = el("ol", { start: n + 1 })));
    list.append(el("li", {}, s)); n++;
  }
  return out;
}

/** Starts a calculator in `root`, reading its state from the page address. */
export function mountCalculator(root: HTMLElement, calc: Calculator) {
  const text = calculatorText(calc.id), examples = examplesOf(calc.id), fields = calc.fields;
  const check = (s: State) => { calc.fix?.(s); return calc.check?.(s) ?? {}; };
  const query = new URLSearchParams(location.search);
  let state = decode(fields, location.search, check), skip = query.get("g") === "0", seen = false, slider = 50;
  let guess: { x: number; key: string } | null = null, kit: FormKit, charts: Chart[] = [], workCharts: Chart[] = [];
  const open = new Set<string>(), key = () => queryText(encode(fields, state));

  const note = el("div", { class: "example-note", role: "note", hidden: true });
  const form = el("div", {});
  const out = el("section", { class: "answer", id: "answer", tabindex: "-1", "aria-live": "polite", "aria-label": "Answer" });
  const working = el("div", { class: "details-body" });
  const section = (title: string, ...kids: (Node | string)[]) => el("details", {}, el("summary", {}, title), el("div", { class: "details-body" }, kids));
  const items = (list: string[]) => el("ul", {}, list.map((x) => el("li", {}, x)));
  const workBox = el("details", { ontoggle: () => workCharts.forEach((c) => c.draw()) }, el("summary", {}, "See the working"), working);

  root.replaceChildren(
    el("div", { class: "calc" },
      el("section", { "aria-label": "Your numbers" }, note, form,
        el("p", { class: "small muted sans after-form" }, "The starting numbers are made up. Change them to yours. ", el("button", { type: "button", class: "link", onclick: () => load(null) }, "Back to the example"))),
      out),
    el("div", { class: "after" }, workBox,
      section("What this assumes", items(text.assumes)),
      section("When this would mislead you", items(text.misleads)),
      section("A different question needs a different method", el("ul", {}, text.related.map((r) => el("li", {}, `${r.label}${r.label.endsWith("?") ? "" : ":"} `, r.ids.flatMap((id, i) => [i ? "; " : null, el("a", { href: calcHref(id) }, calculatorText(id).name)]))))),
      section("Examples to try", el("div", { class: "examples" }, examples.map((e) => el("button", { type: "button", onclick: () => load(e) }, e.title))))));

  const matching = (): Example | undefined => examples.find((e) => queryText(encode(fields, withPatch(fields, e.state))) === key());

  function load(e: Example | null) {
    state = e ? withPatch(fields, e.state) : defaults(fields); calc.fix?.(state);
    guess = null; seen = false; slider = 50;
    form.replaceChildren(); build();
    const h = document.querySelector<HTMLElement>("h1"); scrollTo(0, 0);
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  function build(focus?: string) {
    open.clear(); for (const d of form.querySelectorAll<HTMLElement>("details[open][data-part]")) open.add(d.dataset.part!);
    calc.fix?.(state);
    kit = new FormKit(calc, state, open, update, build);
    form.replaceChildren(...calc.form(state, kit).filter((x): x is Node => !!x));
    update();
    if (focus) document.getElementById(focus)?.focus();
  }
  function update() {
    kit.refresh();
    const all = { ...calc.check?.(state), ...problems(fields, state) };
    let ok = true;
    for (const [path, e] of kit.mounted) {
      const p = all[path] ?? "";
      if (p) ok = false;
      if (e.textContent !== p) e.textContent = p;
      for (const x of form.querySelectorAll(`[aria-describedby~="${e.id}"]`)) if (p) x.setAttribute("aria-invalid", "true"); else x.removeAttribute("aria-invalid");
    }
    const example = ok ? matching() : undefined;
    note.hidden = !example?.note; note.textContent = example?.note ?? "";
    out.classList.toggle("stale", !ok); out.querySelector(".fix")?.remove();
    if (!ok) { out.prepend(el("p", { class: "fix" }, "Fix the marked number to see the answer.")); return; }
    address();
    const a = calc.results(state);
    if (!a.none && a.guess && !seen && !skip && example?.guess !== false) ask(a, a.guess);
    else show(a);
  }
  function address() {
    const pairs = encode(fields, state); if (skip) pairs.push(["g", "0"]);
    history.replaceState(null, "", location.pathname + queryText(pairs) + location.hash);
  }
  // The guess comes before the answer, and can be skipped for the rest of the visit.
  function ask(a: Answer, g: NonNullable<Answer["guess"]>) {
    const o = el("output", { for: "guess" }, `${slider}%`);
    charts = []; workCharts = [];
    const done = () => { seen = true; update(); out.focus(); };
    out.replaceChildren(el("div", { class: "guess" }, a.say && el("p", { class: "say" }, a.say), g.lead && el("p", { class: "say" }, g.lead), el("h2", {}, el("label", { for: "guess" }, g.ask)), o,
      el("input", { type: "range", id: "guess", min: "0", max: "100", value: String(slider), oninput: (e) => { slider = Number((e.target as HTMLInputElement).value); o.textContent = `${slider}%`; } }),
      el("div", { class: "row" }, el("button", { type: "button", class: "primary", onclick: () => { guess = { x: slider, key: key() }; done(); } }, "Show me the answer"),
        el("button", { type: "button", onclick: () => { skip = true; carrySkip(); done(); } }, "Skip the guessing"))));
    working.replaceChildren(el("p", {}, "Shown once you've seen the answer."));
  }
  function show(a: Answer) {
    seen = true; charts = []; workCharts = [];
    if (a.none) { out.replaceChildren(el("p", {}, a.none)); working.replaceChildren(el("p", {}, a.none)); return; }
    const u = a.unsure;
    out.replaceChildren(...[
      a.say && el("p", { class: "say" }, a.say), a.big && el("p", { class: a.big.length > 28 ? "big long" : "big" }, a.big),
      ...a.lines.map((t) => el("p", {}, t)),
      u && el("p", {}, u.sentence ?? `Because you're not sure of ${u.inputs > 1 ? "some numbers" : "one number"}, it could be anywhere from ${u.lo} to ${u.hi}.`),
      ...a.blocks.map((b) => block(b, charts)),
      ...(u?.bars.length ? [el("h3", {}, "Which number is most worth finding out?"), block({ kind: "bars", rows: u.bars, max: u.max }, charts), el("p", { class: "bars-note" }, "The widest bar is the number most worth pinning down.")] : []),
      a.guess && el("p", { class: "guessed" }, guess?.key === key() && el("b", {}, `You guessed ${guess.x}%. `), a.guess.trap),
      el("p", { class: "small muted sans assumption" }, a.assumption ?? text.assumption),
    ].filter((x): x is HTMLElement => !!x));
    working.replaceChildren(...workingNodes(a.working, workCharts));
    charts.forEach((c) => c.draw());
    if (workBox.open) workCharts.forEach((c) => c.draw());
  }

  if (skip) carrySkip();
  build();
  let width = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; for (const c of [...charts, ...workCharts]) c.draw(); } });
  document.fonts?.ready.then(() => charts.forEach((c) => c.draw()));
}

