// Nutrient planner optimiser.
//
// Picks at most N ingredients and practical amounts of each so that the day's
// food gets as close as possible to every minimum target without breaking any
// upper limit or the calorie band. Formulated as a mixed-integer program and
// solved with HiGHS (compiled to WebAssembly, runs in the browser).
//
//   minimise    Σ_j shortfall_j / target_j          (relative shortfall)
//             + tiny tie-breakers (less food, fewer ingredients)
//   subject to  Σ_i a_ij·q_i + shortfall_j ≥ target_j   for each minimum
//               Σ_i a_ij·q_i ≤ limit_j                   for each maximum
//               energyLow ≤ Σ_i kcal_i·q_i ≤ energyHigh
//               q_i = step_i · n_i,  n_i integer,  n_i ≤ maxSteps_i · y_i
//               Σ_i y_i ≤ N,  y_i binary
//
// Several distinct options are found by re-solving with "no-good" cuts. To keep the
// options varied (see DIVERSITY below), each new option must share fewer than half of
// any earlier option's foods, and no food may appear in more than about half of the
// options. If that makes an option clearly worse, or impossible, the looser rule (change
// at least a third of each earlier option's foods) is used for it and the option says so.

export type Bound = { value: number; basis: "abs" | "pctEnergy" | "perKg" | "perMJ"; source: string; note?: string; extraG?: number;
  byAge?: Record<string, number>;
  fromAge?: number;                   // the bound applies only from this age (whole years)
  toAge?: number;                     // ... or only up to and including this age
  floor?: number };                   // a minimum set as a share of energy that is also never below this amount (US carbohydrate: the RDA under the range)
export type TargetSpec = { min?: Bound; max?: Bound };
export type NutrientDef = { key: string; label: string; unit: string };
export type Food = {
  id: string; name: string; group: string; diet: "vegan" | "vegetarian" | "meat";
  unit: string; unitGrams: number; step: number; maxGrams: number; notes?: string | null;
  capGroup?: string | null;           // foods in the same group share one daily cap (PlanInput.groupCaps)
  capShares?: Record<string, number>; // a recipe: grams of each capped group in a gram of it (so its oily fish counts toward the cap)
  minSteps?: number;                  // if used at all, at least this many steps (a recipe: at least one serving)
  penalty?: number;                   // small cost of including this food at all (same units as a relative shortfall)
  per100g: Record<string, number>;
  recipeId?: string;                  // set on a recipe offered as a food: one unit is one serving (see recipes.ts recipeFood)
};

export type ResolvedTarget = {
  key: string; label: string; unit: string;
  min?: number; max?: number;
  // Set when the source gives the target as a share of energy (% of energy, or per MJ): the amount per kcal.
  // min/max then hold the amount at the middle of the calorie range (for display); a plan is judged
  // against its own calories.
  minPerKcal?: number; maxPerKcal?: number;
  minFloor?: number;                  // with minPerKcal: the minimum is never below this amount (the larger applies)
  minSource?: string; maxSource?: string;
  custom?: boolean;
};

export type Override = { min?: number | null; max?: number | null };

export const KCAL_PER_G: Record<string, number> = { fat: 9, satfat: 9, la: 9, ala: 9, carbohydrate: 4, protein: 4 };

/** Turn a profile's target specs into absolute daily numbers. */
export function resolveTargets(
  specs: Record<string, TargetSpec>,
  nutrients: NutrientDef[],
  energyKcal: number,
  weightKg: number,
  standardId: string,
  overrides: Record<string, Override> = {},
  age?: number,
): ResolvedTarget[] {
  const byKey = new Map(nutrients.map((n) => [n.key, n]));
  const out: ResolvedTarget[] = [];
  const toAbs = (key: string, b: Bound) => {
    const v = age !== undefined && b.byAge?.[String(Math.floor(age))] !== undefined ? b.byAge[String(Math.floor(age))] : b.value;
    if (b.basis === "abs") return v;
    if (b.basis === "perKg") return (v * weightKg) / 1000 + (b.extraG ?? 0); // mg/kg -> g/day
    return energyKcal * perKcal(key, b)!;
  };
  /** Amount per kcal for targets tied to energy; undefined for the rest. */
  const perKcal = (key: string, b: Bound) => {
    const v = age !== undefined && b.byAge?.[String(Math.floor(age))] !== undefined ? b.byAge[String(Math.floor(age))] : b.value;
    if (b.basis === "perMJ") return v * 0.004184;
    if (b.basis !== "pctEnergy") return undefined;
    // PHE converts carbohydrate energy at 3.75 kcal/g; others use 4.
    const perG = key === "carbohydrate" && standardId === "uk" ? 3.75 : KCAL_PER_G[key] ?? 4;
    return v / 100 / perG;
  };
  for (const [key, spec] of Object.entries(specs)) {
    const def = byKey.get(key);
    if (!def) continue;
    const t: ResolvedTarget = { key, label: def.label, unit: def.unit };
    const applies = (b?: Bound): b is Bound => !!b && (age === undefined || ((b.fromAge === undefined || Math.floor(age) >= b.fromAge) && (b.toAge === undefined || Math.floor(age) <= b.toAge)));
    if (applies(spec.min)) {
      t.min = toAbs(key, spec.min); t.minSource = spec.min.source; t.minPerKcal = perKcal(key, spec.min);
      if (spec.min.floor !== undefined) { t.minFloor = spec.min.floor; t.min = Math.max(t.min, spec.min.floor); }
    }
    if (applies(spec.max)) { t.max = toAbs(key, spec.max); t.maxSource = spec.max.source; t.maxPerKcal = perKcal(key, spec.max); }
    const o = overrides[key];
    if (o) {
      // a custom value is an absolute amount, so it no longer follows the plan's calories
      if (o.min !== undefined) { t.min = o.min ?? undefined; t.minPerKcal = undefined; t.minFloor = undefined; t.custom = true; }
      if (o.max !== undefined) { t.max = o.max ?? undefined; t.maxPerKcal = undefined; t.custom = true; }
    }
    if (t.min !== undefined || t.max !== undefined) out.push(t);
  }
  return out;
}

