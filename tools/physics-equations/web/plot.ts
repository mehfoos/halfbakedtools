// Graph of one or more curves drawn as an SVG string. Pure: no DOM, so it runs in Node and in the page.

export type Series = { label: string; f: (x: number) => number };
/** symbol: how the notes name the horizontal variable (default "x"). */
export type AxisSpec = { label: string; min?: number; max?: number; log?: boolean; symbol?: string };
export type PlotSpec = {
  width: number;
  height: number;
  x: AxisSpec & { min: number; max: number };
  y: AxisSpec;
  series: Series[];
  samples?: number;
  marker?: { x: number; label?: string };
  ariaLabel: string;
};
export type PlotResult = {
  svg: string;
  notes: string[];
  area: { left: number; top: number; right: number; bottom: number };
  scale: { xMin: number; xMax: number; yMin: number; yMax: number; logX: boolean; logY: boolean };
};

type Pt = { x: number; y: number };

// Okabe–Ito colour-blind-safe palette; every series also gets its own dash pattern so colour is never alone.
const COLOURS = ["#0072B2", "#D55E00", "#009E73", "#CC79A7", "#56B4E9", "#E69F00"];
const DASHES = ["", "6 4", "2 3", "8 3 2 3", "10 4", "1 4"];
const FONT = "'Alegreya Sans', Arial, sans-serif";
const TEXT = "#111111";
const FRAME = "#555555";
const GRID = "#e4e1cc";
const MARKER = "#9a5a1f";
const FT = 13; // tick font size
const FL = 14; // axis-label font size
const MINUS = "\u2212";

// ---------- numbers and labels ----------

const SUP: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻",
};
const sup = (n: number) => Array.from(String(n), (c) => SUP[c] ?? c).join("");
const pow10 = (e: number) => Number(`1e${e}`);

function decimalsFor(s: number): number {
  s = Math.abs(s);
  for (let d = 0; d <= 15; d++) {
    const x = s * pow10(d);
    if (Math.abs(x - Math.round(x)) < 1e-6 * Math.max(1, x)) return d;
  }
  return 15;
}

function fixed(v: number, d: number): string {
  let s = v.toFixed(Math.min(20, Math.max(0, d)));
  if (s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, "");
  if (s === "-0") s = "0";
  return s.replace("-", MINUS);
}

/** Compact tick label. The step decides the precision and whether powers of ten are used. */
export function tickLabel(v: number, step: number): string {
  if (!Number.isFinite(v)) return "";
  step = Math.abs(step) || Math.abs(v) || 1;
  const a = Math.abs(v);
  if (a === 0 || a < step * 1e-9) return "0";
  const sci = step >= 1e4 || step < 1e-2 || a / step >= 1e7;
  if (!sci) return fixed(v, decimalsFor(step));
  let e = Math.floor(Math.log10(a));
  let d = Math.min(15, decimalsFor(step / pow10(e)));
  if (Math.abs(Number((v / pow10(e)).toFixed(d))) >= 10) {
    e += 1;
    d = Math.min(15, decimalsFor(step / pow10(e)));
  }
  const m = fixed(v / pow10(e), d);
  return e === 0 ? m : `${m} × 10${sup(e)}`;
}

/** Three significant figures, for the notes. */
function fmt3(v: number): string {
  if (v === 0) return "0";
  const a = Math.abs(v);
  let e = Math.floor(Math.log10(a));
  if (e >= 5 || e < -3) {
    let m = Number((v / pow10(e)).toPrecision(3));
    if (Math.abs(m) >= 10) {
      e += 1;
      m = Number((v / pow10(e)).toPrecision(3));
    }
    return `${String(m).replace("-", MINUS)} × 10${sup(e)}`;
  }
  return String(Number(v.toPrecision(3))).replace("-", MINUS);
}

