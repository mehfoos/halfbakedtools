// Bar charts of a day's nutrients against the targets: one row per nutrient, a bar measured from zero on a
// linear scale, the main standard's target as a navy line at 100%, and the other standards' targets as letter
// tags (one above the bar, one below). Rows are HTML <details>, so tapping a row shows every standard's
// amounts, and this works without scripts (as in an exported plan). Pure; no page access.
//
// The scale is linear from zero. It runs to 150% unless a value or tag is higher, when it grows in steps of 50%
// so that it never clips; "zoom" keeps it at 150% and marks anything beyond the edge with "›".

export type Status = "met" | "bad" | "over" | "unk" | "ref" | "na";
export type BarKind = "range" | "both" | "min" | "max" | "ref";

export type BarRow = {
  key: string;
  code?: string;                      // e.g. "B1"
  name: string;                       // e.g. "thiamin"
  kind: BarKind;                      // range: energy; both: target and safety limit; min; max; ref (reference only)
  pct: number;                        // the day's amount as a share of the base standard's target (or limit, for "max")
  status: Status;                     // na: no food has data (no bar is drawn; it is not zero)
  atLeast: boolean;                   // some foods have no data, so the amount is a lower bound
  base: string;                       // the standard the bar is measured against
  baseLabel: string;                  // e.g. "UK"
  ownTarget: boolean;                 // false: the main standard sets none, so another standard's is used
  lo?: number; hi?: number;           // kind "range": the calorie range, as % of its middle
  limit?: number;                     // kind "both": the safety limit as % of the target
  tags: { label: string; pos: number }[];  // other standards' targets, placed so the bar reaches a tag exactly when that target is met
  detail: string[];                   // HTML lines shown when the row is opened
};

const GROUP_TITLE: Record<BarKind, string> = {
  range: "Stay within a range",
  both: "Get at least the target, stay under the safety limit",
  min: "Get at least",
  max: "Keep under",
  ref: "For reference only",
};
const ORDER: BarKind[] = ["range", "both", "min", "max", "ref"];

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The top of the scale: 150%, or the largest value or tag rounded up to the next 50%. */
export function scaleTop(rows: BarRow[], zoom = false) {
  if (zoom) return 150;
  const top = Math.max(0, ...rows.filter((r) => r.status !== "na").map((r) => r.pct), ...rows.flatMap((r) => r.tags.map((t) => t.pos)));
  return top <= 150 ? 150 : Math.ceil(top / 50) * 50;
}

/** The mark and word for a row's result. */
export function verdict(r: BarRow): { icon: string; word: string } {
  if (r.status === "na") return { icon: "", word: "no data (NA, not zero)" };
  if (r.status === "ref") return { icon: "·", word: "reference only" };
  if (r.status === "unk") return { icon: "?", word: "can't confirm: some foods have no data" };
  if (r.status === "over") return { icon: "▲", word: "over the limit" };
  if (r.status === "met") return { icon: "✓", word: r.kind === "max" ? "within the limit" : r.kind === "range" ? "within range" : "met" };
  if (r.kind === "max") return { icon: "▲", word: "over the limit" };
  if (r.kind === "range") return r.pct < 100 ? { icon: "↓", word: "below range" } : { icon: "▲", word: "above range" };
  return { icon: "↓", word: "short" };
}

const cls = (s: Status) => (s === "over" ? "bad" : s === "na" ? "unk" : s);

function rowHtml(r: BarRow, max: number) {
  const at = (p: number) => `${((Math.min(Math.max(p, 0), max) / max) * 100).toFixed(2)}%`;
  const v = verdict(r);
  const c = cls(r.status);
  const pct = r.status === "na" ? "NA" : `${r.atLeast && r.status !== "met" && r.status !== "over" ? "≥" : ""}${Math.round(r.pct)}%`;
  let track = `<span class="b-base"></span>`;
  if (r.kind === "range" && r.lo !== undefined && r.hi !== undefined) track += `<span class="b-band" style="left:${at(r.lo)};width:calc(${at(r.hi)} - ${at(r.lo)})"></span>`;
  if (r.kind === "both" && r.limit !== undefined) track += `<span class="b-zone" style="left:${at(100)};width:calc(${at(r.limit)} - ${at(100)})"></span>`;
  if (r.status !== "na") track += `<span class="b-bar ${c}" style="width:${at(r.pct)}"></span>`;
  if (r.kind !== "range" && r.kind !== "ref") track += `<span class="b-tgt${r.ownTarget ? "" : " other"}" style="left:${at(100)}"></span>`;
  if (r.kind === "both" && r.limit !== undefined) track += r.limit <= max ? `<span class="b-lim" style="left:${at(r.limit)}"></span>` : `<span class="b-limoff" aria-hidden="true">›</span>`;
  r.tags.forEach((t, i) => { track += `<span class="b-tag ${i ? "below" : "above"}" style="left:${at(t.pos)}">${esc(t.label)}</span>`; });
  if (r.status !== "na" && r.pct > max) track += `<span class="b-more" aria-hidden="true">›</span>`;
  const label = r.code ? `<b>${esc(r.code)}</b><span class="b-chem">${esc(r.name)}</span>` : esc(r.name);
  const spoken = `${r.code ? `${r.code} ` : ""}${r.name}: ${pct === "NA" ? "no data" : `${r.atLeast && r.status !== "met" ? "at least " : ""}${Math.round(r.pct)}%`} of the ${r.baseLabel} ${r.kind === "max" ? "limit" : "target"}, ${v.word}`;
  return `<details class="b-row"><summary aria-label="${esc(spoken)}"><span class="b-lab">${label}</span><span class="b-trk" aria-hidden="true">${track}</span>`
    + `<span class="b-val ${c}" aria-hidden="true"><span class="b-ic">${v.icon}</span>${pct}${r.ownTarget ? "" : `<span class="b-ag">${esc(r.baseLabel)}</span>`}</span></summary>`
    + `<div class="b-det">${r.detail.join("<br>")}</div></details>`;
}

function ticks(max: number) {
  const step = max <= 200 ? 50 : max <= 500 ? 100 : max <= 1000 ? 200 : 500;
  let h = "";
  for (let p = 0; p <= max; p += step) h += `<span class="${p === 100 ? "t" : ""}" style="left:${((p / max) * 100).toFixed(2)}%">${p === 100 ? "100%" : p}</span>`;
  return `<div class="b-axis" aria-hidden="true"><span></span><span class="b-ticks">${h}</span><span></span></div>`;
}

/** The chart: an axis, then the rows grouped by what the goal is. */
export function barChartHtml(rows: BarRow[], opts: { title: string; zoom?: boolean }) {
  if (!rows.length) return `<div class="bars" role="group" aria-label="${esc(opts.title)}"><p class="small muted sans">None of these has a target in the standard used for planning. Tick the box in "Chart key and options" to show the other standards' targets too.</p></div>`;
  const max = scaleTop(rows, opts.zoom);
  const groups = ORDER.map((k) => {
    const rs = rows.filter((r) => r.kind === k);
    return rs.length ? `<p class="b-grp">${GROUP_TITLE[k]}</p>${rs.map((r) => rowHtml(r, max)).join("")}` : "";
  }).join("");
  const beyond = rows.filter((r) => r.status !== "na" && r.pct > max).length;
  const note = beyond ? `<p class="small muted sans">Zoomed to 150%: › marks ${beyond} value${beyond > 1 ? "s" : ""} beyond the edge; the numbers are exact.</p>` : "";
  return `<div class="bars" role="group" aria-label="${esc(opts.title)}">${ticks(max)}${groups}${note}</div>`;
}
