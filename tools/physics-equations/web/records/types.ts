// The shape of the records: quantities, constants, entries (one per version of an equation) and families of versions.

export type UnitChoice = string | { label: string; factor: number; note: string };

export type RefValue = { label: string; value: number; unit: string; ref: string; where: string };

export type Quantity = {
  id: string;
  name: string;
  symbol: string; // the usual symbol, in the formula language
  si: string; // SI unit as a unit expression; "" for a pure number
  units: UnitChoice[]; // choices offered for input and output, SI first
  plain: string; // what it is, in plain words
  aka: string[]; // other names
  otherSymbols: string[]; // other symbols, each with where it is used
  refValues: RefValue[];
};

export type Constant = {
  id: string; // also its symbol in formulas
  name: string;
  value: number;
  unit: string;
  exact: boolean;
  uncertainty?: string;
  printed?: string; // the value as the source prints it, where the number alone would lose a final zero
  ref: string;
  where: string;
};

export type SymbolUse = {
  q: string; // quantity id
  meaning: string; // what this symbol means in this equation
  show?: string; // how to print it in the symbol table, e.g. "vec(p)"
  unit?: string; // unit first offered for input, when not the SI unit
  min?: number;
  max?: number;
  exclusiveMin?: boolean;
  exclusiveMax?: boolean;
  warnBelow?: { value: number; text: string }; // SI value below which the formula stops holding, and what to say then
  whole?: "any" | "odd"; // counts something: only whole numbers, or only odd ones, have a meaning here
  noSolve?: string; // why this symbol cannot be the unknown
};

export type Example = {
  title: string;
  where: string;
  given: Record<string, [number, string]>;
  constants?: Record<string, number>; // rounded values the source used
  find: string;
  answer: [number, string];
  sig: number;
  note?: string;
};

export type Simplification = {
  title: string;
  text: string;
  set: Record<string, [number, string]>;
  result?: string; // the simpler formula it leads to
  ref: string;
  where: string;
};

export type Entry = {
  id: string;
  name: string;
  aka: string[];
  kind: "definition" | "law" | "derived";
  form: "calculable" | "statement";
  subject: string; // subject id (subjects.ts)
  topic: string; // topic id within the subject
  level: 1 | 2 | 3 | 4;
  formula: string; // as the source prints it
  calc?: { formula: string; note: string }; // the form the calculator uses, when the printed form is a vector equation
  expand?: Record<string, { entry: string; rename: Record<string, string> }>; // symbols defined by another entry
  stable?: string; // an algebraically equal form that keeps precision; used only for the arithmetic
  statement: string;
  observed?: { text: string; refs: { ref: string; where: string }[] }; // whether what it says has been seen in nature, when a reader could think it has
  symbols: Record<string, SymbolUse>;
  constants: string[];
  assumptions: string[];
  from: { id: string; how: string }[];
  approxOf?: ApproxOf; // its general form, when this entry is an approximation
  derivation?: string;
  solved?: { entry: string; when: string }[]; // for statement-only entries: their standard solved cases
  family?: string;
  simplifications?: Simplification[];
  example?: Example;
  source: { ref: string; section: string; eq: string; url: string };
  empirical?: { ref: string; where: string; text: string }; // a law that a source says was found from measurements (empirical.ts)
  checks?: Checks; // checks made by a person or an independent reader; the calculated ones run by themselves
};

/** An approximation's link to its general form: the condition under which the general form becomes this entry. */
export type ApproxOf = { id: string; when: string; ref: string; where: string };

/** Each absent part is shown as "Not yet checked". */
export type Checks = {
  reread?: { by: string; date: string };
  // A second, independent source states the same equation. `name` is what the pages call it, `note` says how it puts the equation
  // differently, and `also` what another book, which has only part of it, says.
  second?: { ref: string; name: string; where: string; date: string; note?: string; also?: { ref: string; name: string; text: string } };
};

export type Family = {
  id: string;
  name: string;
  versions: { entry: string; label: string }[];
  map: Record<string, Record<string, string>>; // per fuller version: simple symbol -> its symbol
  compare: { x: string; y: string; fixed: Record<string, [number, string]>; xUnit: string; xValues: number[] };
  ignores: string[];
  limit: string; // what the source shows about the fuller version becoming the simple one
  approach: { values: number[]; within: number }; // SI values of compare.x going towards the limit, for the limit check
  ref: string;
  where: string;
};
