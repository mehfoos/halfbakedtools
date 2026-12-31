// Every statement the tool makes about a fibre, with its references (ids in references.json) and, where the statement
// can be judged, a rating. Nothing here is estimated: a fibre a source doesn't cover has no entry and shows as "No data".

export const FIBRES = [
  { id: "cotton", name: "Cotton", made: "The cotton plant", plastic: false, animal: false },
  { id: "linen", name: "Linen", made: "The flax plant", plastic: false, animal: false },
  { id: "wool", name: "Wool", made: "A sheep's fleece", plastic: false, animal: true },
  { id: "silk", name: "Silk", made: "Silkworm cocoons", plastic: false, animal: true },
  { id: "viscose", name: "Viscose (rayon)", made: "Wood or other plant pulp, dissolved and re-formed", plastic: false, animal: false },
  { id: "lyocell", name: "Lyocell (Tencel)", made: "Wood pulp, dissolved and re-formed", plastic: false, animal: false },
  { id: "polyester", name: "Polyester", made: "Oil or natural gas", plastic: true, animal: false },
  { id: "nylon", name: "Nylon", made: "Oil or natural gas", plastic: true, animal: false },
  { id: "acrylic", name: "Acrylic", made: "Oil or natural gas", plastic: true, animal: false },
] as const;
export type FibreId = (typeof FIBRES)[number]["id"];
export const FIBRE_IDS = FIBRES.map((f) => f.id) as FibreId[];
export const nameOf = (id: FibreId) => FIBRES.find((f) => f.id === id)!.name;

/** 2 very good, 1 good, 0 mixed or in between, -1 poor, -2 very poor. */
export type Rating = 2 | 1 | 0 | -1 | -2;
export const WORDS: Record<Rating, string> = { 2: "Very good", 1: "Good", 0: "Mixed", [-1]: "Poor", [-2]: "Very poor" };
export interface Cell { text: string; refs: string[]; rating?: Rating; value?: number; end?: number }
export interface Remark { text: string; refs: string[] }
export interface Measure {
  id: string;
  title: string;
  /** One or two sentences under the title. */
  note?: string;
  /** How the cloth is made or finished changes this: said beside the measure, never rated. */
  cloth?: Remark[];
  cells: Partial<Record<FibreId, Cell>>;
  /** For measures drawn as bars: the end of the axis and the unit. */
  bar?: { max: number; unit: string; axis: string };
  /** The wish this measure answers on the "Find a fabric" tab. */
  wish?: { label: string; hint?: string };
}

const c = (text: string, refs: string | string[], rating?: Rating): Cell =>
  ({ text, refs: [refs].flat(), ...(rating === undefined ? {} : { rating }) });

// ---- Moisture: UK and EU law, Regulation 1007/2011, Annex IX --------------------------------------------------------

const ALLOWANCE: Record<FibreId, number> = {
  cotton: 8.5, linen: 12, wool: 18.25, silk: 11, viscose: 13, lyocell: 13, polyester: 1.5, nylon: 6.25, acrylic: 2,
};
/** 15% or more is very good, 8% good, 3% poor and less very poor. */
export const moistureRating = (percent: number): Rating => (percent >= 15 ? 2 : percent >= 8 ? 1 : percent >= 3 ? -1 : -2);

// ---- Weight: density in g/cm³, Prata 2020, Table 1 (from Morton and Hearle). It has no figure for lyocell ------------

export const DENSITY: Partial<Record<FibreId, number>> = {
  cotton: 1.55, linen: 1.55, wool: 1.30, silk: 1.34, viscose: 1.52, polyester: 1.39, nylon: 1.14, acrylic: 1.19,
};
/** Under 1.25 is good, 1.5 or more is poor. The figures leave clear gaps at both limits. */
export const weightRating = (density: number): Rating => (density < 1.25 ? 1 : density >= 1.5 ? -1 : 0);

// ---- Strength when wet: Cotton Incorporated 2013, p. 19 (grams-force per denier, dry and wet ranges) ----------------