function niceStep(range: number, target: number): number {
  const raw = range / Math.max(1, target);
  const mag = pow10(Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  return (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
}

// Multiples of the step carry floating-point dust; keep only the digits the range can need.
function clean(v: number, step: number, scale: number): number {
  if (Math.abs(v) < step * 1e-9) return 0;
  const digits = Math.min(17, Math.max(1, Math.ceil(Math.log10(Math.max(scale, step) / step)) + 3));
  return Number(v.toPrecision(digits));
}

export function niceTicks(min: number, max: number, target = 6): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [];
  if (!(max > min)) return min === max ? [min] : [];
  if (max - min <= 1e-12 * Math.max(Math.abs(min), Math.abs(max))) return [min]; // steps too small to count: adding 1 would change nothing, for ever
  const step = niceStep(max - min, target);
  const scale = Math.max(Math.abs(min), Math.abs(max));
  const out: number[] = [];
  for (let i = Math.ceil(min / step - 1e-9); i <= Math.floor(max / step + 1e-9); i++) {
    const v = clean(i * step, step, scale);
    if (v >= min - step * 1e-9 && v <= max + step * 1e-9) out.push(v);
  }
  return out;
}

export function logTicks(min: number, max: number): number[] {
  if (!(min > 0) || !(max > min) || !Number.isFinite(max)) return [];
  const lo = Math.ceil(Math.log10(min) - 1e-9);
  const hi = Math.floor(Math.log10(max) + 1e-9);
  const inside = (v: number) => v >= min * (1 - 1e-9) && v <= max * (1 + 1e-9);
  const out: number[] = [];
  // Over many decades, every power would crowd the grid; keep every 2nd, 3rd… so about 7 remain.
  const stride = Math.max(1, Math.ceil((hi - lo + 1) / 8));
  for (let k = lo; k <= hi; k++) if (k % stride === 0) out.push(pow10(k));
  if (Math.log10(max / min) < 2) {
    for (let k = lo - 1; k <= hi; k++) {
      for (const m of [2, 5]) {
        const v = Number(`${m}e${k}`);
        if (inside(v)) out.push(v);
      }
    }
    out.sort((a, b) => a - b);
  }
  return out.length >= 2 ? out : niceTicks(min, max, 4);
}

// ---------- sampling ----------

function safe(f: (x: number) => number): (x: number) => number {
  return (x) => {
    try {
      const y = f(x);
      return typeof y === "number" ? y : NaN;
    } catch {
      return NaN;
    }
  };
}

function sampleXs(min: number, max: number, n: number, log: boolean): number[] {
  n = Math.max(2, Math.round(n));
  const xs: number[] = [];
  const a = log ? Math.log10(min) : min;
  const b = log ? Math.log10(max) : max;
  for (let i = 0; i < n; i++) {
    const t = a + ((b - a) * i) / (n - 1);
    xs.push(i === 0 ? min : i === n - 1 ? max : log ? Math.pow(10, t) : t);
  }
  return xs;
}

function splitRuns(points: Pt[]): Pt[][] {
  const runs: Pt[][] = [];
  let cur: Pt[] = [];
  for (const p of points) {
    if (Number.isFinite(p.y)) cur.push(p);
    else if (cur.length) {
      runs.push(cur);
      cur = [];
    }
  }
  if (cur.length) runs.push(cur);
  return runs;
}

export function sampleSeries(f: (x: number) => number, min: number, max: number, n: number, log: boolean): Pt[][] {
  const g = safe(f);
  return splitRuns(sampleXs(min, max, n, log).map((x) => ({ x, y: g(x) })));
}

// ---------- notes ----------

function listXs(xs: string[]): string {
  const shown = xs.slice(0, 3);
  const rest = xs.length - shown.length;
  if (rest > 0) return `${shown.join(", ")} and ${rest} other place${rest === 1 ? "" : "s"}`;
  return shown.length === 1 ? shown[0] : `${shown.slice(0, -1).join(", ")} and ${shown[shown.length - 1]}`;
}

/** Notes for the stretches where the curve has no value; boundaries refined by bisection. */
function gapNotes(label: string, sym: string, pts: Pt[], g: (x: number) => number): string[] {
  const n = pts.length;
  const ok = pts.map((p) => Number.isFinite(p.y));
  if (!ok.includes(false)) return [];
  if (!ok.includes(true)) return [`The curve '${label}' has no value anywhere in this range.`];
  const gaps: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    if (ok[i]) continue;
    let j = i;
    while (j + 1 < n && !ok[j + 1]) j++;
    const prev = gaps[gaps.length - 1];
    // Gaps split by only one or two values read as one stretch.
    if (prev && i - prev[1] - 1 <= 2) prev[1] = j;
    else gaps.push([i, j]);
    i = j;
  }
  const edge = (good: number, bad: number) => {
    let a = pts[good].x;
    let b = pts[bad].x;
    for (let k = 0; k < 40; k++) {
      const m = (a + b) / 2;
      if (Number.isFinite(g(m))) a = m;
      else b = m;
    }
    return fmt3((a + b) / 2);
  };
  const say = ([i, j]: [number, number]) => {
    const head = `The curve '${label}' has no value`;
    if (i === 0) return `${head} for ${sym} below ${edge(j + 1, j)}.`;
    if (j === n - 1) return `${head} for ${sym} above ${edge(i - 1, i)}.`;
    const a = edge(i - 1, i);
    const b = edge(j + 1, j);
    return a === b ? `${head} near ${sym} = ${a}.` : `${head} for ${sym} between ${a} and ${b}.`;
  };
  if (gaps.length <= 3) return gaps.map(say);
  return [
    say(gaps[0]),
    say(gaps[1]),
    `The curve '${label}' also has no value in ${gaps.length - 2} other places in this range.`,
  ];
}

