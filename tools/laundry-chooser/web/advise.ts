// Turns the ticks into four cards, and the machine answers into a suggestion. No page code here.
import { AT_40, AT_60, CARDS, LIQUID_FOR, NO_CONDITIONER, POWDER_FOR, type CardId, type MachineId, type When } from "./data.ts";
import { WASH_IDS, type Answer, type MachineOption, type OptionId } from "./options.ts";

export interface Card { id: CardId; label: string; heading: string; texts: string[] }
const list = (a: string[]) => a.join(", ").replace(/, ([^,]*)$/, " and $1");
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** The ticks, with what follows from them. */
export function answers(ticks: ReadonlySet<OptionId>): Set<Answer> {
  const has = (k: OptionId) => ticks.has(k), out = new Set<Answer>(ticks);
  if (has("wool") && WASH_IDS.filter(has).length === 1) out.add("only-wool");
  if (POWDER_FOR.some(([k]) => has(k))) out.add("powder");
  else if (!has("colour") && !LIQUID_FOR.some(([k]) => has(k))) out.add("no-form");
  return out;
}

export const applies = (w: When | undefined, a: ReadonlySet<Answer>) =>
  (w?.all ?? []).every((k) => a.has(k)) && (!w?.any || w.any.some((k) => a.has(k))) && !(w?.none ?? []).some((k) => a.has(k));

export function advise(ticks: ReadonlySet<OptionId>): Card[] {
  const a = answers(ticks), has = (k: Answer) => a.has(k);
  const picked = (from: [OptionId, string][]) => from.filter(([k]) => has(k)).map(([, name]) => name);
  const onlyWool = has("only-wool"), soft = has("soft");

  const type = onlyWool ? "A wool detergent" : `Bio${has("skin") ? ", without fragrance" : ""}${has("wool") ? ", plus a wool detergent" : ""}`;

  const powder = picked(POWDER_FOR), liquid = picked(LIQUID_FOR), forms: string[] = [];
  if (powder.length) forms.push(`powder for ${list(powder)}`);
  else if (has("cost") && liquid.length) forms.push("powder for most things");
  if (liquid.length) forms.push(`liquid for ${list(has("colour") ? ["colours", ...liquid] : liquid)}`);
  else if (has("colour")) forms.push(has("cost") ? "a colour powder for colours" : "liquid or a colour powder for colours");
  const form = forms.length ? capital(forms.join(", ")) : has("cost") ? "Powder" : "Powder or liquid";

  const never = picked(NO_CONDITIONER);
  const conditioner = has("skin") ? "Skip it"
    : never.length ? `Never on ${list(never)}${soft ? ". Elsewhere, try these first" : ". Skip it elsewhere too"}`
    : soft ? "Try these first, then a little if you must" : "Skip it";

  const at60 = picked(AT_60.filter(([k]) => k !== "mite" || !has("bed"))), at40 = picked(AT_40);
  const temperature = onlyWool && !at60.length ? "As the care label says"
    : capital([at60.length && `60 °C for ${list(at60)}`, at40.length && `40 °C for ${list(at40)}`, "30 °C for everyday clothes"].filter(Boolean).join(", "));

  const headings: Record<CardId, string> = { type, form, conditioner, temperature };
  return CARDS.filter((c) => c.id !== "form" || !onlyWool).map((c) => ({
    id: c.id, heading: headings[c.id], texts: c.rules.filter((r) => applies(r.when, a)).map((r) => r.text),
    label: c.id === "form" && (has("child") || has("small")) ? "Powder or liquid" : c.label,
  }));
}

export interface MachineAdvice { best: MachineId | "line"; heading: string; reason: string }
export function adviseMachine(ticks: ReadonlySet<MachineOption>): MachineAdvice {
  const heavy = ticks.has("often") || ticks.has("batch");
  if (!ticks.has("room")) return { best: "washer-dryer", heading: "A washer-dryer", reason: heavy
    ? "It's the one that fits, but expect to dry a full load in two goes, and higher bills." : "It suits a small home and occasional drying." };
  if (heavy) return { best: "two", heading: "Two machines, with a heat pump dryer", reason: "It dries better and costs least to run." };
  return { best: "line", heading: "A washing machine, and dry on a line or airer", reason: "You don't dry often enough by machine to need a dryer. Add one later if that changes." };
}
