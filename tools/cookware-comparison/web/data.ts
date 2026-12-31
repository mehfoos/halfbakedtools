// Every statement the tool makes about a material, with its references (ids in references.json) and, where it can be
// judged, a rating. Nothing here is estimated: a material a source doesn't cover has no entry and shows as "No data".

export type ListId = "pan" | "box";
export const LISTS: { id: ListId; name: string }[] = [
  { id: "pan", name: "Pots and pans" },
  { id: "box", name: "Dishes and containers" },
];

export const MATERIALS = [
  { id: "aluminium", name: "Bare aluminium", lists: ["pan", "box"] },
  { id: "anodised", name: "Anodised aluminium", lists: ["pan"] },
  { id: "stainless", name: "Stainless steel", lists: ["pan", "box"] },
  { id: "cast-iron", name: "Cast iron", lists: ["pan"] },
  { id: "carbon-steel", name: "Carbon steel", lists: ["pan"] },
  { id: "copper", name: "Lined copper", lists: ["pan"] },
  { id: "enamel", name: "Enamel on metal", lists: ["pan", "box"] },
  { id: "ptfe", name: "PTFE non-stick (Teflon)", lists: ["pan"] },
  { id: "ceramic-coating", name: "Ceramic non-stick", lists: ["pan"] },
  { id: "glass", name: "Glass", lists: ["box"] },
  { id: "glazed-ceramic", name: "Glazed ceramic", lists: ["box"] },
  { id: "polypropylene", name: "Plastic (polypropylene, code 5)", lists: ["box"] },
  { id: "melamine", name: "Melamine", lists: ["box"] },
  { id: "silicone", name: "Silicone", lists: ["box"] },
] as const;
export type MaterialId = (typeof MATERIALS)[number]["id"];
export const MATERIAL_IDS = MATERIALS.map((m) => m.id) as MaterialId[];
export const nameOf = (id: MaterialId) => MATERIALS.find((m) => m.id === id)!.name;
export const inList = (list: ListId) => MATERIALS.filter((m) => (m.lists as readonly ListId[]).includes(list)).map((m) => m.id) as MaterialId[];

/** 1 suits it, 0 depends or sources disagree, -1 doesn't suit it. */
export type Rating = 1 | 0 | -1;
export const WORDS: Record<Rating, string> = { 1: "Suits it", 0: "Depends", [-1]: "Doesn't suit it" };
export interface Remark { text: string; refs: string[] }
export interface Cell extends Remark { rating: Rating; band?: Band }
type Cells = Partial<Record<MaterialId, Cell>>;

const c = (rating: Rating, text: string, refs: string[]): Cell => ({ rating, text, refs });

// ---- Everyday use ---------------------------------------------------------------------------------------------------