/** A target's minimum and maximum for a day with this many calories. */
export function boundsAt(t: ResolvedTarget, energyKcal: number): { min?: number; max?: number } {
  return {
    min: t.minPerKcal !== undefined && energyKcal > 0 ? Math.max(t.minPerKcal * energyKcal, t.minFloor ?? 0) : t.min,
    max: t.maxPerKcal !== undefined && energyKcal > 0 ? t.maxPerKcal * energyKcal : t.max,
  };
}

/**
 * Nutrients with values for at least `minCoverage` of the chosen foods are optimised; the rest are reported
 * as not assessed. For the search only, a food with no value adds nothing to a nutrient's total (the amount
 * is a lower bound). The plans it returns are measured again by analysis.ts, which counts the foods with no
 * data and never states a target as passed when that missing data could change the answer.
 */
export function splitAssessable(targets: ResolvedTarget[], foods: Food[], minCoverage = 0.25) {
  const assessable: ResolvedTarget[] = [];
  const notAssessed: ResolvedTarget[] = [];
  for (const t of targets) {
    const have = foods.filter((f) => typeof f.per100g[t.key] === "number").length;
    (foods.length && have / foods.length >= minCoverage ? assessable : notAssessed).push(t);
  }
  return { assessable, notAssessed };
}

export type PlanInput = {
  foods: Food[];
  targets: ResolvedTarget[];   // assessable targets only
  energyLow: number;
  energyHigh: number;
  maxIngredients: number;
  options: number;            // how many distinct plans to return
  previous?: string[][];      // food ids of plans already shown or kept: each new plan must differ from them (see DIVERSITY)
  previousBest?: number;      // the lowest cost (shortfalls plus food penalties, see planCost) among those plans, so a new plan is judged against it
  groupCaps?: Record<string, number>;   // grams a day, in total, for all foods of a capGroup
  quickFoods?: Food[];                  // a shorter list to fall back on if the full search runs out of time
  requireRecipe?: boolean;              // the plan must include at least one serving of a recipe (a food with a recipeId)
  closest?: boolean;                    // when no option can be found, return the closest one instead (see CLOSEST)
  start?: { id: string; grams: number }[];   // a plan from an earlier, shorter search: the search starts from it (see SHORTLIST)
  shortlist?: boolean;                  // search a shortlist of foods first (see SHORTLIST)
  floor?: number;                       // the first option's objective, shown to be the least possible (see FLOOR)
};

export type PlanItem = { id: string; name: string; grams: number; amountLabel: string };
export type Plan = {
  items: PlanItem[];
  totals: Record<string, number>;
  energy: number;
  score: number;               // sum of relative shortfalls (0 = every target met)
  timedOut?: boolean;          // the search hit its time limit, so a better combination may exist
  relaxed?: boolean;           // the variety rules were loosened for this option (see DIVERSITY)
  closest?: "short" | "limits" | "repeat";   // set when no option met the usual rules and this is the closest (see CLOSEST)
  objective?: number;          // first option only, when its search finished: no plan can cost less (see FLOOR)
};

/**
 * The closest option, offered instead of nothing (owner, 8 Dec 2026):
 *  - "repeat": every option that changes enough of each earlier option's foods has been found; this one changes at
 *    least one food of each;
 *  - "limits": no combination keeps within every upper limit, the calorie range and the group caps; this one goes
 *    over them as little as possible. Going over a limit or cap costs `limitWeight` per whole limit (10 times one
 *    missed target), so a limit is broken only where no combination can keep it; leaving the calorie range costs
 *    `energyWeight` per whole range end, so the calories give way last;
 *  - "short" (set by the page): with "Only combinations that include a recipe", no option meets every target.
 */
