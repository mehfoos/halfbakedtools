import assert from "node:assert/strict";
import { test } from "node:test";
import { CONSTANTS, ENTRIES, QUANTITIES } from "./records.ts";
import { analyse, dimKey, dimTeX, isPlain, sameDimension } from "./dimensions.ts";
import { dimEq } from "./dim.ts";

const Q = Object.fromEntries(QUANTITIES.map((q) => [q.id, q])), C = Object.fromEntries(CONSTANTS.map((c) => [c.id, c]));
const entry = (id: string) => ENTRIES.find((e) => e.id === id)!;

test("every equation has dimensions that agree, side to side and term to term", () => {
  for (const e of ENTRIES) {
    const a = analyse(e, Q, C);
    for (const t of a.terms) assert.ok(dimEq(t.dim, a.both), `${e.id}: a term differs`);
  }
});
test("torque and kinetic energy share dimensions, written mass first", () => {
  const a = analyse(entry("torque"), Q, C).both;
  assert.equal(dimTeX(a), "\\mathrm{M}\\,\\mathrm{L}^{2}\\,\\mathrm{T}^{-2}");
  assert.equal(dimKey(a), dimKey(analyse(entry("kinetic-energy"), Q, C).both));
  const names = sameDimension(a, QUANTITIES).map((q) => q.id);
  assert.ok(names.includes("torque") && names.includes("energy"), names.join());
  assert.ok(isPlain(analyse(entry("snells-law"), Q, C).both));
});
