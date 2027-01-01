// The expected values are the ones the sources print (named in each test), so these tests check the row choice and the
// calculation against the originals, not against this code. pipeline/build_growth.py checks every row the same way.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { REFS, ageFromYearsMonths, ageFromDates, pickRow, place, rowLines, lmsZ, lmsValue, normalCdf, curves, farOff, lineLabel, monthsLabel, ageLabel, TYPED_FROM, readNumber, withWho, bmiOf, middleLine, nearStep } from "./growth.ts";
import type { GrowthData, RefId, Sex, Measure, Segment } from "./growth.ts";

const data = JSON.parse(readFileSync(new URL("../data/growth.json", import.meta.url), "utf8")) as GrowthData;
const references = JSON.parse(readFileSync(new URL("../references.json", import.meta.url), "utf8")) as { sources: { id: string; ownerCopy: { sha256?: string }[] }[] };
const at = (y: number, m = 0) => ageFromYearsMonths(y, m)!;
const row = (id: RefId, sex: Sex, k: Measure, y: number, m = 0) => pickRow(data.refs[id][sex][k], at(y, m));
const near = (a: number, b: number, tol: number, msg?: string) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ""} ${a} is not ${b}`);
const line = (id: RefId, sex: Sex, k: Measure, y: number, m: number, name: string) => rowLines(row(id, sex, k, y, m)!).find((l) => l.name === name)!.value;

test("every reference is described, cited and has a saved copy", () => {
  assert.deepEqual(REFS.map((r) => r.id).sort(), Object.keys(data.refs).sort());
  for (const r of REFS) for (const c of r.cite) {
    const s = references.sources.find((x) => x.id === c);
    assert.ok(s, `${r.id}: ${c} not in references.json`);
    assert.ok(s!.ownerCopy.every((o) => /^[0-9a-f]{64}$/.test(o.sha256 ?? "")), `${c}: no checksum`);
  }
});

test("every table is complete: same number of ages and values, ages rising, values rising from line to line", () => {
  for (const [id, sexes] of Object.entries(data.refs)) for (const [sex, ks] of Object.entries(sexes)) for (const [k, segs] of Object.entries(ks)) for (const seg of segs as Segment[]) {
    const where = `${id} ${sex} ${k}`;
    for (let i = 1; i < seg.ages.length; i++) assert.ok(seg.ages[i] > seg.ages[i - 1], where);
    if (seg.kind === "lms") for (const c of [seg.L, seg.M, seg.S]) assert.equal(c.length, seg.ages.length, where);
    else assert.equal(seg.values.length, seg.ages.length, where);
    seg.ages.forEach((_, i) => { const v = rowLines({ seg, i, age: "" }); for (let j = 1; j < v.length; j++) assert.ok(v[j].value > v[j - 1].value, `${where} ${i}`); });
  }
});

test("WHO: the row and the values its own tables print", () => {
  // hfa-boys-z-who-2007-exp: month 61, SD2neg 101.082, SD0 110.265; month 228 (19 years) SD0 176.543.
  const r = row("who", "boys", "height", 5, 1)!;
  assert.equal(r.age, "5 years 1 month");
  assert.equal(r.seg.kind, "lms");
  if (r.seg.kind === "lms") near(lmsValue(r.seg.L[r.i], r.seg.M[r.i], r.seg.S[r.i], -2), 101.082, 0.001);
  near(place(r, 110.265).z!, 0, 0.001);
  near(line("who", "boys", "height", 19, 0, "P50"), 176.543, 0.001);
  // wfa-boys-zscore-expanded: day 0 SD0 3.346, SD2 4.419.
  near(place(row("who", "boys", "weight", 0, 0)!, 4.419).z!, 2, 0.002);
});

test("WHO has no weight past 10 years, and nothing past 19", () => {
  assert.ok(row("who", "girls", "weight", 10, 0));
  assert.equal(row("who", "girls", "weight", 10, 1), null);
  assert.equal(row("who", "girls", "height", 19, 1), null);
});

test("no gap between WHO's daily and monthly tables, whatever the birthday", () => {
  for (let d = 1840; d < 1900; d++) {
    const measured = new Date(Date.UTC(2026, 6, 1)), born = new Date(measured.getTime() - d * 86400000);
    const age = ageFromDates(born.toISOString().slice(0, 10), measured.toISOString().slice(0, 10))!;
    assert.equal(age.days, d);
    assert.ok(pickRow(data.refs.who.girls.height, age), `day ${d}`);
  }
});

test("United States: the rows CDC prints for 24.5 and 239.5 months", () => {
  near(line("us", "boys", "height", 2, 0, "P3"), 80.26037074, 0.001);
  near(line("us", "boys", "height", 2, 0, "P97"), 93.45923029, 0.001);
  near(line("us", "girls", "height", 19, 11, "P50"), 163.3354491, 0.001);
  assert.equal(row("us", "girls", "height", 20, 0), null);
});

test("China: printed lines, nearest printed age under 7 and completed years after", () => {
  assert.equal(line("china", "boys", "height", 2, 0, "P50"), 88.2);
  assert.equal(line("china", "boys", "height", 6, 11, "P97"), 132.5);
  assert.equal(row("china", "boys", "height", 2, 1)!.age, "2 years");
  assert.equal(row("china", "boys", "height", 2, 2)!.age, "2 years 3 months");
  assert.equal(line("china", "boys", "height", 7, 11, "SD0"), 125.48);
  assert.equal(line("china", "girls", "height", 18, 0, "SD-2"), 148.54);
  assert.equal(row("china", "girls", "weight", 7, 0), null);
});

test("India, Japan and South Korea: printed values", () => {
  assert.equal(line("india", "boys", "height", 5, 0, "P3"), 99);
  assert.equal(line("india", "girls", "weight", 18, 0, "P97"), 73.5);
  assert.equal(row("india", "girls", "weight", 4, 11), null);
  assert.equal(line("japan", "boys", "height", 17, 0, "mean"), 170.8);
  assert.equal(line("japan", "girls", "weight", 6, 6, "mean"), 21);
  near(line("korea", "girls", "weight", 18, 11, "P97"), 69.9, 0.051);
  assert.equal(row("korea", "girls", "weight", 2, 11), null);
});

test("words for where a measurement falls", () => {
  assert.equal(place(row("china", "boys", "height", 7)!, 130).text, "median to +1 SD");
  assert.equal(place(row("china", "boys", "height", 7)!, 150).text, "above +2 SD");
  assert.equal(place(row("china", "boys", "height", 2)!, 88.2).text, "on the 50th percentile");
  assert.equal(place(row("china", "boys", "height", 2)!, 80).text, "below the 3rd percentile");
  assert.equal(place(row("india", "boys", "height", 5)!, 110).text, "50th to 75th percentile");
  assert.equal(place(row("japan", "boys", "height", 17)!, 174).text, "3.2 cm above the average");
  assert.equal(place(row("who", "boys", "height", 5, 1)!, 60).text, "below the 1st percentile");
  assert.deepEqual(["P3", "P50", "SD-2", "SD0", "SD1"].map(lineLabel), ["3rd", "50th", "−2 SD", "median", "+1 SD"]);
});

test("z-scores and the normal distribution", () => {
  for (const l of [-1.7, 0, 0.5, 1]) for (const z of [-2.5, 0, 1.3]) near(lmsZ(l, 100, 0.05, lmsValue(l, 100, 0.05, z)), z, 1e-9);
  // Standard normal table: 1.96 is 0.97500, −1 is 0.15866.
  near(normalCdf(0), 0.5, 1e-7); near(normalCdf(1.96), 0.9750021, 1e-6); near(normalCdf(-1), 0.1586553, 1e-6);
});

test("ages", () => {
  assert.deepEqual(ageFromDates("2024-01-31", "2024-02-29"), { days: 29, months: 1, years: 0, rest: 0 });
  assert.deepEqual(ageFromDates("2020-06-15", "2026-06-14"), { days: 2190, months: 71, years: 5, rest: 29 });
  assert.equal(ageFromDates("2026-02-30", "2026-06-14"), null);
  assert.equal(ageFromDates("2026-06-15", "2026-06-14"), null);
  assert.equal(ageFromYearsMonths(3, 12), null);
  assert.equal(monthsLabel(30), "2 years 6 months");
  assert.equal(readNumber(" 12,5 "), 12.5);
  for (const s of ["", "0", "-3", "1e3", "abc"]) assert.equal(readNumber(s), null);
});

test("a typed age under 2 years is not used: how far off it would be, and the words for a baby's age", () => {
  // The case in Methods: WHO's median boy on day 60, the last day of the month typed as "1 month" (day 30).
  const w = (days: number) => pickRow(data.refs.who.boys.weight, { days, months: 1, years: 0 })!;
  assert.equal(at(0, 1).days, 30);
  assert.equal(Math.round(place(w(30), middleLine(rowLines(w(60)))!.value).pct!), 95);
  // Just after 2 the same slip is worth up to 11 points for height, and less after.
  const off = (m: number) => Math.max(...(["boys", "girls"] as Sex[]).map((s) => {
    const h = (days: number) => pickRow(data.refs.who[s].height, { days, months: m, years: 2 })!;
    return place(h(Math.max(at(0, 0).days + Math.round(m * 30.4375), 731)), middleLine(rowLines(h(Math.round((m + 1) * 30.4375) - 1)))!.value).pct! - 50;
  }));
  assert.equal(Math.round(off(24)), 11);
  assert.ok(off(36) < off(24));
  assert.equal(TYPED_FROM, 24);
  assert.deepEqual([0, 1, 21, 90].map((days) => ageLabel({ days, months: Math.floor(days / 30.5), years: 0 })), ["birth", "1 day", "21 days", "90 days"]);
  assert.equal(ageLabel({ days: 120, months: 3, years: 0 }), "3 months");
});

test("curves hold only published rows, in order", () => {
  const who = curves(data.refs.who.girls.height, 0, 228);
  assert.equal(who.length, 2);
  for (const c of who) for (let i = 1; i < c.length; i++) assert.ok(c[i].month > c[i - 1].month);
  assert.equal(curves(data.refs.china.boys.height, 84, 228)[0][0].month, 90); // "7 years" is drawn in the middle of that year
  assert.equal(curves(data.refs.india.boys.height, 0, 24).length, 0);
});

test("India under 5 and South Korea under 3 use WHO's table, and their own after", () => {
  const all = withWho(data), pick = (id: RefId, y: number, m: number) => pickRow(all.refs[id].boys.height, at(y, m))!;
  for (const [id, y, m] of [["india", 2, 0], ["india", 4, 11], ["korea", 2, 11]] as [RefId, number, number][]) {
    assert.equal(pick(id, y, m).age, `${row("who", "boys", "height", y, m)!.age} (WHO's standards)`);
    assert.deepEqual(rowLines(pick(id, y, m)), rowLines(row("who", "boys", "height", y, m)!));
  }
  assert.equal(rowLines(pick("india", 5, 0))[0].value, 99);
  assert.ok(!pick("korea", 3, 0).seg.whos);
  assert.ok(!data.refs.india.boys.height![0].whos); // the published data are not changed
  // Every day of the changeover has a row, whatever the birthday.
  for (let d = 1000; d < 1900; d++) {
    const born = new Date(Date.UTC(2026, 1, 28) - d * 86400000).toISOString().slice(0, 10), age = ageFromDates(born, "2026-02-28")!;
    for (const [id, own] of [["india", 60], ["korea", 36]] as [RefId, number][]) assert.equal(Boolean(pickRow(all.refs[id].girls.weight, age)!.seg.whos), age.months < own, `${id} day ${d}`);
  }
});