export const CLOSEST = { limitWeight: 10, energyWeight: 100 };

/**
 * Variety between options.
 *  - "varied": the foods an option shares with each earlier option are fewer than half of either option's
 *    foods; with `banned`, a food already in `maxUses(options)` earlier options can't be used again;
 *  - "loose": an option changes at least a third of each earlier option's foods (the rule before Nov 2026).
 * Each option tries, in order: varied with the ban, varied without it (lets a staple such as a fortified
 * soya drink repeat), loose. A later step is used only if it does better by more than `slack` (2% of one target).
 */
export const DIVERSITY = {
  slack: 0.02,
  maxUses: (options: number) => Math.max(2, Math.ceil(options / 2)),
};
export type Variety = { rule: "varied" | "loose" | "near"; banned?: string[] };   // "near": change at least one food (CLOSEST "repeat")

/**
 * A call to the solver. `values` are the variables' values; `duals` their reduced costs (for a model with no whole-number
 * variables). Options: `start`, a plan the search begins from (variable name → value; the solver checks it and ignores
 * it if it breaks a rule); `share`, stop after this share of the search's time limit (a first pass, see SHORTLIST);
 * `spent`, seconds of the search's time limit already used by first passes; `cutoff`, look only for plans whose objective is
 * below this (see LAYERS). `objective` is the objective of the plan in `values`.
 */
export type SolveOptions = { start?: Record<string, number>; share?: number; spent?: number; cutoff?: number };
export type SolveResult = { status: string; values: Record<string, number>; duals?: Record<string, number>; objective?: number };
export type Solver = (lp: string, opts?: SolveOptions) => Promise<SolveResult>;

/**
 * Finding a good plan quickly (11 Dec 2026). Most of a long search goes on finding a good combination among hundreds
 * of foods; once the solver has one, showing that nothing better exists often takes only a few seconds. With
 * `PlanInput.shortlist` and more than `size` foods, each search first works out the best plan if amounts could be
 * fractions of a step (a quick calculation), keeps the `size` foods that calculation favours most, and searches only
 * those, for up to `share` of the time limit. The full search over every food then starts from that plan (or from
 * `PlanInput.start`, a plan from an earlier, shorter search, if it is better).
 * The full search is the same as without a shortlist, under the same rules and the same stopping tolerance, so the
 * plan it returns is never worse than its starting plan and is judged in the same way as a plan found without one.
 * Which way is faster varies from one setting to another, so the page runs both side by side (ui/suggest.ts).
 */
export const SHORTLIST = { size: 120, share: 0.3 };

/**
 * Showing that a plan is the best (13 Dec 2026). With recipes on, every food that isn't a recipe costs a fixed amount
 * (ui/suggest.ts LOOSE_FOOD_COST), and a plan with k such foods costs at least k times that amount. So once a search
 * has a plan costing C, a plan with more than `kmax` of them, where (kmax + 1) × the smallest such cost reaches
 * C less the stopping tolerance, can't be better by more than that tolerance. The search then looks only among plans
 * with at most `kmax` of them that cost less than C (the "loose" row and HiGHS's objective bound). If it finds none,
 * the plan costing C is the best within the same tolerance as before; if it finds one, that plan is. Nothing is left
 * out: the answer is the one the full search would give, within the same tolerance, usually much sooner, because
 * the solver otherwise has to rule out the fewer-food plans one branch at a time. Used only when it rules out
 * something (`kmax` below the number of foods allowed). In the shortlist search, the search as before runs first from
 * the plan for `firstShare` of the time limit, since it often finishes or improves the plan quickly.
 */
export const LAYERS = { gap: 1e-3, absGap: 0.003, firstShare: 0.35 };

/**
 * A known floor for later options (19 Dec 2026). The first option's search has the fewest rules: no earlier plan to
 * differ from and no variety rule. When it finishes, its plan's objective C is the least any plan can cost with these
 * foods and targets, within the stopping tolerance. Every later option (and every variety step) adds rules to that
 * search, so it can't cost less than C either. A later search that already holds a plan costing C or less therefore
 * has the best plan within the same tolerance and stops there, instead of proving it again. The page passes C as
 * `floor` with each "Suggest more" until the settings change. Before this, the second and third options with
 * recipes and mixed tables spent most of their time proving what the first option had already shown.
 */   // gaps: the stopping tolerance, as in highsSolver.ts

// Plain decimal formatting (no exponent notation) for the LP file.
const num = (x: number) => {
  if (!Number.isFinite(x)) throw new Error("non-finite coefficient");
  if (Math.abs(x) < 1e-12) return "0";
  const s = Number(x.toPrecision(10)).toString();
  return s.includes("e") ? x.toFixed(15).replace(/0+$/, "").replace(/\.$/, "") : s;
};

function stepGrams(f: Food) { return f.step * f.unitGrams; }
function maxSteps(f: Food) { return Math.max(0, Math.floor(f.maxGrams / stepGrams(f) + 1e-9)); }