export const TENACITY: Partial<Record<FibreId, { dry: [number, number]; wet: [number, number] }>> = {
  cotton: { dry: [3.0, 5.0], wet: [3.3, 6.0] },
  linen: { dry: [5.5, 6.5], wet: [6.0, 7.8] },
  wool: { dry: [1.0, 1.7], wet: [0.7, 1.5] },
  silk: { dry: [2.4, 5.1], wet: [2.0, 4.3] },
  viscose: { dry: [1.0, 3.0], wet: [0.5, 1.5] },
  polyester: { dry: [2.5, 9.0], wet: [2.5, 9.0] },
  nylon: { dry: [2.3, 5.0], wet: [1.8, 4.0] },
  acrylic: { dry: [2.2, 2.4], wet: [1.8, 2.0] },
};
/** Wet strength as a share of dry strength, at the low and the high end of the printed ranges. */
export const wetShare = (t: { dry: [number, number]; wet: [number, number] }): [number, number] =>
  [t.wet[0] / t.dry[0], t.wet[1] / t.dry[1]];
/** By the larger loss: none is very good, up to a quarter good, up to 40% mixed, under half poor, half or more very poor. */
export function wetRating([low, high]: [number, number]): Rating {
  const share = Math.min(low, high);
  return share >= 1 ? 2 : share >= 0.75 ? 1 : share >= 0.6 ? 0 : share > 0.5 ? -1 : -2;
}

function wetText([low, high]: [number, number]): string {
  if (low === 1 && high === 1) return "Just as strong wet as dry";
  if (low > 1) return "Stronger wet than dry";
  const loss = [low, high].map((x) => Math.round((1 - x) * 100)).sort((a, b) => a - b);
  return loss[0] === loss[1] ? `Loses about ${loss[0]}% of its strength when wet` : `Loses about ${loss[0]} to ${loss[1]}% of its strength when wet`;
}

// ---- Breaking down: weight lost in soil (Sular 2019) or carbon released in compost (Collie 2024) --------------------

const soil = (value: number, rating: Rating): Cell => ({ text: `${value}% of its weight gone after 4 months in soil`, refs: ["sular-2019", "skilbeck-2025"], rating, value });

