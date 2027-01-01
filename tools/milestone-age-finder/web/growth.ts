// Height, weight, body mass index and head size: finds the row of each published reference for a child's age and says where a measurement falls.
// Pure functions, no page access. The tables are data/growth.json (built by pipeline/build_growth.py). No value
// between two printed ages or two printed percentiles is ever worked out: a row is chosen, never blended.

export type Sex = "boys" | "girls";
export type Measure = "height" | "weight" | "bmi" | "head";
/** In the order shown. `bmi` is worked out from height and weight; the others are entered. */
export const MEASURES: Measure[] = ["height", "weight", "bmi", "head"];
export const TITLES: Record<Measure, string> = { height: "Height", weight: "Weight", bmi: "Body mass index", head: "Head size" };
/** Weight in kilograms divided by the square of height in metres. */
export const bmiOf = (cm: number, kg: number): number => kg / (cm / 100) ** 2;
export type AgeRule = "day" | "month" | "round" | "midmonth" | "year" | "nearest";
/** `before`: used only under this many completed months; `whos`: WHO's table, used by a country at these ages.
 *  `birthOnly`: the birth row is for the day of birth only.
 *  `stand`: rows from this age are standing height, so they are not used for a younger child, measured lying down. */
type Common = { age: AgeRule; ages: number[]; to?: number; before?: number; whos?: true; stand?: number; birthOnly?: true };
export type LmsSegment = Common & { kind: "lms"; L: number[]; M: number[]; S: number[]; /** Taken off every value: Japan's tables from 2 years keep M as lying length, 0.8 cm more than standing. */ less?: number; /** The last percentile the source prints, where the page gives nothing past it. */ top?: number };
export type LinesSegment = Common & { kind: "lines"; names: string[]; values: number[][] };
export type MeanSegment = Common & { kind: "mean"; values: number[] };
export type Segment = LmsSegment | LinesSegment | MeanSegment;
export type RefId = "who" | "china" | "india" | "us" | "japan" | "korea" | "thailand" | "uk";
export type GrowthData = { refs: Record<RefId, Record<Sex, Partial<Record<Measure, Segment[]>>>> };