/** `maxLoose`: at most this many foods with a penalty (see LAYERS). `cover`: add the cover rows (see LAYERS). `fixed`: every food used with exactly these numbers of steps (to measure a plan's objective). */
export type LpExtra = { maxLoose?: number; fixed?: number[]; cover?: boolean };

/** Build a CPLEX-LP-format model for HiGHS. Exported for testing. */
export function buildLp(input: PlanInput, forbidden: string[][] = [], variety: Variety = { rule: "loose" }, soft = false, extra: LpExtra = {}): string {
  const { foods, targets } = input;
  const lines: string[] = [];
  const obj: string[] = [];
  // tie-breakers: prefer fewer grams and fewer ingredients, far smaller than any real shortfall
  foods.forEach((f, i) => {
    obj.push(`${num(1e-6 * stepGrams(f))} n${i}`);
    obj.push(`${num(0.0001 + (f.penalty ?? 0))} y${i}`);
  });
  // Shortfalls are relative to the target. For a target tied to energy the shortfall is measured against
  // the plan's own calories; its weight uses the middle of the calorie range (the objective must be linear).
  const eMid = (input.energyLow + input.energyHigh) / 2;
  targets.forEach((t, j) => { if (t.min && t.min > 0) obj.push(`${num(1 / (t.minPerKcal !== undefined ? t.minPerKcal * eMid : t.min))} s${j}`); });
  // A minimum tied to energy with a floor (see Bound.floor) has a second row, with its own shortfall, for the floor.
  const floored = (t: ResolvedTarget) => !!(t.min && t.min > 0 && t.minPerKcal !== undefined && t.minFloor);
  targets.forEach((t, j) => { if (floored(t)) obj.push(`${num(1 / t.minFloor!)} f${j}`); });
  // soft: limits may be broken at a cost (CLOSEST "limits"); x = amount over a limit, el/eh = calories outside the range.
  const W = CLOSEST.limitWeight;
  const maxRef = (t: ResolvedTarget) => (t.maxPerKcal !== undefined ? t.maxPerKcal * eMid : t.max!);
  if (soft) {
    targets.forEach((t, j) => { if (t.max !== undefined && maxRef(t) > 0) obj.push(`${num(W / maxRef(t))} x${j}`); });
    obj.push(`${num(CLOSEST.energyWeight / Math.max(1, input.energyLow))} el`, `${num(CLOSEST.energyWeight / Math.max(1, input.energyHigh))} eh`);
    Object.values(input.groupCaps ?? {}).forEach((grams, k) => obj.push(`${num(W / Math.max(1, grams))} gx${k}`));
  }

  lines.push("Minimize", " obj: " + obj.join(" + "), "Subject To");
  const coef = (f: Food, key: string) => ((f.per100g[key] ?? 0) * stepGrams(f)) / 100;
  // Σ (nutrient − perKcal × energy) × amount: zero when the day's nutrient is exactly its share of the day's energy.
  const row = (key: string, perKcal = 0) => foods
    .map((f, i) => [coef(f, key) - perKcal * coef(f, "energy"), i] as const)
    .filter(([c]) => Math.abs(c) > 1e-12)
    .map(([c, i]) => `${num(c)} n${i}`);
  const sum = (r: string[]) => r.join(" + ").replace(/\+ -/g, "- ");

  targets.forEach((t, j) => {
    if (t.min && t.min > 0) {
      if (t.minPerKcal !== undefined) lines.push(` min${j}: ${sum([...row(t.key, t.minPerKcal), `s${j}`])} >= 0`);
      if (floored(t)) lines.push(` floor${j}: ${sum([...row(t.key), `f${j}`])} >= ${num(t.minFloor!)}`);
      else lines.push(` min${j}: ${sum([...row(t.key), `s${j}`])} >= ${num(t.min)}`);
    }
    if (t.max !== undefined) {
      const r = t.maxPerKcal !== undefined ? row(t.key, t.maxPerKcal) : row(t.key);
      const over = soft && maxRef(t) > 0 ? [`-1 x${j}`] : [];
      if (r.length) lines.push(` max${j}: ${sum([...r, ...over])} <= ${t.maxPerKcal !== undefined ? "0" : num(t.max)}`);
    }
  });
  // A food can make up at most the whole of a fixed minimum, and none of it unless used: Σ min(target, its largest
  // amount's worth) × used + shortfall ≥ target. Every plan already keeps this (it follows from the rows above for
  // whole-number choices), so the plans and their objectives are unchanged; it tells the solver early that a nutrient
  // only a few foods have data for needs one of those foods (13 Dec 2026, see LAYERS).
  if (extra.cover) targets.forEach((t, j) => {
    if (!(t.min && t.min > 0) || t.minPerKcal !== undefined) return;
    const terms = foods.map((f, i) => [Math.min(t.min!, coef(f, t.key) * maxSteps(f)), i] as const).filter(([c]) => c > 1e-12);
    if (terms.length) lines.push(` cover${j}: ${terms.map(([c, i]) => `${num(c)} y${i}`).join(" + ")} + s${j} >= ${num(t.min)}`);
  });
  const e = row("energy");
  lines.push(` elo: ${e.join(" + ")}${soft ? " + el" : ""} >= ${num(input.energyLow)}`);
  lines.push(` ehi: ${e.join(" + ")}${soft ? " - eh" : ""} <= ${num(input.energyHigh)}`);
  foods.forEach((f, i) => lines.push(` link${i}: n${i} - ${maxSteps(f)} y${i} <= 0`));
  foods.forEach((f, i) => { if ((f.minSteps ?? 0) > 1) lines.push(` low${i}: n${i} - ${f.minSteps} y${i} >= 0`); });
  lines.push(` count: ${foods.map((_, i) => `y${i}`).join(" + ")} <= ${input.maxIngredients}`);
  if (extra.maxLoose !== undefined) {
    const loose = foods.map((f, i) => [f, i] as const).filter(([f]) => (f.penalty ?? 0) > 0);
    if (loose.length) lines.push(` loose: ${loose.map(([, i]) => `y${i}`).join(" + ")} <= ${extra.maxLoose}`);
  }
  Object.entries(input.groupCaps ?? {}).forEach(([group, grams], k) => {
    // A food of the group counts in full; a recipe counts the group's share of its weight.
    const members = foods.map((f, i) => [f, i, f.capGroup === group ? 1 : f.capShares?.[group] ?? 0] as const).filter(([, , share]) => share > 0);
    if (members.length) lines.push(` group${k}: ${members.map(([f, i, share]) => `${num(stepGrams(f) * share)} n${i}`).join(" + ")}${soft ? ` - gx${k}` : ""} <= ${num(grams)}`);
  });
  // Recipes: one unit is one serving. A plan with "recipes only" needs at least one serving in all.
  const recipes = foods.map((f, i) => [f, i] as const).filter(([f]) => f.recipeId);
  if (input.requireRecipe && recipes.length) lines.push(` needrecipe: ${recipes.map(([f, i]) => `${num(f.step)} n${i}`).join(" + ")} >= 1`);
  forbidden.forEach((ids, k) => {
    const idx = ids.map((id) => foods.findIndex((f) => f.id === id)).filter((i) => i >= 0);
    if (!idx.length) return;   // none of that option's foods are in this list
    // Count shared foods against the earlier option's full size, so a shorter list can't sidestep the rule.
    const size = ids.length;
    const keepAtMost = variety.rule === "varied" ? Math.ceil(size / 2) - 1 : variety.rule === "near" ? size - 1 : size - Math.max(1, Math.ceil(size / 3));
    lines.push(` cut${k}: ${idx.map((i) => `y${i}`).join(" + ")} <= ${Math.min(keepAtMost, idx.length)}`);
    // ...and fewer than half of the new option's own foods: shared < (shared + others), i.e.
    // Σ y(shared) − Σ y(others) ≤ −1. (It also stops an option made only of an earlier option's foods.)
    if (variety.rule === "varied") {
      const shared = new Set(idx);
      const others = foods.map((_, i) => i).filter((i) => !shared.has(i));
      lines.push(` half${k}: ${idx.map((i) => `y${i}`).join(" + ")}${others.map((i) => ` - y${i}`).join("")} <= -1`);
    }
  });
  (variety.banned ?? []).forEach((id) => {
    const i = foods.findIndex((f) => f.id === id);
    if (i >= 0) lines.push(` ban${i}: y${i} = 0`);
  });

  lines.push("Bounds");
  foods.forEach((f, i) => lines.push(extra.fixed ? ` n${i} = ${extra.fixed[i]}` : ` 0 <= n${i} <= ${maxSteps(f)}`));
  if (extra.fixed) foods.forEach((_, i) => lines.push(` y${i} = 1`));
  targets.forEach((t, j) => { if (t.min && t.min > 0) lines.push(` 0 <= s${j} <= ${num(t.minPerKcal !== undefined ? t.minPerKcal * input.energyHigh : t.min)}`); });
  targets.forEach((t, j) => { if (floored(t)) lines.push(` 0 <= f${j} <= ${num(t.minFloor!)}`); });
  lines.push("General", " " + foods.map((_, i) => `n${i}`).join(" "));
  lines.push("Binary", " " + foods.map((_, i) => `y${i}`).join(" "));
  lines.push("End");
  return lines.join("\n");
}

