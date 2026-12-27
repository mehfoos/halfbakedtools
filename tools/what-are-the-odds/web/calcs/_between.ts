// "Exactly, at least, at most or between?": what repeat, count, draw and several share. The labels are in fields.ts (`which`, `span`).
import { given, whole } from "../format.ts";
import type { FormKit } from "../ui.ts";

export type Which = "exactly" | "least" | "most" | "between";
export interface Counts { k: number; which: Which; lo: number; hi: number }

/** The state with "between 3 and 3" turned into "exactly 3", so that both read the same everywhere. */
export const plain = <T extends Counts>(s: T): T => (s.which === "between" && s.lo === s.hi ? { ...s, which: "exactly", k: s.lo } : s);
/** The counts asked for, both ends included. */
export const askedFor = ({ which, k, lo, hi }: Counts, max = Infinity): [number, number] =>
  which === "between" ? [lo, hi] : which === "exactly" ? [k, k] : which === "least" ? [k, max] : [0, k];
/** "at least 3", "between 1 and 3". */
export const inWords = ({ which, k, lo, hi }: Counts): string =>
  which === "between" ? `between ${whole(lo)} and ${whole(hi)}` : `${{ exactly: "exactly", least: "at least", most: "at most" }[which]} ${whole(k)}`;
/** The sentence after the answer line, for "between" only. */
export const bothIncluded = ({ which, lo, hi }: Counts): string[] => (which === "between" ? [`Both ${whole(lo)} and ${whole(hi)} are included.`] : []);

/** Problems with the boxes on show: a count above `max` (`tooMany` says what that is), or an upper end below the lower one. */
export function countProblems({ which, k, lo, hi }: Counts, max = Infinity, tooMany = ""): Record<string, string> {
  if (which !== "between") return k > max ? { k: tooMany } : {};
  return hi < lo ? { hi: `This can't be less than the "from" figure, ${given(lo)}.` } : hi > max ? { hi: tooMany } : {};
}
/** The boxes for the count or counts, and the choice between the four kinds. */
export const countInputs = (kit: FormKit, which: Which): HTMLElement[] =>
  [...(which === "between" ? [kit.pair(kit.number("lo"), kit.number("hi"))] : [kit.number("k")]), kit.choice("which")];