/** The references, WHO first, then by the size of the country's population. */
export const REFS: { id: RefId; name: string; short: string; source: string; ages: string; who: string; cite: string[]; /** WHO's standards are used under this many months. */ whoUnder?: number; /** ...and from this many days. */ whoFromDay?: number; whoFor?: Measure[]; /** Added to the note on the chart where the two meet. */ step?: string; /** The same by measure, also shown on the card of a child within a year of that age. */ stepFor?: Partial<Record<Measure, string>> }[] = [
  { id: "who", name: "WHO, international", short: "WHO", source: "World Health Organization", ages: "Height and body mass index: birth to 19 years. Weight: birth to 10 years. Head size: birth to 5 years",
    who: "Under 5: children in six countries, growing in conditions meant to support healthy growth. From 5: mostly children measured in the United States for a 1977 reference, joined to the under-5 figures.", cite: ["who-growth-0-5", "who-growth-5-19", "cdc-charts-what-to-know", "who-2007-paper"] },
  { id: "china", name: "China", short: "China", source: "National Health Commission", ages: "Height: birth to 18 years. Weight and body mass index: birth to under 7 years. Head size: birth to 3 years",
    who: "The two standards do not say which children were measured. For heights under 3, the Commission's 2025 guide to assessing how young children are fed prints figures that match WHO's, not these.", cite: ["nhc-growth-under-7", "nhc-height-7-18", "nhc-feeding-guide-2025"] },
  { id: "india", name: "India", short: "India", source: "Indian Academy of Pediatrics", ages: "Height, weight and body mass index: WHO's standards under 5, its own charts from 5 to 18 years. Head size: WHO's to 5 years", whoUnder: 60, whoFor: ["height", "weight", "bmi", "head"],
    who: "From 5: 33,148 children from upper and middle socioeconomic classes in 14 cities, after leaving out those heavy for their height. Under 5 the Academy recommends WHO's standards. Indian growth standards from birth to 18 are being prepared by the Indian Council of Medical Research; none is published yet.", cite: ["iap-growth-5-18", "who-growth-0-5", "icmr-unnati-2026"],
    step: "At 5 the Academy's median is 1.1 cm and 1.2 kg lower than WHO's for boys, and 1.9 cm and 1.8 kg lower for girls. The Academy's own chart from birth to 18, which joins the two, also shows a small step there." },
  { id: "us", name: "United States", short: "US", source: "Centers for Disease Control and Prevention (CDC)", ages: "Height and weight: WHO's standards under 2, its own charts from 2 to 20 years. Body mass index: 2 to 20 years. Head size: WHO's under 2, its own chart from 2 to under 3", whoUnder: 24, whoFor: ["height", "weight", "head"],
    who: "From 2: for most children, national surveys from 1963 to 1980. Under 2 CDC recommends WHO's standards.", cite: ["cdc-growth-2000", "cdc-charts-what-to-know", "cdc-who-under-2", "who-growth-0-5"],
    stepFor: {
      height: "At 2 the United States changes from WHO's figures to CDC's own, whose median height is 0.3 cm lower. A child at the 50th percentile just before 2 is at about the 53rd (boys) or 54th (girls) just after, without any change in the child. A tall child's percentile can go down a little instead.",
      weight: "At 2 the United States changes from WHO's figures to CDC's own, whose median weight is 0.6 kg higher for boys and 0.7 kg higher for girls. A child at the 50th percentile just before 2 is at about the 33rd (boys) or 30th (girls) just after, and one at the 3rd is below the 1st, without any change in the child.",
      head: "At 2 the United States changes from WHO's figures to CDC's own, whose median head size is 0.5 cm larger for boys and 0.4 cm larger for girls. A child at the 50th percentile just before 2 is at about the 37th (boys) or 40th (girls) just after, without any change in the child.",
    } },
  { id: "japan", name: "Japan", short: "Japan", source: "Children and Families Agency's survey; from 6 years 6 months, Ministry of Education (MEXT)", ages: "Height and weight: birth to 6 years 5 months, then averages only to 17 years. Head size: birth to 3 years",
    who: "To 6 years 5 months: a national survey in 2023 of 6,892 young children, and 4,302 more in a hospital survey used for the first weeks. After that: children in schools, 2024 school year.", cite: ["cfa-infant-growth-2023", "mhlw-infant-curves-2025", "mext-school-health-2024"] },
  { id: "thailand", name: "Thailand", short: "Thailand", source: "Department of Health, Ministry of Public Health", ages: "Height and weight: WHO's standards under 5, its own tables from 6 to 19 years. No body mass index", whoUnder: 60, whoFor: ["height", "weight"],
    who: "From 6: a survey of 46,587 healthy children and teenagers aged 4 and a half to 19, in the main towns of 16 provinces, November 2015 to July 2019, joined to WHO's standards at 5 years. Children whose parents did manual work or had no job, and children with clear obesity, were left out. Thailand has used WHO's standards under 5 since 2015. The manual prints no table for 5 year olds.", cite: ["thmoph-growth-6-19", "who-growth-0-5"] },
  { id: "uk", name: "United Kingdom", short: "UK", source: "Royal College of Paediatrics and Child Health (RCPCH)", ages: "Height, weight and body mass index: WHO's standards from 2 weeks to 4 years, then the British 1990 reference to 20 years. Head size: the same, to 18 years for boys and 17 for girls", whoUnder: 48, whoFromDay: 14, whoFor: ["height", "weight", "bmi", "head"],
    who: "From 4: the British 1990 reference, built from 17 sets of British measurements. Under 4 the UK uses WHO's standards. UK charts print other lines: the 0.4th, 2nd, 9th, 25th, 50th, 75th, 91st, 98th and 99.6th centiles.", cite: ["rcpch-uk-who-data", "rcpch-growth-references", "rcpch-health-staff", "sacn-who-2007", "who-growth-0-5"],
    stepFor: {
      height: "At 4 the UK changes from WHO's figures to its own, whose median height is 0.8 cm lower for boys and 1.2 cm lower for girls. A child's percentile goes up there without any change in the child.",
      weight: "At 4 the UK changes from WHO's figures to its own, whose median weight is 0.2 kg higher for boys and 0.1 kg higher for girls. A child's percentile can go down a little there without any change in the child.",
      bmi: "At 4 the UK changes from WHO's figures to its own, whose median body mass index is 0.4 higher. A child's percentile goes down there without any change in the child.",
      head: "At 4 the UK changes from WHO's figures to its own, whose median head size is 2.0 cm larger for boys and 1.8 cm larger for girls. A child at the 50th percentile just before 4 is at about the 9th (boys) or 7th (girls) just after, without any change in the child.",
    } },
  { id: "korea", name: "South Korea", short: "South Korea", source: "Korea Disease Control and Prevention Agency", ages: "Height, weight and body mass index: WHO's standards under 3 (body mass index from 2), its own charts from 3 to 18 years. Head size: WHO's under 3, its own to 6 years", whoUnder: 36, whoFor: ["height", "weight", "head"],
    who: "National body measurement surveys of 1997 and 2005. Under 3, Korea uses WHO's standards. New charts are due at the end of December 2027.", cite: ["kdca-growth-2017", "kdca-growth-intro", "who-growth-0-5", "kdca-charts-2027"],
    stepFor: {
      height: "At 3 South Korea changes from WHO's figures to its own, whose median height is 0.4 cm higher. A child's percentile goes down a little there without any change in the child.",
      weight: "At 3 South Korea changes from WHO's figures to its own, whose median weight is 0.4 kg higher for boys and 0.3 kg higher for girls. A child at the 50th percentile just before 3 is at about the 39th (boys) or 40th (girls) just after, and one at the 3rd is below the 1st, without any change in the child.",
      bmi: "At 3 South Korea changes from WHO's figures to its own, whose median body mass index is 0.3 higher for boys and 0.4 higher for girls. A child at the 50th percentile just before 3 is at about the 37th just after, without any change in the child.",
      head: "At 3 South Korea changes from WHO's figures to its own, whose median head size is 0.4 cm larger for boys and 0.3 cm larger for girls. A child at the 50th percentile just before 3 is at about the 41st just after, without any change in the child.",
    } },
];