export const GROUPS: { title: string; measures: Measure[] }[] = [
  {
    title: "Weather and comfort",
    measures: [
      {
        id: "waterproof", title: "Keeping water out",
        note: "None is rated above Mixed, because no plain fibre keeps rain out. The figures show how much water the fibre itself takes in.",
        wish: { label: "Keeps water out", hint: "Needs a finish or membrane too" },
        cells: {
          cotton: c("Soaks up water easily: up to 24% of its weight in damp air, and it swells by 44 to 49% in water. It can be treated to repel water", ["naylor-csiro", "cookson-csiro", "nbs-1970"], -2),
          linen: c("Soaks up water easily, like cotton", ["naylor-csiro", "nbs-1970"], -2),
          wool: c("Its surface sheds light rain, but the fibre then soaks up a lot: up to 35% of its weight in damp air alone. In one test wet wool knits held about three times their weight in water, and nylon knits less than their own", ["naylor-csiro", "abdolmaleki-2026"], -1),
          silk: c("Soaks up water, and swells by 30 to 41% in it", ["cookson-csiro", "nbs-1970"], -2),
          viscose: c("Soaks up water easily. It swells by 45 to 82% in water, the most of the fibres in one table", ["cookson-csiro", "nbs-1970"], -2),
          lyocell: c("Holds as much moisture as viscose", "eu-1007", -2),
          polyester: c("Soaks up almost nothing: about 1% of its weight in damp air. Rain can still get between the threads", ["naylor-csiro", "cookson-csiro"], 0),
          nylon: c("Soaks up little: about 7% of its weight in damp air. Rain can still get between the threads", ["naylor-csiro", "cookson-csiro"], 0),
          acrylic: c("Soaks up little: about 7% of its weight in damp air. Rain can still get between the threads", ["naylor-csiro", "cookson-csiro"], 0),
        },
      },
      {
        id: "warm", title: "Warmth",
        cloth: [{ text: "Thickness matters most. In a 1948 US Army report on 24 wool cloths, the thicker ones were nearly always the warmer ones. It also cites a study of blankets where the kind of fibre made no difference. So a thick, fluffy fleece can be warm whatever it's made of.", refs: ["army-1948"] }],
        wish: { label: "Warm", hint: "Thickness matters more than the fibre" },
        cells: {
          cotton: c("In the middle. Less warm than wool or acrylic in a test of plain knits", "cubric-2022", 0),
          linen: c("Cool to wear", "uga-fibers", -1),
          wool: c("Warm. The warmest fibre for its thickness in two tests of plain knits", ["nbs-1970", "cubric-2022", "momotaz-2025"], 2),
          viscose: c("Modal, a type of viscose, kept in about half as much heat as cotton in one test of plain knits", "momotaz-2025", -1),
          lyocell: c("Slightly less warm than cotton in one test of plain knits", "momotaz-2025", 0),
          polyester: c("Kept in about half as much heat as cotton in one test of plain knits", "momotaz-2025", 0),
          nylon: c("The coolest in a test of plain knits, but also the thinnest", "cubric-2022", 0),
          acrylic: c("Warm for its weight. Warmer than cotton of the same thickness in a test of plain knits", ["nbs-1970", "cubric-2022"], 1),
        },
      },
      {
        id: "breathable", title: "Breathability",
        note: "Whether sweat vapour gets through, and whether the fibre takes sweat in.",
        cloth: [{ text: "Thin, open cloth breathes best. In one study a cotton mesh let through about 41 times as much air as a cotton terry.", refs: ["momotaz-2025"] }],
        wish: { label: "Breathable", hint: "Thin, open cloth breathes best" },
        cells: {
          cotton: c("Lets sweat vapour through, and takes sweat in", ["momotaz-2025", "cubric-2022", "nbs-1970"], 1),
          linen: c("Draws sweat away best of the natural fibres, and dries quickly", "uga-fibers", 1),
          wool: c("Lets sweat vapour through, and takes in more of it than any other common fibre", ["momotaz-2025", "cubric-2022", "naylor-csiro"], 1),
          silk: c("Described as breathable, and takes sweat in", ["eczema-uk", "nbs-1970"], 1),
          viscose: c("Bamboo viscose is described as breathable, and viscose takes sweat in", ["eczema-uk", "nbs-1970"], 1),
          lyocell: c("Lets sweat vapour through, and takes sweat in", ["momotaz-2025", "eu-1007"], 1),
          polyester: c("A thin knit lets sweat vapour through easily, but the fibre takes in almost none, and many people with eczema find it causes overheating", ["momotaz-2025", "naylor-csiro", "eczema-uk"], -1),
          nylon: c("A thin knit lets sweat vapour through easily, but the fibre takes in little, and many people with eczema find it causes overheating", ["cubric-2022", "naylor-csiro", "eczema-uk"], -1),
          acrylic: c("A knit let sweat vapour through about as well as cotton, but the fibre takes in very little", ["cubric-2022", "eu-1007"], 0),
        },
      },
      {
        id: "light", title: "Weight",
        note: "How heavy the fibre itself is for its size.",
        cloth: [{ text: "Any of them can make thin or thick cloth, so compare grams per square metre (gsm) if the seller gives it.", refs: [] }],
        wish: { label: "Light to wear or carry", hint: "How thick the cloth is matters too" },
        bar: { max: 1.6, unit: "g/cm³", axis: "0 to 1.6 g/cm³" },
        cells: Object.fromEntries((Object.keys(DENSITY) as FibreId[]).map((id) => [id, { text: `${DENSITY[id]!.toFixed(2)} g/cm³`, value: DENSITY[id], refs: ["prata-2020"], rating: weightRating(DENSITY[id]!) }])),
      },
    ],
  },
  {
    title: "Wearing it",
    measures: [
      {
        id: "skin", title: "On sensitive skin",
        note: "Advice for people with eczema or clothing dermatitis. A true allergy to a fibre is rare: dyes and finishes such as “non-iron” cause most allergic reactions.",
        wish: { label: "Suits sensitive skin" },
        cells: {
          cotton: c("The fabric most often recommended for people with eczema", ["eczema-uk", "dermnet"], 2),
          linen: c("Suggested, along with cotton, for people who react to clothing", "dermnet", 1),
          wool: c("Many people with eczema find it irritating. A 2017 review found it's coarse wool that itches, and that very fine merino is well tolerated", ["eczema-uk", "zallmann-2017"], 0),
          silk: c("Soft and breathable, though harder to wash and creams can mark it", "eczema-uk", 1),
          viscose: c("Bamboo viscose is described as soft and breathable", "eczema-uk", 1),
          lyocell: c("Described as just as suitable for eczema as bamboo viscose", "eczema-uk", 1),
          polyester: c("Many people with eczema find it causes overheating, sweating and irritation", "eczema-uk", -1),
          nylon: c("Many people with eczema find it causes overheating, sweating and irritation", "eczema-uk", -1),
        },
      },
      {
        id: "odour", title: "Holding on to body odour",
        note: "From people wearing test fabrics under their arms, with trained assessors rating the smell.",
        wish: { label: "Doesn't hold on to body odour" },
        cells: {
          cotton: c("Low, slightly more than wool", "chang-2023", 1),
          wool: c("The lowest of cotton, wool and polyester", "chang-2023", 2),
          polyester: c("The highest of cotton, wool and polyester", "chang-2023", -2),
          nylon: c("No clear difference from polyester, in a small study of eight people", "abdulbari-2018", -2),
          viscose: c("Gave off less of the smelly chemicals than wool, nylon or polyester half an hour after a dose of artificial sweat, as cotton did", "mcqueen-2024", 1),
        },
      },
      {
        id: "moisture", title: "Moisture it holds",
        note: "Water in the fibre in ordinary air, as a share of its dry weight. These are the standard figures in UK and EU law, not tests of one fabric. Wool is the figure for combed wool, nylon for short fibres.",
        wish: { label: "Absorbs moisture" },
        bar: { max: 20, unit: "%", axis: "0 to 20%" },
        cells: Object.fromEntries(FIBRE_IDS.map((id) => [id, { text: `${ALLOWANCE[id]}%`, value: ALLOWANCE[id], refs: ["eu-1007"], rating: moistureRating(ALLOWANCE[id]) }])),
      },
    ],
  },
  {
    title: "Looking after it",
    measures: [
      {
        id: "washing", title: "Washing",
        note: "The garment's own label comes first.",
        wish: { label: "Easy to machine wash" },
        cells: {
          cotton: c("Machine wash. It can shrink if it wasn't pre-shrunk", "nbs-1970", 1),
          linen: c("Machine wash", "nbs-1970", 2),
          wool: c("Needs great care: cool water, little movement. Some is treated so it can be machine washed", ["nbs-1970", "uga-fibers"], -2),
          silk: c("Hand wash, in cool or warm water with mild soap. Some silk has to be dry cleaned, so check the label", ["nbs-1970", "osu-silk"], -2),
          viscose: c("Depends on the type. Some can be machine washed, but untreated viscose can shrink by up to 10%, and is often dry clean only", ["nbs-1970", "osu-rayon"], -1),
          lyocell: c("Depends on the finish. Most can be hand or machine washed, but some is dry clean only", "osu-lyocell", 0),
          polyester: c("Machine wash", "nbs-1970", 2),
          nylon: c("Machine wash", "nbs-1970", 2),
          acrylic: c("Machine wash. Hot water can turn it yellow", ["nbs-1970", "uga-fibers"], 1),
        },
      },
      {
        id: "tumble", title: "Tumble drying",
        note: "The garment's own label comes first.",
        wish: { label: "Can be tumble dried", hint: "Some need low heat" },
        cells: {
          cotton: c("Yes", "nbs-1970", 2),
          linen: c("Yes", "nbs-1970", 2),
          wool: c("No, dry it flat. Dry heat damages it", ["nbs-1970", "uga-fibers"], -2),
          silk: c("No, dry it in air, away from sunlight", ["osu-silk", "uga-fibers"], -2),
          viscose: c("Depends on the type. Untreated viscose should be dried flat", ["nbs-1970", "osu-rayon"], 0),
          lyocell: c("Depends on the finish. If the label allows it, use medium heat", "osu-lyocell", 0),
          polyester: c("Yes", "nbs-1970", 2),
          nylon: c("Yes, on low heat", "nbs-1970", 1),
          acrylic: c("On low heat, but one source says to drip-dry knits", ["nbs-1970", "uga-fibers"], 0),
        },
      },
      {
        id: "wrinkling", title: "Wrinkling",
        wish: { label: "Doesn't wrinkle easily" },
        cells: {
          cotton: c("Wrinkles unless treated. Recovered about 18% in a crease test", ["nbs-1970", "uga-fibers", "naylor-csiro"], -2),
          linen: c("Wrinkles badly unless treated. Recovered about 16% in a crease test", ["nbs-1970", "uga-fibers", "naylor-csiro"], -2),
          wool: c("Resists wrinkles. Recovered about 47% in a crease test", ["nbs-1970", "uga-fibers", "naylor-csiro"], 1),
          silk: c("Sources disagree. One rates it good to excellent, but it recovered only about 25% in a crease test", ["nbs-1970", "uga-fibers", "naylor-csiro"], 0),
          viscose: c("Wrinkles easily. Recovered about 17% in a crease test", ["nbs-1970", "uga-fibers", "naylor-csiro"], -2),
          lyocell: c("Wrinkles, but less than cotton, linen or viscose", "osu-lyocell", -1),
          polyester: c("Resists wrinkles best. Recovered about 70% in a crease test", ["nbs-1970", "uga-fibers", "naylor-csiro"], 2),
          nylon: c("Recovered about 40% in a crease test, close to wool. An older guide rates it fair to poor", ["naylor-csiro", "uga-fibers", "nbs-1970"], 1),
          acrylic: c("Resists wrinkles", ["nbs-1970", "uga-fibers"], 1),
        },
      },
      {
        id: "ironing", title: "Safe ironing temperature",
        note: "Converted from Fahrenheit. The garment's own label comes first.",
        cells: {
          cotton: c("204 °C", "nbs-1970"),
          linen: c("204 °C", "nbs-1970"),
          wool: c("Cool iron with steam", ["nbs-1970", "uga-fibers"]),
          silk: c("121 to 135 °C", "nbs-1970"),
          viscose: c("149 to 177 °C", "nbs-1970"),
          lyocell: c("Medium to high, but less for very fine yarns", "osu-lyocell"),
          polyester: c("149 to 177 °C", "nbs-1970"),
          nylon: c("149 to 191 °C, depending on the type", "nbs-1970"),
          acrylic: c("149 to 163 °C", "nbs-1970"),
        },
      },
    ],
  },
  {
    title: "How it lasts",
    measures: [
      {
        id: "rubbing", title: "Standing up to rubbing",
        note: "How the yarn is spun and the cloth is made matters too.",
        wish: { label: "Stands up to rubbing" },
        cells: {
          linen: c("Lasts well, but wears where it bends, such as seams and edges", ["nbs-1970", "uga-fibers"], 0),
          wool: c("Between moderate and poor, depending on the source", ["ozdil-2012", "nbs-1970"], -1),
          silk: c("Fair to poor", "nbs-1970", -1),
          viscose: c("Among the lowest of the common fibres", ["ozdil-2012", "nbs-1970"], -2),
          lyocell: c("Strong, but rubbing it while wet can damage the surface", "osu-lyocell", 0),
          polyester: c("Good, second only to nylon", ["ozdil-2012", "nbs-1970", "uga-fibers"], 1),
          nylon: c("The best of the common fibres", ["ozdil-2012", "nbs-1970", "uga-fibers"], 2),
          acrylic: c("Below nylon and polyester. An older guide says fair to poor", ["ozdil-2012", "nbs-1970"], -1),
          cotton: c("Moderate", "ozdil-2012", 0),
        },
      },
      {
        id: "wet", title: "Strength when wet",
        note: "How the fibre copes with being washed. This isn't about keeping water out.",
        wish: { label: "Doesn't get weaker when wet", hint: "About washing, not keeping rain out" },
        cells: {
          ...Object.fromEntries((Object.keys(TENACITY) as FibreId[]).map((id) => {
            const share = wetShare(TENACITY[id]!);
            return [id, { text: wetText(share), refs: ["cottoninc-2013"], rating: wetRating(share) }];
          })),
          lyocell: c("Stronger than cotton when wet, but we found no figure for how much it loses", "osu-lyocell", 0),
        },
      },
      {
        id: "fire", title: "If it catches fire",
        note: "Finishes, and how heavy and fluffy the cloth is, change this.",
        wish: { label: "Slow to catch fire" },
        cells: {
          cotton: c("Catches fire easily. It has the lowest ignition temperature of the five fibres in one table, 255 °C", ["nbs-1970", "naylor-csiro"], -2),
          linen: c("Catches fire easily", "nbs-1970", -2),
          wool: c("The hardest to set alight of the five fibres in one table, and it tends to put itself out", ["naylor-csiro", "nbs-1970", "uga-fibers"], 1),
          silk: c("Doesn't catch fire easily, unless something added to it does", "nbs-1970", 1),
          viscose: c("Catches fire easily", "nbs-1970", -2),
          polyester: c("Doesn't catch fire easily, but then burns, melts and drips", "nbs-1970", 0),
          nylon: c("Doesn't catch fire easily, but then burns, melts and drips", "nbs-1970", 0),
          acrylic: c("Catches fire and burns easily", "nbs-1970", -2),
        },
      },
    ],
  },
  {
    title: "Where it comes from and goes",
    measures: [
      {
        id: "plastic", title: "Made from",
        wish: { label: "Not a plastic fibre" },
        cells: Object.fromEntries(FIBRES.map((f) => [f.id, {
          text: f.made, rating: f.plastic ? -2 : 2,
          refs: f.plastic ? ["eea-2021"] : f.id === "viscose" ? ["osu-rayon", "eczema-uk"] : f.id === "lyocell" ? ["osu-lyocell"] : ["nbs-1970"],
        }])),
      },
      {
        id: "breakdown", title: "Breaking down",
        note: "From three tests that can't be compared with each other. In two of them the fabric was shredded or pulled into loose fibres first, so whole clothes may break down differently. Dyes and finishes change the result too.",
        wish: { label: "Breaks down in soil or compost" },
        cells: {
          cotton: soil(89, 2),
          viscose: soil(98, 2),
          lyocell: soil(59, 1),
          polyester: soil(1, -2),
          acrylic: soil(2, -2),
          wool: { ...c("48% broken down after 6 months in compost (68% if treated to be machine washable)", "collie-2024", 1), value: 48 },
          nylon: { ...c("2% broken down after 6 months in compost", "collie-2024", -2), value: 2 },
          linen: { ...c("About 40% of its weight gone after 3 months in soil, much the same as cotton in that test", "arshad-2014", 2), value: 40 },
        },
      },
      {
        id: "concerns", title: "Known concerns",
        note: "Environmental and ethical. Not a score, and never part of the ranking.",
        cells: {
          cotton: c("The US government has reason to believe child or forced labour is used to grow cotton in 15 countries", "dol-2026"),
          wool: c("Mulesing: cutting skin from lambs to prevent flystrike. In 2026 only about a quarter of the wool auctioned in Australia came from sheep that hadn't had it", "ava-2026"),
          silk: c("The US government has reason to believe there is forced labour behind silk cocoons in Uzbekistan, and child labour behind silk thread and fabric in India. Pupae are normally killed in their cocoons, by steam, sun or hot air", ["dol-2026", "fao-1999"]),
          viscose: c("Usually made with carbon disulfide, which has harmed workers' nerves and is linked to heart disease in them", "atsdr-2025"),
          polyester: c("Made from fossil fuels, and can release microplastics", "eea-2021"),
          nylon: c("Made from fossil fuels, and can release microplastics", "eea-2021"),
          acrylic: c("Made from fossil fuels, and can release microplastics. Its main ingredient, acrylonitrile, causes cancer. The evidence is from workers who make or use it, not from wearing acrylic", ["eea-2021", "iarc-2024"]),
        },
      },
    ],
  },
];

