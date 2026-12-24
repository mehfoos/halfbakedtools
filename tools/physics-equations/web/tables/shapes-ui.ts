// One shape as a small calculator: its drawing, a field for each size, and the results. Used on the shapes page (drawn
// at build time) and in the look-up window (drawn in the browser), so the formulas arrive as a function that draws them.
import { fromSIValue, labelOfUnit, toSIValue } from "../model.ts";
import { esc, numText, parseNum, plainNum } from "../format.ts";
import { SECTION_UNIT, SHAPES, problem, work } from "./shapes.ts";
import type { Result, Shape } from "./shapes.ts";

export const LENGTHS = ["mm", "cm", "m"];
export const MASSES = ["kg", "g"];
export const shapeById = (id: string): Shape => SHAPES.flatMap((g) => g.shapes).find((s) => s.id === id)!;
const isBody = (s: Shape): boolean => s.sizes.some((z) => z.mass);

export const symbolText = (s: string): string => `<i>${esc(s).replace(/_(\w+)/, "</i><sub>$1</sub><i>")}</i>`.replace("<i></i>", "");
/** The unit a result is given in: the unit chosen for the lengths, to the power it needs. */
export const resultUnit = (r: Result, length: string): string => (r.kind === "inertia" ? "kg*m^2" : `${length}^${SECTION_UNIT[r.kind]}`);

/** `tex` draws a formula. `use` is the kind of result the calculator asks for; its results get a button. */
export function shapeHtml(s: Shape, tex: (formula: string) => string, use = ""): string {
  const unit = (list: string[], on: string, data: string, label: string): string => `<label>${label} <select ${data}>${list.map((u) => `<option value="${u}"${u === on ? " selected" : ""}>${esc(labelOfUnit(u))}</option>`).join("")}</select></label>`;
  return `<div class="sh" data-shape="${s.id}">
    <svg class="sh-art" viewBox="0 0 160 120" role="img" aria-label="Drawing of the shape: ${esc(s.name.toLowerCase())}">${s.art}</svg>
    <div class="sh-in">
      ${s.axis ? `<p class="sh-about">Axis: ${esc(s.axis)}.</p>` : ""}
      ${s.sizes.map((z) => `<label class="sh-size-in"><span>${symbolText(z.s)} ${esc(z.name)}</span><input type="text" inputmode="decimal" autocomplete="off" placeholder="number" data-size="${z.s}"></label>`).join("")}
      <p class="sh-units">${unit(LENGTHS, isBody(s) ? "m" : "mm", "data-length", "Lengths in")}${isBody(s) ? unit(MASSES, "kg", "data-mass", "Mass in") : ""}</p>
    </div>
    <div class="sh-out">
      ${s.results.map((r, i) => `<div class="sh-res"><span class="sh-name">${esc(r.name)}</span><span class="sh-formula">${tex(r.show ?? r.f)}</span><span class="sh-val" data-result="${i}">&nbsp;</span>${r.kind === use ? `<button type="button" class="small" data-take="${i}" disabled>Use this value</button>` : ""}</div>`).join("")}
      <p class="sh-problem" data-problem aria-live="polite"></p>
      ${s.note ? `<p class="sh-about">${esc(s.note)}</p>` : ""}
    </div>
  </div>`;
}

export type Taken = { value: string; unit: string; sizes: string };
/** Makes one shape work. `take` is called with the result whose button is pressed. */
export function wireShape(root: HTMLElement, take?: (r: Result, t: Taken) => void): void {
  const s = shapeById(root.dataset.shape!);
  const field = (z: string): HTMLInputElement => root.querySelector<HTMLInputElement>(`[data-size="${z}"]`)!;
  const choice = (name: string, other: string): string => root.querySelector<HTMLSelectElement>(`[data-${name}]`)?.value ?? other;
  let got: number[] | undefined;
  const run = (): void => {
    const length = choice("length", "m"), mass = choice("mass", "kg");
    const raw = s.sizes.map((z) => field(z.s).value.trim());
    const v = Object.fromEntries(s.sizes.map((z, i) => [z.s, toSIValue(parseNum(raw[i]), z.mass ? mass : length)]));
    const wrong = raw.some((x) => x === "") ? "" : s.sizes.some((z) => Number.isNaN(v[z.s])) ? "One of these is not a number the calculator can read. Write it like 1200, 0.05 or 6.37e6." : problem(s, v);
    got = raw.some((x) => x === "") || wrong ? undefined : work(s, v);
    root.querySelector("[data-problem]")!.textContent = wrong;
    s.results.forEach((r, i) => {
      const u = resultUnit(r, length);
      root.querySelector(`[data-result="${i}"]`)!.textContent = got ? `= ${numText(fromSIValue(got[i], u), 5)} ${labelOfUnit(u)}` : "\u00a0";
      const b = root.querySelector<HTMLButtonElement>(`[data-take="${i}"]`);
      if (b) b.disabled = !got;
    });
  };
  root.addEventListener("input", run);
  root.addEventListener("click", (ev) => {
    const b = (ev.target as Element).closest<HTMLElement>("[data-take]");
    if (!b || !got || !take) return;
    const r = s.results[Number(b.dataset.take)], length = choice("length", "m"), unit = resultUnit(r, length);
    const sizes = s.sizes.map((z) => `${symbolText(z.s)} = ${esc(field(z.s).value.trim())} ${esc(labelOfUnit(z.mass ? choice("mass", "kg") : length))}`).join(", ");
    take(r, { value: plainNum(Number(fromSIValue(got[Number(b.dataset.take)], unit).toPrecision(8))), unit, sizes });
  });
  run();
}