/** WHO's daily table without its first days. */
const from = (seg: Segment, day: number): Segment =>
  !day || seg.kind !== "lms" ? seg : { ...seg, ages: seg.ages.slice(day), L: seg.L.slice(day), M: seg.M.slice(day), S: seg.S.slice(day) };

/** What to say on the card of a child within a year of the age where a country changes from WHO's figures to its own, or "". */
export function nearStep(id: RefId, measure: Measure, months: number): string {
  const r = REFS.find((x) => x.id === id)!;
  return r.whoUnder && Math.abs(months + 0.5 - r.whoUnder) < 12 ? (r.stepFor?.[measure] ?? "") : "";
}

/** Gives each country that uses WHO's standards for its youngest children WHO's own table at those ages. */
export function withWho(data: GrowthData): GrowthData {
  const refs = { ...data.refs };
  for (const { id, whoUnder, whoFor, whoFromDay = 0 } of REFS) {
    if (!whoUnder || !whoFor) continue;
    const add = (sex: Sex) => ({ ...data.refs[id][sex], ...Object.fromEntries(whoFor.map((k) =>
      [k, [{ ...from(refs.who[sex][k]![0], whoFromDay), before: whoUnder, whos: true as const }, ...(data.refs[id][sex][k] ?? [])]])) });
    refs[id] = { boys: add("boys"), girls: add("girls") };
  }
  return { ...data, refs };
}

export const DAYS_PER_MONTH = 30.4375;
/** An age: days since birth, completed months and completed years, and the days left over after the completed months. */
export type Age = { days: number; months: number; years: number; rest?: number };

export function ageFromYearsMonths(years: number, months: number): Age | null {
  if (!Number.isInteger(years) || !Number.isInteger(months) || years < 0 || months < 0 || months > 11) return null;
  const m = years * 12 + months;
  return { days: Math.round(m * DAYS_PER_MONTH), months: m, years };
}