test("the chart has no blank stretch where one table ends and the next starts", () => {
  const all = withWho(data);
  for (const id of ["who", "india", "korea"] as RefId[]) for (const k of ["height", "weight"] as Measure[]) {
    const c = curves(all.refs[id].girls[k], 24, 84);
    assert.equal(c.length, 2);
    assert.ok(c[1][0].month - c[0].at(-1)!.month < 0.05, `${id} ${k}`);
  }
});

test("Japan under 6 and a half: the survey's own row for the month", () => {
  // Technical report on the 2023 survey, Tables 8-1 to 8-4: rows read from the copy.
  const lines = (sex: Sex, k: Measure, y: number, m: number, d: number) => rowLines(row("japan", sex, k, y, m)!).map((l) => Number(l.value.toFixed(d)));
  assert.deepEqual(lines("boys", "height", 1, 0, 1), [68.9, 70.4, 71.9, 73.6, 75.2, 76.6, 77.9]);
  assert.deepEqual(lines("boys", "height", 2, 0, 1), [78.3, 80.1, 81.9, 83.9, 85.8, 87.6, 89.3]); // standing
  assert.deepEqual(lines("boys", "height", 3, 3, 1), [87.8, 89.9, 92, 94.3, 96.6, 98.7, 100.8]);
  assert.deepEqual(lines("boys", "weight", 0, 0, 2), [2.32, 2.58, 2.8, 3.06, 3.32, 3.56, 3.82]);
  assert.deepEqual(lines("boys", "weight", 0, 3, 2), [4.93, 5.34, 5.75, 6.2, 6.65, 7.05, 7.44]);
  // The cases of the second reading: a 12 month boy of 73.6 cm and a 1 month boy of 53.5 cm are on the median.
  near(place(row("japan", "boys", "height", 1)!, 73.6).pct!, 50, 1);
  near(place(row("japan", "boys", "height", 0, 1)!, 53.5).pct!, 50, 1);
  near(place(row("japan", "boys", "height", 3)!, 92.4).pct!, 50, 1);
  assert.equal(row("japan", "boys", "height", 6, 5)!.age, "6 years 3 months");
  assert.equal(row("japan", "boys", "height", 6, 6)!.seg.kind, "mean");
  // Weight: every day from birth. Height: birth, then from day 20 (the report prints none between).
  const on = (d: number, k: Measure) => pickRow(data.refs.japan.boys[k], { days: d, months: d > 30 ? 1 : 0, years: 0 });
  for (let d = 0; d < 60; d++) {
    assert.ok(on(d, "weight"), `day ${d}`);
    assert.equal(on(d, "height") !== null, d === 0 || d >= 20, `day ${d}`);
  }
  assert.equal(on(3, "weight")!.age, "3 days");
  assert.equal(on(23, "height")!.age, "23 days");
  // One curve under 2 years for each measure, and the join with the school averages after 6 and a half.
  for (const k of ["height", "weight"] as Measure[]) {
    assert.equal(curves(data.refs.japan.girls[k], 0, 24).length, 1);
    assert.deepEqual(curves(data.refs.japan.girls[k], 24, 84).map((c) => c[0].month), [24, 78]);
  }
});

