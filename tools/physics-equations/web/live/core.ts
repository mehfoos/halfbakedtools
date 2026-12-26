// What an adjustable drawing is. It is drawn from the values of an equation's own symbols, so the page's calculator and the drawing can
// share them (live-page.ts). Each value is held in the unit its slider shows. The parts it is drawn with are those of the other drawings.
import { withUnit } from "../format.ts";
import type { P } from "./parts.ts";

/** Values by symbol, each in the unit of its slider. */
export type Values = Record<string, number>;
export type Control = {
  s: string; // the symbol, as in the equation's record
  name: string;
  unit: string; min: number; max: number; step: number; start: number;
  more?: boolean; // kept under "More to change"
  gap?: number; // values nearer to zero than this are left out, such as a focal length of 0
  whole?: boolean; // only whole numbers make sense, such as the number of a bright line
  marks?: [string, number][]; // values to jump to; each is a common value of the quantity's own record
};
/** A question to answer before looking: press it, and the drawing goes from one set of values to another. */
export type Guess = { ask: string; from: Values; to: Values; tell: string };
export type Live = {
  id: string; entries: string[]; title: string; w: number; h: number;
  caption: string;
  controls: Control[];
  /** What the drawing itself gives for the symbol that has no slider, for each equation: tested against the calculator over all sliders.
   *  NaN where there is no answer. In `unit`, or in SI units if there is none. */
  finds: Record<string, (v: Values) => number>;
  /** t: seconds of play. kept: earlier values that the reader kept, to be drawn faintly beside the present ones. */
  draw: (v: Values, t: number, kept?: Values) => string;
  /** One or two sentences on what these values do. */
  says: (v: Values) => string;
  moves?: boolean; // has something to play
  still?: number; // the moment shown before Play is pressed
  runs?: string; // Play moves this symbol's own slider, one second a second
  keeps?: boolean; // can draw kept values
  unit?: string; // for the answer, where the calculator's own unit would not suit the drawing
  handle?: { at: (v: Values) => P; drag: (x: number, y: number, v: Values) => Values };
  beyond?: string[]; // equations whose source's worked example lies outside the sliders
  every?: boolean; // the page prints all answers of the equation, not only the first
  guesses: Guess[];
};

export const startOf = (l: Live): Values => Object.fromEntries(l.controls.map((c) => [c.s, c.start]));
/** Values too near to zero are moved to the edge of the gap. */
export const clear = (c: Control, x: number): number => (c.gap && Math.abs(x) < c.gap ? (x < 0 ? -c.gap : c.gap) : x);
/** The nearest value that the slider can hold. */
export function fit(c: Control, x: number): number {
  const y = clear(c, Math.min(c.max, Math.max(c.min, x)));
  return Number((c.min + Math.round((y - c.min) / c.step) * c.step).toPrecision(12));
}
export const holds = (c: Control, x: number): boolean => x >= c.min - 1e-9 * Math.abs(c.min) && x <= c.max + 1e-9 * Math.abs(c.max) && !(c.gap && Math.abs(x) < c.gap * (1 - 1e-9)) && (!c.whole || Math.abs(x - Math.round(x)) < 1e-9);
/** A value with its unit; long numbers in groups of three digits. */
export const say = (x: number, unit = "", sig = 3): string => withUnit(x, unit, sig).replace(/^−?\d{5,}/, (s) => s.replace(/\B(?=(\d{3})+$)/g, "\u202f"));