export function describeAmount(f: Food, grams: number): string {
  if (f.unit === "g") return `${Math.round(grams)} g`;
  const units = grams / f.unitGrams;
  const n = Number.isInteger(units) ? String(units) : units.toFixed(1).replace(/\.0$/, "");
  const plural = units === 1 ? f.unit : f.unit + (f.unit.endsWith("h") ? "es" : "s");
  return `${n} ${plural} (${Math.round(grams)} g)`;
}

export function totalsFor(items: { food: Food; grams: number }[], keys: string[]) {
  const totals: Record<string, number> = {};
  for (const k of keys) totals[k] = items.reduce((s, it) => s + ((it.food.per100g[k] ?? 0) * it.grams) / 100, 0);
  return totals;
}

/** A minimum counts as met from this share of it, everywhere on the site (amounts are rounded, so never exactly 1). */
export const MET_SHARE = 0.995;

/** Whether every minimum is met, by the same rule the report uses to call a target met. */
export function meetsEveryTarget(targets: ResolvedTarget[], totals: Record<string, number>) {
  return targets.every((t) => {
    const min = boundsAt(t, totals.energy ?? 0).min;
    return !(min && min > 0) || (totals[t.key] ?? 0) / min >= MET_SHARE;
  });
}

export function shortfallScore(targets: ResolvedTarget[], totals: Record<string, number>) {
  return targets.reduce((s, t) => {
    const min = boundsAt(t, totals.energy ?? 0).min;
    return min && min > 0 ? s + Math.max(0, 1 - (totals[t.key] ?? 0) / min) : s;
  }, 0);
}

