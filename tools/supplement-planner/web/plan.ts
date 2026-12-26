// Sorts what someone takes into sittings. Pure: no page, no text beyond titles. The rules are on the methods page.
import { byId, pairOf, type Food, type Pair, type SuppId } from "./data.ts";

/** few: separate only what an official body says to separate. best: also follow single studies. */
export type Mode = "few" | "best";
export interface Options {
  mode: Mode;
  /** Iron upsets the stomach, so it is taken with food. */
  ironWithFood: boolean;
  calcium: "carbonate" | "citrate" | "unsure";
  selenium: "selenite" | "other" | "unsure";
}
export const DEFAULTS: Options = { mode: "few", ironWithFood: false, calcium: "unsure", selenium: "unsure" };

/** One thing swallowed: a single supplement, or a tablet that holds several and can't be split. */
export interface Product { id: string; name: string; parts: SuppId[] }
export interface Sitting { food: Food; products: Product[] }
export interface Clash { pair: Pair; from: Product; to: Product }
export interface Plan {
  sittings: Sitting[];
  /** Pairs the plan keeps apart. */
  apart: Clash[];
  /** Pairs that would be kept apart but sit inside one tablet. */
  inside: { product: Product; pairs: Pair[] }[];
  /** Supplements that come from more than one product. */
  repeated: { id: SuppId; products: Product[] }[];
}

/** Does this pair have to be separated under these settings? */
export function mustSplit(pair: Pair | undefined, o: Options): boolean {
  if (!pair) return false;
  if (pair.verdict === "apart") return true;
  if (pair.verdict !== "study" || o.mode !== "best") return false;
  // The only study of vitamin C and selenium that found a clash used sodium selenite.
  if (pair.a === "selenium" || pair.b === "selenium") return o.selenium !== "other";
  return true;
}

export function foodFor(id: SuppId, o: Options): Food {
  if (id === "iron") return o.ironWithFood ? "meal" : "empty";
  if (id === "calcium" && o.calcium === "citrate") return "any";
  return byId.get(id)!.food;
}

/** A tablet that holds several goes with a meal if any part needs one; otherwise iron decides. */
export function productFood(p: Product, o: Options): Food {
  const needs = p.parts.map((id) => foodFor(id, o));
  return needs.includes("meal") ? "meal" : needs.includes("empty") ? "empty" : "any";
}

const crossPairs = (p: Product, q: Product): Pair[] =>
  p.parts.flatMap((a) => q.parts.filter((b) => b !== a).map((b) => pairOf(a, b)).filter((x): x is Pair => !!x));

const clash = (p: Product, q: Product, o: Options) => crossPairs(p, q).some((x) => mustSplit(x, o));

export function insidePairs(p: Product): Pair[] {
  return p.parts.flatMap((a, i) => p.parts.slice(i + 1).map((b) => pairOf(a, b)).filter((x): x is Pair => !!x));
}

const joinFood = (a: Food, b: Food): Food | null => (a === b || b === "any" ? a : a === "any" ? b : null);

/** The fewest sittings that keep every rule, for products that have one. */
function arrange(list: Product[], o: Options): Sitting[] {
  const food = new Map(list.map((p) => [p, productFood(p, o)]));
  const clashes = new Map(list.map((p) => [p, new Set(list.filter((q) => q !== p && clash(p, q, o)))]));
  const fixed = [...list].sort((p, q) => clashes.get(q)!.size - clashes.get(p)!.size);

  // Try every arrangement, giving up on any that already uses as many sittings as the best so far.
  let best: Sitting[] | null = null;
  const place = (i: number, now: Sitting[]) => {
    if (best && now.length >= best.length) return;
    if (i === fixed.length) { best = now.map((s) => ({ food: s.food, products: [...s.products] })); return; }
    const p = fixed[i], need = food.get(p)!;
    for (let k = 0; k < now.length; k++) {
      const s = now[k], joined = joinFood(s.food, need);
      if (!joined || s.products.some((q) => clashes.get(p)!.has(q))) continue;
      place(i + 1, now.map((t, j) => (j === k ? { food: joined, products: [...t.products, p] } : t)));
    }
    place(i + 1, [...now, { food: need, products: [p] }]);
  };
  place(0, []);
  return (best ?? []) as Sitting[];
}

