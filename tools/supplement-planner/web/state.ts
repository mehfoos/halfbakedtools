// What is ticked, kept in the page address so a plan can be bookmarked or shared. Medicines are left out on purpose.
import { PRESETS, SUPPLEMENT_IDS, type SuppId } from "./data.ts";
import { DEFAULTS, type Options, type Product } from "./plan.ts";

export interface Combined { preset: string; parts: SuppId[] }
export interface State { take: SuppId[]; combined: Combined[]; options: Options }

export const emptyState = (): State => ({ take: [], combined: [], options: { ...DEFAULTS } });

const known = (ids: string[]): SuppId[] => SUPPLEMENT_IDS.filter((id) => ids.includes(id));
const pick = <T extends string>(v: string | null, allowed: readonly T[], otherwise: T): T => (allowed.includes(v as T) ? (v as T) : otherwise);

/** The most combined tablets one plan can hold. */
export const MAX_COMBINED = 5;

export function read(query: string): State {
  const q = new URLSearchParams(query);
  const combined = q.getAll("tablet").slice(0, MAX_COMBINED).flatMap((t) => {
    const [preset, parts = ""] = t.split(":");
    return PRESETS.some((p) => p.id === preset) ? [{ preset, parts: known(parts.split(",")) }] : [];
  });
  return {
    take: known((q.get("take") ?? "").split(",")), combined,
    options: {
      mode: pick(q.get("mode"), ["few", "best"] as const, DEFAULTS.mode),
      ironWithFood: q.get("iron") === "food",
      calcium: pick(q.get("calcium"), ["carbonate", "citrate", "unsure"] as const, DEFAULTS.calcium),
      selenium: pick(q.get("selenium"), ["selenite", "other", "unsure"] as const, DEFAULTS.selenium),
    },
  };
}

export function write(s: State): string {
  const parts: string[] = [], o = s.options;
  if (s.take.length) parts.push(`take=${s.take.join(",")}`);
  for (const c of s.combined) parts.push(`tablet=${c.preset}:${c.parts.join(",")}`);
  if (o.mode !== DEFAULTS.mode) parts.push(`mode=${o.mode}`);
  if (o.ironWithFood) parts.push("iron=food");
  if (o.calcium !== DEFAULTS.calcium) parts.push(`calcium=${o.calcium}`);
  if (o.selenium !== DEFAULTS.selenium) parts.push(`selenium=${o.selenium}`);
  return parts.length ? `?${parts.join("&")}` : "";
}

export function products(s: State, nameOf: (id: SuppId) => string): Product[] {
  return [
    ...s.take.map((id) => ({ id, name: nameOf(id), parts: [id] })),
    ...s.combined.map((c, i) => ({ id: `tablet-${i}`, name: PRESETS.find((p) => p.id === c.preset)!.name, parts: c.parts })),
  ];
}