export const MEASURES: Measure[] = GROUPS.flatMap((g) => g.measures);
export const measure = (id: string) => MEASURES.find((m) => m.id === id)!;

// ---- Wishes ----------------------------------------------------------------------------------------------------------

/** Figures that separate fibres with equal points, each set measured on one scale. `gap` is the smallest difference that
 *  counts, so figures that are all but equal still tie. Weight, wet strength and fire have none: their sources differ, or
 *  give wide ranges, by more than the fibres do. */
export const FIGURES: Record<string, { best: "high" | "low"; gap: number; values: Partial<Record<FibreId, number>> }> = {
  // Water held at saturation, % of dry weight. Naylor, Table 1.
  waterproof: { best: "low", gap: 3, values: { cotton: 24, wool: 35, polyester: 1, nylon: 7, acrylic: 7 } },
  moisture: { best: "high", gap: 2, values: ALLOWANCE },
  // Crease recovery, %, read off a bar chart. Naylor, Table 7.
  wrinkling: { best: "high", gap: 5, values: { cotton: 18, linen: 16, wool: 47, silk: 25, viscose: 17, polyester: 70, nylon: 40 } },
};

/** The wishes that can put fibres in order, in the order they are asked. "Not from an animal" has no measure of its own. */
export interface Wish { id: string; label: string; hint?: string; rating: (f: FibreId) => Rating | null; cell: (f: FibreId) => Cell | undefined }
const animalWish: Wish = {
  id: "animal", label: "Not from an animal",
  rating: (f) => (FIBRES.find((x) => x.id === f)!.animal ? -2 : 2),
  cell: (f) => measure("plastic").cells[f],
};
export const WISH_GROUPS: { title: string; wishes: Wish[] }[] = GROUPS.map((g) => ({
  title: g.title,
  wishes: [
    ...g.measures.filter((m) => m.wish).map((m): Wish => ({
      id: m.id, label: m.wish!.label, hint: m.wish!.hint, rating: (f) => m.cells[f]?.rating ?? null, cell: (f) => m.cells[f],
    })),
    ...(g.title === "Where it comes from and goes" ? [animalWish] : []),
  ],
}));
export const WISHES: Wish[] = WISH_GROUPS.flatMap((g) => g.wishes);

