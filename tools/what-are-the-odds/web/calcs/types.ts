// What a calculator module exports, and the plain data its answer is made of. ui.ts and charts.ts draw that data.
import type { FormKit } from "../ui.ts";
import type { Fields, Problems, State } from "../state.ts";

export interface Calculator<V = unknown> {
  id: string;
  /** FIELDS.<id> from fields.ts. */
  fields: Fields;
  /** Puts a state right before it is used, for example keeping two lists the same length. May change `state`. */
  fix?(state: State): void;
  /** Checks between fields ("no more than the total"), by path. Single values are checked from `fields` already. */
  check?(state: State): Problems;
  /** Every number of the answer, from calc.ts. No DOM, no text. Only called with a valid state. */
  compute(state: State): V;
  /** The answer as plain data. No DOM. Only called with a valid state. */
  results(state: State): Answer;
  /** The form. The only part that touches the page. */
  form(state: State, kit: FormKit): (Node | null)[];
}

export interface Answer {
  /** Set when there is no answer to give: this sentence is shown instead of everything else. */
  none?: string;
  /** Line 1, above the big figure. */
  say?: string;
  big?: string;
  /** Sentences straight after the big figure; the "Because you're not sure" sentence follows them. */
  lines: string[];
  unsure?: UnsureReport;
  /** The rest of the answer, in order. */
  blocks: Block[];
  /** "See the working": sentences become numbered steps, blocks are drawn between them. */
  working: (string | Block)[];
  /** Shown under the answer in place of the calculator's own assumption line, for a mode in which that line isn't true. */
  assumption?: string;
  /** null: no guess is asked for. `lead` says what is being guessed when `say` doesn't; it is shown under `say`. */
  guess: { ask: string; trap: string; lead?: string } | null;
}

/** Made by unsureReport() in unsure.ts. */
export interface UnsureReport { /** Shown instead of "Because you're not sure of ..., it could be anywhere from ...". */ sentence?: string; inputs: number; lo: string; hi: string; bars: { label: string; from: number; to: number; text: string }[]; max: number }

export type Cell = string | { text: string; /** 0 to 1: a bar under the text. */ bar: number };
export type Axis = "pct" | "num";

export interface BarRow {
  label: string; text: string;
  /** The bar runs from `from` (0 when left out) to `to`, on a scale from 0 to the block's `max`. */
  from?: number; to: number;
  /** A tick on the bar, such as what was seen; `markText` names it. */
  mark?: number; markText?: string;
  /** Makes this row stand out (bold, with "◂"): the visitor's own case. */
  own?: boolean;
}
export interface BarsBlock { kind: "bars"; rows: BarRow[]; max: number; /** Draws a scale under the bars. */ axis?: Axis }
/** Made by distribution() in dist.ts. */
export interface DistBlock { kind: "dist"; points: [count: number, chance: number][]; /** Too many counts for separate bars. */ area: boolean; ask: [number, number] | null; xLabel: string; /** Whether 0 or 100% at a count is really that. */ exact: (count: number) => boolean; caption: string; text: string }
export interface LineBlock {
  kind: "line"; points: [x: number, chance: number][]; xMax: number; axis: Axis; xLabel: string; yLabel: string;
  band?: [x: number, lo: number, hi: number][];
  mark?: { x: number; y: number; text: string };
  /** What the chart says, with its numbers, for people who can't see it. */
  text: string;
  /** Shown under the chart while pointing at it. */
  tip?: (x: number) => string;
}
export interface DensityBlock { kind: "density"; points: [x: number, height: number][]; /** Where the scale starts; 0 when left out. */ xMin?: number; xMax: number; axis: Axis; xLabel: string; range: [number, number]; seen: { x: number; text: string }; text: string; tip?: (x: number) => string }
export type DotShape = "yes-seen" | "no-seen" | "yes-missed" | "no-missed";
export interface DotsBlock { kind: "dots"; groups: { shape: DotShape; n: number; label: string }[] }
export interface TableBlock { kind: "table"; head: string[]; rows: Cell[][]; /** Columns (from 0) that hold numbers. */ numeric?: number[]; /** The visitor's own row. */ own?: number }
export type ChartBlock = BarsBlock | DistBlock | LineBlock | DensityBlock | DotsBlock;
export type Block = { kind: "p"; text: string; small?: boolean } | { kind: "h"; text: string } | TableBlock | ChartBlock;