test("the United States uses WHO's table under 2 and its own from then", () => {
  const all = withWho(data);
  assert.equal(pickRow(all.refs.us.girls.height, at(1, 11))!.seg.whos, true);
  assert.equal(pickRow(all.refs.us.girls.height, at(2, 0))!.seg.whos, undefined);
  assert.equal(curves(all.refs.us.girls.height, 24, 84).filter((c) => c.length).length, 1);
});

test("lying and standing: neither WHO nor China mixes them at 2 years", () => {
  const two = ageFromDates("2025-02-28", "2027-02-28")!; // 730 days, no leap day
  assert.deepEqual([two.days, two.months], [730, 24]);
  const p = pickRow(data.refs.who.boys.height, two)!;
  assert.equal(p.seg.ages[p.i], 731);
  assert.equal(pickRow(data.refs.china.boys.height, ageFromDates("2025-01-01", "2026-12-28")!)!.age, "23 months");
  assert.equal(pickRow(data.refs.china.boys.weight, ageFromDates("2025-01-01", "2026-12-28")!)!.age, "2 years");
});

test("a slip in a weight is caught where the z-score can't show it", () => {
  const us = row("us", "girls", "weight", 15)!, median = line("us", "girls", "weight", 15, 0, "P50");
  assert.ok(farOff(us, 300, "weight"));
  assert.ok(farOff(us, median * 2.01, "weight"));
  assert.ok(!farOff(us, median * 1.9, "weight"));
  assert.ok(farOff(row("who", "boys", "height", 5)!, 60, "height"));
  assert.ok(!farOff(row("china", "boys", "height", 7)!, 160, "height"));
});

