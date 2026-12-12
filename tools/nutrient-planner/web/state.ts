// Planner settings: defaults, page-address (URL) encoding, file export/import,
// and the optional, opt-in "remember on this device" storage.
import type { Override } from "./solver.ts";
import type { Base, Diet, Source } from "./foods.ts";
import type { LifeStage, Sex } from "./profiles.ts";

export type BuilderItem = { id: string; grams: number };

export type Settings = {
  sex: Sex;
  age: number;
  weight: number | null;          // null = default for sex
  diet: Diet;
  standard: string;
  life: LifeStage;
  n: number;                      // maximum number of ingredients
  options: number;                // how many alternative plans
  energyLow: number | null;       // null = recommended band
  energyHigh: number | null;
  base: Base;                     // food preset
  toggled: string[];              // food ids switched away from the preset
  overrides: Record<string, Override>;
  mode: "suggest" | "build";
  builder: BuilderItem[];
  compare: boolean;               // show the other standards' targets on the charts
  vitaminD: boolean;              // suggestions also try to reach the vitamin D target from food
  recipesOnly: boolean;           // every suggested option includes a recipe (on by default since 7 Dec 2026)
  source: Source;                 // the first food table ticked (tables.json id; Blended when ticked); "" = the default for the standard
  extra: string[] | null;         // the other tables ticked, whose foods are added (foods already blended are not repeated); null = the default for the standard
};

/** Most options one search can ask for. The search runs in the visitor's browser and can be stopped at any
 *  time; the cap only stops a damaged or hostile link from asking for an endless search. */
export const MAX_OPTIONS = 50;

export const DEFAULTS: Settings = {
  sex: "female", age: 35, weight: null, diet: "none", standard: "uk", life: "none",
  n: 6, options: 3, energyLow: null, energyHigh: null, base: "common", toggled: [], overrides: {},
  mode: "suggest", builder: [], compare: true, vitaminD: false, recipesOnly: true, source: "", extra: null,
};

export const fresh = (): Settings => ({ ...DEFAULTS, toggled: [], overrides: {}, builder: [] });

/** Where opt-in remembered settings are kept: one key per page, so remembering on one page never changes the other. */
export const STORAGE_KEYS = { planner: "halfbakedtools.nutrient-planner.v2", finder: "halfbakedtools.food-finder.v1" } as const;
export type PageKind = keyof typeof STORAGE_KEYS;