// ---------- automatic range ----------

/** [lo, hi] in scale space (log10 values for a log axis), expanded to tidy limits. */
function autoRange(vals: number[], log: boolean, target: number): [number, number] {
  if (!vals.length) return [0, 1];
  const v = [...vals].sort((a, b) => a - b);
  let lo = v[0];
  let hi = v[v.length - 1];
  if (v.length >= 10) {
    // A pole makes the full range useless; fall back to the bulk of the values when it dwarfs them.
    const p2 = v[Math.floor(0.02 * (v.length - 1))];
    const p98 = v[Math.ceil(0.98 * (v.length - 1))];
    const spread = p98 - p2;
    const rLo = p2 - 1.5 * spread;
    const rHi = p98 + 1.5 * spread;
    if (spread > 0 && hi - lo > rHi - rLo) {
      lo = Math.max(lo, rLo);
      hi = Math.min(hi, rHi);
    }
  }
  if (log) {
    let a = Math.floor(lo + 1e-9);
    let b = Math.ceil(hi - 1e-9);
    if (b <= a) {
      a = Math.floor(lo + 1e-9) - (lo - Math.floor(lo) < 0.5 ? 1 : 0);
      b = a + 1 + (hi - a > 1 ? 1 : 0);
    }
    return [a, b];
  }
  let a: number;
  let b: number;
  if (hi - lo <= 1e-12 * Math.max(Math.abs(hi), Math.abs(lo))) { // one value, but for rounding
    lo = hi;
    const d = lo === 0 ? 1 : Math.abs(lo) * 0.1;
    a = lo - d;
    b = hi + d;
  } else {
    const pad = 0.05 * (hi - lo);
    a = lo - pad;
    b = hi + pad;
    // Keep zero as the baseline instead of padding past it.
    if (lo >= 0 && a < 0) a = 0;
    if (hi <= 0 && b > 0) b = 0;
  }
  const step = niceStep(b - a, target);
  const scale = Math.max(Math.abs(a), Math.abs(b));
  return [clean(Math.floor(a / step + 1e-9) * step, step, scale), clean(Math.ceil(b / step - 1e-9) * step, step, scale)];
}