type Chosen = { food: Food; grams: number }[];

/** The same model with every whole-number rule dropped (amounts may be fractions of a step). */
export function relaxLp(lp: string): string {
  return lp.replace(/\nGeneral\n[^\n]*\nBinary\n[^\n]*/, "");
}

const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

/** The foods to try first (SHORTLIST): those the fractional plan uses, then those closest to being worth using. */
async function shortlist(input: PlanInput, lp: string, solve: Solver): Promise<Food[] | null> {
  const res = await solve(relaxLp(lp));
  if (res.status !== "Optimal" || !res.duals) return null;
  const rank = input.foods.map((f, i) => ({ f, i, used: (res.values[`y${i}`] ?? 0) > 1e-6, cost: res.duals![`y${i}`] ?? Infinity }));
  rank.sort((a, b) => Number(b.used) - Number(a.used) || a.cost - b.cost || a.i - b.i);
  const keep = new Set(rank.slice(0, SHORTLIST.size).map((r) => r.f));
  return input.foods.filter((f) => keep.has(f));   // in the original order
}

/** A plan as starting values for a model's variables. */
function startValues(foods: Food[], chosen: Chosen): Record<string, number> {
  const grams = new Map(chosen.map((c) => [c.food.id, c.grams]));
  const start: Record<string, number> = {};
  foods.forEach((f, i) => {
    const n = Math.round((grams.get(f.id) ?? 0) / stepGrams(f));
    start[`n${i}`] = n;
    start[`y${i}`] = n > 0 ? 1 : 0;
  });
  return start;
}

/** The foods and amounts in a solver's answer, or null if it holds no plan. */
function readPlan(foods: Food[], res: SolveResult): Chosen | null {
  if (res.status !== "Optimal" && res.status !== "Time limit reached") return null;
  const chosen = foods
    .map((food, i) => ({ food, grams: Math.round(res.values[`n${i}`] ?? 0) * stepGrams(food) }))
    .filter((x) => x.grams > 0);
  return chosen.length ? chosen : null;
}

/** The model's objective for a plan, or null if the plan breaks one of this search's rules (see LAYERS). */
async function objectiveOf(input: PlanInput, chosen: Chosen, forbidden: string[][], variety: Variety, soft: boolean, solve: Solver): Promise<number | null> {
  const foods = chosen.map((c) => c.food);
  const fixed = chosen.map((c) => Math.round(c.grams / stepGrams(c.food)));
  if (fixed.some((n, i) => n < 1 || n > maxSteps(foods[i]))) return null;
  const res = await solve(relaxLp(buildLp({ ...input, foods }, forbidden, variety, soft, { fixed })));
  return res.status === "Optimal" && typeof res.objective === "number" && Number.isFinite(res.objective) ? res.objective : null;
}

/** The most foods with a penalty a plan can have and still cost less than `cost` less the stopping tolerance (see LAYERS). */
function maxLooseBelow(input: PlanInput, cost: number): number | null {
  const penalties = input.foods.map((f) => f.penalty ?? 0).filter((p) => p > 0);
  if (!penalties.length) return null;
  const each = 0.0001 + Math.min(...penalties);   // each such food's least cost in the objective (see buildLp)
  const below = cost - Math.max(LAYERS.absGap, LAYERS.gap * Math.abs(cost));
  const kmax = below <= 0 ? 0 : Math.ceil(below / each - 1e-9) - 1;
  return kmax < Math.min(input.maxIngredients, penalties.length) ? Math.max(0, kmax) : null;
}

