// Step-2 tools that work on colours and tones: curves, colour (HSL) by hue band, black and white, colour lookup
// tables (.cube files), structure, dehaze, glow and grain. Pure arithmetic on 8-bit RGBA, no DOM, tested in Node.
// Every formula is this tool's own choice unless a source is named; the methods page prints them.
import { LUMA } from "./adjust.ts";

export const BANDS = ["red", "orange", "yellow", "green", "aqua", "blue", "purple", "magenta"] as const;
export type Band = (typeof BANDS)[number];
/** Centre hue of each band, in degrees. */
export const BAND_HUE: Record<Band, number> = { red: 0, orange: 30, yellow: 60, green: 120, aqua: 180, blue: 240, purple: 270, magenta: 310 };
export type HslShift = { h: number; s: number; l: number };   // each -100 to 100

/** data: r, g, b per entry, red fastest; min/max: the input domain (DOMAIN_MIN/MAX), 0 and 1 if absent. */
export type Lut = { name: string; size: number; data: Float32Array; min?: number[]; max?: number[] };

export type Look = {
  /** Tone curve points [input, output], 0-1, sorted by input, first at 0 and last at 1. */
  curve: [number, number][];
  hsl: Partial<Record<Band, HslShift>>;
  /** Black and white: null (colour), or which colour filter to use. */
  bw: null | BwFilter;
  lut: Lut | null;
  lutStrength: number;   // 0-100
  structure: number;     // -100 to 100
  dehaze: number;        // -100 to 100
  glow: number;          // 0-100
  grain: number;         // 0-100
};
export type BwFilter = "neutral" | "red" | "yellow" | "green" | "blue";

export const NO_LOOK: Look = { curve: [[0, 0], [1, 1]], hsl: {}, bw: null, lut: null, lutStrength: 100, structure: 0, dehaze: 0, glow: 0, grain: 0 };

export function isNeutralLook(k: Look): boolean {
  return isIdentityCurve(k.curve) && !Object.values(k.hsl).some((v) => v && (v.h || v.s || v.l)) && !k.bw && !k.lut && !k.structure && !k.dehaze && !k.glow && !k.grain;
}
const isIdentityCurve = (c: [number, number][]) => c.every(([x, y]) => Math.abs(x - y) < 1e-9);

/** Weights for black and white with a colour filter (as a coloured filter on a film camera lightens its own colour
 *  and darkens its opposite). Neutral is LUMA; the others are this tool's own choices. Each adds up to 1. */
export const BW_WEIGHTS: Record<BwFilter, [number, number, number]> = {
  neutral: [LUMA[0], LUMA[1], LUMA[2]],
  red: [0.6, 0.3, 0.1], yellow: [0.45, 0.45, 0.1], green: [0.2, 0.7, 0.1], blue: [0.1, 0.3, 0.6],
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** A 256-entry table for a tone curve through the points, by monotone cubic interpolation (Fritsch and Carlson's
 *  method, as set out in Wikipedia's "Monotone cubic interpolation", revision 1318930684: no overshoot between points, so the curve never turns back). */
export function curveTable(points: [number, number][]): Uint8ClampedArray {
  const p = [...points].sort((a, b) => a[0] - b[0]);
  const n = p.length, out = new Uint8ClampedArray(256);
  if (n < 2) { for (let i = 0; i < 256; i++) out[i] = i; return out; }
  const d: number[] = [], m: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / Math.max(1e-9, p[i + 1][0] - p[i][0]));
  m.push(d[0]);
  for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
  m.push(d[n - 2]);
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  for (let v = 0; v < 256; v++) {
    const x = v / 255;
    let k = 0;
    while (k < n - 2 && x > p[k + 1][0]) k++;
    if (x <= p[0][0]) { out[v] = p[0][1] * 255; continue; }
    if (x >= p[n - 1][0]) { out[v] = p[n - 1][1] * 255; continue; }
    const h = p[k + 1][0] - p[k][0], t = (x - p[k][0]) / h, t2 = t * t, t3 = t2 * t;
    const y = (2 * t3 - 3 * t2 + 1) * p[k][1] + (t3 - 2 * t2 + t) * h * m[k] + (-2 * t3 + 3 * t2) * p[k + 1][1] + (t3 - t2) * h * m[k + 1];
    out[v] = Math.round(clamp01(y) * 255);
  }
  return out;
}

/** How much a hue (degrees) belongs to a band: 1 at its centre, falling straight to 0 at the next band's centre. */
export function bandWeight(hue: number, band: Band): number {
  const i = BANDS.indexOf(band), c = BAND_HUE[band];
  const prev = BAND_HUE[BANDS[(i + BANDS.length - 1) % BANDS.length]], next = BAND_HUE[BANDS[(i + 1) % BANDS.length]];
  const diff = ((hue - c + 540) % 360) - 180;   // -180..180
  const span = diff < 0 ? ((c - prev + 360) % 360) : ((next - c + 360) % 360);
  return Math.max(0, 1 - Math.abs(diff) / span);
}

export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, hk = ((h % 360) + 360) % 360 / 360;
  const f = (t: number) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(hk + 1 / 3), f(hk), f(hk - 1 / 3)];
}