test("body mass index and head size: values the sources print", () => {
  near(bmiOf(110, 20), 16.529, 0.001);
  // bfa-boys-zscore-expanded: day 0 SD0 13.407, SD2 16.326; bfa-boys-z-2007: month 228 SD0 22.188. hcfa-boys: day 1856 SD2 53.769.
  near(place(row("who", "boys", "bmi", 0)!, 16.326).z!, 2, 0.002);
  near(line("who", "boys", "bmi", 19, 0, "P50"), 22.188, 0.001);
  const hc = data.refs.who.boys.head![0];
  if (hc.kind === "lms") near(lmsValue(hc.L[1856], hc.M[1856], hc.S[1856], 2), 53.769, 0.001);
  assert.equal(line("china", "boys", "bmi", 2, 0, "P97"), 18.8);
  assert.equal(line("china", "girls", "head", 3, 0, "P50"), 48.5);
  near(line("japan", "boys", "head", 3, 0, "P97"), 52.6, 0.051);
  near(line("korea", "boys", "head", 6, 0, "P3"), 49, 0.051);
  assert.equal(row("korea", "boys", "bmi", 2, 0)!.age, "2 years (WHO's standards)");
  for (const id of ["japan", "thailand"] as RefId[]) assert.equal(row(id, "girls", "bmi", 10), null);
});

