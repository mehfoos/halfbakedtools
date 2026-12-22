// Step 3, retouching: healing spots, adjustments painted with a brush or placed at a point (like the sliders, but
// only in one area), and a background ("lens") blur around a sharp circle or band. Pure arithmetic on 8-bit RGBA,
// no DOM, tested in Node. Positions are fractions of the cropped picture; sizes are fractions of its shorter side,
// so the small preview and the full-size picture match. Every formula here is this tool's own choice; the methods
// page prints them.
import { tone, isNeutral, NO_ADJUST, type Adjust } from "./adjust.ts";
import { blurPlane } from "./look.ts";

/** The sliders a painted or placed adjustment can use (each -100 to 100, like Adjust). */
export const LOCAL_SLIDERS = ["brightness", "contrast", "shadows", "highlights", "saturation", "warmth"] as const;
export type LocalAdj = Partial<Pick<Adjust, (typeof LOCAL_SLIDERS)[number]>>;

/** A healed spot: the circle at (x, y) of radius r is replaced by a nearby patch. */
export type Heal = { kind: "heal"; x: number; y: number; r: number };
/** A brush stroke: soft dots of radius r along the points, each adjusting by `adj`. */
export type Brush = { kind: "brush"; points: [number, number][]; r: number; adj: LocalAdj };
/** A point adjustment: strongest at (x, y), fading to nothing at radius r. */
export type Point = { kind: "point"; x: number; y: number; r: number; adj: LocalAdj };
export type Local = Heal | Brush | Point;

/** Background blur: sharp inside a circle (centre x, y, radius r) or a band (centre line through x, y at `angle`
 *  degrees, half-width r), blurring over `feather` (fraction of the shorter side) up to `strength` (0-100, where
 *  100 blurs over 3% of the shorter side). */
export type LensBlur = { shape: "none" | "circle" | "band" | "all"; x: number; y: number; r: number; feather: number; angle: number; strength: number;
  /** Added 18 Dec 2026 (absent = soft): soft blur, or motion blur along `dir` degrees (0 = left to right). */
  type?: "soft" | "motion"; dir?: number };
export const NO_LENS: LensBlur = { shape: "none", x: 0.5, y: 0.5, r: 0.25, feather: 0.2, angle: 0, strength: 50, type: "soft", dir: 0 };

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** Soft dot: 1 at the centre, (1 - d²)² out to the edge (d = distance / radius), 0 beyond. */
export const falloff = (d: number) => (d >= 1 ? 0 : (1 - d * d) ** 2);

type Box = { x: number; y: number; w: number; h: number };
/** The part of a w x h picture (in pixels) a brush stroke or point can reach. */
function reach(l: Brush | Point, w: number, h: number): Box {
  const R = Math.max(1, l.r * Math.min(w, h));
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of l.kind === "point" ? [[l.x, l.y]] : l.points) { x0 = Math.min(x0, x * w); x1 = Math.max(x1, x * w); y0 = Math.min(y0, y * h); y1 = Math.max(y1, y * h); }
  const x = Math.max(0, Math.floor(x0 - R)), y = Math.max(0, Math.floor(y0 - R));
  return { x, y, w: Math.max(0, Math.min(w, Math.ceil(x1 + R) + 1) - x), h: Math.max(0, Math.min(h, Math.ceil(y1 + R) + 1) - y) };
}

/** The weight (0-1) of a brush stroke or point at every pixel of a w x h picture, or of the part `box` of it (which
 *  must hold everything the stroke reaches). */
export function maskOf(l: Brush | Point, w: number, h: number, box: Box = { x: 0, y: 0, w, h }): Float32Array {
  const m = new Float32Array(box.w * box.h), side = Math.min(w, h), R = Math.max(1, l.r * side);
  const pts = l.kind === "point" ? [[l.x, l.y] as [number, number]] : densify(l.points, w, h, R);
  for (const [fx, fy] of pts) {
    const cx = fx * w, cy = fy * h;
    const x0 = Math.max(0, Math.floor(cx - R)), x1 = Math.min(w - 1, Math.ceil(cx + R));
    const y0 = Math.max(0, Math.floor(cy - R)), y1 = Math.min(h - 1, Math.ceil(cy + R));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const v = falloff(Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / R), i = (y - box.y) * box.w + x - box.x;
      if (v > m[i]) m[i] = v;
    }
  }
  return m;
}

/** Adds points along a stroke so dots are at most a quarter of a radius apart (no gaps on a fast stroke). */
function densify(points: [number, number][], w: number, h: number, R: number): [number, number][] {
  const out: [number, number][] = [];
  points.forEach((p, i) => {
    if (i) {
      const q = points[i - 1], dist = Math.hypot((p[0] - q[0]) * w, (p[1] - q[1]) * h), n = Math.ceil(dist / (R / 4));
      for (let k = 1; k < n; k++) out.push([q[0] + (p[0] - q[0]) * k / n, q[1] + (p[1] - q[1]) * k / n]);
    }
    out.push(p);
  });
  return out;
}