export interface Use { id: string; label: string; hint?: string; lists: ListId[]; cells: Cells }
export const USES: Use[] = [
  {
    id: "nonstick", label: "Food doesn't stick", lists: ["pan"],
    cells: {
      stainless: c(-1, "Food can stick, and it can be hard to clean", ["ikea-materials", "cr-buying"]),
      "cast-iron": c(0, "Depends on seasoning: a baked-on layer of oil that you keep up", ["idaho-cookware", "cr-buying"]),
      "carbon-steel": c(0, "Depends on seasoning. It gets better with use", ["ikea-materials"]),
      enamel: c(0, "Enamel baking tins need greasing. Pans aren't covered", ["vz-silicone"]),
      ptfe: c(1, "Even delicate food comes away easily, with little or no oil", ["cr-buying", "choice-ceramic"]),
      "ceramic-coating": c(0, "Most pans tested stuck a little without oil, and the effect fades with use", ["choice-ceramic", "rossi-2022"]),
    },
  },
  {
    id: "oven", label: "Can go in the oven", lists: ["pan", "box"],
    cells: {
      stainless: c(1, "Yes, if the handle is oven safe too", ["ikea-materials", "consumernz-frying"]),
      "cast-iron": c(1, "Yes, though check the handle", ["ikea-materials", "consumernz-frying"]),
      "carbon-steel": c(1, "Yes", ["ikea-materials"]),
      enamel: c(1, "Yes: enamel baking tins are suggested as a lasting choice", ["vz-silicone"]),
      ptfe: c(0, "Depends on the heat. Canada says stay under 260 °C, and Consumer NZ says not to use high heat", ["canada-cookware", "consumernz-frying"]),
      "ceramic-coating": c(0, "Depends on the heat. IKEA's limit is 250 °C", ["ikea-materials"]),
      glass: c(1, "Yes, in a fully heated oven, but never under the grill", ["iowa-glass"]),
      "glazed-ceramic": c(1, "Yes: pottery does better in the oven than on the hob", ["idaho-cookware"]),
      polypropylene: c(-1, "Not for food over 120 °C", ["cfs-2015"]),
      melamine: c(-1, "Not for hot food", ["bfr-melamine"]),
      silicone: c(1, "Yes, up to 200 °C (Germany) or 220 °C (Canada)", ["vz-silicone", "canada-cookware"]),
    },
  },
  {
    id: "dishwasher", label: "Can go in the dishwasher", lists: ["pan", "box"],
    cells: {
      aluminium: c(0, "Sources disagree. It can spot or darken", ["choice-dishwasher", "cr-dishwasher", "ikea-materials"]),
      anodised: c(-1, "It can be damaged and lose its colour", ["choice-dishwasher"]),
      stainless: c(1, "Generally fine", ["cr-dishwasher", "ikea-materials", "choice-dishwasher"]),
      "cast-iron": c(-1, "It strips the seasoning, and the pan can rust", ["choice-dishwasher", "cr-dishwasher"]),
      "carbon-steel": c(-1, "Wash by hand", ["ikea-materials"]),
      copper: c(-1, "It can discolour or warp", ["choice-dishwasher", "cr-dishwasher"]),
      enamel: c(0, "Enamelware is fine, but enamelled cast iron can rust at the rim and lose its shine", ["choice-dishwasher"]),
      ptfe: c(-1, "It wears the coating, unless the maker says it's safe", ["choice-dishwasher", "cr-dishwasher", "consumernz-frying"]),
      "ceramic-coating": c(0, "Most makers say it can, but CHOICE advises washing by hand. One tested coating lost its non-stick", ["choice-ceramic", "rossi-2022"]),
      glass: c(0, "Fine if marked dishwasher safe. Delicate pieces can cloud, scratch or break", ["choice-dishwasher"]),
      "glazed-ceramic": c(1, "Mostly fine, but not hand-painted pieces", ["cr-dishwasher", "choice-dishwasher"]),
      polypropylene: c(0, "Only if marked dishwasher safe", ["choice-dishwasher", "cr-dishwasher"]),
      silicone: c(1, "Yes, for silicone bakeware", ["choice-dishwasher"]),
    },
  },
  {
    id: "induction", label: "Works on an induction hob", lists: ["pan"],
    cells: {
      aluminium: c(0, "Only if combined with a magnetic metal in the base", ["which-induction", "consumernz-frying"]),
      anodised: c(0, "Only if combined with a magnetic metal in the base", ["which-induction", "consumernz-frying"]),
      stainless: c(1, "Usually. Check that a magnet sticks", ["which-induction", "consumernz-frying"]),
      "cast-iron": c(1, "Yes", ["which-induction", "ikea-materials"]),
      "carbon-steel": c(1, "Yes", ["ikea-materials"]),
      copper: c(0, "Only if combined with a magnetic metal in the base", ["which-induction", "consumernz-frying"]),
      enamel: c(1, "Yes, for enamelled cast iron", ["ikea-materials"]),
      ptfe: c(0, "Depends on the metal under the coating", ["consumernz-frying", "which-induction"]),
      "ceramic-coating": c(0, "Depends on the metal under the coating", ["consumernz-frying"]),
    },
  },
  {
    id: "even", label: "Heats evenly", hint: "Tested empty over gas: the difference between spots over the flames and the gaps between them", lists: ["pan"],
    cells: {
      aluminium: c(1, "Fairly even: differences of 30 to 70 °C", ["higo-2001"]),
      anodised: c(1, "Aluminium spreads heat well", ["higo-2001"]),
      copper: c(1, "Fairly even: differences of 40 to 60 °C", ["higo-2001"]),
      ptfe: c(1, "Among the most even, when the metal underneath is aluminium: differences of 20 to 40 °C", ["higo-2001"]),
      stainless: c(0, "Plain steel has hot spots. A layer of aluminium fixes most of it", ["higo-2001"]),
      "cast-iron": c(0, "Sources disagree. One study measured hot spots, with differences of 85 to 100 °C, but a US university guide says it heats evenly", ["higo-2001", "vt-1976"]),
      "carbon-steel": c(-1, "Hot spots: differences of 85 to 100 °C", ["higo-2001"]),
      enamel: c(-1, "Hot spots with enamel on iron: differences of 90 to 110 °C", ["higo-2001"]),
    },
  },
  {
    id: "light", label: "Light to lift", hint: "By description only: no weights found yet", lists: ["pan"],
    cells: {
      aluminium: c(1, "The lightest", ["consumernz-frying"]),
      anodised: c(0, "Thicker than plain aluminium", ["consumernz-frying"]),
      stainless: c(0, "Usually heavier than aluminium", ["consumernz-frying"]),
      "cast-iron": c(-1, "Very heavy", ["consumernz-frying", "ikea-materials"]),
      "carbon-steel": c(0, "Lighter than cast iron", ["ikea-materials"]),
      enamel: c(-1, "Enamelled cast iron is heavy. Thin enamelled steel isn't covered", ["ikea-materials"]),
    },
  },
  {
    id: "searing", label: "Copes with high heat", lists: ["pan"],
    cells: {
      aluminium: c(0, "Sources disagree. Canada says low or medium heat, and Consumer NZ says uncoated pans can take high heat", ["canada-cookware", "consumernz-frying"]),
      stainless: c(1, "Can be used at high temperatures", ["consumernz-frying"]),
      "cast-iron": c(1, "Can be used at high temperatures", ["consumernz-frying"]),
      "carbon-steel": c(1, "Good for searing at high heat", ["oxo-carbon", "consumernz-frying"]),
      ptfe: c(-1, "Don't use at high heat, and never heat it empty", ["consumernz-frying", "canada-cookware", "bfr-ptfe"]),
      "ceramic-coating": c(-1, "Not a good choice for high heat", ["choice-ceramic", "alaboodi-2024"]),
      enamel: c(0, "Sources disagree. A 1976 US university guide says to avoid very high heat, but Consumer NZ says pans without a non-stick coating can typically take it", ["vt-1976", "consumernz-frying"]),
    },
  },
  {
    id: "microwave", label: "Can go in the microwave", lists: ["box"],
    cells: {
      glass: c(1, "Yes, if marked for it", ["clemson-microwave", "unl-microwave"]),
      "glazed-ceramic": c(1, "Yes, without metal trim", ["clemson-microwave"]),
      stainless: c(-1, "No, unless the oven's maker allows metal", ["clemson-microwave"]),
      enamel: c(-1, "No: it is metal underneath", ["clemson-microwave"]),
      aluminium: c(-1, "No foil trays, unless the oven's maker allows them", ["clemson-microwave"]),
      polypropylene: c(0, "Only if marked microwave safe", ["sfa-plastic", "clemson-microwave"]),
      melamine: c(-1, "No", ["bfr-melamine"]),
    },
  },
  {
    id: "freezer", label: "Can go in the freezer", lists: ["box"],
    cells: {
      glass: c(0, "Only toughened jars or dishes made for it. Leave room for the food to expand", ["nchfp-containers", "pyrex-care"]),
      "glazed-ceramic": c(0, "Yes, but avoid sudden changes of temperature", ["osu-freezing", "pyrex-care"]),
      stainless: c(1, "Metal containers can be used", ["osu-freezing"]),
      polypropylene: c(1, "Rigid plastic freezer containers suit all foods. Reused yoghurt tubs don't", ["nchfp-containers", "osu-freezing"]),
      aluminium: c(0, "Heavy foil is a good wrap, but not for acidic food", ["nchfp-containers", "osu-freezing"]),
    },
  },
  {
    id: "fridge", label: "Good for keeping food in the fridge", hint: "Few sources compare materials for this", lists: ["box"],
    cells: {
      glass: c(1, "Yes", ["pyrex-care", "vdh-bpa"]),
      "glazed-ceramic": c(1, "Yes", ["pyrex-care", "vdh-bpa"]),
      stainless: c(0, "Not covered directly. Don't leave acidic or salty food in it for long", ["clemson-cookware"]),
      polypropylene: c(0, "Yes, but not oily or very acidic food for long", ["cfs-2015"]),
      aluminium: c(-1, "Not for acidic or salty food", ["bfr-aluminium"]),
    },
  },
  {
    id: "thermal", label: "Straight from freezer to oven", lists: ["box"],
    cells: {
      glass: c(-1, "No, unless the maker says so. It can shatter", ["iowa-glass", "osu-freezing"]),
      "glazed-ceramic": c(-1, "Avoid sudden, extreme changes of temperature", ["osu-freezing"]),
      polypropylene: c(-1, "Not for food over 120 °C", ["cfs-2015"]),
      melamine: c(-1, "Not for hot food", ["bfr-melamine"]),
    },
  },
];

