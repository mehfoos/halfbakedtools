// Drawing for the Height and weight page (with body mass index and head size): returns SVG and table markup, no page access. Linear scales, nothing clipped
// (an axis grows to hold the child's measurement), and every mark is also named in words, never by colour alone.
import { REFS, TITLES, ageLabel, curves, middleLine, lineLabel, monthsLabel, pointLabel, pickRow, place, rowLines } from "./growth.ts";
import type { Age, GrowthData, Measure, RefId, Sex } from "./growth.ts";

const BLUE = "#257de0", BAND = "#d3e5fa", BAND_IN = "#a6cbf4", CHILD = "#b8410a", INK = "#111", MUTED = "#555", GRID = "#e4e1cc";
export type Units = "metric" | "imperial";
const FACTOR: Record<Units, Record<Measure, number>> = { metric: { height: 1, weight: 1, bmi: 1, head: 1 }, imperial: { height: 1 / 2.54, weight: 1 / 0.45359237, bmi: 1, head: 1 / 2.54 } };
export const unitName = (u: Units, k: Measure) => (k === "bmi" ? "kg/m²" : k === "weight" ? (u === "metric" ? "kg" : "lb") : u === "metric" ? "cm" : "in");
export const show = (v: number, u: Units, k: Measure) => (v * FACTOR[u][k]).toFixed(1);

function ticks(lo: number, hi: number, about: number): number[] {
  const raw = (hi - lo) / about, p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((x) => x * p).find((s) => s >= raw)!;
  const out: number[] = [];
  for (let t = Math.ceil(lo / step - 1e-9) * step; t <= hi + 1e-9; t += step) out.push(Math.round(t * 1000) / 1000);
  return out;
}
const f = (n: number) => n.toFixed(1);
/** The lines that bound the middle part of a row: the middle half where the source gives it, or its nearest pair of SD lines. */
const INNER = [["P25", "P75"], ["SD-1", "SD1"], ["SD-1.5", "SD1.5"]];
const inner = (names: string[]) => INNER.map((q) => q.map((n) => names.indexOf(n))).find(([a, b]) => a >= 0 && b >= 0);
type Opts = { sex: Sex; measure: Measure; age: Age; value: number | null; units: Units; width: number };

/** One row per reference at the child's age: its 3rd to 97th percentile (or −2 to +2 SD), the middle half, the median. */
export function stripSvg(d: GrowthData, o: Opts): string {
  const { sex, measure, age, value, units, width: W } = o, k = FACTOR[units][measure];
  const rows = REFS.map((r) => ({ r, p: pickRow(d.refs[r.id][sex][measure], age) })).filter((x) => x.p).map((x) => ({ ...x, l: rowLines(x.p!) }));
  if (!rows.length) return "";
  const all = rows.flatMap((x) => x.l.map((q) => q.value * k)).concat(value === null ? [] : [value * k]);
  const min = Math.min(...all), max = Math.max(...all), pad = (max - min) * 0.05 || 1;
  const L = 8, R = W - 8, top = value === null ? 10 : 30, RH = 50, H = top + rows.length * RH + 40;
  const x = (v: number) => L + ((v - (min - pad)) / (max - min + 2 * pad)) * (R - L);
  let g = "";
  for (const t of ticks(min - pad, max + pad, W < 480 ? 5 : 9)) {
    g += `<line x1="${f(x(t))}" x2="${f(x(t))}" y1="${top}" y2="${H - 34}" stroke="${GRID}"/><text x="${f(x(t))}" y="${H - 18}" text-anchor="middle" fill="${MUTED}">${t}</text>`;
  }
  g += `<text x="${R}" y="${H - 3}" text-anchor="end" fill="${MUTED}">${unitName(units, measure)}</text>`;
  rows.forEach(({ r, p, l }, i) => {
    const y = top + i * RH, by = y + 26;
    const words = value === null ? rangeWords(l, units, measure) : p!.seg.kind === "mean" ? meanWords(value - l[0].value, units, measure) : place(p!, value).text;
    g += `<text x="${L}" y="${y + 17}" font-weight="700" fill="${INK}">${r.short}${p!.seg.whos ? " (uses WHO's)" : ""}</text><text x="${R}" y="${y + 17}" text-anchor="end" fill="${INK}">${words}</text>`;
    const lo = l[0].value, hi = l[l.length - 1].value, q = inner(l.map((n) => n.name))?.map((n) => l[n].value * k), mid = middleLine(l)?.value;
    if (l.length > 1) g += `<rect x="${f(x(lo * k))}" y="${by}" width="${f(x(hi * k) - x(lo * k))}" height="14" rx="4" fill="${BAND}" stroke="${BLUE}" stroke-width="0.75"/>${q ? `<rect x="${f(x(q[0]))}" y="${by}" width="${f(x(q[1]) - x(q[0]))}" height="14" fill="${BAND_IN}"/>` : ""}`;
    if (mid !== undefined) g += p!.seg.kind === "mean" ? `<circle cx="${f(x(mid * k))}" cy="${by + 7}" r="5" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>` : `<line x1="${f(x(mid * k))}" x2="${f(x(mid * k))}" y1="${by - 1}" y2="${by + 15}" stroke="#0b3f7d" stroke-width="2.5"/>`;
  });
  if (value !== null) {
    const cx = x(value * k), half = 62, tx = Math.min(Math.max(cx, L + half), R - half);
    g += rows.map((_, i) => `<line x1="${f(cx)}" x2="${f(cx)}" y1="${top + i * RH + 22}" y2="${top + i * RH + 44}" stroke="${CHILD}" stroke-width="2.5"/><path d="M${f(cx)} ${top + i * RH + 28}l5 5-5 5-5-5z" fill="${CHILD}" stroke="#fff"/>`).join("");
    g += `<text x="${f(tx)}" y="16" text-anchor="middle" font-weight="700" fill="${CHILD}">◆ Your child: ${show(value, units, measure)} ${unitName(units, measure)}</text>`;
  }
  const what = `${TITLES[measure]} of ${sex} at ${ageLabel(age)} in ${rows.length} references`;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${what}. The table below gives the same figures." font-family="var(--sans)" font-size="14">${g}</svg>`;
}
const meanWords = (diff: number, u: Units, k: Measure) => {
  const a = show(Math.abs(diff), u, k);
  return a === "0.0" ? "at the average" : `${a} ${unitName(u, k)} ${diff > 0 ? "above" : "below"} the average`;
};
const rangeWords = (l: { name: string; value: number }[], u: Units, k: Measure) =>
  l.length === 1 ? `average ${show(l[0].value, u, k)}` : `${show(l[0].value, u, k)} to ${show(l[l.length - 1].value, u, k)}`;

