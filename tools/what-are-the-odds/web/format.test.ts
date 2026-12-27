import { test } from "node:test";
import assert from "node:assert/strict";
import { article, atLeast, chance, count, fill, given, lengthOf, money, num, oneIn, ordinal, parseNumber, pct, pct1, pctApart, pctBeside, pctEnds, pctNear, numEnds, plural, roundedUp, whole } from "./format.ts";

const all = (f: (x: number) => string, rows: [number, string][]) => { for (const [x, want] of rows) assert.equal(f(x), want, String(x)); };

test("pct: two figures at both ends, whole numbers between", () => all(pct, [
  [0.0273, "2.7%"], [0.9973, "99.73%"], [0.5073, "51%"], [0.123, "12%"], [0.02, "2%"], [0.95, "95%"], [0.1, "10%"], [0.9, "90%"],
  [0.0995, "10%"], [2.2e-8, "0.0000022%"], [1 / 45057474, "0.0000022%"], [0.926, "92.6%"], [0.999999, "99.9999%"],
  [0, "0%"], [1, "100%"], [1e-13, "less than 0.0000000001%"], [NaN, "NA"],
]));

test("pct never shows 0% or 100% for a chance that isn't", () => {
  for (let e = 1; e < 300; e++) assert.notEqual(pct(10 ** -e), "0%");
  for (let e = 1; e < 16; e++) assert.notEqual(pct(1 - 10 ** -e), "100%");
  assert.equal(pct(1, false), "more than 99.9999%");
  assert.equal(pct1(1, false), "more than 99.9999%");
  assert.equal(pct(0, false), "less than 0.0000000001%");
  assert.equal(chance(0, false), "less than 0.0000000001%");
});

test("closer to 100% than 99.9999% is only bounded, in pct and chance; pct1 writes the working out further", () => {
  all(pct1, [[1 - 1e-6, "99.9999%"], [1 - 1e-7, "99.99999%"], [1 - 1e-9, "99.9999999%"], [1 - 2 ** -53, "more than 99.9999%"], [1, "100%"], [1e-12, "0.0000000001%"], [9e-13, "less than 0.0000000001%"]]);
  for (const f of [pct, chance]) {
    all(f, [[1 - 1e-6, "99.9999%"], [0.999999, "99.9999%"], [1 - 9.9e-7, "more than 99.9999%"], [1 - 1e-9, "more than 99.9999%"], [1 - 2 ** -53, "more than 99.9999%"], [1, "100%"], [1e-12, f === chance ? "0.0000000001% (about 1 in 1,000,000,000,000)" : "0.0000000001%"], [9e-13, "less than 0.0000000001%"]]);
  }
  assert.equal(pct(1 - 1.1e-6), "99.99989%");
  assert.notEqual(pctApart(1 - 2e-8, 1 - 1e-8), pctApart(1 - 1e-8, 1 - 2e-8));   // two such values can still be told apart
});

test("pct1 has one more figure", () => all(pct1, [[0.0273, "2.73%"], [0.63397, "63.4%"], [0.366, "36.6%"], [0.9973, "99.73%"], [0.99734, "99.734%"], [1 / 6, "16.7%"]]));

test("pctApart shows enough figures to tell a value from a target", () => {
  assert.equal(pctApart(0.949970, 0.95), "94.997%");
  assert.equal(pctApart(0.95, 0.95), "95%");
  assert.equal(pctApart(0.8953, 0.9), "89.5%");
});

test("pctEnds and numEnds keep the two ends of a range apart", () => {
  assert.deepEqual(pctEnds(0.4990, 0.5010), ["49.9%", "50.1%"]);   // 500,000 of 1,000,000
  assert.deepEqual(pctEnds(0.0157, 0.199), ["1.6%", "20%"]); assert.deepEqual(pctEnds(0.501, 0.519), ["50.1%", "51.9%"]); assert.deepEqual(pctEnds(0.50001, 0.50002), ["50.001%", "50.002%"]);
  assert.deepEqual([pctEnds(0, 0.00299), pctEnds(0.985, 1), pctEnds(0, 1)], [["0%", "0.299%"], ["98.5%", "100%"], ["0%", "100%"]]);
  assert.equal(pctBeside(1, 0.999, false), "more than 99.9999%"); assert.equal(pctBeside(0.001, 0.5, true, chance), "0.1% (1 in 1,000)");
  assert.deepEqual([numEnds(1.00004, 1.00397), numEnds(2.8, 14.4)], [["1", "1.004"], ["2.8", "14.4"]]);
});

test("oneIn and chance", () => {
  all(oneIn, [[1 / 45057474, "1 in 45,057,474"], [0.0273, "about 1 in 37"], [0.01, "1 in 100"], [1 / 6, "1 in 6"], [1e-6, "1 in 1,000,000"], [0.0027, "about 1 in 370"], [0, ""]]);
  all(chance, [[0.0273, "2.7%"], [0.01, "1%"], [0.005, "0.5% (1 in 200)"], [1 / 45057474, "0.0000022% (1 in 45,057,474)"], [0.0091, "0.91% (about 1 in 110)"], [1e-12, "0.0000000001% (about 1 in 1,000,000,000,000)"], [9e-13, "less than 0.0000000001%"], [1e-15, "less than 0.0000000001%"], [5e-324, "less than 0.0000000001%"]]);
});