// ---- What gets into food --------------------------------------------------------------------------------------------

/** little: tests or reviews found little passes. care: tests or advice show some passes. against: a source advises
 *  against it, and this wins even if another body disagrees. No entry means no data, never "safe". */
export type Band = "little" | "care" | "against";
export const BANDS: Record<Band, { label: string; rating: Rating }> = {
  little: { label: "Little passes", rating: 1 },
  care: { label: "Take care", rating: 0 },
  against: { label: "Advised against", rating: -1 },
};
export const CONDITIONS = [
  { id: "acid", label: "Acidic or salty food", wish: "Acidic or salty food", hint: "Tomatoes, vinegar, citrus, rhubarb" },
  { id: "hot", label: "Hot food or cooking", wish: "Hot food or cooking", hint: "How little passes into food when hot" },
  { id: "fatty", label: "Fatty food", wish: "Fatty food" },
  { id: "long", label: "Long contact", wish: "Food kept in it a long time" },
  { id: "worn", label: "Worn, scratched or old", wish: "Even when worn, scratched or old" },
] as const;
export type ConditionId = (typeof CONDITIONS)[number]["id"];
export const CONDITION_IDS = CONDITIONS.map((x) => x.id) as ConditionId[];

const band = (b: Band, text: string, refs: string[]): Cell => ({ band: b, rating: BANDS[b].rating, text, refs });
export const PASSES: Partial<Record<MaterialId, Partial<Record<ConditionId, Cell>>>> = {
  aluminium: {
    acid: band("against", "Don't prepare or store it. It dissolves more aluminium", ["bfr-aluminium", "canada-cookware", "coe-2024"]),
    hot: band("care", "More passes with heat and time, above all when food is kept warm in uncoated trays", ["bfr-aluminium", "coe-2024"]),
    long: band("against", "Avoid long storage", ["canada-cookware", "coe-2024"]),
    worn: band("care", "Canada says worn or pitted pans pass on more. In one study, pans used for two months released less than new ones, but they weren't described as worn", ["canada-cookware", "sultan-2023"]),
  },
  anodised: {
    acid: band("care", "New anodised pans passed about a fifth as much aluminium as bare ones in one study, but nearly as much after two months' use. The pans were made in Pakistan, where the authors say most are poorly anodised", ["canada-cookware", "sultan-2023"]),
    worn: band("against", "Don't cook in scratched or worn pieces", ["canada-cookware"]),
  },
  stainless: {
    acid: band("care", "Studies disagree. Tomato sauce cooked with pieces of steel picked up nickel. Tests of real pans found almost none, or less than usually sets off an allergy. One of those was by a nickel industry body", ["kamerud-2013", "coe-2024", "guarneri-2017", "flint-1995", "vrochte-1991"]),
    hot: band("care", "In one study nickel rose up to 26 times in hot tomato sauce. It used pieces of steel, not a pan", ["kamerud-2013"]),
    long: band("care", "Nickel and chromium rose after 20 hours of cooking, but not clearly between 2 and 6 hours", ["kamerud-2013"]),
    worn: band("care", "New pans release most, and less with use. Its protective layer reforms if scratched, but one study still found some after ten uses", ["coe-2024", "kamerud-2013"]),
  },
  "cast-iron": {
    acid: band("care", "It adds iron to food. A tomato sauce tasted fine after 15 minutes and metallic after 30", ["sharma-2021", "coe-2024", "atk-acid"]),
    hot: band("care", "Cooking in it adds iron, which is often a benefit", ["sharma-2021"]),
  },
  copper: {
    acid: band("care", "Only while the lining is sound. Bare copper can cause sickness", ["canada-cookware", "clemson-cookware", "idaho-cookware"]),
    hot: band("care", "More tin passed from the lining when hot than in the fridge", ["banavi-2020"]),
    long: band("care", "More tin passed from the lining over time", ["banavi-2020"]),
    worn: band("against", "Don't use it once scratched or unlined", ["canada-cookware"]),
  },
  enamel: {
    acid: band("care", "7 of 70 items tested for lead went over Germany's limit. Acid tends to release more", ["bfr-metal"]),
    hot: band("care", "Typically 5 to 10 times more passed at 95 °C than at room temperature. It fell with repeated use", ["jrc-2024"]),
    long: band("care", "More passes the longer it stays hot", ["jrc-2024", "gould-1983"]),
  },
  ptfe: {
    acid: band("care", "Studies disagree. One found the banned chemical PFOA from 6 of 35 pans, and another found none from 26 non-stick items. Germany expects no harm in normal use", ["toptanci-2022", "bradley-2007", "bfr-ptfe"]),
    hot: band("care", "Fine in normal cooking, but never overheat it. Fumes can start above 260 °C", ["sfa-nonstick", "canada-cookware", "bfr-ptfe"]),
    worn: band("against", "Singapore says not to use a damaged coating. Germany expects no harm from swallowed flakes", ["sfa-nonstick", "bfr-ptfe"]),
  },
  "ceramic-coating": {
    acid: band("care", "Titanium passed into acidic liquid from one type of coating. What that means for health isn't clear", ["golja-slides", "efsa-e171"]),
    hot: band("care", "Titanium passed into hot liquid at 100 °C", ["fpf-2017", "golja-2017"]),
    worn: band("care", "Washing, scouring and scratching released small amounts more", ["addo-ntim-2018", "golja-2017"]),
  },
  glass: {
    acid: band("little", "Plain glass released little or no lead in tests with acid", ["kim-2022"]),
    hot: band("little", "Low in UK tests, and for nickel and chromium in Polish tests at 70 °C. Hotter tests weren't found", ["gts-migration", "szynal-2016"]),
    long: band("little", "Low in 24-hour tests, and for glass packaging", ["kim-2022", "seref-2025"]),
  },
  "glazed-ceramic": {
    acid: band("care", "Heavily decorated plates are the main worry: 24 to 64% of 42 tested in Germany went over the level its experts accept for lead. Plain ones weren't covered", ["bfr-ceramic"]),
    hot: band("care", "Early tests on one German plate found more passed with heat. EU tests mostly didn't", ["bfr-ceramic", "jrc-2024"]),
    worn: band("against", "Don't use pottery that shows a grey powder after washing", ["clemson-cookware"]),
  },
  polypropylene: {
    acid: band("care", "Avoid keeping very acidic food in it for long", ["cfs-2015"]),
    hot: band("care", "More passes with heat. Not for food over 120 °C", ["seref-2025", "cfs-2015"]),
    fatty: band("care", "More passes into fatty food, especially in the microwave", ["seref-2025", "harvard-plastic", "alin-2011"]),
    long: band("care", "More passes over time", ["seref-2025"]),
    worn: band("against", "Replace damaged, stained, cloudy or cracked containers", ["canada-cookware", "sfa-plastic", "harvard-plastic"]),
  },
  melamine: {
    acid: band("care", "Not stable with hot, acidic food. Cold acidic food isn't covered", ["bfr-melamine"]),
    hot: band("against", "Not for hot food or drinks: a lot of formaldehyde and melamine can pass into them in some cases", ["bfr-melamine"]),
    worn: band("against", "Replace it once damaged. Release continues for as long as you use it", ["bfr-melamine", "lund-2006"]),
  },
  silicone: {
    hot: band("care", "Little up to 100 °C. Around 150 °C most moulds reached the legal limit, though by the third hour all passed once the allowance for cakes was applied", ["meuwly-2005"]),
    fatty: band("care", "Chemicals from silicone passed into oily test food, and into chocolate cake. It fell with repeated baking", ["zhu-2025", "vz-silicone"]),
    worn: band("against", "Don't use worn or scratched moulds for food", ["vz-silicone"]),
  },
};
/** Advice that only applies when two conditions meet: it replaces the entry for `condition` when any of `with` is chosen too. */
export const TOGETHER: { material: MaterialId; condition: ConditionId; with: ConditionId[]; cell: Cell }[] = [
  { material: "polypropylene", condition: "long", with: ["acid", "fatty"], cell: band("against", "Avoid keeping oily or very acidic food in plastic for long", ["cfs-2015"]) },
  { material: "stainless", condition: "long", with: ["acid"], cell: band("care", "Makers warn against leaving acidic or salty food in it for long, because it can pit the steel", ["clemson-cookware"]) },
  { material: "cast-iron", condition: "long", with: ["acid"], cell: band("against", "Don't keep acidic food in bare iron for long", ["canada-cookware"]) },
];
export function passes(material: MaterialId, condition: ConditionId, all: readonly ConditionId[]): Cell | undefined {
  const t = TOGETHER.find((x) => x.material === material && x.condition === condition && x.with.some((w) => all.includes(w)));
  return t ? t.cell : PASSES[material]?.[condition];
}

