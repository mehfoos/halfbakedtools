import { test } from "node:test";
import assert from "node:assert/strict";
import { nameOf, PRESETS, SUPPLEMENT_IDS, type SuppId } from "./data.ts";
import { DEFAULTS, makePlan, mustSplit, productFood, sittingTitle, type Options, type Product } from "./plan.ts";
import { pairOf } from "./data.ts";
import { emptyState, products, read, write } from "./state.ts";

const one = (id: SuppId): Product => ({ id, name: nameOf(id), parts: [id] });
const plan = (ids: SuppId[], o: Partial<Options> = {}, extra: Product[] = []) => makePlan([...ids.map(one), ...extra], { ...DEFAULTS, ...o });
const shape = (p: ReturnType<typeof makePlan>) => p.sittings.map((s) => `${s.food}: ${s.products.map((x) => x.id).join(" ")}`);

test("the worked example on the methods page: iron, calcium and vitamin D", () => {
  assert.deepEqual(shape(plan(["iron", "calcium", "vitamin-d"])), ["empty: iron", "meal: calcium vitamin-d"]);
  const upset = plan(["iron", "calcium", "vitamin-d"], { ironWithFood: true });
  assert.equal(upset.sittings.length, 2);
  assert.ok(upset.sittings.every((s) => s.food === "meal"));
  assert.deepEqual(upset.sittings.map((s) => sittingTitle(s, upset.sittings).title), ["With a meal", "With a different meal"]);
});

test("everything at once: two sittings by default, three for best absorption", () => {
  const all = [...SUPPLEMENT_IDS];
  assert.equal(plan(all).sittings.length, 2);
  assert.equal(plan(all, { mode: "best" }).sittings.length, 3);
});

test("zinc and calcium part only under best absorption", () => {
  assert.equal(plan(["zinc", "calcium"]).sittings.length, 1);
  assert.equal(plan(["zinc", "calcium"], { mode: "best" }).sittings.length, 2);
});

test("vitamin C and selenium part only for selenite, or when the form isn't known", () => {
  for (const [selenium, n] of [["selenite", 2], ["unsure", 2], ["other", 1]] as const)
    assert.equal(plan(["selenium", "vitamin-c"], { mode: "best", selenium }).sittings.length, n, selenium);
  assert.equal(plan(["selenium", "vitamin-c"], { selenium: "selenite" }).sittings.length, 1);
});

test("vitamin C joins iron; other free supplements stay away from it", () => {
  assert.deepEqual(shape(plan(["iron", "vitamin-c", "vitamin-b12", "vitamin-d"])), ["empty: iron vitamin-c", "meal: vitamin-b12 vitamin-d"]);
});

test("under best absorption vitamin C stays with iron when that costs no extra sitting", () => {
  assert.deepEqual(shape(plan(["vitamin-a", "vitamin-c", "iron", "selenium"], { mode: "best" })), ["empty: vitamin-c iron", "meal: vitamin-a selenium"]);
  const p = plan([...SUPPLEMENT_IDS], { mode: "best" });
  assert.ok(p.sittings.some((s) => s.products.some((x) => x.id === "iron") && s.products.some((x) => x.id === "vitamin-c")));
});

test("no two sittings have the same title", () => {
  const titles = (ids: SuppId[], o: Partial<Options>) => { const p = plan(ids, o); return p.sittings.map((s) => sittingTitle(s, p.sittings).title); };
  assert.deepEqual(titles(["vitamin-c", "selenium"], { mode: "best" }), ["At any time", "At another time"]);
  assert.deepEqual(titles(["iron", "zinc", "calcium"], { mode: "best", calcium: "citrate" }), ["On an empty stomach", "At another time", "At a third time"]);
});

test("a medicine that must be taken alone in the morning drops the breakfast example", () => {
  const p = plan(["iron"]);
  assert.equal(sittingTitle(p.sittings[0], p.sittings).hint, "For example, before breakfast");
  assert.equal(sittingTitle(p.sittings[0], p.sittings, "levothyroxine").hint, "Not at the same time as levothyroxine");
});

test("one supplement, and none", () => {
  assert.deepEqual(shape(plan(["vitamin-b12"])), ["any: vitamin-b12"]);
  assert.deepEqual(shape(plan([])), []);
});

test("a multivitamin with minerals goes with a meal, away from separate iron, and its own clashes are reported", () => {
  const multi: Product = { id: "m", name: "Multi", parts: PRESETS[0].parts };
  assert.equal(productFood(multi, DEFAULTS), "meal");
  const p = plan(["iron"], {}, [multi]);
  assert.deepEqual(shape(p), ["empty: iron", "meal: m"]);
  assert.equal(p.inside[0].pairs.length, 3);
  assert.deepEqual(p.repeated.map((r) => r.id), ["iron"]);
});

test("in every mix of supplements and settings: nothing is lost, no rule is broken, and no plan is longer than it need be", () => {
  // Every subset of the ones with rules between them, plus two that fit anywhere.
  const ids: SuppId[] = ["iron", "calcium", "zinc", "magnesium", "selenium", "vitamin-c", "vitamin-d", "copper", "vitamin-b12"];
  for (const mode of ["few", "best"] as const) for (const ironWithFood of [false, true]) for (const calcium of ["unsure", "citrate"] as const)
    for (let bits = 1; bits < 1 << ids.length; bits++) {
      const o = { ...DEFAULTS, mode, ironWithFood, calcium }, take = ids.filter((_, i) => bits >> i & 1), p = plan(take, o);
      assert.deepEqual(p.sittings.flatMap((s) => s.products.map((x) => x.id)).sort(), [...take].sort());
      const titles = p.sittings.map((s) => sittingTitle(s, p.sittings).title);
      assert.equal(new Set(titles).size, titles.length, titles.join());
      for (const s of p.sittings) for (const a of s.products) {
        const need = productFood(a, o);
        assert.ok(need === "any" || need === s.food, `${a.id} needs ${need}, got ${s.food}`);
        for (const b of s.products) assert.ok(!mustSplit(pairOf(a.id as SuppId, b.id as SuppId), o), `${a.id} with ${b.id}`);
      }
      // Lower bound worked out separately: iron's own sitting, and the largest group that must all be apart.
      const has = (x: SuppId) => take.includes(x), best = mode === "best";
      const minerals = +(has("iron")) + (best ? +(has("calcium")) + +(has("zinc")) : +(has("calcium") || has("zinc") || has("magnesium")));
      const least = Math.max(1, minerals, has("iron") && !ironWithFood && (has("vitamin-d") || (has("calcium") && calcium !== "citrate")) ? 2 : 1,
        best && has("iron") && has("magnesium") ? 2 : 1, best && has("selenium") && has("vitamin-c") ? 2 : 1);
      assert.equal(p.sittings.length, least, `${take.join(" ")} ${mode} food=${ironWithFood} ${calcium}`);
    }
});

test("the address round-trips, ignores nonsense and never holds medicines", () => {
  const s = emptyState();
  s.take = ["vitamin-c", "iron"]; s.combined = [{ preset: "cal-d", parts: ["vitamin-d", "calcium"] }];
  s.options = { mode: "best", ironWithFood: true, calcium: "citrate", selenium: "other" };
  assert.deepEqual(read(write(s)), s);
  assert.equal(write(emptyState()), "");
  assert.deepEqual(read("?take=gold,iron&tablet=x:iron&mode=silly&calcium=1"), { ...emptyState(), take: ["iron"] });
  assert.equal(products(s, nameOf).length, 3);
});