// ---------- svg helpers ----------

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const r2 = (v: number) => {
  const r = Math.round(v * 100) / 100;
  return String(r === 0 ? 0 : r);
};
const textW = (s: string, fs: number) => Array.from(s).length * 0.55 * fs;

function wrap(s: string, width: number, fs: number): string[] {
  const max = Math.max(1, Math.floor(width / (0.55 * fs)));
  const lines: string[] = [];
  let cur = "";
  for (const w of s.split(/\s+/).filter(Boolean)) {
    if (cur && Array.from(cur + " " + w).length > max) {
      lines.push(cur);
      cur = w;
    } else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) lines.push(cur);
  return lines;
}

function text(x: number, y: number, s: string, fs: number, anchor: "start" | "middle" | "end"): string {
  return `<text x="${r2(x)}" y="${r2(y)}" font-size="${fs}" text-anchor="${anchor}">${esc(s)}</text>`;
}

/** Index stride so that shown labels keep clear of each other. */
function labelStride(pos: number[], size: number[], gap: number): number {
  let stride = 1;
  const clash = (s: number) => {
    for (let i = 0; i + s < pos.length; i += s) {
      if (Math.abs(pos[i + s] - pos[i]) < (size[i] + size[i + s]) / 2 + gap) return true;
    }
    return false;
  };
  while (stride < pos.length && clash(stride)) stride *= 2;
  return stride;
}

// ---------- the plot ----------

type PP = { x: number; px: number; py: number };
type Excursion = { edge: -1 | 1; xs: number[]; x0: number; x1: number };