test("counts, averages and typed numbers", () => {
  all(whole, [[1900, "1,900"], [0, "0"]]);
  all(num, [[2 / 3, "0.667"], [1234.5, "1,235"], [999.9, "1,000"], [0.000123456, "0.000123"], [1, "1"]]);
  all(given, [[0.125, "0.125"], [1e-7, "0.0000001"], [1000000, "1,000,000"]]);
  all(count, [[0, "0"], [0.4, "fewer than 1"], [1.2, "1"], [18, "18"]]);
  assert.equal(plural("1", "time", "times"), "1 time");
  assert.equal(plural("0.2", "time", "times"), "0.2 times");
});

test("money: unit before for a currency sign, after otherwise", () => {
  assert.equal(money(-80, "£"), "−£80");
  assert.equal(money(1234.5, "£"), "£1,234.50");
  assert.equal(money(3, "hours"), "3 hours");
  assert.equal(money(-0.001, "£"), "£0");
  assert.equal(money(20), "20");
  assert.equal(money(2.5), "2.5"); assert.equal(money(2.5, "hours"), "2.5 hours"); assert.equal(money(-1234.567, "points"), "−1,234.57 points");
  assert.equal(money(2.5, "€"), "€2.50"); assert.equal(money(2.5, "£ a week"), "2.5 £ a week");
});

test("a or an, as the number is read aloud", () => {
  for (const t of ["8", "80%", "8.5", "11", "11,000", "18%", "800"]) assert.equal(article(t), "an", t);
  for (const t of ["1", "10", "110", "1,800", "180", "0.8%", "less than 1%"]) assert.equal(article(t), "a", t);
});

test("parseNumber reads what people type and refuses to guess", () => {
  const rows: [string, number | null][] = [["", null], [" 12 ", 12], ["1,000,000", 1e6], ["0.5%", 0.5], [".5", 0.5], ["5.", 5], ["−3", -3], ["1e-7", 1e-7]];
  for (const [t, want] of rows) assert.equal(parseNumber(t), want, t);
  for (const t of ["0,5", "1,00", "abc", "1/6", "--2", "Infinity"]) assert.ok(Number.isNaN(parseNumber(t)), t);
});

test("fill replaces every marker and refuses a missing one", () => {
  assert.equal(fill("a {x} b {first one}", { x: "1", "first one": "2" }), "a 1 b 2");
  assert.throws(() => fill("{y}", {}));
});

test("lengthOf, ordinal and pctNear", () => {
  for (const [text, unit, want] of [["1.15", "year", "1.15 years"], ["1", "year", "1 year"], ["3", " day ", "3 days"], ["2", "month", "2 months"], ["2.5", "", "2.5 units"], ["2", "century", "2 centuries"], ["2", "night shift", "2 × night shift"], ["2", "years", "2 years"], ["2.5", "watch", "2.5 watches"], ["3", "day", "3 days"]]) assert.equal(lengthOf(text, unit), want);
  for (const [n, want] of [[1, "1st"], [2, "2nd"], [3, "3rd"], [4, "4th"], [11, "11th"], [12, "12th"], [13, "13th"], [20, "20th"], [21, "21st"], [100, "100th"], [111, "111th"], [1002, "1,002nd"]] as const) assert.equal(ordinal(n), want);
  assert.equal(pctNear(0.950001, 0.95), "95.0001%"); assert.equal(pctNear(1, 0.95), "more than 99.9999%"); assert.equal(pctNear(1, 0.95, true), "100%"); assert.equal(pctNear(0, 0.95, true), "0%");
});

test("a figure that is needed is rounded up, never down, at its last shown place", () => {
  for (const [x, want] of [[4.7439, "4.75"], [2.9957, "3"], [1.1513, "1.16"], [2.3026, "2.31"], [3, "3"], [0.012301, "0.0124"], [1234.2, "1,235"], [999.5, "1,000"], [5.26, "5.26"], [0.1 + 0.2, "0.3"]] as const) assert.equal(num(roundedUp(x)), want, String(x));
  for (const x of [1e-9, 0.37, 4.7439, 86.4001, 999.01, 12345.6, 1e9 + 0.5]) for (const sf of [3, 4]) { const up = roundedUp(x, sf); assert.ok(up >= x * (1 - 1e-12) && up < x * (1 + 2 * 10 ** (1 - sf)), `${x} to ${sf}`); assert.equal(Number(num(up, sf).replace(/,/g, "")), up, `${x} to ${sf} is shown whole`); }
  assert.equal(roundedUp(0), 0); assert.equal(roundedUp(Infinity), Infinity);
  const show = (p: number) => chance(p, false);
  assert.equal(atLeast(0.95 ** 0.05, show), "99.75%"); assert.equal(atLeast(0.95, show), "95%"); assert.equal(atLeast(0.2929, show), "30%"); assert.equal(atLeast(0.29, show), "29%");
  assert.equal(atLeast(0.042301, (p) => pct1(p, false)), "4.24%"); assert.equal(atLeast(0.0423, (p) => pct1(p, false)), "4.23%");
  for (let i = 1; i < 400; i++) { const p = (i / 400) ** 2 * 0.9999, text = atLeast(p, show), shown = Number(/^([\d.]+)%/.exec(text)![1]) / 100; assert.ok(shown >= p - 1e-15, `${p}: ${text}`); }
});