// ---- Wishes ---------------------------------------------------------------------------------------------------------

/** A condition is offered as a wish only where at least this many materials in the list have data. */
export const MIN_DATA = 3;
export interface Wish { id: string; label: string; hint?: string; condition?: ConditionId }
export const covered = (list: ListId, condition: ConditionId) => inList(list).filter((m) => PASSES[m]?.[condition]).length;
export const usesFor = (list: ListId): Wish[] => USES.filter((u) => u.lists.includes(list)).map(({ id, label, hint }) => ({ id, label, hint }));
export const passesFor = (list: ListId): Wish[] => CONDITIONS.filter((x) => covered(list, x.id) >= MIN_DATA)
  .map((x) => ({ id: x.id, label: x.wish, hint: "hint" in x ? x.hint : undefined, condition: x.id }));
export const wishesFor = (list: ListId): Wish[] => [...usesFor(list), ...passesFor(list)];
export const WISH_IDS = [...new Set(LISTS.flatMap((l) => wishesFor(l.id).map((w) => w.id)))];
export function cellFor(wish: Wish, material: MaterialId, conditions: readonly ConditionId[]): Cell | undefined {
  return wish.condition ? passes(material, wish.condition, conditions) : USES.find((u) => u.id === wish.id)!.cells[material];
}