/**
 * One search (see SHORTLIST and LAYERS): the foods and amounts chosen, and whether the search was stopped by its time limit.
 * The two searches that run side by side take different routes (13 Dec 2026), because each is faster on some settings:
 *  - with `shortlist` ("as before"): foods ranked, the shortlist searched and every food searched with the model as
 *    it was before the cover rows; when LAYERS can rule something out, that search first runs from the plan for
 *    `LAYERS.firstShare` of the time limit, then the LAYERS search;
 *  - without it ("new"): with a long list and no plan in hand, the same steps with the cover rows throughout and no
 *    first run; with a plan in hand, straight to the LAYERS search (or the full search with cover rows).
 * Either way the rules, objective and stopping tolerance are the same.
 */
async function solveOnce(input: PlanInput, forbidden: string[][], solve: Solver, variety: Variety, soft = false): Promise<{ chosen: Chosen; timedOut: boolean; objective?: number } | null> {
  const t0 = now();
  const old = !!input.shortlist;
  const lp = buildLp(input, forbidden, variety, soft, { cover: !old });
  const byId = new Map(input.foods.map((f) => [f.id, f]));
  const candidates: Chosen[] = [];
  const hint: Chosen = (input.start ?? []).filter((x) => byId.has(x.id)).map((x) => ({ food: byId.get(x.id)!, grams: x.grams }));
  const penalised = input.foods.some((f) => (f.penalty ?? 0) > 0);
  // a plan from an earlier search counts only if it keeps this search's rules (a new option's variety rules may rule it out)
  const floored = input.floor !== undefined && !soft;
  const hintCost = hint.length && (penalised || floored) ? await objectiveOf(input, hint, forbidden, variety, soft, solve) : null;
  const usable = hint.length > 0 && (!(penalised || floored) || hintCost !== null);
  // already as good as the first option (see FLOOR)
  const atFloor = (c: number | null) => floored && c !== null && c <= input.floor! + 1e-9;
  if (usable && atFloor(hintCost)) return { chosen: hint, timedOut: false, objective: hintCost! };
  if (usable) candidates.push(hint);
  if (input.foods.length > SHORTLIST.size && (old || !usable)) {
    const foods = await shortlist(input, lp, solve);
    if (foods) {
      const first = readPlan(foods, await solve(buildLp({ ...input, foods }, forbidden, variety, soft, { cover: !old }), { share: SHORTLIST.share }));
      if (first) candidates.push(first);
    }
  }
  // the full search, from the best plan so far (a plan that breaks this search's rules is ignored by the solver)
  let best = candidates.sort((a, b) => planCost(input, a) - planCost(input, b))[0];
  // With a plan in hand, look only where a better one can be (LAYERS).
  let cost = !best || !(penalised || floored) ? null : best === hint ? hintCost : await objectiveOf(input, best, forbidden, variety, soft, solve);
  if (best && atFloor(cost)) return { chosen: best, timedOut: false, objective: cost! };
  if (!penalised) cost = null;   // LAYERS needs foods with a penalty
  if (best && cost !== null && old && maxLooseBelow(input, cost) !== null) {
    const res = await solve(lp, { start: startValues(input.foods, best), share: LAYERS.firstShare });
    const found = readPlan(input.foods, res);
    if (found && res.status === "Optimal") return { chosen: found, timedOut: false, ...(typeof res.objective === "number" ? { objective: res.objective } : {}) };
    if (found && typeof res.objective === "number" && res.objective < cost - 1e-9) { best = found; cost = res.objective; }
    if (atFloor(cost)) return { chosen: best, timedOut: false, objective: cost! };
  }
  const kmax = best && cost !== null ? maxLooseBelow(input, cost) : null;
  const spent = (now() - t0) / 1000;   // the shortlist's time comes out of this search's limit
  if (best && cost !== null && kmax !== null) {
    const res = await solve(buildLp(input, forbidden, variety, soft, { maxLoose: kmax, cover: true }), { spent, start: startValues(input.foods, best), cutoff: cost });
    const found = readPlan(input.foods, res);
    const better = found && typeof res.objective === "number" && res.objective < cost - 1e-9 ? found : null;
    // "Optimal" or "Infeasible" both mean the search finished: it found the best plan below the cutoff, or there is none
    return { chosen: better ?? best, timedOut: res.status !== "Optimal" && res.status !== "Infeasible", objective: better ? res.objective! : cost };
  }
  const res = await solve(lp, best ? { spent, start: startValues(input.foods, best) } : spent > 0.05 ? { spent } : undefined);
  const chosen = readPlan(input.foods, res);
  return chosen ? { chosen, timedOut: res.status === "Time limit reached", ...(typeof res.objective === "number" ? { objective: res.objective } : {}) } : null;
}

/** What the optimiser minimises, worked out for a finished plan: relative shortfalls plus the foods' penalties. */
function planCost(input: PlanInput, chosen: Chosen) {
  const totals = totalsFor(chosen, [...input.targets.map((t) => t.key), "energy"]);
  return shortfallScore(input.targets, totals) + chosen.reduce((s, c) => s + (c.food.penalty ?? 0), 0);
}

