import { test } from "node:test";
import assert from "node:assert/strict";
import { bayes, breakEvenFalseAlarm, rateFromCount } from "../calc.ts";
import { chance, pct } from "../format.ts";
import { problems } from "../state.ts";
import { checkAnswer, checkExamples, stateOf, textOf } from "./_check.ts";
import clue from "./clue.ts";

const near = (a: number, b: number, what = "") => assert.ok(Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(b)), `${what}: ${a} is not ${b}`);

test("clue: the defaults and every example agree with calc.ts", () => {
  const want: Record<string, [number, [number, number][]]> = {
    "clue-light": [0.02, [[0.9, 0.1]]], "clue-screening": [0.01, [[0.9, 0.09]]], "clue-second": [0.01, [[0.9, 0.09], [0.95, 0.02]]],
    "clue-negative": [0.3, [[0.2, 0.95]]], "clue-million": [1e-6, [[1, 1e-6]]], "clue-counts": [0.05, [[109 / 122, 21 / 402]]],
  };
  checkExamples(clue, (e, s, a) => {
    if (e.id.startsWith("clue-spam")) return;
    const v = clue.compute(s), [prior, pairs] = want[e.id], b = bayes(prior, pairs);
    near(v.post, b.post, e.id);
    assert.equal(a.big, `${chance(b.post)} likely`);
  });
});

test("clue: ranges cover every combination of the unsure numbers", () => {
  const v = clue.compute(stateOf(clue, { common: "2% (1 to 5)", clues: [{ hit: "90% (80 to 95)", wrong: "10% (5 to 20)" }] }));
  const lo = bayes(0.01, [[0.8, 0.2]]).post, hi = bayes(0.05, [[0.95, 0.05]]).post;
  assert.deepEqual([v.unsure!.inputs, v.unsure!.lo, v.unsure!.hi, v.unsure!.bars.length], [3, chance(lo), chance(hi), 3]);
  const w = v.unsure!.bars.map((b) => b.to - b.from);
  assert.ok(w[0] >= w[1] && w[1] >= w[2], "widest first");
  // A missing clue pushes the other way.
  const no = clue.compute(stateOf(clue, { common: "30%", clues: [{ seen: "no", hit: "80% (70 to 90)", wrong: "5%" }] })).unsure!;
  assert.deepEqual([no.lo, no.hi], [chance(bayes(0.3, [[1 - 0.9, 0.95]]).post), chance(bayes(0.3, [[1 - 0.7, 0.95]]).post)]);
});

test("clue: counts bring their own range", () => {
  const v = clue.compute(stateOf(clue, { common: "5%", clues: [{ know: "counts" }] })), hit = rateFromCount(108, 120, 95), wrong = rateFromCount(20, 400, 95);
  assert.deepEqual([v.unsure!.lo, v.unsure!.hi], [chance(bayes(0.05, [[hit.lo, wrong.hi]]).post), chance(bayes(0.05, [[hit.hi, wrong.lo]]).post)]);
  const all = clue.compute(stateOf(clue, { common: "5%", clues: [{ know: "counts", nT: 5, cT: 5, nF: 5, cF: 0 }] })).unsure!;
  assert.equal(all.hi, "100%");   // none in 5 false alarms: the range includes a clue that is never wrong
  const nine = stateOf(clue, { common: "5% (1 to 10)", clues: [1, 2, 3, 4].map(() => ({ know: "counts" })) });
  assert.equal(clue.compute(nine).unsure!.inputs, 9);
  checkAnswer(clue, nine, "nine unsure numbers");
});