/** Always shown, whatever someone chose: no fibre is waterproof, so this is what they need to know. */
export const WATERPROOF: Remark[] = [
  { text: "A finish, a coating or a membrane keeps rain out, not the fibre. On labels, only “waterproof” means no water gets through. “Water repellent” copes with heavier rain, and “water resistant” with a light shower.", refs: ["idaho-1987"] },
  { text: "Gore-Tex isn't a fibre. It's a very thin plastic sheet, called a membrane, bonded to a fabric such as polyester. Its pores are too small for raindrops but let sweat vapour out. Other brands make similar ones.", refs: ["rei-rainwear", "chang-2023b", "gore-2026"] },
  { text: "The outside is usually treated as well, so that water beads and rolls off. That finish wears off, and a soaked outer layer breathes less.", refs: ["rei-rainwear"] },
  { text: "Many of these have used PFAS, chemicals that stay in the environment for a very long time. Most clothing, outdoor clothing included, can be made without them, so look for “PFAS-free”. The best waterproof membranes are the exception: in 2024 the European Environment Agency found the evidence for replacements lacking or inconclusive. This is changing: Gore says it has removed those “of environmental concern” from most of what it sells to the public.", refs: ["eea-pfas-2024", "gore-2026"] },
];

/** Concerns where the evidence is mixed, incomplete or depends on the maker. Folded away under "Known concerns", never
 *  rated. */
