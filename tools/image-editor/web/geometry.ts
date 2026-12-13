// Crop, rotate, flip, straighten and resize: the arithmetic only (pure, tested in Node).
// Order: quarter turns and flips first, then straightening (a small rotation that zooms in just enough to leave
// no empty corners), then perspective (web/warp.ts), then the crop, then the output size.

export type Rect = { x: number; y: number; w: number; h: number };
export type Geometry = {
  /** Quarter turns clockwise, 0-3. */
  turns: number;
  flipH: boolean; flipV: boolean;
  /** Straighten angle in degrees, -45 to 45, clockwise positive. */
  angle: number;
  /** Crop as fractions (0-1) of the turned, straightened and perspective-corrected picture. */
  crop: Rect;
  /** Perspective (keystone) correction, -100 to 100 each (web/warp.ts). */
  persp: { v: number; h: number };
};
export const FULL: Rect = { x: 0, y: 0, w: 1, h: 1 };
export const NO_GEOMETRY: Geometry = { turns: 0, flipH: false, flipV: false, angle: 0, crop: FULL, persp: { v: 0, h: 0 } };

export const isNeutral = (g: Geometry) => !g.turns && !g.flipH && !g.flipV && !g.angle && !g.persp.v && !g.persp.h && g.crop.x === 0 && g.crop.y === 0 && g.crop.w === 1 && g.crop.h === 1;

/** Size after quarter turns. */
export const turnedSize = (w: number, h: number, turns: number) => (turns % 2 ? { w: h, h: w } : { w, h });

/** Zoom that makes a w x h picture, rotated by `deg`, still cover its own w x h frame. */
export function coverScale(w: number, h: number, deg: number): number {
  const t = Math.abs(deg) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  return Math.max((w * c + h * s) / w, (w * s + h * c) / h);
}

/** Crop size in pixels for a picture of w x h. Rounded; at least 1 pixel. */
export function cropPixels(w: number, h: number, r: Rect): Rect {
  const x = Math.round(r.x * w), y = Math.round(r.y * h);
  return { x, y, w: Math.max(1, Math.round((r.x + r.w) * w) - x), h: Math.max(1, Math.round((r.y + r.h) * h) - y) };
}

/** Keeps a crop inside the picture and at least `min` (fraction) wide and high. */
export function clampRect(r: Rect, min = 0.02): Rect {
  const w = Math.min(1, Math.max(min, r.w)), h = Math.min(1, Math.max(min, r.h));
  return { x: Math.min(1 - w, Math.max(0, r.x)), y: Math.min(1 - h, Math.max(0, r.y)), w, h };
}

/** The largest crop with the aspect ratio `ratio` (width / height, in pixels) for a picture of w x h, centred on the
 *  centre of `around` (or the picture), kept inside. */
export function fitRatio(w: number, h: number, ratio: number, around: Rect = FULL): Rect {
  let cw = 1, ch = (w / ratio) / h;           // as fractions
  if (ch > 1) { ch = 1; cw = (h * ratio) / w; }
  const mx = around.x + around.w / 2, my = around.y + around.h / 2;
  return clampRect({ x: mx - cw / 2, y: my - ch / 2, w: cw, h: ch }, 0);
}

export type Handle = "move" | "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

/** Moves a crop handle by (dx, dy) fractions. With `ratio` (pixels), corners keep the shape: the drag along the
 *  longer axis decides the size. w x h is the picture's size, so the shape is right in pixels. */
export function drag(r: Rect, h0: Handle, dx: number, dy: number, w: number, h: number, ratio?: number, min = 0.02): Rect {
  if (h0 === "move") return clampRect({ ...r, x: r.x + dx, y: r.y + dy }, 0);
  let { x, y } = r, x2 = r.x + r.w, y2 = r.y + r.h;
  if (h0.includes("w")) x = Math.min(x2 - min, Math.max(0, x + dx));
  if (h0.includes("e")) x2 = Math.max(x + min, Math.min(1, x2 + dx));
  if (h0.includes("n")) y = Math.min(y2 - min, Math.max(0, y + dy));
  if (h0.includes("s")) y2 = Math.max(y + min, Math.min(1, y2 + dy));
  const out = { x, y, w: x2 - x, h: y2 - y };
  if (!ratio) return out;
  // Keep the shape. rf is the ratio as fractions of this picture. The opposite side or corner stays put (an edge
  // handle keeps the crop centred across it), and the crop shrinks if it would leave the picture.
  const rf = ratio * h / w;
  let cw = out.w, ch = out.h;
  if (h0 === "e" || h0 === "w") ch = cw / rf;
  else if (h0 === "n" || h0 === "s") cw = ch * rf;
  else if (cw / ch > rf) ch = cw / rf; else cw = ch * rf;
  const sx = h0.includes("w") ? -1 : h0.includes("e") ? 1 : 0, sy = h0.includes("n") ? -1 : h0.includes("s") ? 1 : 0;
  const ax = sx < 0 ? r.x + r.w : sx > 0 ? r.x : r.x + r.w / 2, ay = sy < 0 ? r.y + r.h : sy > 0 ? r.y : r.y + r.h / 2;
  const availW = sx < 0 ? ax : sx > 0 ? 1 - ax : 2 * Math.min(ax, 1 - ax);
  const availH = sy < 0 ? ay : sy > 0 ? 1 - ay : 2 * Math.min(ay, 1 - ay);
  const k = Math.min(1, availW / cw, availH / ch);
  cw *= k; ch *= k;
  return { x: sx < 0 ? ax - cw : sx > 0 ? ax : ax - cw / 2, y: sy < 0 ? ay - ch : sy > 0 ? ay : ay - ch / 2, w: cw, h: ch };
}

/** Output size for a resize request: a width, a height, or both (fit inside, keeping the shape), or a percentage. */
export function resizeTo(w: number, h: number, req: { width?: number; height?: number; percent?: number }): { w: number; h: number } {
  if (req.percent) return { w: Math.max(1, Math.round(w * req.percent / 100)), h: Math.max(1, Math.round(h * req.percent / 100)) };
  const sx = req.width ? req.width / w : Infinity, sy = req.height ? req.height / h : Infinity;
  const s = Math.min(sx, sy);
  if (!isFinite(s)) return { w, h };
  return { w: Math.max(1, Math.round(w * s)), h: Math.max(1, Math.round(h * s)) };
}

/** Largest side limited to `max` pixels (never enlarged). */
export function limitLongSide(w: number, h: number, max: number): { w: number; h: number } {
  const s = Math.min(1, max / Math.max(w, h));
  return { w: Math.max(1, Math.round(w * s)), h: Math.max(1, Math.round(h * s)) };
}

/** Ratios offered by Crop: "original" uses the picture's own shape. */
export const RATIOS: { id: string; label: string; ratio?: number }[] = [
  { id: "free", label: "Free" }, { id: "original", label: "Original" }, { id: "1:1", label: "Square", ratio: 1 },
  { id: "4:3", label: "4:3", ratio: 4 / 3 }, { id: "3:4", label: "3:4", ratio: 3 / 4 },
  { id: "3:2", label: "3:2", ratio: 3 / 2 }, { id: "2:3", label: "2:3", ratio: 2 / 3 },
  { id: "16:9", label: "16:9", ratio: 16 / 9 }, { id: "9:16", label: "9:16", ratio: 9 / 16 },
  { id: "5:4", label: "5:4", ratio: 5 / 4 }, { id: "4:5", label: "4:5", ratio: 4 / 5 },
];