test("clue: from counts, the rate used is (count + 1) out of (total + 2)", () => {
  const says = (patch: object, common = "5%") => checkAnswer(clue, stateOf(clue, { common, clues: [{ label: "The test is positive", know: "counts", ...patch }] }), JSON.stringify(patch));
  const three = says({ nT: 3, cT: 3, nF: 3, cF: 0 });
  assert.equal(three.big, "17% likely");   // 0.05 x 4/5 against 0.95 x 1/5: 4/23
  assert.equal(says({ cF: 0 }).big, "95% likely"); assert.equal(says({}).big, "47% likely");
  near(clue.compute(stateOf(clue, { common: "5%", clues: [{ know: "counts" }] })).post, (5 * 109 / 122) / (5 * 109 / 122 + 95 * 21 / 402));
  assert.match(says({}).working.at(-1) as string, /47\.4%\.$/);
  assert.deepEqual(says({}).working.slice(1, 4), ["108 of 120: rate used (108 + 1) ÷ (120 + 2) = 89.3%.", "20 of 400: rate used (20 + 1) ÷ (400 + 2) = 5.22%.", "What you saw shows up in 89.3% of the 50: 44.67."]);
  assert.match(three.unsure!.sentence!, /^Allowing for luck in counts this size, it could plausibly be anywhere from \S+ to 100%\.$/);
  assert.equal(checkAnswer(clue, stateOf(clue), "rates").unsure!.sentence, undefined);
  // The line after the guess quotes the share the visitor typed (108 of 120), not the adjusted rate, and not a share of none.
  assert.match(says({}).guess!.trap, /^It's tempting to answer 90%, because/); assert.match(three.guess!.trap, /^It's tempting to answer 100%, because/);
  assert.match(says({ nT: 5, cT: 0 }).guess!.trap, /^What you saw multiplies the odds/);
  // With the starting figure unsure as well, the sentence says the range holds that too.
  assert.match(says({}, "2% (1 to 5)").unsure!.sentence!, /^Allowing for luck in counts this size and for the numbers you're not sure of, it could plausibly be anywhere from /);
});

test("clue: the line after the guess turns to reading a chance backwards for a very small false-alarm rate", () => {
  const trap = (patch: object, common = "1 in 1000000") => checkAnswer(clue, stateOf(clue, { common, clues: [patch as Record<string, string>] }), "trap").guess!.trap;
  assert.equal(trap({ hit: "100%", wrong: "1 in 1000000" }), "It's tempting to answer 99.9999%, by reading “1 in 1,000,000 if it isn't true” as “1 in 1,000,000 that it isn't true”. That figure says how rarely the clue turns up when it isn't true. It doesn't say how rarely it isn't true when the clue has turned up. How rare the thing was to begin with counts just as much.");
  assert.match(trap({ hit: "90%", wrong: "0.1%" }), /^It's tempting to answer 99\.9%, by reading “0\.1% if/);
  assert.match(trap({ hit: "90%", wrong: "0.11%" }), /^It's tempting to answer 90%, because/); assert.match(trap({ hit: "90%", wrong: "0.1%" }, "50%"), /because the clue shows up/);
  assert.match(trap({ seen: "no", hit: "90%", wrong: "0.1%" }), /missing clue/);
});

test("clue: a ratio works like two rates with that ratio, and the order of clues doesn't matter", () => {
  for (const [ratio, pair] of [[9, [0.9, 0.1]], [0.25, [0.2, 0.8]]] as [number, [number, number]][]) {
    const s = stateOf(clue, { common: "2%", clues: [{ know: "ratio", ratio }] }), a = checkAnswer(clue, s, `ratio ${ratio}`);
    near(clue.compute(s).post, bayes(0.02, [pair]).post);
    assert.ok(!a.blocks.some((b) => b.kind === "dots"));
  }
  const s = stateOf(clue, { common: "2%", clues: [{ know: "ratio", ratio: 9 }, { hit: "80%", wrong: "20%" }] });
  near(clue.compute(s).post, bayes(0.02, [[0.9, 0.1], [0.8, 0.2]]).post);
  assert.match(checkAnswer(clue, s, "mixed").working.at(-1) as string, /^144 ÷ \(144 \+ 196\) = 42\.4%\.$/);
});

test("clue: the most telling single clue is named", () => {
  const v = clue.compute(stateOf(clue, { common: "1%", clues: [{ hit: "90%", wrong: "9%" }, { hit: "95%", wrong: "2%" }] }));
  near(v.single!, bayes(0.01, [[0.95, 0.02]]).post);
});

test("clue: the picture has the right number of cases, and uses a table when a group is too small to draw", () => {
  const pic = (patch: Parameters<typeof stateOf>[1]) => clue.compute(stateOf(clue, patch)).picture!;
  const light = pic({});
  assert.deepEqual([light.N, light.dots, light.groups.map((g) => g.n)], [1000, true, [18, 98, 2, 882]]);
  const million = pic({ common: "1 in 1000000", clues: [{ hit: "100%", wrong: "1 in 1000000" }] });
  assert.deepEqual([million.N, million.dots, million.groups.map((g) => g.n)], [1e6, false, [1, 1, 0, 999998]]);
  assert.equal(pic({ common: "0.05%" }).N, 10000);
  assert.equal(pic({ common: "50%", clues: [{ hit: "0%", wrong: "10%" }] }).dots, true);   // an empty group needs no dot
  for (const p of ["0.1%", "3%", "77%", "99.95%"]) for (const w of ["0%", "0.01%", "33%"]) {
    const x = pic({ common: p, clues: [{ hit: "91%", wrong: w }] });
    if (x.dots) assert.equal(x.groups.reduce((n, g) => n + g.n, 0), 1000);
    checkAnswer(clue, stateOf(clue, { common: p, clues: [{ hit: "91%", wrong: w }] }), `${p} ${w}`);
  }
});

test("clue: with the false-alarm rate unknown, it says how low it has to be", () => {
  const s = stateOf(clue, { common: "40%", clues: [{ know: "unknown", hit: "95%" }] }), a = checkAnswer(clue, s, "unknown"), v = clue.compute(s);
  near(v.unknown!.breakEven, breakEvenFalseAlarm(0.4, 0.95, 0.5));
  assert.equal(a.guess, null);
  for (const r of v.unknown!.rows) near(r.post, bayes(0.4, [[0.95, r.wrong]]).post);
  assert.match(textOf(a), new RegExp(`by mistake less than ${pct(v.unknown!.breakEven)} of the time`));
  const always = stateOf(clue, { common: "60%", clues: [{ know: "unknown", hit: "95%" }] });
  assert.match(textOf(checkAnswer(clue, always, "always")), /stays more likely true than not/);
  // Not offered with two clues.
  assert.equal(stateOf(clue, { clues: [{ know: "unknown" }, {}] }).clues[0].know, "rates");
});

test("clue: impossible numbers and extreme ones", () => {
  assert.match(checkAnswer(clue, stateOf(clue, { common: "2%", clues: [{ hit: "0%", wrong: "0%" }] }), "never").none!, /could never happen/);
  assert.equal(checkAnswer(clue, stateOf(clue, { common: "2%", clues: [{ hit: "50%", wrong: "0%" }] }), "certain").big, "100% likely");
  const s = stateOf(clue, { common: "99%", clues: [1, 2, 3, 4].map(() => ({ hit: "100%", wrong: "0.0001%" })) });
  assert.match(checkAnswer(clue, s, "nearly").big!, /^more than 99\.9/);
});

test("clue: says the dots are rounded only when a group isn't a whole number of cases", () => {
  const note = "Each dot is one case, so the groups are rounded to whole cases.";
  checkExamples(clue, (e, s, a) => {
    const dots = a.blocks.findIndex((b) => b.kind === "dots");
    if (["clue-screening", "clue-second"].includes(e.id)) assert.deepEqual(a.blocks[dots + 1], { kind: "p", small: true, text: note }, e.id);   // 89.1 of 990, 8.55 of 9
    if (e.id === "clue-light" || dots < 0) assert.ok(!textOf(a).includes(note), e.id);   // 18, 98, 2 and 882
  });
});

test("clue: another target than an even chance, when the false-alarm rate is unknown", () => {
  const run = (common: string, target?: string) => { const s = stateOf(clue, { common, clues: [{ know: "unknown", hit: "95%", ...(target ? { target } : {}) }] }), a = checkAnswer(clue, s, `${common} ${target}`); return { a, u: clue.compute(s).unknown!, last: a.blocks.at(-1)!, line: a.blocks.find((b) => b.kind === "line")! }; };
  const sure = run("40%", "90%");
  near(sure.u.breakEven, breakEvenFalseAlarm(0.4, 0.95, 0.9)); near(bayes(0.4, [[0.95, sure.u.breakEven]]).post, 0.9);
  assert.deepEqual(sure.last, { kind: "p", text: "You can be at least 90% sure it's true only if the clue shows up by mistake less than 7% of the time." });
  assert.ok(sure.line.kind === "line" && sure.line.mark!.y === 0.9 && sure.line.mark!.text === "90% at 7%");
  assert.deepEqual(run("60%", "1 in 4").last, { kind: "p", text: "With these numbers you can be at least 25% sure it's true, however often the clue shows up by mistake." });
  // With 50%, however it is typed, every sentence is as it was.
  const even = { kind: "p", text: "It's more likely true than not only if the clue shows up by mistake less than 63% of the time." };
  for (const t of [undefined, "50%", "1 in 2"]) { const x = run("40%", t); assert.deepEqual(x.last, even); assert.ok(x.line.kind === "line" && x.line.mark!.text === "50% at 63%"); }
  for (const target of ["0%", "100%"]) assert.equal(problems(clue.fields, stateOf(clue, { clues: [{ know: "unknown", target }] }))["clues.0.target"], "Enter a number above 0 and below 100.");
});

test("clue: the break-even false-alarm rate, put back into Bayes' rule, returns the target", () => {
  // The methods page says so. The rate is the odds form solved for one term, which is this site's own rearrangement.
  let n = 0;
  for (const prior of [0.001, 0.02, 0.3, 0.5, 0.9]) for (const hit of [0.2, 0.5, 0.95, 1]) for (const target of [0.1, 0.5, 0.9, 0.99]) {
    const b = breakEvenFalseAlarm(prior, hit, target);
    if (!(b > 0 && b <= 1)) continue;
    assert.ok(Math.abs(bayes(prior, [[hit, b]]).post - target) < 1e-12, `${prior} ${hit} ${target}`); n++;
  }
  assert.ok(n > 40);
});
