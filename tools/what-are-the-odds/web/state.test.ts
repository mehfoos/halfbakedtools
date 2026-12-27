import { test } from "node:test";
import assert from "node:assert/strict";
import { CALCULATORS, EXAMPLES, examplesOf } from "./content.ts";
import { FIELDS } from "./fields.ts";
import { decode, defaults, encode, frac, parseChance, problem, problems, queryText, rangeOf, setAt, typed, valueAt, withPatch, type Fields } from "./state.ts";

test("every calculator has fields, and its defaults are valid and need no query string", () => {
  assert.deepEqual(Object.keys(FIELDS).sort(), CALCULATORS.map((c) => c.id).sort());
  for (const [id, f] of Object.entries(FIELDS)) {
    assert.deepEqual(problems(f, defaults(f)), {}, id);
    assert.equal(queryText(encode(f, defaults(f))), "", id);
  }
});

test("every example is valid and comes back the same from its page address", () => {
  for (const e of EXAMPLES) {
    const f = FIELDS[e.calculator], s = withPatch(f, e.state), q = queryText(encode(f, s));
    assert.deepEqual(problems(f, s), {}, e.id);
    assert.deepEqual(decode(f, q), s, `${e.id}: ${q}`);
  }
});

test("each calculator's first example is its starting state (repeat's and set's only have their own name), and no two examples are the same", () => {
  for (const c of CALCULATORS) {
    const all = examplesOf(c.id), q = all.map((e) => queryText(encode(FIELDS[c.id], withPatch(FIELDS[c.id], e.state))));
    assert.equal(q[0], ({ repeat: "?name=A+failure", set: "?thing=toys" })[c.id] ?? "", c.id);
    assert.equal(new Set(q).size, q.length, c.id);
  }
});

test("chances keep their unit and range", () => {
  const f: Fields = { p: { type: "chance", default: "1%", unsure: true } };
  for (const [text, q, v, lo, hi] of [["2%", "?p=2", 0.02, 0.02, 0.02], ["1 in 200", "?p=1in200", 0.005, 0.005, 0.005], ["2% (1 to 5)", "?p=2~1~5", 0.02, 0.01, 0.05], ["1 in 100 (50 to 200)", "?p=1in100~50~200", 0.01, 0.005, 0.02]] as const) {
    const s = withPatch(f, { p: text });
    assert.equal(queryText(encode(f, s)), q);
    const back = decode(f, q).p;
    assert.deepEqual(back, s.p);
    assert.equal(frac(back), v); assert.deepEqual(rangeOf(back), [lo, hi]);
  }
  assert.equal(typed(parseChance("1 in 1000000")), "1 in 1,000,000");
  assert.equal(typed(parseChance("5.9%")), "5.9%");
  assert.throws(() => parseChance("5"));
});

test("a list can grow, shrink and hold odd text", () => {
  const f = FIELDS.causes, s = defaults(f);
  s.causes.splice(1, 2); s.causes[0].name = "a & b = 50% + “c”?";
  assert.deepEqual(decode(f, queryText(encode(f, s))), s);
  s.saw.push("smoke, too"); for (const c of s.causes) c.fit.push(parseChance("1 in 3"));
  assert.deepEqual(decode(f, queryText(encode(f, s))), s);
  assert.equal((valueAt(s, "causes.1.fit.1") as { unit: string }).unit, "in");
  setAt(s, "causes.1.name", "x"); assert.equal(s.causes[1].name, "x");
});

test("invalid values in an address fall back to the defaults", () => {
  const f = FIELDS.repeat, d = defaults(f);
  for (const q of ["?p=abc", "?p=120", "?p=1in0.5", "?p=5~1~3", "?p=1~x~2", "?p=1~2", "?p=", "?n=0", "?n=1.5", "?n=1e9", "?n=", "?ask=maybe", "?target=100", "?nonsense=1", "?p=%E0%A4%A"]) assert.deepEqual(decode(f, q), d, q);
  assert.equal(decode(FIELDS.clue, "?clues=9").clues.length, 1);
  assert.equal(decode(FIELDS.clue, "?clues=3").clues.length, 3);
  assert.equal(decode(FIELDS.rate, "?m=").m, null);
  assert.equal(decode(FIELDS.rate, "?limit=").limit.v, null);
});

test("a check between fields sends the field it names back to its default, or everything if that isn't enough", () => {
  const f = FIELDS.rate, check = (s: { k: number; n: number }): Record<string, string> => (s.k > s.n ? { k: "too many" } : {});
  assert.deepEqual([decode(f, "?k=50&name=x", check as never)].map((s) => [s.k, s.n, s.name])[0], [3, 40, "x"]);
  assert.deepEqual([decode(f, "?k=50&n=2&name=x", check as never)].map((s) => [s.k, s.n, s.name])[0], [3, 40, "Parts that fail"]);
});

test("messages say what is allowed", () => {
  assert.equal(problem(FIELDS.repeat.n, 0), "Enter a whole number from 1 to 1,000,000.");
  assert.equal(problem(FIELDS.repeat.p, parseChance("101%")), "Enter a number from 0 to 100.");
  assert.equal(problem(FIELDS.repeat.target, parseChance("100%")), "Enter a number above 0 and below 100.");
  assert.equal(problem(FIELDS.count.t, 0), "Enter a number above 0.");
  assert.equal(problem(FIELDS.period.T, 0), "Enter a number from 0.000001 to 1,000,000,000.");
  assert.equal(problem(FIELDS.repeat.p, parseChance("5% (6 to 7)")), "Your best guess should sit inside the range.");
  assert.equal(problem(FIELDS.repeat.p, { v: 5, unit: "%", unsure: true, lo: null, hi: 7 }), "Both ends of the range: enter a number from 0 to 100.");
});
