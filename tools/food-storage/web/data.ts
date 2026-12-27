// Every storage time the tool shows, as its source gives it. Nothing is estimated: a body that gives no time for a food
// has no entry. `fridge` on a body is the fridge temperature its page asks for, where it gives one. Fridge times are in days and freezer times in months; `text` is the time as the source words it.

export type Place = "fridge" | "freezer";
export const PLACES: Place[] = ["fridge", "freezer"];

export const BODIES = [
  { id: "us", country: "United States", name: "FoodSafety.gov", ref: "us-chart", fridge: "4 °C or below" },
  { id: "ca", country: "Canada", name: "Health Canada", ref: "canada-storage", fridge: "4 °C or below" },
  { id: "uk", country: "United Kingdom", name: "Food Standards Agency", ref: "fsa-chill", fridge: "0 to 5 °C" },
  { id: "sc", country: "Scotland", name: "Food Standards Scotland", ref: "fss-storage", fridge: "0 to 5 °C" },
  { id: "ie", country: "Ireland", name: "Food Safety Authority of Ireland", ref: "fsai-storage", fridge: "0 to 5 °C" },
  { id: "nl", country: "Netherlands", name: "Voedingscentrum", ref: "nl-leftovers", fridge: "4 °C" },
  { id: "fr", country: "France", name: "Santé publique France (Manger Bouger)", ref: "fr-guide", fridge: "0 to 4 °C in the coldest part" },
  { id: "de", country: "Germany", name: "Federal Institute for Risk Assessment (BfR)", ref: "bfr-mealprep", fridge: "7 °C at most, better 5 °C" },
  { id: "no", country: "Norway", name: "Norwegian Food Safety Authority", ref: "no-storage", fridge: "below 4 °C" },
  { id: "fi", country: "Finland", name: "Finnish food authority (Evira)", ref: "fi-tips", fridge: "2 to 6 °C" },
  { id: "it", country: "Italy", name: "Ministry of Health", ref: "it-fridge", fridge: "4 to 5 °C on the middle shelf" },
  { id: "at", country: "Austria", name: "Public health portal", ref: "at-freezer" },
  { id: "es", country: "Spain", name: "Food safety agency (AESAN)", ref: "es-freezer" },
  { id: "au", country: "Australia", name: "CSIRO (national science agency)", ref: "csiro-fridge", fridge: "below 5 °C" },
  { id: "nsw", country: "Australia (New South Wales)", name: "NSW Food Authority", ref: "nsw-leftovers", fridge: "below 5 °C" },
  { id: "nz", country: "New Zealand", name: "Ministry for Primary Industries", ref: "nz-leftovers" },
  { id: "hk", country: "Hong Kong", name: "Centre for Food Safety", ref: "hk-leftovers", fridge: "4 °C or below" },
] as const;
export type BodyId = (typeof BODIES)[number]["id"];
export const body = (id: BodyId) => BODIES.find((b) => b.id === id)!;

export interface Time { body: BodyId; from: number; to: number; text: string; note?: string; ref: string; cold?: boolean }
/** `tooGeneral` lists bodies whose freezer time is left out because it is only for meat in general. */
export interface Food { id: string; name: string; group: string; fridge: Time[]; freezer: Time[]; freezerNote?: string; tooGeneral?: BodyId[] }

const plural = (n: string, unit: string) => `${n} ${unit}${n === "1" ? "" : "s"}`;
/** A time in days (fridge) or months (freezer). `scale` is 7 where the source counts in weeks, 12 in years. */
const time = (unit: string, scale = 1) => (id: BodyId, from: number, to = from, note?: string, ref: string = body(id).ref): Time =>
  ({ body: id, from: from * scale, to: to * scale, text: plural(from === to ? `${from}` : `${from} to ${to}`, unit), ...(note ? { note } : {}), ref });
const days = time("day"), weeks = time("week", 7), months = time("month"), years = time("year", 12);
const hours = (id: BodyId, h: number, note?: string, ref: string = body(id).ref): Time => ({ body: id, from: h / 24, to: h / 24, text: `${h} hours`, ...(note ? { note } : {}), ref });

/** A time the source gives only for a fridge at 0 to 3 °C, colder than most. It is shown but left out of the headings. */
const cold = (t: Time): Time => ({ ...t, note: `${t.note ? `${t.note}. ` : ""}Only for a fridge at 0 to 3 °C`, cold: true });

const MEAT = "Fresh meat in general", FISH = "Fish in general. Cook it the day you buy it", SHELF = "On the coldest shelf, about 2 °C", IT_FISH = `Fish in general, gutted and washed. ${SHELF}`, POULTRY = "Chicken or turkey", FROZEN = "Meat in general";

