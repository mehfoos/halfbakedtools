// Independent checks: what sources we did NOT use for a rating say about which of two fibres does better. They were
// written before the ratings were revised on 27 December 2026. If one fails, look again at the rating and its sources;
// don't edit the check to fit. Odour, sensitive skin and breaking down have none, because no spare source covers them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { FIBRE_IDS, WISHES, type FibreId } from "./data.ts";
import { rank, type Levels } from "./rank.ts";

const SCOTT = "S. Scott, RMIT University, Textile fibres: overview (lecture notes, woolwise.com)";
const COLORADO = "Colorado State University 4-H, Textile types supplement, 2025";
const NEBRASKA = "University of Nebraska Extension, Guide to textile shopping, EC65-436, 1965";
const COATS = "Coats, Know about textile fibres";
const COTTON_INC = "Cotton Incorporated, Fibers booklet, 2013, p. 19 (its density column)";

type Check = [better: FibreId, worse: FibreId, source: string];
const CHECKS: Record<string, Check[]> = {
  waterproof: [["polyester", "wool", SCOTT], ["nylon", "wool", SCOTT], ["acrylic", "wool", SCOTT], ["polyester", "cotton", SCOTT], ["polyester", "linen", SCOTT], ["nylon", "viscose", SCOTT], ["acrylic", "silk", SCOTT]],
  moisture: [["wool", "cotton", COATS], ["cotton", "nylon", COATS], ["silk", "nylon", COATS], ["linen", "acrylic", COATS], ["viscose", "polyester", COATS], ["nylon", "polyester", COATS]],
  warm: [["wool", "cotton", COLORADO], ["wool", "linen", COLORADO], ["wool", "viscose", COLORADO], ["polyester", "linen", COLORADO], ["nylon", "linen", COLORADO], ["acrylic", "linen", NEBRASKA], ["acrylic", "cotton", SCOTT]],
  breathable: [["cotton", "nylon", NEBRASKA], ["linen", "nylon", NEBRASKA]],
  light: [["nylon", "polyester", COTTON_INC], ["acrylic", "wool", COTTON_INC], ["silk", "cotton", COTTON_INC], ["wool", "linen", COTTON_INC], ["polyester", "viscose", COTTON_INC]],
  washing: [["polyester", "wool", COLORADO], ["cotton", "silk", COLORADO], ["linen", "wool", COLORADO], ["nylon", "silk", COLORADO], ["polyester", "viscose", NEBRASKA], ["nylon", "acrylic", SCOTT]],
  tumble: [["polyester", "acrylic", NEBRASKA], ["nylon", "acrylic", NEBRASKA]],
  wrinkling: [["polyester", "cotton", COLORADO], ["nylon", "cotton", COLORADO], ["wool", "cotton", COLORADO], ["wool", "silk", COLORADO], ["nylon", "silk", COLORADO], ["wool", "linen", NEBRASKA], ["polyester", "lyocell", SCOTT], ["polyester", "viscose", SCOTT], ["acrylic", "linen", NEBRASKA]],
  rubbing: [["nylon", "acrylic", SCOTT], ["nylon", "viscose", SCOTT], ["linen", "viscose", SCOTT], ["linen", "silk", SCOTT]],
  wet: [["cotton", "viscose", COLORADO], ["cotton", "silk", COLORADO], ["linen", "viscose", SCOTT], ["lyocell", "viscose", SCOTT]],
  fire: [["wool", "cotton", SCOTT], ["wool", "linen", SCOTT], ["wool", "viscose", SCOTT], ["wool", "acrylic", NEBRASKA], ["polyester", "cotton", COATS], ["nylon", "viscose", COATS]],
};

for (const [id, checks] of Object.entries(CHECKS)) {
  for (const [better, worse, source] of checks) {
    test(`${id}: ${better} is rated above ${worse} (${source})`, () => {
      const rate = WISHES.find((w) => w.id === id)!.rating, a = rate(better), b = rate(worse);
      assert.ok(a !== null && b !== null && a > b, `${better} ${a}, ${worse} ${b}`);
    });
  }
}

// Everyday situations with an answer most people would agree on, to test the ranking and not only the ratings.
const first = (levels: Levels) => rank(levels).ranked.filter((r) => r.place === 1).map((r) => r.fibre);
const place = (levels: Levels, f: FibreId) => rank(levels).ranked.find((r) => r.fibre === f)?.place ?? Infinity;

test("a rain jacket: a synthetic comes first, and wool and cotton come after every synthetic", () => {
  for (const levels of [{ waterproof: 1 }, { waterproof: 2 }, { waterproof: 3 }, { waterproof: 3, light: 2, rubbing: 1 }] as Levels[]) {
    assert.ok(first(levels).every((f) => ["polyester", "nylon", "acrylic"].includes(f)), JSON.stringify(levels));
    for (const s of ["polyester", "nylon", "acrylic"] as const) for (const n of ["wool", "cotton", "linen", "silk", "viscose", "lyocell"] as const) assert.ok(place(levels, s) < place(levels, n), `${JSON.stringify(levels)}: ${s}, ${n}`);
  }
});
test("no tie hides a measured difference: polyester keeps out more water than nylon and acrylic", () => {
  assert.deepEqual(first({ waterproof: 2 }), ["polyester"]);
});
test("a winter jumper: wool comes first", () => assert.deepEqual(first({ warm: 3, breathable: 1 }), ["wool"]));
test("a hot-weather shirt you can machine wash: cotton or linen comes first", () => {
  assert.ok(first({ breathable: 2, moisture: 2, washing: 2 }).every((f) => f === "cotton" || f === "linen"));
});
test("a hard-wearing bag: nylon comes first", () => assert.deepEqual(first({ rubbing: 3, light: 1 }), ["nylon"]));
test("a no-iron work shirt: polyester comes first", () => assert.deepEqual(first({ wrinkling: 3, washing: 2 }), ["polyester"]));
test("a compostable, plastic-free cloth: no synthetic is placed", () => {
  const { ranked } = rank({ plastic: 3, breakdown: 2 });
  assert.ok(ranked.length > 0 && ranked.every((r) => !["polyester", "nylon", "acrylic"].includes(r.fibre)));
});
test("fibres that tie are listed by name, so the list doesn't hint at an order", () => {
  for (const w of WISHES) {
    const { ranked } = rank({ [w.id]: 2 });
    for (let i = 1; i < ranked.length; i++) if (ranked[i].place === ranked[i - 1].place && ranked[i].known === ranked[i - 1].known) assert.ok(ranked[i - 1].fibre < ranked[i].fibre, `${w.id}: ${ranked[i - 1].fibre}, ${ranked[i].fibre}`);
  }
  assert.equal(FIBRE_IDS.length, 9);
});