/** Age between two ISO dates (yyyy-mm-dd), counting days and calendar months. */
export function ageFromDates(born: string, measured: string): Age | null {
  const parse = (s: string) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) return null;
    const [y, mo, d] = m.slice(1).map(Number), t = Date.UTC(y, mo - 1, d), back = new Date(t);
    return back.getUTCMonth() === mo - 1 && back.getUTCDate() === d ? { y, mo, d, t } : null;
  };
  const a = parse(born), b = parse(measured);
  if (!a || !b || b.t < a.t) return null;
  const lastDay = new Date(Date.UTC(b.y, b.mo, 0)).getUTCDate();
  const months = (b.y - a.y) * 12 + b.mo - a.mo - (b.d < Math.min(a.d, lastDay) ? 1 : 0);
  // A day number below the birth day borrows 30 days, as Thailand's manual counts; a month ended early (31 Jan to 29 Feb) has none over.
  const rest = b.d >= a.d ? b.d - a.d : b.d === lastDay ? 0 : b.d + 30 - a.d;
  return { days: Math.round((b.t - a.t) / 86400000), months, years: Math.floor(months / 12), rest };
}

const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;
export function monthsLabel(months: number): string {
  if (months === 0) return "birth";
  if (months < 24) return plural(months, "month");
  const y = Math.floor(months / 12), m = months % 12;
  return plural(y, "year") + (m ? ` ${plural(m, "month")}` : "");
}

/** A child's own age in words: in days for the first 3 months, where a few days change the result. */
export const ageLabel = (age: Age): string => (age.days > 0 && age.days < 91 ? plural(age.days, "day") : monthsLabel(age.months));

/** An age typed as years and months doesn't say where in the month the child is. Under this many months that changes a
 *  percentile too much (a 7 week old typed as "1 month" is compared with babies of 30 days), so the page asks for dates. */
export const TYPED_FROM = 24;

/** The last day on which most babies are still regaining their birth weight, by the NHS's "by 3 weeks". */
export const REGAIN_DAYS = 21;

/** A published age in months that may not be whole: Japan's tables go up by a quarter of a month in the first year. */
export const pointLabel = (m: number): string =>
  Number.isInteger(m) ? monthsLabel(m) : m > 3 && m % 0.25 === 0 ? `${m} months` : `${Math.round(m * DAYS_PER_MONTH)} days`;

export type Pick = { seg: Segment; i: number; age: string };

/** The row of a reference that applies at an age, with the age that row stands for; null where it has none. */
export function pickRow(segments: Segment[] | undefined, age: Age): Pick | null {
  for (const seg of segments ?? []) {
    if (seg.before !== undefined && age.months >= seg.before) continue;
    const last = seg.ages[seg.ages.length - 1];
    let want: number, label: string;
    if (seg.age === "day") {
      // WHO's table changes from lying to standing at day 731; a 2nd birthday can fall on day 730.
      want = age.months >= 24 ? Math.max(age.days, 731) : age.days;
      label = age.days === 0 ? "at birth" : ageLabel(age);
    } else if (seg.age === "month") {
      // WHO's monthly table starts at 61 months, the day after its daily table ends.
      want = age.months === seg.ages[0] - 1 && age.days > 1856 && seg.ages[0] === 61 ? 61 : age.months;
      label = monthsLabel(want);
    } else if (seg.age === "round") {
      want = age.months + ((age.rest ?? 0) > 15 ? 1 : 0);
      label = monthsLabel(want);
    } else if (seg.age === "midmonth") {
      want = age.days === 0 ? 0 : age.months + 0.5;
      label = age.days === 0 ? "at birth" : age.months === 0 ? "first month" : monthsLabel(age.months);
    } else if (seg.age === "year") {
      want = age.years;
      label = `${want} years, up to the next birthday`;
    } else {
      if (age.months < Math.floor(seg.ages[0]) || age.months > (seg.to ?? last)) continue;
      const m = age.days / DAYS_PER_MONTH;
      const later = seg.birthOnly && age.days > 0;
      if (later && m < seg.ages[1] - 0.125) continue;
      want = seg.ages.filter((a) => (!seg.stand || a < seg.stand || age.months >= seg.stand) && (!later || a > 0)).reduce((best, a) => (Math.abs(a - m) < Math.abs(best - m) - 1e-9 ? a : best));
      label = want === 0 ? "at birth" : pointLabel(want);
    }
    const i = seg.ages.indexOf(want);
    if (i >= 0) return { seg, i, age: seg.whos ? `${label} (WHO's standards)` : label };
  }
  return null;
}