const toB64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64 = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
const clampInt = (v: string | null, lo: number, hi: number) => {
  const n = v === null || v === "" ? NaN : Number(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : null;
};
// Food ids: planner ids ("milk", "u168421") and table ids ("cofid:12-313", "cofid:12-313:2").
const ID_RE = /^[a-z0-9:-]{1,40}$/;
const SOURCE_RE = /^[a-z0-9]{2,12}$/;

export function encode(s: Settings): string {
  const p = new URLSearchParams();
  p.set("sex", s.sex === "male" ? "m" : "f");
  p.set("age", String(s.age));
  if (s.weight !== null) p.set("w", String(s.weight));
  if (s.diet !== "none") p.set("d", s.diet === "vegan" ? "vegan" : "veg");
  if (s.standard !== "uk") p.set("s", s.standard);
  if (s.life !== "none") p.set("ls", s.life);
  if (s.n !== DEFAULTS.n) p.set("n", String(s.n));
  if (s.options !== DEFAULTS.options) p.set("o", String(s.options));
  if (s.energyLow !== null) p.set("el", String(s.energyLow));
  if (s.energyHigh !== null) p.set("eh", String(s.energyHigh));
  if (s.base !== "common") p.set("f", s.base);
  if (s.toggled.length) p.set("x", s.toggled.join("."));
  if (Object.keys(s.overrides).length) p.set("t", toB64(JSON.stringify(s.overrides)));
  if (s.mode === "build") p.set("mode", "build");
  if (!s.compare) p.set("cmp", "0");
  if (s.vitaminD) p.set("vd", "1");
  if (s.recipesOnly) p.set("rcp", "1");
  if (s.source) p.set("src", s.source);
  // Added tables: "srcx" with the Blended table, as links have always had it; "srca" with any other first table, because
  // links made before 12 Dec 2026 could carry "srcx" with a single table, where it was ignored (that table alone).
  const withBlend = !s.source || s.source === "blend";
  if (s.extra && withBlend) p.set("srcx", s.extra.length ? s.extra.join(".") : "none");
  if (s.extra?.length && !withBlend) p.set("srca", s.extra.join("."));
  if (s.builder.length) p.set("b", s.builder.map((b) => `${b.id}~${Math.round(b.grams * 10) / 10}`).join("_"));
  return p.toString();
}

export function decode(query: string): Settings {
  const p = new URLSearchParams(query);
  const s = fresh();
  s.sex = p.get("sex") === "m" ? "male" : "female";
  s.age = clampInt(p.get("age"), 1, 110) ?? DEFAULTS.age;
  s.weight = clampInt(p.get("w"), 10, 300);
  const d = p.get("d");
  if (d === "vegan") s.diet = "vegan";
  else if (d === "veg" || d === "vegetarian") s.diet = "vegetarian";
  if (p.get("s") && /^[a-z]{2}$/.test(p.get("s")!)) s.standard = p.get("s")!;
  const ls = p.get("ls");
  if (ls === "pregnancy" || ls === "lactation") s.life = ls;
  s.n = clampInt(p.get("n"), 1, 15) ?? DEFAULTS.n;
  s.options = clampInt(p.get("o"), 1, MAX_OPTIONS) ?? DEFAULTS.options;
  s.energyLow = clampInt(p.get("el"), 300, 6000);
  s.energyHigh = clampInt(p.get("eh"), 300, 6000);
  const f = p.get("f");
  if (f === "all" || f === "none") s.base = f;
  if (p.get("x")) s.toggled = p.get("x")!.split(".").filter((id) => ID_RE.test(id));
  if (p.get("t")) {
    try {
      const o = JSON.parse(fromB64(p.get("t")!));
      if (o && typeof o === "object") {
        for (const [k, v] of Object.entries(o as Record<string, Override>)) {
          if (!/^[a-zA-Z0-9]{1,30}$/.test(k) || !v || typeof v !== "object") continue;
          const clean: Override = {};
          if (typeof v.min === "number" && Number.isFinite(v.min)) clean.min = v.min;
          if (typeof v.max === "number" && Number.isFinite(v.max)) clean.max = v.max;
          if (Object.keys(clean).length) s.overrides[k] = clean;
        }
      }
    } catch { /* ignore a damaged link */ }
  }
  if (p.get("mode") === "build") s.mode = "build";
  if (p.get("cmp") === "0") s.compare = false;
  if (p.get("vd") === "1") s.vitaminD = true;
  // Recipes are on by default (owner, 7 Dec 2026), but a link records them only when on ("rcp=1"), as links did before,
  // so a link without "rcp" (including every link made before the change) keeps meaning "off".
  s.recipesOnly = p.get("rcp") === "1";
  if (SOURCE_RE.test(p.get("src") ?? "")) s.source = p.get("src")!;   // an unknown table falls back to the default on the page
  const tableList = (v: string) => [...new Set(v.split(".").filter((t) => SOURCE_RE.test(t) && t !== "blend" && t !== s.source))].slice(0, 10);
  const added = !s.source || s.source === "blend" ? p.get("srcx") : p.get("srca");
  if (added === "none") s.extra = [];
  else if (added) s.extra = tableList(added);
  if (p.get("b")) {
    for (const part of p.get("b")!.split("_")) {
      const [id, g] = part.split("~");
      const grams = Number(g);
      if (ID_RE.test(id ?? "") && Number.isFinite(grams) && grams > 0 && grams < 5000) s.builder.push({ id, grams });
    }
  }
  return s;
}

export function exportFile(s: Settings): Blob {
  return new Blob([JSON.stringify({ tool: "nutrient-planner", version: 2, query: encode(s) }, null, 2)], { type: "application/json" });
}

export async function importFile(file: File): Promise<Settings> {
  const data = JSON.parse(await file.text());
  if (data?.tool !== "nutrient-planner" || typeof data.query !== "string") throw new Error("This isn't a nutrient planner settings file.");
  return decode(data.query);
}

// Opt-in local storage. Nothing is written unless the person ticks "remember".
export function loadRemembered(kind: PageKind = "planner"): Settings | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS[kind]);
    return raw ? decode(raw) : null;
  } catch { return null; }
}
export function remember(s: Settings, kind: PageKind = "planner") {
  try { localStorage.setItem(STORAGE_KEYS[kind], encode(s)); } catch { /* storage unavailable */ }
}
export function forget(kind: PageKind = "planner") {
  try { localStorage.removeItem(STORAGE_KEYS[kind]); } catch { /* storage unavailable */ }
}