test("India's body mass index lines keep the Academy's names", () => {
  const p = row("india", "boys", "bmi", 10)!;
  assert.deepEqual(rowLines(p).map((l) => l.value), [12.9, 13.2, 13.8, 14.9, 16.4, 18, 20.5]);
  assert.equal(middleLine(rowLines(p))!.value, 16.4);
  assert.equal(place(p, 17).text, "50th percentile to overweight line (71st)");
  assert.equal(place(p, 19).text, "overweight line (71st) to obesity line (90th)");
  assert.equal(place(p, 25).text, "above the obesity line (90th)");
  assert.equal(place(p, 15).text, "25th to 50th percentile");
});

test("CDC's body mass index says nothing past its last printed percentile", () => {
  const p = row("us", "girls", "bmi", 10)!;
  assert.deepEqual([place(p, 40).text, place(p, 40).z], ["above the 97th percentile", undefined]);
  assert.ok(place(p, 17).z !== undefined);
});

test("Thailand: the edges of the printed classes, no median, nothing at 5 years", () => {
  // Read by eye from the page images of Tables 6 and 7.
  const v = (sex: Sex, k: Measure, y: number, m: number) => rowLines(row("thailand", sex, k, y, m)!).map((l) => l.value);
  assert.deepEqual(v("girls", "weight", 6, 0), [15.1, 16, 25.4, 27.9]);
  assert.deepEqual(v("boys", "weight", 6, 11), [16.9, 18, 27.8, 30.2]);
  assert.deepEqual(v("girls", "height", 7, 0), [110.2, 112.9, 127.4, 130]);
  assert.deepEqual(v("boys", "height", 13, 10), [148.5, 152.3, 173.7, 177.1]);
  assert.deepEqual(v("boys", "weight", 19, 0), [45.3, 48.9, 76.2, 81.9]);
  const p = row("thailand", "boys", "height", 7)!;
  assert.equal(middleLine(rowLines(p)), undefined);
  assert.equal(place(p, 120).text, "−1.5 SD to +1.5 SD");
  assert.ok(!farOff(p, 300, "height"));
  const all = withWho(data);
  assert.equal(pickRow(all.refs.thailand.boys.height, at(4, 11))!.seg.whos, true);
  assert.equal(pickRow(all.refs.thailand.boys.height, at(5, 6)), null);
});