/** The value at a z-score: M(1 + LSz)^(1/L), or M·exp(Sz) when L is 0 (the LMS method). */
export function lmsValue(l: number, m: number, s: number, z: number): number {
  return Math.abs(l) < 1e-9 ? m * Math.exp(s * z) : m * Math.pow(1 + l * s * z, 1 / l);
}

/** The z-score of a value: ((x/M)^L − 1)/(LS), or ln(x/M)/S when L is 0. */
export function lmsZ(l: number, m: number, s: number, x: number): number {
  return Math.abs(l) < 1e-9 ? Math.log(x / m) / s : (Math.pow(x / m, l) - 1) / (l * s);
}

/** Share of a normal distribution at or below z (Abramowitz and Stegun 26.2.17, error under 0.0000001). */
export function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const tail = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - tail : tail;
}

export const PCT_Z: Record<string, number> = { P3: -1.880794, P10: -1.281552, P25: -0.67449, P50: 0, P75: 0.67449, P90: 1.281552, P97: 1.880794 };

const ordinal = (n: number) => {
  const t = n % 100;
  return `${n}${t > 10 && t < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
};
export const lineLabel = (name: string): string =>
  name[0] === "P" ? ordinal(Number(name.slice(1))) : /^O/.test(name) ? `${name.startsWith("Over") ? "overweight" : "obesity"} line (${ordinal(Number(name.slice(-2)))})` : name === "mean" ? "average" : name === "SD0" ? "median" : `${name.slice(2).replace("-", "−").replace(/^(\d)/, "+$1")} SD`;
/** Whether a line is spoken of with "the": "the 3rd percentile", "the obesity line", but "+2 SD". */
const THE = /^(P|O|SD0$)/;
const lineWords = (name: string) => `${THE.test(name) ? "the " : ""}${lineLabel(name)}${name[0] === "P" ? " percentile" : ""}`;
/** The middle line of a row: its median, or the average where that is all a source gives. Thailand prints neither. */
export const middleLine = <T extends { name: string }>(l: T[]): T | undefined => l.find((q) => q.name === "P50" || q.name === "SD0" || q.name === "mean");

/** The named lines of a row, low to high. For L, M and S they are calculated; otherwise they are the printed ones. */
export function rowLines(p: Pick): { name: string; value: number }[] {
  const { seg, i } = p;
  if (seg.kind === "lms") return Object.entries(PCT_Z).map(([name, z]) => ({ name, value: lmsValue(seg.L[i], seg.M[i], seg.S[i], z) - (seg.less ?? 0) }));
  if (seg.kind === "lines") return seg.names.map((name, k) => ({ name, value: seg.values[i][k] }));
  return [{ name: "mean", value: seg.values[i] }];
}

export type Place = {
  /** Percentile (0 to 100) and z-score, only where the reference gives L, M and S. */
  pct?: number; z?: number;
  /** Short result: "62nd percentile", "50th to 75th percentile", "+1 SD to +2 SD", "3.2 cm above the average". */
  text: string;
};

/** Where a measurement falls in a row. `unit` is only used for a reference that gives averages. */
export function place(p: Pick, x: number, unit = "cm"): Place {
  const { seg, i } = p;
  if (seg.kind === "lms") {
    const z = lmsZ(seg.L[i], seg.M[i], seg.S[i], x + (seg.less ?? 0)), pct = normalCdf(z) * 100;
    if (seg.top && pct > seg.top) return { pct, text: `above the ${ordinal(seg.top)} percentile` };
    const text = pct < 1 ? "below the 1st percentile" : pct > 99 ? "above the 99th percentile" : `${ordinal(Math.round(pct))} percentile`;
    return { pct, z, text };
  }
  if (seg.kind === "mean") {
    const d = x - seg.values[i], a = Math.abs(d).toFixed(1);
    return { text: a === "0.0" ? "at the average" : `${a} ${unit} ${d > 0 ? "above" : "below"} the average` };
  }
  const rows = rowLines(p), first = rows[0], last = rows[rows.length - 1];
  const on = rows.find((r) => Math.abs(r.value - x) < 1e-9);
  if (on) return { text: `on ${lineWords(on.name)}` };
  if (x < first.value) return { text: `below ${lineWords(first.name)}` };
  if (x > last.value) return { text: `above ${lineWords(last.name)}` };
  const k = rows.findIndex((r) => r.value > x), lo = rows[k - 1], hi = rows[k];
  const both = lo.name[0] === "P" && hi.name[0] === "P";
  return { text: `${lineLabel(lo.name)}${lo.name[0] === "P" && !both ? " percentile" : ""} to ${lineLabel(hi.name)}${both ? " percentile" : ""}` };
}

/** One curve point per published row between two ages, for drawing: months on the axis and the row's lines. */
export type CurvePoint = { month: number; lines: { name: string; value: number }[] };
export function curves(segments: Segment[] | undefined, from: number, to: number): CurvePoint[][] {
  let covered = -1; // rows inside a stretch that an earlier table already covers aren't used, so they aren't drawn
  const parts = (segments ?? []).map((seg) => {
    const out: CurvePoint[] = [], start = covered;
    if ((seg.before !== undefined && from >= seg.before) || start === to) return out;
    covered = seg.before ?? (seg.to === undefined ? covered : seg.to + 1);
    const add = (i: number, month: number) => { if (i >= 0 && month >= start && month >= from && month <= to) out.push({ month, lines: rowLines({ seg, i, age: "" }) }); };
    // The daily table is drawn at the day nearest each whole month (each week in the first 3 months).
    // It ends on its last day, just before the monthly table starts, so no stretch of ages is left blank.
    if (seg.age === "day" && seg.kind === "lines") seg.ages.forEach((a, i) => add(i, a / DAYS_PER_MONTH));
    else if (seg.age === "day") {
      for (let m = 0; m <= (seg.before ?? 60); m = m < 3 ? m + 0.25 : Math.floor(m) + 1) add(seg.ages.indexOf(Math.round(m * DAYS_PER_MONTH)), m);
      if (!seg.before) add(seg.ages.length - 1, seg.ages[seg.ages.length - 1] / DAYS_PER_MONTH);
    } else seg.ages.forEach((a, i) => add(i, seg.age === "year" ? a * 12 + 6 : a));
    return out;
  });
  // Japan prints weight for the first five days as measured lines, then L, M and S from the same survey: one curve.
  if (segments?.[0].kind === "lines" && segments[0].age === "day" && parts[1]?.length) parts.splice(0, 2, [...parts[0], ...parts[1]]);
  return parts.filter((c) => c.length > 0);
}

/** Whether a measurement is so far out that it is probably a slip in the figure, the unit or the age: more than CHECK_Z
 *  standard deviations from the median, or a weight or body mass index above twice or below half of it (a z-score flattens out there). */
export function farOff(p: Pick, x: number, measure: Measure): boolean {
  const mid = middleLine(rowLines(p))?.value;
  return Math.abs(place(p, x).z ?? 0) > CHECK_Z || (mid !== undefined && (measure === "weight" || measure === "bmi") && (x > 2 * mid || x < mid / 2));
}

/** Measurements more than this many standard deviations from WHO's (or CDC's) median get a "check the figure" note. */
export const CHECK_Z = 5;
export const KG_PER_LB = 0.45359237, CM_PER_IN = 2.54;
/** A typed number: a comma is accepted as the decimal sign. Null if empty or not a plain positive number. */
export function readNumber(s: string): number | null {
  const t = s.trim().replace(",", ".");
  return /^\d+(\.\d+)?$/.test(t) && Number(t) > 0 ? Number(t) : null;
}