/** A painted or placed adjustment: the picture adjusted with its sliders, mixed in by the mask. Only pixels under the
 *  mask are worked out, so a small stroke on a large picture is quick. */
export function applyLocalAdjust(src: Uint8ClampedArray, w: number, h: number, l: Brush | Point): Uint8ClampedArray {
  const adj: Adjust = { ...NO_ADJUST, ...l.adj }, out = new Uint8ClampedArray(src);
  if (isNeutral(adj)) return out;
  const b = reach(l, w, h), m = maskOf(l, w, h, b), to = new Uint8ClampedArray(3);   // `to` rounds to 0-255 as applyAdjust does
  for (let y = 0, p = 0; y < b.h; y++) for (let x = 0; x < b.w; x++, p++) {
    if (!m[p]) continue;
    const i = ((y + b.y) * w + x + b.x) * 4, v = tone([src[i] / 255, src[i + 1] / 255, src[i + 2] / 255], adj);
    for (let c = 0; c < 3; c++) { to[c] = v[c] * 255; out[i + c] = src[i + c] + (to[c] - src[i + c]) * m[p]; }
  }
  return out;
}

/** Healing. Candidate patches lie 2.5 radii away in 12 directions; the one whose ring (1 to 1.5 radii from its
 *  centre) looks most like the ring around the spot (least mean squared difference) is copied in, shifted by the
 *  difference between the two rings' average colours, and blended at the edge: fully replaced to 0.8 radii, fading
 *  out by 1.2 radii. Candidates that would reach outside the picture are skipped. */
export function heal(src: Uint8ClampedArray, w: number, h: number, s: Heal): Uint8ClampedArray {
  const side = Math.min(w, h), R = Math.max(2, s.r * side), cx = s.x * w, cy = s.y * h;
  const ring: [number, number][] = [];
  for (let dy = -Math.ceil(1.5 * R); dy <= 1.5 * R; dy++) for (let dx = -Math.ceil(1.5 * R); dx <= 1.5 * R; dx++) {
    const d = Math.hypot(dx, dy) / R;
    if (d >= 1 && d <= 1.5) ring.push([dx, dy]);
  }
  const px = (x: number, y: number, c: number) => src[((Math.min(h - 1, Math.max(0, Math.round(y))) * w) + Math.min(w - 1, Math.max(0, Math.round(x)))) * 4 + c];
  const mean = (ox: number, oy: number) => { const m = [0, 0, 0]; for (const [dx, dy] of ring) for (let c = 0; c < 3; c++) m[c] += px(ox + dx, oy + dy, c); return m.map((v) => v / ring.length); };
  let best: { x: number; y: number; cost: number } | null = null;
  for (let k = 0; k < 12; k++) {
    const a = k * Math.PI / 6, sx = cx + Math.cos(a) * 2.5 * R, sy = cy + Math.sin(a) * 2.5 * R;
    if (sx - 1.5 * R < 0 || sy - 1.5 * R < 0 || sx + 1.5 * R > w || sy + 1.5 * R > h) continue;
    let cost = 0;
    for (const [dx, dy] of ring) for (let c = 0; c < 3; c++) { const e = px(sx + dx, sy + dy, c) - px(cx + dx, cy + dy, c); cost += e * e; }
    if (!best || cost < best.cost) best = { x: sx, y: sy, cost };
  }
  if (!best) return new Uint8ClampedArray(src);
  const mt = mean(cx, cy), ms = mean(best.x, best.y), out = new Uint8ClampedArray(src);
  const ox = best.x - cx, oy = best.y - cy;
  for (let y = Math.max(0, Math.floor(cy - 1.2 * R)); y <= Math.min(h - 1, Math.ceil(cy + 1.2 * R)); y++)
    for (let x = Math.max(0, Math.floor(cx - 1.2 * R)); x <= Math.min(w - 1, Math.ceil(cx + 1.2 * R)); x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / R, a = d <= 0.8 ? 1 : d >= 1.2 ? 0 : (1.2 - d) / 0.4;
      if (!a) continue;
      const i = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) out[i + c] = src[i + c] + (px(x + ox, y + oy, c) + mt[c] - ms[c] - src[i + c]) * a;
    }
  return out;
}