export const FOODS: Food[] = [
  { id: "leftovers", name: "Leftovers", group: "Cooked food",
    fridge: [days("us", 3, 4, "Cooked meat or poultry"), days("ca", 3, 4, "Cooked meat, stews, egg or vegetable dishes, poultry and fish"), hours("uk", 48, "24 hours for rice"), days("sc", 2, 2, undefined, "fss-chill"), days("ie", 2, 3), days("nl", 2), days("fr", 3, 3, "Home-made meals. Eat them as soon as possible"), days("de", 2, 3, "Heated meals. 1 day if part of it is raw. Says no general time can be given"), days("no", 2, 4, "Says no general time can be given for home-made food"), days("fi", 3, 4, "Prepared food"), days("au", 3, 4, "Cooked food. An older CSIRO page says 3 to 5 days in a fridge at 0 to 3 °C"), days("nsw", 3, 3, "2 days for cooked rice and pasta"), days("hk", 3), days("nz", 4, 4, "If eaten hot. 2 days if it has rice in it or is eaten cold")],
    freezer: [months("us", 2, 6, "Cooked meat or poultry"), months("ca", 2, 3, "Cooked meat, stews, egg or vegetable dishes. 4 to 6 months for poultry and fish"), months("nl", 3), months("fi", 3, 4, "Prepared food"), months("nsw", 3)] },
  { id: "rice", name: "Cooked rice or pasta", group: "Cooked food",
    fridge: [hours("uk", 24, "Rice", "fsa-facts"), hours("sc", 24, "Rice"), days("nsw", 2, 2, "Rice and pasta"), days("nz", 2, 2, "Leftovers with rice in them")], freezer: [] },
  { id: "soup", name: "Soup", group: "Cooked food",
    fridge: [days("us", 3, 4, "Soups and stews"), days("ca", 2, 3)], freezer: [months("us", 2, 3, "Soups and stews"), months("ca", 4), months("es", 2, 3, "Soups and stews")] },
  { id: "salad", name: "Egg, chicken or tuna salad", group: "Cooked food",
    fridge: [days("us", 3, 4), days("ca", 3, 5, "Deli or homemade salads"), days("sc", 2, 2, "Dishes containing eggs"), days("nz", 2, 2, "Cooked food normally eaten cold")], freezer: [], freezerNote: "The US says these don't freeze well, and Canada says not to freeze them." },
  { id: "mince", name: "Raw mince", group: "Raw meat and fish",
    fridge: [days("us", 1, 2), days("ca", 1, 2), days("fi", 1), hours("it", 24, SHELF), cold(days("au", 2, 3, "Also offal"))],
    freezer: [months("us", 3, 4), months("ca", 2, 3), months("uk", 2, 3, FROZEN), months("fi", 3, 4), months("es", 3, 4)], tooGeneral: ["at", "hk"] },
  { id: "sausages", name: "Raw sausages", group: "Raw meat and fish",
    fridge: [days("us", 1, 2), days("ca", 1, 2)], freezer: [months("us", 1, 2), months("ca", 1, 2)] },
  { id: "beef", name: "Raw beef, steak or joint", group: "Raw meat and fish",
    fridge: [days("us", 3, 5), days("ca", 2, 4), days("fi", 3, 5, MEAT), days("it", 3, 3, `${MEAT}. ${SHELF}`), cold(days("au", 3, 5, `${MEAT}. Up to 3 days wrapped, 5 unwrapped`))],
    freezer: [months("us", 4, 12), months("ca", 10, 12), months("uk", 2, 3, FROZEN), months("de", 3, 6), months("fi", 6, 12), months("at", 3, 12, FROZEN), months("es", 6, 12), months("hk", 6, 12, "Meat and other foods in general", "hk-store")] },
  { id: "pork", name: "Raw pork, chops or joint", group: "Raw meat and fish",
    fridge: [days("us", 3, 5), days("ca", 2, 4), days("fi", 3, 5, MEAT), days("it", 3, 3, `${MEAT}. ${SHELF}`), cold(days("au", 3, 5, `${MEAT}. Up to 3 days wrapped, 5 unwrapped`))],
    freezer: [months("us", 4, 12), months("ca", 8, 12), months("uk", 2, 3, FROZEN), months("de", 3, 6), months("fi", 3, 4), months("at", 3, 12, FROZEN), months("es", 6, 12), months("hk", 6, 12, "Meat and other foods in general", "hk-store")] },
  { id: "chicken", name: "Raw chicken, whole", group: "Raw meat and fish",
    fridge: [days("us", 1, 2), days("ca", 2, 3), days("fi", 1, 2), hours("it", 48, `${POULTRY}. ${SHELF}`), cold(days("au", 3, 3, "Poultry in general"))],
    freezer: [years("us", 1), years("ca", 1), months("de", 3, 3, "Poultry in general"), months("es", 9, 12, "Chicken in general")] },
  { id: "chicken-pieces", name: "Raw chicken, pieces", group: "Raw meat and fish",
    fridge: [days("us", 1, 2), days("ca", 2, 3), days("fi", 1, 2, "Chicken in general"), hours("it", 48, `${POULTRY}. ${SHELF}`), cold(days("au", 3, 3, "Poultry in general"))],
    freezer: [months("us", 9), months("ca", 6), months("de", 3, 3, "Poultry in general"), months("fi", 9), months("es", 9, 12, "Chicken in general")] },
  { id: "salmon", name: "Raw salmon", group: "Raw meat and fish",
    fridge: [days("us", 1, 3, "Fatty fish"), days("ca", 3, 4, "Fatty fish"), days("fi", 1, 1, FISH), hours("it", 24, IT_FISH), cold(days("au", 3, 3, "Seafood in general"))],
    freezer: [months("us", 2, 3, "Fatty fish"), months("ca", 2, 2, "Fatty fish"), months("de", 6, 6, "Fish in general"), months("fi", 2, 3, "Fish fillets in general"), months("es", 2, 3, "Oily fish")] },
  { id: "white-fish", name: "Raw white fish, such as cod", group: "Raw meat and fish",
    fridge: [days("us", 1, 3), days("ca", 3, 4), days("fi", 1, 1, FISH), hours("it", 24, IT_FISH), cold(days("au", 3, 3, "Seafood in general"))],
    freezer: [months("us", 6, 8, "4 to 8 months for some, such as pollock"), months("ca", 6), months("de", 6, 6, "Fish in general"), months("fi", 2, 3, "Fish fillets in general"), months("es", 6, 8)] },
  { id: "bacon", name: "Bacon", group: "Cured and sliced meat",
    fridge: [weeks("us", 1), weeks("ca", 1), cold(weeks("au", 2, 3, "Cured meat. Three weeks is for unwrapped meat"))], freezer: [months("us", 1), months("ca", 1)] },
  { id: "deli", name: "Sliced cold meat, opened", group: "Cured and sliced meat",
    fridge: [days("us", 3, 5), days("ca", 3, 5, "3 to 4 days if packed at the deli counter"), days("fi", 5, 7, "Cold meats and sausages"), days("it", 3, 3, "Sliced meats sold loose"), days("au", 4, 5, "Counted from the day you buy it")],
    freezer: [months("us", 1, 2), months("ca", 1, 2), months("es", 1, 2, "Cold meats and sausages")] },
  { id: "eggs", name: "Eggs in the shell", group: "Eggs",
    fridge: [weeks("us", 3, 5), weeks("ca", 3, 4), weeks("au", 3, 6, "In the coldest part of the fridge. Less if the shop kept them at room temperature")], freezer: [], freezerNote: "The US and Canada both say not to freeze eggs in the shell." },
  { id: "boiled-eggs", name: "Hard-boiled eggs", group: "Eggs",
    fridge: [weeks("us", 1), weeks("ca", 1), days("sc", 2)], freezer: [], freezerNote: "The US says not to freeze these, and Canada says they don't freeze well." },
];
export const GROUPS = [...new Set(FOODS.map((f) => f.group))];
export const food = (id: string) => FOODS.find((f) => f.id === id);

/** Shortest time first; of two that end together, the one that starts sooner. Ties keep the order of BODIES. */
export const inOrder = (times: readonly Time[]) => [...times].sort((a, b) => a.to - b.to || a.from - b.from);

/** From the shortest time any body gives to the longest, in weeks where both ends are whole weeks. Times that need an
 * extra-cold fridge are left out: in an ordinary one they could be too long. */
export function span(all: readonly Time[], place: Place): string {
  const times = all.filter((t) => !t.cold);
  const a = Math.min(...times.map((t) => t.from)), b = Math.max(...times.map((t) => t.to));
  const weekly = place === "fridge" && a % 7 === 0 && b % 7 === 0, per = weekly ? 7 : 1;
  return plural(a === b ? `${a / per}` : `${a / per} to ${b / per}`, place === "freezer" ? "month" : weekly ? "week" : "day");
}