/** Reads a .cube 3D colour lookup table (Adobe's Cube LUT Specification 1.0, 2013: LUT_3D_SIZE, optional
 *  DOMAIN_MIN/MAX for the input, then one "r g b" output line per entry, red changing fastest). Output values are
 *  kept as written. Sizes above 128 are refused (the specification allows 256, about 200 MB). */
export function parseCube(text: string, name = "LUT"): Lut {
  let size = 0, min = [0, 0, 0], max = [1, 1, 1];
  const vals: number[] = [];
  for (const raw of text.split(/\r?\n|\r/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const parts = line.split(/\s+/);
    if (parts[0] === "LUT_3D_SIZE") size = Number(parts[1]);
    else if (parts[0] === "LUT_1D_SIZE") throw new Error("1D tables (LUT_1D_SIZE) aren't supported; use a 3D .cube file.");
    else if (parts[0] === "DOMAIN_MIN") min = parts.slice(1, 4).map(Number);
    else if (parts[0] === "DOMAIN_MAX") max = parts.slice(1, 4).map(Number);
    else if (/^[-+.\d]/.test(parts[0]) && parts.length >= 3) vals.push(Number(parts[0]), Number(parts[1]), Number(parts[2]));
  }
  if (!(Number.isInteger(size) && size >= 2 && size <= 128)) throw new Error("The file has no LUT_3D_SIZE this tool can use (2 to 128).");
  if (vals.length !== size ** 3 * 3) throw new Error(`Expected ${size ** 3} colour lines, found ${vals.length / 3}.`);
  if ([...vals, ...min, ...max].some((v) => !Number.isFinite(v)) || min.length < 3 || max.length < 3) throw new Error("The table holds something that isn't a number.");
  if (min.some((v, c) => v >= max[c])) throw new Error("DOMAIN_MIN must be below DOMAIN_MAX.");
  return { name, size, data: Float32Array.from(vals), min, max };
}

/** One colour through a LUT by tetrahedral interpolation (as the Cube specification recommends): the cell around
 *  the colour is split into 6 tetrahedra by the order of its fractional positions, and the 4 corners of the one
 *  holding the colour are mixed. Inputs are first scaled from the table's domain; outside it they are clamped. */
export function lutLookup(l: Lut, r: number, g: number, b: number): [number, number, number] {
  const n = l.size - 1, lo = l.min ?? [0, 0, 0], hi = l.max ?? [1, 1, 1];
  const pos = [r, g, b].map((v, c) => clamp01((v - lo[c]) / (hi[c] - lo[c])) * n);
  const i0 = pos.map((p) => Math.min(n - 1, Math.floor(p))), f = pos.map((p, c) => p - i0[c]);
  const order = [0, 1, 2].sort((a, z) => f[z] - f[a]);   // axes, largest fraction first
  const corner = [...i0], w: number[] = [1 - f[order[0]], f[order[0]] - f[order[1]], f[order[1]] - f[order[2]], f[order[2]]];
  const out: [number, number, number] = [0, 0, 0];
  for (let s = 0; s < 4; s++) {
    if (s) corner[order[s - 1]]++;
    const at = ((corner[2] * l.size + corner[1]) * l.size + corner[0]) * 3;
    for (let c = 0; c < 3; c++) out[c] += w[s] * l.data[at + c];
  }
  return out;
}

/** Box blur of one channel plane (Float32, w x h), radius r, three passes (close to a Gaussian). Edges reuse the
 *  nearest pixel. */
export function blurPlane(src: Float32Array, w: number, h: number, r: number): Float32Array {
  r = Math.max(1, Math.round(r));
  let a = Float32Array.from(src), b = new Float32Array(src.length);
  const pass = (from: Float32Array, to: Float32Array, horiz: boolean) => {
    const len = horiz ? w : h, lines = horiz ? h : w, k = 1 / (2 * r + 1);
    for (let line = 0; line < lines; line++) {
      const idx = (i: number) => { const c = i < 0 ? 0 : i >= len ? len - 1 : i; return horiz ? line * w + c : c * w + line; };
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += from[idx(i)];
      for (let i = 0; i < len; i++) {
        to[idx(i)] = sum * k;
        sum += from[idx(i + r + 1)] - from[idx(i - r)];
      }
    }
  };
  for (let p = 0; p < 3; p++) { pass(a, b, true); pass(b, a, false); }
  return a;
}

/** A small, repeatable random number source (mulberry32), so grain looks the same each time it is drawn. */
export function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** All look tools on an image, in this order: curve, colour bands, black and white, LUT, structure, dehaze, glow,
 *  grain. `scale` is the size of this drawing relative to the full picture (for the preview), so blur sizes match. */
export function applyLook(src: Uint8ClampedArray, w: number, h: number, k: Look, scale = 1): Uint8ClampedArray {
  const out = Uint8ClampedArray.from(src), n = w * h;
  // 1. Curve, on each channel.
  if (!isIdentityCurve(k.curve)) { const t = curveTable(k.curve); for (let i = 0; i < out.length; i += 4) { out[i] = t[out[i]]; out[i + 1] = t[out[i + 1]]; out[i + 2] = t[out[i + 2]]; } }
  // 2. Colour bands: for each pixel, the weights of the two bands its hue lies between. Hue moves by up to 30°,
  //    saturation is multiplied by (1 + s) and lightness moves by up to 0.25, each times the weight and (for
  //    lightness) the pixel's saturation, so greys stay grey.
  const bands = BANDS.filter((b) => { const v = k.hsl[b]; return v && (v.h || v.s || v.l); });
  if (bands.length) for (let i = 0; i < out.length; i += 4) {
    const [hh, s, l] = rgbToHsl(out[i] / 255, out[i + 1] / 255, out[i + 2] / 255);
    if (s === 0) continue;
    let dh = 0, ds = 0, dl = 0;
    for (const b of bands) { const wgt = bandWeight(hh, b), v = k.hsl[b]!; if (!wgt) continue; dh += wgt * v.h / 100 * 30; ds += wgt * v.s / 100; dl += wgt * v.l / 100 * 0.25; }
    const [r, g, bb] = hslToRgb(hh + dh, clamp01(s * (1 + ds)), clamp01(l + dl * s));
    out[i] = r * 255; out[i + 1] = g * 255; out[i + 2] = bb * 255;
  }
  // 3. Black and white: grey = weighted sum of red, green and blue (BW_WEIGHTS).
  if (k.bw) { const [a, b, c] = BW_WEIGHTS[k.bw]; for (let i = 0; i < out.length; i += 4) { const v = a * out[i] + b * out[i + 1] + c * out[i + 2]; out[i] = out[i + 1] = out[i + 2] = v; } }
  // 4. LUT, mixed with the colour before it by its strength.
  if (k.lut && k.lutStrength) {
    const m = k.lutStrength / 100;
    for (let i = 0; i < out.length; i += 4) {
      const [r, g, b] = lutLookup(k.lut, out[i] / 255, out[i + 1] / 255, out[i + 2] / 255);
      out[i] += (r * 255 - out[i]) * m; out[i + 1] += (g * 255 - out[i + 1]) * m; out[i + 2] += (b * 255 - out[i + 2]) * m;
    }
  }
  const side = Math.min(w, h) / scale;   // the full picture's shorter side, in its own pixels
  // 5. Structure: each channel + s × 0.8 × (L − blurred L), with L the brightness, blurred over 1% of the shorter
  //    side. Brings out (or softens) texture without moving overall tones.
  if (k.structure) {
    const L = new Float32Array(n);
    for (let p = 0, i = 0; p < n; p++, i += 4) L[p] = LUMA[0] * out[i] + LUMA[1] * out[i + 1] + LUMA[2] * out[i + 2];
    const B = blurPlane(L, w, h, Math.max(1, side * 0.01 * scale)), a = k.structure / 100 * 0.8;
    for (let p = 0, i = 0; p < n; p++, i += 4) { const d = a * (L[p] - B[p]); out[i] += d; out[i + 1] += d; out[i + 2] += d; }
  }
  // 6. Dehaze: haze is estimated as the darkest channel of each pixel, blurred over 3% of the shorter side; that much
  //    of it (times 0.8 × d) is taken away and the rest stretched back to 0-1. Below 0 it adds haze instead.
  if (k.dehaze) {
    const D = new Float32Array(n);
    for (let p = 0, i = 0; p < n; p++, i += 4) D[p] = Math.min(out[i], out[i + 1], out[i + 2]) / 255;
    const H = blurPlane(D, w, h, Math.max(1, side * 0.03 * scale)), a = k.dehaze / 100 * 0.8;
    for (let p = 0, i = 0; p < n; p++, i += 4) for (let c = 0; c < 3; c++) {
      const v = out[i + c] / 255;
      out[i + c] = 255 * (a > 0 ? (v - a * H[p]) / (1 - a * H[p]) : v + (-a) * 0.5 * (0.85 - v));
    }
  }
  // 7. Glow: the picture blurred over 1.5% of the shorter side, kept only above mid-grey, laid over it by "screen"
  //    (1 − (1 − v)(1 − g × glow)).
  if (k.glow) {
    const a = k.glow / 100, r = Math.max(1, side * 0.015 * scale);
    for (let c = 0; c < 3; c++) {
      const P = new Float32Array(n);
      for (let p = 0; p < n; p++) P[p] = Math.max(0, out[p * 4 + c] / 255 - 0.5) * 2;
      const G = blurPlane(P, w, h, r);
      for (let p = 0; p < n; p++) { const v = out[p * 4 + c] / 255; out[p * 4 + c] = 255 * (1 - (1 - v) * (1 - G[p] * a)); }
    }
  }
  // 8. Grain: the same random amount on all three channels, up to ±0.12 × grain, from a fixed seed.
  if (k.grain) {
    const rnd = random(12345), a = k.grain / 100 * 0.12 * 255;
    for (let i = 0; i < out.length; i += 4) { const d = (rnd() + rnd() - 1) * a; out[i] += d; out[i + 1] += d; out[i + 2] += d; }
  }
  return out;
}