export const UNCLEAR: Record<FibreId, Remark[]> = {
  cotton: [{ text: "Cotton is known for needing a lot of water, but it depends on where it grows. A denim industry report gives 17 litres of irrigation water per kilogram in Brazil and 13,696 in Turkmenistan.", refs: ["transformers-2021"] }],
  linen: [{ text: "Flax is left to rot a little to free its fibres. Doing this in water caused pollution and a stench. Most is now done in the field instead, though a 2013 review said China may still use tanks.", refs: ["akin-2013"] }],
  wool: [{ text: "Sheep give off methane, a strong greenhouse gas. How much to blame on wool, and not on meat, is a choice: one study of four farms got 10 to 12 kg of CO₂ equivalent per kg of wool one way, and 24 to 38 another. The wool industry helped pay for it.", refs: ["wiedemann-2015"] }],
  silk: [{ text: "It isn't settled whether insects feel pain. A 2022 review found substantial evidence for it in moth and butterfly caterpillars at their last stage. Silkworms are killed at the next stage, as pupae.", refs: ["gibbons-2022"] }],
  viscose: [{ text: "Canopy, a campaign group, says more than 300 million trees a year are cut for fabrics such as viscose and lyocell, many from vital forests. We haven't found an independent count.", refs: ["canopy-2026"] }],
  lyocell: [
    { text: "Canopy, a campaign group, says more than 300 million trees a year are cut for fabrics such as viscose and lyocell, many from vital forests. We haven't found an independent count.", refs: ["canopy-2026"] },
    { text: "Lyocell avoids viscose's carbon disulfide, and more than 99% of its solvent can be reused.", refs: ["rcf-2026"] },
  ],
  polyester: [{ text: "How much it sheds in the wash depends on the cloth. In one test, polyester, mostly fleece and jersey, shed six times as much as woven nylon. Cotton and wool shed about as much as the polyester, but those aren't plastic.", refs: ["vassilenko-2021"] }],
  nylon: [{ text: "Making nylon's ingredients gives off nitrous oxide, a strong greenhouse gas. Equipment can remove 80 to 98% of it, but a 2024 study couldn't tell whether the two factories in China known to have fitted it still use it.", refs: ["wu-2026", "liang-2024"] }],
  acrylic: [
    { text: "Acrylic is often called the worst synthetic, but studies disagree. One from 2012 put it last of the fibres it scored. One from 2014 put it among the best, but used figures for a different chemical in place of acrylonitrile.", refs: ["muthu-2012", "velden-2014"] },
    { text: "One test estimated over 700,000 fibres from a 6 kg wash of acrylic. It didn't test nylon, and results from different studies are hard to compare.", refs: ["napper-2016", "hazlehurst-2023"] },
  ],
};

