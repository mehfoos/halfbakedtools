// Brings an adjustable drawing to life. The drawing and the calculator on the page hold the same values: a slider fills in the calculator,
// and numbers typed there move the drawing when it can show them. Nothing moves by itself until the reader presses Play or a question.
import { CALCULATORS, compute, defaultState, variablesOf } from "./calculator.ts";
import type { Shared } from "./calculator.ts";
import { fromSIValue, toSIValue } from "./model.ts";
import { esc, plainNum, plainSym } from "./format.ts";
import { clear, fit, holds, say, startOf, type Control, type Guess, type Live, type Values } from "./live/core.ts";

const SVG = "http://www.w3.org/2000/svg", calm = matchMedia("(prefers-reduced-motion: reduce)");

function mount(root: HTMLElement, l: Live, calc: Shared): void {
  const { d, e } = calc, $ = <T extends Element = HTMLElement>(q: string): T => root.querySelector<T>(q)!;
  const svg = $<SVGSVGElement>("svg"), stage = $<SVGGElement>(".pp-stage"), play = root.querySelector<HTMLButtonElement>("[data-play]"), keep = root.querySelector<HTMLButtonElement>("[data-keep]");
  const find = defaultState(d, { ...e, example: undefined }).unknown; // what the formula gives as it is written
  const result = find in startOf(l) ? variablesOf(d, e).find((s) => !(s in startOf(l)))! : find;
  let v = startOf(l), kept: Values | undefined, t = l.still ?? 0, playing = false, frame = 0, before = 0, touched = false, speaking = 0;
  let slide: { g: Guess; at: number } | undefined; // on the way from one set of values to another, for a question

  const si = (): Record<string, number> => Object.fromEntries(l.controls.map((c) => [c.s, toSIValue(v[c.s], c.unit)]));
  let fresh = true; // not played since these values came in
  let usual = 0; // the size of the first answer: a millionth of a millionth of it is rounding, and shown as 0
  /** The answer, always worked out by the calculator's own engine. */
  function answer(): string {
    const st = defaultState(d, e), unit = l.unit ?? calc.st.units[result];
    st.unknown = result;
    for (const [s, x] of Object.entries(si())) { st.values[s] = plainNum(x); st.units[s] = d.quantities[e.symbols[s].q].si; }
    const roots = compute(d, e, st).res?.roots ?? [];
    if (!roots.length || !Number.isFinite(l.finds[e.id](v))) return ": no answer";
    usual ||= Math.abs(roots[0].value);
    return ` = ${(l.every ? roots : roots.slice(0, 1)).map(({ value: x }) => say(fromSIValue(Math.abs(x) < usual * 1e-12 ? 0 : x, unit), unit)).join(" or ")}`;
  }
  $("[data-answer]").innerHTML = `<span>${document.querySelector(`[data-calc="${e.id}"] [data-sym="${result}"]`)!.innerHTML}</span><output></output> <small>${esc(e.symbols[result].meaning.split(":")[0])}</small>`;
  const grip = l.handle && document.createElementNS(SVG, "g");
  if (grip) { grip.setAttribute("class", "pp-grip"); grip.innerHTML = `<circle r="24" class="pp-reach"/><circle r="9"/>`; svg.append(grip); }

  function show(): void {
    stage.innerHTML = l.draw(v, t, kept);
    if (grip) { const [x, y] = l.handle!.at(v); grip.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`); }
  }
  /** Everything that depends on the values. */
  function update(): void {
    show();
    for (const c of l.controls) {
      const input = root.querySelector<HTMLInputElement>(`[data-slide="${c.s}"]`);
      if (!input) continue;
      const now = say(v[c.s], c.unit, 4);
      input.value = String(v[c.s]);
      input.setAttribute("aria-valuetext", now);
      $(`[data-now="${c.s}"]`).textContent = now;
    }
    $("[data-answer] > output").textContent = answer();
    $("[data-says]").textContent = l.says(v);
    clearTimeout(speaking);
    speaking = window.setTimeout(() => svg.setAttribute("aria-label", `${l.title}. ${l.says(v)}`), 400);
  }
  let sending = 0;
  /** Fills in the calculator, at most once a frame. */
  function send(): void {
    touched = true;
    $("[data-apart]").hidden = true;
    sending ||= requestAnimationFrame(() => { sending = 0; calc.fill(result, si()); });
  }
  // Only a value that changed is rounded to a step of its slider: 1.62 for the Moon stays as it is.
  const set = (next: Values): void => { slide = undefined; tell(); v = Object.fromEntries(l.controls.map((c) => [c.s, next[c.s] === v[c.s] ? v[c.s] : fit(c, next[c.s])])); update(); send(); };

  function tick(now: number): void {
    const dt = Math.min(Math.max(0, now - before), 100) / 1000; // the first frame may carry a time from just before the press
    before = now;
    if (slide) {
      const u = Math.min(1, Math.max(0, now - slide.at) / 900), q = u * u * (3 - 2 * u), { g } = slide, { from, to } = g;
      v = Object.fromEntries(l.controls.map((c) => [c.s, u === 1 ? to[c.s] : c.whole ? from[c.s] : clear(c, from[c.s] + (to[c.s] - from[c.s]) * q)]));
      if (u === 1) slide = undefined;
      update();
      if (!slide) { send(); tell(g); }
    }
    if (playing) {
      t += dt;
      const run = l.controls.find((c) => c.s === l.runs);
      if (run) { v = { ...v, [run.s]: v[run.s] >= run.max ? run.min : Math.min(run.max, v[run.s] + dt) }; update(); } else show();
    }
    frame = playing || slide ? requestAnimationFrame(tick) : 0;
  }
  const go = (): void => { if (!frame) { before = performance.now(); frame = requestAnimationFrame(tick); } };
  function setPlaying(on: boolean): void {
    if (playing && !on && l.runs) send();
    if (on && fresh && !l.runs) t = 0; // from the beginning, not from the moment shown before
    if (on) { fresh = false; if (l.runs) tell(); }
    playing = on;
    if (play) play.textContent = on ? "Pause" : "Play";
    if (on) go();
  }
  function setKept(k: Values | undefined): void {
    kept = k;
    if (keep) keep.textContent = k ? "Remove the dotted one" : "Keep this one to compare";
  }
  const tell = (g?: Guess): void => { $("[data-tell]").textContent = g ? g.tell : ""; };

  root.addEventListener("input", (ev) => {
    const s = (ev.target as HTMLInputElement).dataset.slide;
    if (!s) return;
    set({ ...v, [s]: Number((ev.target as HTMLInputElement).value) });
  });
  root.addEventListener("click", (ev) => {
    const b = (ev.target as Element).closest("button"), k = b?.dataset;
    if (!k) return;
    if (k.play !== undefined) setPlaying(!playing);
    else if (k.keep !== undefined) { setKept(kept ? undefined : { ...v }); show(); }
    else if (k.restart !== undefined) { setPlaying(false); fresh = true; setKept(undefined); tell(); t = l.still ?? 0; set(startOf(l)); }
    else if (k.jump !== undefined) { slide = undefined; tell(); v = { ...v, [k.jump]: Number(k.to) }; update(); send(); }
    else if (k.guess !== undefined) {
      const g = l.guesses[Number(k.guess)];
      tell();
      setKept(l.keeps ? { ...g.from } : undefined);
      if (l.runs) setPlaying(false);
      if (!playing) fresh = true;
      // A value that has to change sign over its gap jumps: a lens cannot pass through a focal length of 0.
      if (calm.matches || l.controls.some((c) => c.gap && g.from[c.s] * g.to[c.s] < 0)) { v = { ...g.to }; update(); send(); tell(g); } else { v = { ...g.from }; update(); slide = { g, at: performance.now() + 600 }; go(); }
      // On a phone the drawing may be above the window by now.
      if (svg.getBoundingClientRect().top < 0) svg.scrollIntoView({ block: "start", behavior: calm.matches ? "auto" : "smooth" });
    }
  });
  if (grip) {
    const move = (ev: PointerEvent): void => {
      const box = svg.getBoundingClientRect(), k = l.w / box.width;
      set(l.handle!.drag((ev.clientX - box.left) * k, (ev.clientY - box.top) * k, v));
    };
    grip.addEventListener("touchstart", (ev) => ev.preventDefault(), { passive: false }); // else a phone scrolls the page instead
    grip.addEventListener("pointerdown", (ev) => { grip.setPointerCapture(ev.pointerId); ev.preventDefault(); });
    grip.addEventListener("pointermove", (ev) => { if (grip.hasPointerCapture(ev.pointerId)) move(ev); });
  }

  /** Takes over what the calculator holds, when it has every value and the drawing can show them all. */
  function listen(own: boolean): void {
    if (own) return;
    const comp = calc.last(), note = $("[data-apart]");
    note.hidden = true;
    if (!comp?.res?.roots.length) return;
    const all = l.controls.map((c): [Control, number] => {
      if (c.s !== calc.st.unknown) return [c, fromSIValue(comp.env[c.s], c.unit)];
      const roots = comp.res!.roots.map((r) => fromSIValue(r.value, c.unit)); // of several answers, the one nearest to what is shown
      return [c, roots.sort((a, b) => Math.abs(a - v[c.s]) - Math.abs(b - v[c.s]))[0]];
    });
    const out = all.filter(([c, x]) => !holds(c, x));
    if (out.length) {
      note.textContent = `The calculator now holds other values than this drawing: it can show ${out.map(([c]) => (c.min === c.max ? `${plainSym(c.s)} only at ${say(c.min, c.unit, 6)}` : `${plainSym(c.s)} from ${say(c.min, c.unit)} to ${say(c.max, c.unit)}${c.whole ? " in whole numbers" : ""}`)).join(", ")}.`;
      note.hidden = false;
      return;
    }
    slide = undefined;
    tell();
    v = Object.fromEntries(all.map(([c, x]) => [c.s, x]));
    touched = true;
    update();
  }
  calc.heard.push(listen);
  listen(false);
  if (!touched) update();
}

/** The sets of live/index.ts, each loaded only by the pages that show one of its drawings. */
const LOAD: Record<string, () => Promise<Live[]>> = {
  motion: async () => (await import("./live/motion.ts")).MOTION,
  forces: async () => (await import("./live/forces.ts")).FORCES,
  turning: async () => (await import("./live/turning.ts")).TURNING,
  waves: async () => (await import("./live/waves.ts")).WAVES,
  flow: async () => (await import("./live/flow.ts")).FLOW,
  heat: async () => (await import("./live/heat.ts")).HEAT,
  electric: async () => (await import("./live/electric.ts")).ELECTRIC,
  magnet: async () => (await import("./live/magnet.ts")).MAGNET,
  light: async () => (await import("./live/light.ts")).LIGHT,
  optics: async () => (await import("./live/optics.ts")).OPTICS,
  spacetime: async () => (await import("./live/spacetime.ts")).SPACETIME,
  quantum: async () => (await import("./live/quantum.ts")).QUANTUM,
  structures: async () => (await import("./live/structures.ts")).STRUCTURES,
  space: async () => (await import("./live/space.ts")).SPACE,
  chemistry: async () => (await import("./live/chemistry.ts")).CHEMISTRY,
  body: async () => (await import("./live/body.ts")).BODY,
  transfer: async () => (await import("./live/transfer.ts")).TRANSFER,
  further: async () => (await import("./live/further.ts")).FURTHER,
  other: async () => (await import("./live/other.ts")).OTHER,
};
for (const root of document.querySelectorAll<HTMLElement>("[data-live]")) {
  const l = (await LOAD[root.dataset.set!]()).find((x) => x.id === root.dataset.live), calc = CALCULATORS.get(root.dataset.entry!);
  if (l && calc) mount(root, l, calc);
}