/** The words for a child's place in a reference, in the chosen units. */
export function placeWords(d: GrowthData, id: RefId, o: Opts): string {
  const p = pickRow(d.refs[id][o.sex][o.measure], o.age);
  if (!p || o.value === null) return "NA";
  return p.seg.kind === "mean" ? meanWords(o.value - rowLines(p)[0].value, o.units, o.measure) : place(p, o.value).text;
}

export function compareTable(d: GrowthData, o: Opts): string {
  const body = REFS.map((r) => {
    const p = pickRow(d.refs[r.id][o.sex][o.measure], o.age);
    if (!p) return `<tr><th scope="row">${r.name}</th><td colspan="5" class="none">NA: no figures at this age</td></tr>`;
    const l = rowLines(p), v = (q?: { value: number }) => (q ? show(q.value, o.units, o.measure) : "NA"), mean = l.length === 1;
    // A line other than the 3rd or 97th percentile is named beside its figure.
    const end = (q: { name: string; value: number }) => v(q) + (q.name === "P3" || q.name === "P97" ? "" : ` (${lineLabel(q.name)})`);
    return `<tr><th scope="row">${r.name}</th><td>${p.age}</td><td class="num">${mean ? "NA" : end(l[0])}</td><td class="num">${mean ? v(l[0]) + " (average)" : v(middleLine(l))}</td><td class="num">${mean ? "NA" : end(l[l.length - 1])}</td><td>${o.value === null ? "" : placeWords(d, r.id, o)}</td></tr>`;
  }).join("");
  const u = unitName(o.units, o.measure);
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="Table: every reference at this age"><table><thead><tr><th>Reference</th><th>Age used</th><th class="num">3rd (${u})</th><th class="num">Median (${u})</th><th class="num">97th (${u})</th><th>${o.value === null ? "" : "Your child"}</th></tr></thead><tbody>${body}</tbody></table></div>`;
}

/** The stretch of ages a chart covers, so the first years are not squeezed. */
export const WINDOWS = [
  { id: "0-2", label: "Birth to 2", from: 0, to: 24, step: 3 },
  { id: "2-7", label: "2 to 7", from: 24, to: 84, step: 12 },
  { id: "7-20", label: "7 to 20", from: 84, to: 240, step: 24 },
] as const;
export type WindowId = (typeof WINDOWS)[number]["id"];
export const windowFor = (months: number): WindowId => (months < 24 ? "0-2" : months < 84 ? "2-7" : "7-20");

const other = (s: Sex): Sex => (s === "boys" ? "girls" : "boys");
export function chartPoints(d: GrowthData, id: RefId, sex: Sex, measure: Measure, win: WindowId) {
  const w = WINDOWS.find((x) => x.id === win)!;
  return curves(d.refs[id][sex][measure], w.from, w.to);
}

/** The reference's lines by age with the child's measurement on them. The other sex's median is a dashed line. */
export function growthSvg(d: GrowthData, id: RefId, win: WindowId, o: Opts & { showOther: boolean }): string {
  const { sex, measure, age, value, units, width: W } = o, k = FACTOR[units][measure], w = WINDOWS.find((x) => x.id === win)!;
  const parts = chartPoints(d, id, sex, measure, win);
  if (!parts.length) return "";
  const alt = o.showOther ? chartPoints(d, id, other(sex), measure, win) : [];
  const here = age.days / 30.4375, onChart = value !== null && here >= w.from && here <= w.to;
  const middle = (c: (typeof parts)[number]) => c.map((p) => ({ month: p.month, value: middleLine(p.lines)!.value }));
  const vals = [...parts, ...alt].flat().flatMap((p) => p.lines.map((l) => l.value * k)).concat(onChart ? [value! * k] : []);
  const min = Math.min(...vals), max = Math.max(...vals), pad = (max - min) * 0.04;
  const H = W < 480 ? 380 : 460, L = 40, R = W - (parts[parts.length - 1][0].lines.some((l) => l.name.startsWith("Obese")) ? 112 : 58), T = 14, B = H - 40;
  const x = (m: number) => L + ((m - w.from) / (w.to - w.from)) * (R - L), y = (v: number) => B - ((v - (min - pad)) / (max - min + 2 * pad)) * (B - T);
  let g = "";
  for (const t of ticks(min - pad, max + pad, 8)) g += `<line x1="${L}" x2="${R}" y1="${f(y(t))}" y2="${f(y(t))}" stroke="${GRID}"/><text x="${L - 6}" y="${f(y(t) + 4)}" text-anchor="end" fill="${MUTED}">${t}</text>`;
  for (let m: number = w.from; m <= w.to; m += w.step) g += `<line x1="${f(x(m))}" x2="${f(x(m))}" y1="${T}" y2="${B}" stroke="${GRID}"/><text x="${f(x(m))}" y="${B + 17}" text-anchor="middle" fill="${MUTED}">${win === "0-2" ? m : m / 12}</text>`;
  g += `<text x="${f((L + R) / 2)}" y="${H - 5}" text-anchor="middle" fill="${MUTED}">Age in ${win === "0-2" ? "months" : "years"}</text><text x="4" y="${T - 2}" fill="${MUTED}">${unitName(units, measure)}</text>`;
  const path = (pts: { month: number; value: number }[]) => pts.map((p, i) => `${i ? "L" : "M"}${f(x(p.month))} ${f(y(p.value * k))}`).join("");
  parts.forEach((c, part) => {
    const names = c[0].lines.map((l) => l.name), n = names.length, col = (j: number) => c.map((p) => ({ month: p.month, value: p.lines[j].value }));
    const area = (a: number, b: number, fill: string) => `<path d="${path(col(a))}${path([...col(b)].reverse()).replace("M", "L")}Z" fill="${fill}"/>`;
    const q = inner(names), m = names.indexOf(middleLine(c[0].lines)?.name ?? "");
    if (n > 1) g += area(0, n - 1, "#e9f2fd") + (q ? area(q[0], q[1], BAND) : "");
    names.forEach((name, j) => {
      const mid = j === m, edge = j === 0 || j === n - 1;
      g += `<path d="${path(col(j))}" fill="none" stroke="${mid ? "#0b3f7d" : BLUE}" stroke-width="${mid ? 2.5 : edge ? 1.6 : 0.9}"/>`;
      const end = c[c.length - 1];
      if (part === parts.length - 1) g += `<text x="${f(x(end.month) + 5)}" y="${f(y(end.lines[j].value * k) + 4)}" fill="${INK}" font-size="12"${mid ? ' font-weight="700"' : ""}${W < 480 && n === 7 && (name === "P25" || name === "P75" || name === "P5") ? ' visibility="hidden"' : ""}>${lineLabel(name).replace(" line (", " (")}</text>`;
    });
    // Printed ages far apart are marked, so the straight joins between them are not taken for data.
    if (m >= 0 && (c.length === 1 || c[1].month - c[0].month >= 6)) g += c.map((p) => `<circle cx="${f(x(p.month))}" cy="${f(y(p.lines[m].value * k))}" r="2.5" fill="#0b3f7d"/>`).join("");
  });
  for (const c of alt) if (middleLine(c[0].lines)) g += `<path d="${path(middle(c))}" fill="none" stroke="#444" stroke-width="1.8" stroke-dasharray="6 5"/>`;
  // Where one table ends and the next starts, the lines jump: mark the place and name both tables.
  if (parts.length > 1) {
    const r = REFS.find((q) => q.id === id)!, cx = f(x(parts[1][0].month));
    const names = r.whoUnder ? (W < 480 ? ["WHO's", "Its own"] : ["WHO's figures", "Its own figures"]) : id === "japan" ? ["Percentiles", "Average"] : ["WHO under 5", "WHO from 5"];
    g += `<line x1="${cx}" x2="${cx}" y1="${T}" y2="${B}" stroke="${INK}" stroke-width="1.2" stroke-dasharray="4 3"/>`;
    names.forEach((n, i) => { g += `<text x="${f(x(parts[1][0].month) + (i ? 6 : -6))}" y="${B - 8}" text-anchor="${i ? "start" : "end"}" fill="${INK}" stroke="#fff" stroke-width="4" paint-order="stroke">${i ? n + " →" : "← " + n}</text>`; });
  }
  g += `<g class="cross" visibility="hidden"><line y1="${T}" y2="${B}" stroke="${MUTED}" stroke-dasharray="2 3"/></g>`;
  if (onChart) {
    const cx = x(here), cy = y(value! * k), right = cx < W * 0.6;
    g += `<path d="M${f(cx)} ${f(cy - 9)}l9 9-9 9-9-9z" fill="${CHILD}" stroke="#fff" stroke-width="2"/><text x="${f(cx + (right ? 13 : -13))}" y="${f(cy + (cy > 40 ? -9 : 20))}" text-anchor="${right ? "start" : "end"}" font-weight="700" fill="${CHILD}" stroke="#fff" stroke-width="4" paint-order="stroke">Your child</text>`;
  }
  const name = REFS.find((r) => r.id === id)!.name;
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" data-from="${w.from}" data-to="${w.to}" data-l="${L}" data-r="${R}" role="img" aria-label="${TITLES[measure]} by age, ${sex}, ${name}, ${w.label} years. The table under the chart gives the figures." font-family="var(--sans)" font-size="13">${g}</svg>`;
}

