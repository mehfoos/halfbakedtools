// What the plan rests on, in a sentence or two under the headline. Never a flat "one is enough": for many pairs there is
// little or nothing to go on, and a visitor may read only this. Pure, so the wording can be tested.
import { pairOf, SUPPLEMENT_IDS, type Pair } from "./data.ts";
import { makePlan, type Options, type Product } from "./plan.ts";

export function basis(products: Product[], o: Options): string {
  const taken = products.filter((p) => p.parts.length), ids = SUPPLEMENT_IDS.filter((id) => taken.some((p) => p.parts.includes(id)));
  const all = ids.flatMap((a, i) => ids.slice(i + 1).map((b) => pairOf(a, b))), pairs = all.length;
  if (taken.length < 2 || !pairs) return "";
  const found = all.filter((p): p is Pair => !!p), none = pairs - found.length, open = found.filter((p) => p.verdict === "unclear").length;
  const plan = makePlan(taken, o), best = makePlan(taken, { ...o, mode: "best" });
  // Pairs "Best absorption" would really separate; not those inside one tablet, which nothing can split.
  const careful = best.apart.length - plan.apart.length, one = plan.sittings.length === 1;

  const lead = careful ? `This setting splits only pairs the NIH or NHS flags. Studies suggest ${pairs === 1 ? "these two" : careful === 1 ? "one other pair" : `${careful} other pairs`} may be better apart.`
    : one && best.inside.length ? "Your combined tablet holds some that may be better apart, but you can't split it."
    : one ? "Nothing we found was strong enough to split these, but that isn't proof they're fine together." : "";
  if (pairs === 1) return `${lead}${none ? " We searched for studies of this pair and found none." : ""}`.trim();

  const makes = `What you take makes ${pairs} pairs.`, rest = none ? `, and nothing on the other ${none}` : "";
  const counts = !found.length ? "We found no study of any of them."
    : open === found.length ? `We found something on ${none ? open : "all of them"}, but ${open === 1 ? "it isn't" : "none is"} settled${rest}.`
    : `We found studies or official advice on ${none ? found.length : "all of them"}${open ? `, though ${open} ${open === 1 ? "isn't" : "aren't"} settled` : ""}${rest}.`;
  return `${lead} ${makes} ${counts}`.trim();
}