test("England by ethnic group: figures read from the table", () => {
  const e = JSON.parse(readFileSync(new URL("../data/growth-england.json", import.meta.url), "utf8"));
  assert.deepEqual([e.Chinese["10 to 11"].obese, e["Black Caribbean"]["10 to 11"].obese, e.Indian["4 to 5"].under, e["White British"]["4 to 5"].under], [14.6, 31.1, 5.6, 0.4]);
});

test("Thailand counts more than 15 days left over as another month", () => {
  // The manual's example, printed page 18: born 29/9/2552, measured 20/5/2563, is 10 years 7 months 21 days, read as 10 years 8 months.
  const age = ageFromDates("2009-09-29", "2020-05-20")!, on = (b: string, m: string) => pickRow(data.refs.thailand.girls.height, ageFromDates(b, m)!)?.age;
  assert.deepEqual([age.years, age.months % 12, age.rest], [10, 7, 21]);
  assert.equal(pickRow(data.refs.thailand.boys.height, age)!.age, "10 years 8 months");
  assert.equal(on("2016-01-01", "2026-01-16"), "10 years");
  assert.equal(on("2016-01-01", "2026-01-17"), "10 years 1 month");
  assert.equal(on("2020-01-01", "2025-12-17"), "6 years"); // 5 years 11 months 16 days
  assert.equal(on("2020-01-01", "2025-12-16"), undefined);
});

test("China's birth row is for the day of birth only", () => {
  for (const k of ["height", "weight", "bmi", "head"] as Measure[]) {
    const on = (days: number) => pickRow(data.refs.china.boys[k], { days, months: days > 30 ? 1 : 0, years: 0 })?.age;
    assert.deepEqual([on(0), on(1), on(26), on(27), on(31)], ["at birth", undefined, undefined, "1 month", "1 month"], k);
  }
});

test("United States head size: WHO's under 2, CDC's own from 2 to under 3", () => {
  const all = withWho(data), on = (y: number, m: number) => pickRow(all.refs.us.boys.head, at(y, m));
  assert.equal(on(1, 11)!.seg.whos, true);
  assert.equal(on(2, 0)!.seg.ages[on(2, 0)!.i], 24.5);
  near(rowLines(on(2, 11)!)[3].value, 49.65422952, 0.001); // hcageinf, boys, 35.5 months, P50
  assert.equal(on(3, 0), null);
});

test("United Kingdom: WHO's from 2 weeks to 4 years, then the British 1990 reference", () => {
  const all = withWho(data), days = (n: number) => ({ days: n, months: 0, years: 0 });
  assert.equal(pickRow(all.refs.uk.boys.weight, days(13)), null); // no centiles between birth and 2 weeks, say its notes
  assert.equal(pickRow(all.refs.uk.boys.weight, days(14))!.seg.whos, true);
  // WHO's own row for the day: the first days are taken off without moving the others.
  assert.deepEqual(rowLines(pickRow(all.refs.uk.girls.height, at(3, 11))!), rowLines(pickRow(all.refs.who.girls.height, at(3, 11))!));
  // UK_WHO_0_20_preterm.csv, British1990: 4 years, boys' height M 102.49; 20 years, girls' weight M 58.104.
  const four = pickRow(all.refs.uk.boys.height, at(4))!;
  assert.equal(four.seg.whos, undefined);
  near(middleLine(rowLines(four))!.value, 102.49, 0.0001);
  near(line("uk", "girls", "weight", 20, 0, "P50"), 58.104, 0.0001);
  assert.equal(row("uk", "girls", "weight", 20, 1), null);
  assert.ok(row("uk", "boys", "head", 18));
  assert.equal(row("uk", "girls", "head", 17, 1), null);
});