/** How blurred each pixel should be (0 sharp, 1 fully blurred) for a background blur. */
export function lensMask(b: LensBlur, w: number, h: number): Float32Array {
  const m = new Float32Array(w * h), side = Math.min(w, h), R = b.r * side, F = Math.max(1, b.feather * side);
  const cx = b.x * w, cy = b.y * h, a = b.angle * Math.PI / 180, nx = -Math.sin(a), ny = Math.cos(a);
  if (b.shape === "all") return m.fill(1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    const d = b.shape === "circle" ? Math.hypot(dx, dy) : Math.abs(dx * nx + dy * ny);   // band: distance from its centre line
    const t = clamp01((d - R) / F);
    m[y * w + x] = t * t * (3 - 2 * t);   // smoothstep
  }
  return m;
}

/** Motion blur: each pixel becomes the average of up to 25 evenly spaced pixels on a line of `len` pixels centred on it,
 *  at `dir` degrees (nearest pixel; points beyond the edge use the edge). */
export function motionBlur(src: Uint8ClampedArray, w: number, h: number, len: number, dir: number): Uint8ClampedArray {
  const n = Math.max(3, Math.min(25, Math.ceil(len))), a = dir * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a);
  const offs: [number, number][] = [];
  for (let k = 0; k < n; k++) { const t = (k / (n - 1) - 0.5) * (len - 1); offs.push([Math.round(t * ux), Math.round(t * uy)]); }
  const out = new Uint8ClampedArray(src.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, bl = 0, al = 0;
    for (const [ox, oy] of offs) {
      const i = ((Math.min(h - 1, Math.max(0, y + oy)) * w) + Math.min(w - 1, Math.max(0, x + ox))) * 4;
      r += src[i]; g += src[i + 1]; bl += src[i + 2]; al += src[i + 3];
    }
    const o = (y * w + x) * 4;
    out[o] = r / n; out[o + 1] = g / n; out[o + 2] = bl / n; out[o + 3] = al / n;
  }
  return out;
}

/** Background blur: the picture blurred (soft: three box blurs over strength x 3% of the shorter side; motion: along
 *  a line of strength x 10% of the shorter side), mixed in by lensMask. */
export function applyLens(src: Uint8ClampedArray, w: number, h: number, b: LensBlur): Uint8ClampedArray {
  if (b.shape === "none" || !b.strength) return src;
  const side = Math.min(w, h), m = lensMask(b, w, h), out = new Uint8ClampedArray(src), n = w * h;
  if (b.type === "motion") {
    const bl = motionBlur(src, w, h, Math.max(1, b.strength / 100 * 0.1 * side), b.dir ?? 0);
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) out[i * 4 + c] = src[i * 4 + c] + (bl[i * 4 + c] - src[i * 4 + c]) * m[i];
    return out;
  }
  const radius = Math.max(1, b.strength / 100 * 0.03 * side);
  for (let c = 0; c < 3; c++) {
    const p = new Float32Array(n);
    for (let i = 0; i < n; i++) p[i] = src[i * 4 + c];
    const bl = blurPlane(p, w, h, radius);
    for (let i = 0; i < n; i++) out[i * 4 + c] = src[i * 4 + c] + (bl[i] - src[i * 4 + c]) * m[i];
  }
  return out;
}

/** Double exposure: a second picture laid over this one. It is scaled to cover the picture, then by `scale`
 *  (100-400%), centred at (x, y) of the second picture, and blended with a canvas blend mode at `opacity`. */
export type Blend = { on: boolean; mode: "screen" | "multiply" | "overlay" | "soft-light" | "lighten" | "darken" | "source-over"; opacity: number; scale: number; x: number; y: number };
export const NO_BLEND: Blend = { on: false, mode: "screen", opacity: 60, scale: 100, x: 0.5, y: 0.5 };
/** Where to draw a second picture of sw x sh over a picture of w x h: the source rectangle shown. */
export function blendSource(sw: number, sh: number, w: number, h: number, b: Blend) {
  const cover = Math.max(w / sw, h / sh) * (b.scale / 100), vw = w / cover, vh = h / cover;
  const x = Math.min(sw - vw, Math.max(0, b.x * sw - vw / 2)), y = Math.min(sh - vh, Math.max(0, b.y * sh - vh / 2));
  return { x, y, w: vw, h: vh };
}

/** All retouching in order: healed spots first (on the picture before the sliders), then painted and placed
 *  adjustments; the background blur comes last. `heals` and `adjusts` are called at different points by render.ts. */
export function applyHeals(src: Uint8ClampedArray, w: number, h: number, list: Local[]): Uint8ClampedArray {
  let px = src;
  for (const l of list) if (l.kind === "heal") px = heal(px, w, h, l);
  return px;
}
export function applyLocalAdjusts(src: Uint8ClampedArray, w: number, h: number, list: Local[]): Uint8ClampedArray {
  let px = src;
  for (const l of list) if (l.kind !== "heal" && Object.values(l.adj).some((v) => v)) px = applyLocalAdjust(px, w, h, l);
  return px;
}
