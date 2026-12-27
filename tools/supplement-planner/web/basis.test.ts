import { test } from "node:test";
import assert from "node:assert/strict";
import { basis } from "./basis.ts";
import { nameOf, PRESETS, SUPPLEMENT_IDS, type SuppId } from "./data.ts";
import { DEFAULTS, makePlan, type Options, type Product } from "./plan.ts";

const one = (id: SuppId): Product => ({ id, name: nameOf(id), parts: [id] });
const say = (ids: SuppId[], o: Partial<Options> = {}, extra: Product[] = []) => basis([...ids.map(one), ...extra], { ...DEFAULTS, ...o });
const multi: Product = { id: "m", name: "Multi", parts: PRESETS[0].parts };

test("the line under the headline matches what the plan does", () => {
  assert.equal(say(["iron"]), "");
  assert.match(say(["calcium", "zinc"]), /^This setting .* these two may be better apart\.$/);
  assert.equal(say(["calcium", "zinc"], { mode: "best" }), "");
  assert.match(say(["vitamin-c", "selenium"], { selenium: "other" }), /^Nothing we found/);
  assert.match(say(["omega-3"], {}, [multi]), /^Your combined tablet holds some that may be better apart/);
  assert.match(say(["omega-3"], {}, [{ id: "t", name: "T", parts: ["calcium", "zinc"] }]), /^Your combined tablet/);
  assert.match(say(["vitamin-k", "copper"]), /found none\.$/);
  assert.match(say(["vitamin-k", "copper", "vitamin-b6"]), /We found no study of any of them\.$/);
  assert.match(say(["iron", "calcium", "vitamin-d"]), /^What you take makes 3 pairs\. We found studies or official advice on all of them\.$/);
});

test("a single sitting is never presented as settled, for any two or three supplements", () => {
  for (const a of SUPPLEMENT_IDS) for (const b of SUPPLEMENT_IDS) for (const c of SUPPLEMENT_IDS) {
    const ids = [...new Set([a, b, c])]; if (ids.length < 2) continue;
    if (makePlan(ids.map(one), DEFAULTS).sittings.length === 1) assert.match(say(ids), /isn't proof|may be better apart/, ids.join());
  }
});