/** Why the lines have a small step inside a chart, or "" where they have none. */
export function stepNote(d: GrowthData, id: RefId, win: WindowId, sex: Sex, measure: Measure): string {
  const r = REFS.find((x) => x.id === id)!, w = WINDOWS.find((x) => x.id === win)!, parts = chartPoints(d, id, sex, measure, win).length;
  // The United States changes at 2, where one chart ends and the next starts: no jump is drawn, so it is said in words.
  const edge = r.whoUnder === w.from ? "starts" : r.whoUnder === w.to ? "ends" : "";
  if (parts && edge && r.stepFor?.[measure]) return `The figures change at ${r.whoUnder! / 12} years, where this chart ${edge}. ${r.stepFor[measure]}`;
  if (parts < 2) return "";
  if (id === "japan") return "To 6 years 5 months the lines are percentiles from a national survey of young children, by month. After that the school survey gives only an average.";
  if (id === "thailand") return "Under 5 years Thailand uses WHO's standards. Its own tables start at 6 years, so there is nothing to draw between.";
  if (r.stepFor?.[measure]) return `The lines jump at ${r.whoUnder! / 12} years. ${r.stepFor[measure]}${id === "uk" ? " The Royal College leaves the jump in its own charts on purpose, because smoothing it would mean making up figures." : ""}`;
  return r.whoUnder ? `The lines jump at ${r.whoUnder / 12} years because two sets of figures meet there: WHO's standards, which ${/^United/.test(r.name) ? "the " : ""}${r.name} uses under ${r.whoUnder / 12}, and its own, from other children. A child's percentile can change there without any change in the child.${r.step ? ` ${r.step}` : ""}`
    : "The lines jump slightly at 5 years because WHO changes there from its standards for young children to a separate reference for older ones, mostly from other children. WHO mixed in some of the young children's data to make the two meet smoothly, which left a step of up to 0.4 cm and 0.4 kg. The step is in WHO's tables, not in how children grow.";
}

/** The figures behind the growth chart: every published row in the window (WHO's daily table at whole months). */
export function chartTable(d: GrowthData, id: RefId, win: WindowId, sex: Sex, measure: Measure, units: Units): string {
  const age = (m: number, seg?: string) => (/^SD-2$|^mean$/.test(seg ?? "") && id !== "thailand" ? `${Math.floor(m / 12)} years` : pointLabel(m));
  return chartPoints(d, id, sex, measure, win).map((c) => {
    const rows = c.length > 90 ? c.filter((p) => Math.floor(p.month) % 6 === 0) : c;
    return `${rows.length < c.length ? "<p class='small'>One row in six is listed; the chart uses them all.</p>" : ""}<div class="table-scroll" tabindex="0" role="region" aria-label="Table: figures behind the chart"><table><thead><tr><th>Age</th>${c[0].lines.map((l) => `<th class="num">${lineLabel(l.name)}</th>`).join("")}</tr></thead><tbody>${rows.map((p) => `<tr><td>${age(p.month, c[0].lines[0].name)}</td>${p.lines.map((l) => `<td class="num">${show(l.value, units, measure)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }).join("");
}