/** Vitamin C may help iron, so of two plans with the same number of sittings the one that has them together wins. */
function withVitaminC(fixed: Product[], o: Options): Sitting[] {
  const plain = arrange(fixed, o);
  const c = fixed.find((p) => p.parts.length === 1 && p.parts[0] === "vitamin-c");
  if (!c) return plain;
  const irons = fixed.filter((p) => p.parts.includes("iron") && !clash(c, p, o)).sort((a, b) => a.parts.length - b.parts.length);
  if (!irons.length || plain.some((s) => s.products.includes(c) && s.products.some((p) => irons.includes(p)))) return plain;
  for (const iron of irons) {
    const both: Product = { id: "", name: "", parts: [...new Set([...iron.parts, ...c.parts])] };
    const plan = arrange([...fixed.filter((p) => p !== c && p !== iron), both], o);
    if (plan.length === plain.length) return plan.map((s) => ({ ...s, products: s.products.flatMap((p) => (p === both ? [iron, c] : [p])) }));
  }
  return plain;
}

export function makePlan(products: Product[], o: Options): Plan {
  const list = products.filter((p) => p.parts.length);
  // Products with no clash and no need for food or an empty stomach fit anywhere, so they are placed last.
  const free = list.filter((p) => productFood(p, o) === "any" && !list.some((q) => q !== p && clash(p, q, o)));
  const sittings = withVitaminC(list.filter((p) => !free.includes(p)), o);

  for (const p of free) {
    // Vitamin C goes with iron, where it may help; anything else joins the fullest sitting that isn't iron's, if any.
    const iron = sittings.find((s) => s.food !== "meal" && s.products.some((q) => q.parts.includes("iron")))
      ?? sittings.find((s) => s.products.some((q) => q.parts.includes("iron")));
    const others = sittings.filter((s) => s !== iron).sort((a, b) => b.products.length - a.products.length);
    const home = p.parts.includes("vitamin-c") && p.parts.length === 1 && iron ? iron : others[0] ?? iron;
    if (home) home.products.push(p); else sittings.push({ food: "any", products: [p] });
  }

  const order: Record<Food, number> = { empty: 0, meal: 1, any: 2 };
  sittings.sort((a, b) => order[a.food] - order[b.food] || b.products.length - a.products.length);
  for (const s of sittings) s.products.sort((p, q) => list.indexOf(p) - list.indexOf(q));

  const apart: Clash[] = [], seen = new Set<Pair>();
  list.forEach((p, i) => list.slice(i + 1).forEach((q) => crossPairs(p, q).forEach((pair) => {
    if (mustSplit(pair, o) && !seen.has(pair)) { seen.add(pair); apart.push({ pair, from: p, to: q }); }
  })));
  const inside = list.map((product) => ({ product, pairs: insidePairs(product).filter((x) => mustSplit(x, o)) })).filter((x) => x.pairs.length);
  const ids = [...new Set(list.flatMap((p) => p.parts))];
  const repeated = ids.map((id) => ({ id, products: list.filter((p) => p.parts.includes(id)) })).filter((x) => x.products.length > 1);
  return { sittings, apart, inside, repeated };
}

/** Plain title for a sitting. Sittings of one kind are numbered in words, since they must be at different times.
 *  `morning` names a medicine that has to be taken alone first thing, so that time isn't suggested. */
export function sittingTitle(s: Sitting, all: Sitting[], morning = ""): { title: string; hint: string } {
  if (s.food === "empty") {
    const n = all.filter((x) => x.food === "empty").indexOf(s);
    return n ? { title: `${n > 1 ? "At a third time" : "At another time"}, on an empty stomach`, hint: "" }
      : { title: "On an empty stomach", hint: morning ? `Not at the same time as ${morning}` : "For example, before breakfast" };
  }
  if (s.food === "meal") {
    const n = all.filter((x) => x.food === "meal").indexOf(s);
    return { title: ["With a meal", "With a different meal", "With a third meal", "With a fourth meal"][n] ?? "With another meal",
      hint: n ? "" : "One with some fat in it" };
  }
  const n = all.filter((x) => x.food === "any").indexOf(s) + +all.some((x) => x.food !== "any");
  return { title: ["At any time", "At another time", "At a third time"][n] ?? "At yet another time", hint: "With or without food" };
}