/**
 * Find up to `options` distinct plans. Returns [] if the constraints cannot all be met.
 *
 * If a search over the full food list is stopped by its time limit and `input.quickFoods` names a smaller
 * list (the common foods), that smaller list is searched too and the better of the two plans is kept, so a
 * long food list can never give a worse suggestion than the short one would have.
 */
export async function plan(input: PlanInput, solveLp: Solver, allKeys: string[], onPlan?: (p: Plan) => void): Promise<Plan[]> {
  // A search that ran out of time without a combination says nothing about whether one exists, so the closest
  // option (CLOSEST) is looked for only when every search finished.
  let ranOut = false;
  // (a first pass that stops at its share of the time limit says nothing either way)
  const solve: Solver = async (lp, opts) => { const r = await solveLp(lp, opts); if (r.status === "Time limit reached" && !opts?.share) ranOut = true; return r; };
  const plans: Plan[] = [];
  const forbidden: string[][] = [];
  const uses: Record<string, number> = {};
  for (const ids of input.previous ?? []) { forbidden.push(ids); ids.forEach((id) => (uses[id] = (uses[id] ?? 0) + 1)); }
  const earlier = forbidden.length;   // plans already shown; none of them is returned again
  let firstCost: number | undefined;   // the first plan's cost in this call
  const quick = input.quickFoods && input.quickFoods.length < input.foods.length ? { ...input, foods: input.quickFoods } : null;
  // One search under a variety rule, with the common-foods fallback described above.
  const search = async (variety: Variety, soft = false) => {
    let best = await solveOnce(input, forbidden, solve, variety, soft);
    if (quick && (!best || best.timedOut)) {
      const alt = await solveOnce(quick, forbidden, solve, variety, soft);
      if (alt && (!best || planCost(input, alt.chosen) < planCost(input, best.chosen))) best = { chosen: alt.chosen, timedOut: true };
    }
    return best;
  };
  for (let k = 0; k < input.options; k++) {
    let best: Awaited<ReturnType<typeof search>> = null;
    let relaxed = false;
    let closest: Plan["closest"];
    ranOut = false;
    if (k === 0 && !earlier) best = await search({ rule: "loose" });   // the first option has nothing to differ from
    else {
      const limit = DIVERSITY.maxUses(input.options + earlier);
      const banned = Object.keys(uses).filter((id) => uses[id] >= limit);
      const steps: { variety: Variety; relaxed: boolean }[] = [
        ...(banned.length ? [{ variety: { rule: "varied", banned } as Variety, relaxed: false }] : []),
        { variety: { rule: "varied" }, relaxed: false },
        { variety: { rule: "loose" }, relaxed: true },
      ];
      // Stop at the first step that is about as good as the first option; otherwise keep the best,
      // preferring the more varied step unless a looser one is better by more than the slack.
      // (in cost, shortfalls plus food penalties, as the steps are compared: before 19 Dec 2026 this used the shortfall
      // alone, so with recipes on, whose loose foods cost something, no step ever counted as good and all three ran)
      const good = (firstCost ?? input.previousBest ?? 0) + DIVERSITY.slack;
      let bestCost = Infinity;
      for (const step of steps) {
        const found = await search(step.variety);
        if (!found) continue;
        const cost = planCost(input, found.chosen);
        if (cost < bestCost - (best ? DIVERSITY.slack : 0)) { best = found; bestCost = cost; relaxed = step.relaxed; }
        if (bestCost <= good) break;
      }
    }
    if (!best && input.closest && !ranOut) {
      const more = k > 0 || earlier > 0;
      if (more) { best = await search({ rule: "near" }); if (best) closest = "repeat"; }
      if (!best && !ranOut) { best = await search(more ? { rule: "near" } : { rule: "loose" }, true); if (best) closest = "limits"; }
    }
    if (!best) break;
    const { chosen } = best;
    firstCost ??= planCost(input, chosen);
    const totals = totalsFor(chosen, Array.from(new Set([...allKeys, "energy"])));
    // the first option's finished search had the fewest rules, so no later option can cost less (see FLOOR)
    const objective = k === 0 && !earlier && !best.timedOut && !closest ? best.objective : undefined;
    plans.push({
      ...(objective !== undefined ? { objective } : {}),
      ...(best.timedOut ? { timedOut: true } : {}),
      ...(relaxed && !closest ? { relaxed: true } : {}),
      ...(closest ? { closest } : {}),
      items: chosen.map(({ food, grams }) => ({ id: food.id, name: food.name, grams, amountLabel: describeAmount(food, grams) })),
      totals,
      energy: totals.energy,
      score: shortfallScore(input.targets, totals),
    });
    onPlan?.(plans[plans.length - 1]);
    forbidden.push(chosen.map((c) => c.food.id));
    chosen.forEach((c) => (uses[c.food.id] = (uses[c.food.id] ?? 0) + 1));
  }
  return plans;
}