export function plot(spec: PlotSpec): PlotResult {
  const W = Math.max(100, spec.width);
  const H = Math.max(100, spec.height);
  const n = Math.max(2, Math.round(spec.samples ?? 400));
  const sym = spec.x.symbol ?? "x";
  const notes: string[] = [];

  let xMin = Math.min(spec.x.min, spec.x.max);
  let xMax = Math.max(spec.x.min, spec.x.max);
  if (xMin === xMax) {
    const d = xMin === 0 ? 1 : Math.abs(xMin) * 0.1;
    xMin -= d;
    xMax += d;
  }
  const logX = !!spec.x.log && xMin > 0;
  if (spec.x.log && !logX) {
    notes.push("The horizontal axis uses an even scale instead of a logarithmic one, because its range includes zero or negative values.");
  }

  const fns = spec.series.map((s) => safe(s.f));
  const xs = sampleXs(xMin, xMax, n, logX);
  const raw = fns.map((g) => xs.map((x) => ({ x, y: g(x) })));
  const gapLines = spec.series.flatMap((s, i) => gapNotes(s.label, sym, raw[i], fns[i]));

  const finite = raw.flat().map((p) => p.y).filter(Number.isFinite);
  let logY = false;
  if (spec.y.log) {
    const given = [spec.y.min, spec.y.max].filter((v): v is number => v !== undefined);
    logY = finite.every((v) => v > 0) && given.every((v) => v > 0);
    if (!logY) notes.push("The vertical axis uses an even scale instead of a logarithmic one, because the values include zero or negative numbers.");
  }
  notes.push(...gapLines);

  const toS = (v: number) => (logY ? Math.log10(v) : v);
  const fromS = (v: number) => (logY ? pow10(Math.round(v * 1e9) / 1e9) : v);
  const yTarget = H < 300 ? 4 : 6;
  const xTarget = W < 500 ? 4 : 6;
  const [aLo, aHi] = autoRange(finite.map(toS), logY, yTarget);
  let yLoS = spec.y.min !== undefined ? toS(spec.y.min) : aLo;
  let yHiS = spec.y.max !== undefined ? toS(spec.y.max) : aHi;
  if (!(yHiS > yLoS) || !Number.isFinite(yLoS) || !Number.isFinite(yHiS)) {
    yLoS = aLo;
    yHiS = aHi;
  }
  const yMin = logY ? (spec.y.min ?? fromS(yLoS)) : yLoS;
  const yMax = logY ? (spec.y.max ?? fromS(yHiS)) : yHiS;

  // ----- ticks and margins -----
  const yTicks = logY ? logTicks(yMin, yMax) : niceTicks(yMin, yMax, yTarget);
  const yStep = yTicks.length > 1 ? yTicks[1] - yTicks[0] : yMax - yMin;
  const yLabels = yTicks.map((v) => tickLabel(v, logY ? v : yStep));
  const xTicks = logX ? logTicks(xMin, xMax) : niceTicks(xMin, xMax, xTarget);
  const xStep = xTicks.length > 1 ? xTicks[1] - xTicks[0] : xMax - xMin;
  const xLabels = xTicks.map((v) => tickLabel(v, logX ? v : xStep));
  const xLabelW = xLabels.map((s) => textW(s, FT));
  const maxXW = Math.max(0, ...xLabelW);

  const left = Math.max(8 + Math.max(0, ...yLabels.map((s) => textW(s, FT))) + 9, maxXW / 2 + 4, 30);
  const right = W - Math.max(14, maxXW / 2 + 4);

  const legend: { label: string; x: number; line: number; i: number }[] = [];
  let legendLines = 0;
  if (spec.series.length >= 2) {
    let x = left;
    let line = 0;
    spec.series.forEach((s, i) => {
      const w = 26 + textW(s.label, FT);
      if (x > left && x + w > right) {
        line++;
        x = left;
      }
      legend.push({ label: s.label, x, line, i });
      x += w + 16;
    });
    legendLines = line + 1;
  }
  const yAxisLines = wrap(spec.y.label, W - 16, FL);
  const xAxisLines = wrap(spec.x.label, W - 16, FL);
  const top = 8 + legendLines * 20 + yAxisLines.length * 18 + 10;
  const bottom = Math.max(top + 20, H - (19 + 8 + 14 + Math.max(0, xAxisLines.length - 1) * 18 + 8));
  const area = { left, top, right, bottom };

  const lx = (x: number) => (logX ? Math.log10(x) : x);
  const sx = (x: number) => left + ((lx(x) - lx(xMin)) / (lx(xMax) - lx(xMin))) * (right - left);
  const LIM = 1e7; // keeps far-off values finite in pixel space without moving crossings visibly
  const sy = (y: number) => Math.max(-LIM, Math.min(LIM, bottom - ((toS(y) - yLoS) / (yHiS - yLoS)) * (bottom - top)));
  const zone = (py: number): -1 | 0 | 1 => (py < top - 1e-9 ? -1 : py > bottom + 1e-9 ? 1 : 0);
  const midX = (a: number, b: number) => (logX ? Math.sqrt(a * b) : (a + b) / 2);

  // ----- curves, clipped to the plot area -----
  const paths: string[] = [];
  const triangles: string[] = [];
  spec.series.forEach((s, si) => {
    const g = fns[si];
    const subs: PP[][] = [];
    const excs: Excursion[] = [];
    for (const run of splitRuns(raw[si])) {
      const pts = run.map((p) => ({ x: p.x, y: p.y, px: sx(p.x), py: sy(p.y) }));
      let sub: PP[] | null = null;
      let exc: Excursion | null = null;
      const flush = () => {
        if (sub && sub.length >= 2) subs.push(sub);
        sub = null;
      };
      const close = () => {
        if (exc) excs.push(exc);
        exc = null;
      };
      const open = (edge: -1 | 1, x: number, cross?: number) => {
        exc = { edge, xs: cross === undefined ? [] : [cross], x0: x, x1: x };
      };
      const at = (p: PP, q: PP, edgeY: number): PP => {
        const t = (edgeY - p.py) / (q.py - p.py);
        const x = logX ? Math.pow(10, Math.log10(p.x) + t * (Math.log10(q.x) - Math.log10(p.x))) : p.x + t * (q.x - p.x);
        return { x, px: p.px + t * (q.px - p.px), py: edgeY };
      };
      const edgeY = (z: -1 | 1) => (z < 0 ? top : bottom);
      const z0 = zone(pts[0].py);
      if (z0 === 0) sub = [pts[0]];
      else open(z0, pts[0].x);
      for (let i = 0; i + 1 < pts.length; i++) {
        const p = pts[i];
        const q = pts[i + 1];
        const zp = zone(p.py);
        const zq = zone(q.py);
        if (zp === 0 && zq === 0) {
          sub!.push(q);
        } else if (zp === 0) {
          const c = at(p, q, edgeY(zq as -1 | 1));
          sub!.push(c);
          flush();
          open(zq as -1 | 1, q.x, c.x);
        } else if (zq === 0) {
          const c = at(p, q, edgeY(zp));
          exc!.xs.push(c.x);
          close();
          sub = [c, q];
        } else if (zp === zq) {
          exc!.x1 = q.x;
        } else {
          // Crosses the whole view between two samples: a pole unless the midpoint lies between them.
          const m = g(midX(p.x, q.x));
          const continuous = Number.isFinite(m) && m >= Math.min(p.y, q.y) && m <= Math.max(p.y, q.y);
          if (!continuous) {
            close();
            open(zq, q.x);
          } else {
            const a = at(p, q, edgeY(zp));
            const b = at(p, q, edgeY(zq));
            exc!.xs.push(a.x);
            close();
            subs.push([a, b]);
            open(zq, q.x, b.x);
          }
        }
      }
      flush();
      close();
    }

    const colour = COLOURS[si % COLOURS.length];
    const dash = DASHES[si % DASHES.length];
    if (subs.length) {
      const d = subs.map((sub) => sub.map((p, k) => `${k ? "L" : "M"}${r2(p.px)} ${r2(p.py)}`).join(" ")).join(" ");
      paths.push(
        `<path d="${d}" fill="none" stroke="${colour}" stroke-width="2"${dash ? ` stroke-dasharray="${dash}"` : ""} stroke-linejoin="round" stroke-linecap="round"/>`,
      );
    }

    const where = (e: Excursion) => (e.xs.length ? e.xs[0] : midX(e.x0, e.x1));
    for (const e of excs.slice(0, 20)) {
      const px = sx(where(e));
      const pts =
        e.edge < 0
          ? [px, top + 1, px - 5, top + 9, px + 5, top + 9]
          : [px, bottom - 1, px - 5, bottom - 9, px + 5, bottom - 9];
      triangles.push(`<polygon points="${pts.map(r2).join(" ")}" fill="${colour}"/>`);
    }
    if (!excs.length) return;
    if (!subs.length) {
      const edges = new Set(excs.map((e) => e.edge));
      const side = edges.size > 1 ? "outside" : edges.has(-1) ? "above" : "below";
      notes.push(`The curve '${s.label}' lies entirely ${side} the graph.`);
      return;
    }
    for (const edge of [-1, 1] as const) {
      const at = [...new Set(excs.filter((e) => e.edge === edge).map((e) => fmt3(where(e))))];
      if (at.length) notes.push(`The curve '${s.label}' leaves the ${edge < 0 ? "top" : "bottom"} of the graph near ${sym} = ${listXs(at)}.`);
    }
  });

  // ----- assemble -----
  const out: string[] = [];
  const label = esc(spec.ariaLabel);
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(W)} ${r2(H)}" width="100%" role="img" aria-label="${label}">`);
  out.push(`<title>${label}</title>`);
  out.push(`<rect x="0" y="0" width="${r2(W)}" height="${r2(H)}" fill="#ffffff"/>`);

  const xPos = xTicks.map(sx);
  const yPos = yTicks.map((v) => sy(v));
  for (const px of xPos) out.push(`<line x1="${r2(px)}" y1="${r2(top)}" x2="${r2(px)}" y2="${r2(bottom)}" stroke="${GRID}" stroke-width="1"/>`);
  for (const py of yPos) out.push(`<line x1="${r2(left)}" y1="${r2(py)}" x2="${r2(right)}" y2="${r2(py)}" stroke="${GRID}" stroke-width="1"/>`);

  const mk = spec.marker;
  const markerOn = !!mk && Number.isFinite(mk.x) && mk.x >= xMin && mk.x <= xMax;
  const mpx = markerOn ? sx(mk!.x) : 0;
  if (markerOn) {
    out.push(`<line x1="${r2(mpx)}" y1="${r2(top)}" x2="${r2(mpx)}" y2="${r2(bottom)}" stroke="${MARKER}" stroke-width="1.5" stroke-dasharray="4 3"/>`);
  }
  out.push(...paths, ...triangles);
  if (markerOn) {
    fns.forEach((g, i) => {
      const y = g(mk!.x);
      if (!Number.isFinite(y) || (logY && !(y > 0))) return;
      const py = sy(y);
      if (zone(py) !== 0) return;
      out.push(`<circle cx="${r2(mpx)}" cy="${r2(py)}" r="4" fill="${COLOURS[i % COLOURS.length]}" stroke="#ffffff" stroke-width="1"/>`);
    });
  }
  out.push(`<rect x="${r2(left)}" y="${r2(top)}" width="${r2(right - left)}" height="${r2(bottom - top)}" fill="none" stroke="${FRAME}" stroke-width="1"/>`);
  for (const px of xPos) out.push(`<line x1="${r2(px)}" y1="${r2(bottom)}" x2="${r2(px)}" y2="${r2(bottom + 5)}" stroke="${FRAME}" stroke-width="1"/>`);
  for (const py of yPos) out.push(`<line x1="${r2(left - 5)}" y1="${r2(py)}" x2="${r2(left)}" y2="${r2(py)}" stroke="${FRAME}" stroke-width="1"/>`);

  out.push(`<g font-family="${esc(FONT)}" fill="${TEXT}">`);
  const xStride = labelStride(xPos, xLabelW, 6);
  xTicks.forEach((_, i) => {
    if (i % xStride === 0) out.push(text(xPos[i], bottom + 19, xLabels[i], FT, "middle"));
  });
  const yStride = labelStride(yPos, yPos.map(() => FT), 3);
  yTicks.forEach((_, i) => {
    if (i % yStride === 0) out.push(text(left - 8, yPos[i] + 4.5, yLabels[i], FT, "end"));
  });
  xAxisLines.forEach((s, k) => out.push(text((left + right) / 2, bottom + 41 + k * 18, s, FL, "middle")));
  const yLabelTop = 8 + legendLines * 20;
  yAxisLines.forEach((s, k) => out.push(text(8, yLabelTop + 14 + k * 18, s, FL, "start")));
  for (const item of legend) {
    const ly = 8 + item.line * 20 + 10;
    const dash = DASHES[item.i % DASHES.length];
    out.push(
      `<line x1="${r2(item.x)}" y1="${r2(ly)}" x2="${r2(item.x + 20)}" y2="${r2(ly)}" stroke="${COLOURS[item.i % COLOURS.length]}" stroke-width="2"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`,
    );
    out.push(text(item.x + 26, ly + 4.5, item.label, FT, "start"));
  }
  if (markerOn && mk!.label) {
    const w = textW(mk!.label, FT);
    const toLeft = mpx + 4 + w > right;
    out.push(text(toLeft ? mpx - 4 : mpx + 4, top + 15, mk!.label, FT, toLeft ? "end" : "start"));
  }
  out.push(`</g>`);
  out.push(`</svg>`);

  return { svg: out.join(""), notes, area, scale: { xMin, xMax, yMin, yMax, logX, logY } };
}