test("the steps the page describes in words are the ones in the tables", () => {
  const all = withWho(data), m = (id: RefId, s: Sex, k: Measure, mo: number) => middleLine(rowLines(pickRow(all.refs[id][s][k], at(Math.floor(mo / 12), mo % 12))!))!.value;
  const who = (s: Sex, k: Measure, y: number) => m("who", s, k, y * 12);
  near(who("boys", "height", 5) - m("india", "boys", "height", 60), 1.1, 0.05);
  near(who("boys", "weight", 5) - m("india", "boys", "weight", 60), 1.2, 0.05);
  near(who("girls", "height", 5) - m("india", "girls", "height", 60), 1.9, 0.05);
  near(who("girls", "weight", 5) - m("india", "girls", "weight", 60), 1.8, 0.05);
  near(who("boys", "height", 4) - m("uk", "boys", "height", 48), 0.8, 0.05);
  near(who("girls", "height", 4) - m("uk", "girls", "height", 48), 1.2, 0.05);
  near(m("uk", "boys", "head", 48) - who("boys", "head", 4), 2.0, 0.05);
  near(m("uk", "girls", "head", 48) - who("girls", "head", 4), 1.8, 0.05);
});

test("United Kingdom at 4: the changes the card describes are the ones in the tables", () => {
  const all = withWho(data), at4 = (id: RefId, s: Sex, k: Measure) => pickRow(all.refs[id][s][k], at(4))!;
  const mid = (id: RefId, s: Sex, k: Measure) => middleLine(rowLines(at4(id, s, k)))!.value;
  near(mid("uk", "boys", "weight") - mid("who", "boys", "weight"), 0.2, 0.05);
  near(mid("uk", "girls", "weight") - mid("who", "girls", "weight"), 0.1, 0.05);
  for (const s of ["boys", "girls"] as Sex[]) near(mid("uk", s, "bmi") - mid("who", s, "bmi"), 0.4, 0.05);
  assert.equal(Math.round(place(at4("uk", "boys", "head"), mid("who", "boys", "head")).pct!), 9);
  assert.equal(Math.round(place(at4("uk", "girls", "head"), mid("who", "girls", "head")).pct!), 7);
  for (const m of [36, 47, 48, 59]) assert.match(nearStep("uk", "head", m), /2\.0 cm larger/);
  for (const m of [35, 60]) assert.equal(nearStep("uk", "head", m), "");
  assert.equal(nearStep("who", "head", 48), "");
});

test("United States at 2 and South Korea at 3: the changes the card describes are the ones in the tables", () => {
  const all = withWho(data), row = (id: RefId, s: Sex, k: Measure, y: number) => pickRow(all.refs[id][s][k], at(y))!;
  const mid = (p: ReturnType<typeof row>) => middleLine(rowLines(p))!.value;
  // Own median minus WHO's, and where a child on WHO's median and 3rd percentile falls in the country's own figures.
  const check = (id: RefId, y: number, k: Measure, by: [number, number], to?: [number, number]) => (["boys", "girls"] as Sex[]).forEach((s, i) => {
    const own = row(id, s, k, y), who = row("who", s, k, y);
    assert.ok(!own.seg.whos, `${id} ${k}: its own figures from ${y}`);
    near(mid(own) - mid(who), by[i], 0.055); // the text gives one decimal
    if (to) assert.equal(Math.round(place(own, mid(who)).pct!), to[i], `${id} ${s} ${k}`);
    if (k === "weight") assert.ok(place(own, rowLines(who).find((l) => l.name === "P3")!.value).pct! < 1, `${id} ${s}: 3rd to below the 1st`);
  });
  check("us", 2, "height", [-0.3, -0.3], [53, 54]);
  check("us", 2, "weight", [0.6, 0.7], [33, 30]);
  check("us", 2, "head", [0.5, 0.4], [37, 40]);
  check("korea", 3, "height", [0.4, 0.4]);
  check("korea", 3, "weight", [0.4, 0.3], [39, 40]);
  check("korea", 3, "bmi", [0.3, 0.4], [37, 37]);
  check("korea", 3, "head", [0.4, 0.3], [41, 41]);
  for (const m of [12, 23, 24, 35]) assert.match(nearStep("us", "weight", m), /0\.6 kg higher for boys/);
  for (const m of [11, 36]) assert.equal(nearStep("us", "weight", m), "");
  assert.equal(nearStep("us", "bmi", 24), ""); // the US figures for body mass index start at 2
  assert.match(nearStep("korea", "bmi", 35), /South Korea/);
});