// ---- Notes beside a material: never rated, never part of the order --------------------------------------------------

export const MISSED: Record<MaterialId, Remark> = {
  aluminium: { text: "Thin pans warp and dent easily. Don't put a hot pan in cold water.", refs: ["consumernz-frying", "idaho-cookware"] },
  anodised: { text: "Don't put a hot pan in cold water: the base can warp.", refs: ["consumernz-frying"] },
  stainless: { text: "Food sticks. Add salt only once the water is boiling, or it can pit the steel.", refs: ["ikea-materials", "canada-cookware"] },
  "cast-iron": { text: "It rusts if left wet or soaking, needs seasoning with oil, and is brittle enough to crack.", refs: ["consumernz-frying", "idaho-cookware"] },
  "carbon-steel": { text: "It needs seasoning with oil, and again from time to time, or food will stick. Acidic food strips that layer.", refs: ["ikea-materials", "oxo-carbon"] },
  copper: { text: "Don't scour the inside: it can wear through a tin lining.", refs: ["cr-care"] },
  enamel: { text: "The coating is like glass. A hard knock can chip it, and sudden hot or cold can crack it.", refs: ["atk-enamel", "idaho-cookware"] },
  ptfe: { text: "Metal utensils and scouring scratch it. Don't preheat it empty.", refs: ["sfa-nonstick"] },
  "ceramic-coating": { text: "The non-stick wears off: it may need replacing every 2 to 3 years. Sudden cooling can chip it.", refs: ["choice-ceramic"] },
  glass: { text: "It's brittle. It can shatter if knocked, if it goes quickly between hot and cold, or if a hot dish is put down on something wet or cold. Throw it away once chipped or cracked.", refs: ["iowa-glass", "idaho-cookware", "pyrex-care"] },
  "glazed-ceramic": { text: "Sudden hot or cold can crack it. Don't use it once chipped or cracked.", refs: ["idaho-cookware", "osu-freezing", "pyrex-care"] },
  polypropylene: { text: "It can warp in a hot dishwasher. Loosen or remove the lid before microwaving.", refs: ["choice-dishwasher", "pyrex-care"] },
  melamine: { text: "It isn't for hot food or the microwave. Replace it once it looks worn or damaged.", refs: ["bfr-melamine"] },
  silicone: { text: "Don't cut food in it with a knife. Hot food can slide out quickly.", refs: ["vz-silicone", "canada-cookware"] },
};
export const HEALTH: Partial<Record<MaterialId, Remark>> = {
  aluminium: { text: "Canada says worn or pitted pans pass on more aluminium. Some imported aluminium pans can also leach lead.", refs: ["canada-cookware", "fda-2024"] },
  stainless: { text: "It can pass a little nickel into food, which may matter if you have a nickel allergy. Studies disagree on how much.", refs: ["kamerud-2013", "guarneri-2017", "flint-1995"] },
  "cast-iron": { text: "It adds iron to food, most clearly to acidic food.", refs: ["sharma-2021"] },
  copper: { text: "Don't use it once the lining is scratched or worn.", refs: ["canada-cookware"] },
  glass: { text: "Painted or gold rims and lead crystal can release lead. Don't store food or drink in lead crystal.", refs: ["rebeniak-2014", "kim-2022", "jrc-2017", "canada-crystal"] },
  enamel: { text: "7 of 70 enamelled items tested for lead in Germany went over its limit.", refs: ["bfr-metal"] },
  ptfe: { text: "Never heat it empty. Very hot PTFE gives off harmful fumes.", refs: ["canada-cookware", "bfr-ptfe"] },
  "glazed-ceramic": { text: "Some glazes release lead and cadmium. Use decorative pieces for show only.", refs: ["bfr-ceramic", "canada-cookware"] },
  polypropylene: { text: "Heat, fat, long contact and scratches can all increase what passes into food.", refs: ["seref-2025", "harvard-plastic"] },
  melamine: { text: "Hot food can release formaldehyde and melamine.", refs: ["bfr-melamine"] },
  silicone: { text: "New moulds release the most. Wash them and bake them empty first.", refs: ["meuwly-2005", "vz-silicone"] },
};
export const SUBSTANCES: (Remark & { name: string })[] = [
  { name: "Lead", text: "No safe level is known. It can come from some glazes, enamels and imported aluminium or brass pans.", refs: ["bfr-metal", "fda-2024"] },
  { name: "Cadmium", text: "Found in some glazes. German experts say it shouldn't pass into food at all.", refs: ["bfr-ceramic"] },
  { name: "Aluminium", text: "The EU's safe weekly amount is 1 mg per kg of body weight. Most people get about half of that from food already.", refs: ["bfr-aluminium"] },
  { name: "Nickel", text: "A concern mainly for people with a nickel allergy, and about 15% of people in Germany are sensitised to it.", refs: ["bfr-metal"] },
  { name: "Iron", text: "Often a benefit. A review found higher haemoglobin, the iron-carrying part of blood, in some trials, but asks for better studies. The exception is people with hereditary haemochromatosis, who store too much iron.", refs: ["sharma-2021", "coe-2024"] },
  { name: "Bisphenol A (BPA)", text: "Disputed. The EU food agency cut its safe amount 20,000-fold in 2023, and the EU medicines agency disagreed. The EU has banned it in materials that touch food.", refs: ["ema-2023", "efsa-bpa"] },
  { name: "Plastic particles", text: "Unknown. An EU review says actual release is much lower than early studies reported, and there isn't enough evidence yet to say how much people take in.", refs: ["efsa-particles"] },
];

/** Every reference in the order the tool first uses it: references.json follows this. */
export function citationOrder(): string[] {
  const all = [
    ...MATERIAL_IDS.map((m) => MISSED[m]), ...USES.flatMap((u) => Object.values(u.cells)),
    ...CONDITION_IDS.flatMap((x) => MATERIAL_IDS.map((m) => PASSES[m]?.[x])), ...TOGETHER.map((t) => t.cell),
    ...MATERIAL_IDS.map((m) => HEALTH[m]), ...SUBSTANCES,
  ];
  return [...new Set(all.flatMap((x) => x?.refs ?? []))];
}