/** Shown with the environmental wishes and on the Compare tab, because the ranking could be read as an overall verdict. */
export const OVERALL: Remark[] = [
  { text: "This tool doesn't score that. “Not a plastic” and “Breaks down in soil or compost” are only two parts of it.", refs: [] },
  { text: "Studies that add everything up disagree, because they count different things in different ways. A 2023 review had fibre-making figures only for plant and animal fibres. Among those, silk and wool caused the most greenhouse gas per kilogram, and flax (linen) and jute the least, but it said the figures are uncertain to compare.", refs: ["fonseca-2023"] },
  { text: "Wearing a garment for longer can matter more than the fibre it's made of. For a wool jumper, the number of wears made the biggest difference. That study was paid for by Australia's wool industry.", refs: ["wiedemann-2020"] },
];

export const BLENDS: Remark[] = [
  { text: "A blend usually needs at least half of a fibre to show that fibre's main quality.", refs: ["nbs-1970"] },
  { text: "Small amounts can still help. 15% nylon makes wool fabrics more practical, and 10% or less of an elastic fibre such as elastane gives stretch.", refs: ["nbs-1970"] },
  { text: "In a lab test, 20% wool in polyester was enough to cut the release of some smelly chemicals.", refs: ["chang-2023"] },
  { text: "Wash a blend the way its most delicate fibre needs.", refs: ["nbs-1970"] },
];
