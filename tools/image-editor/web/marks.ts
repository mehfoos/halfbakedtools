// "Draw": pen, highlighter, arrow, box, redact (solid box), blur box and pixelate box. Positions are fractions of the
// picture after crop, so marks stay in place at any size. The pixel work for blur and pixelate is pure (tested).
import { blurPlane } from "./look.ts";
import type { Job, Runner } from "./pixels.ts";

export type MarkKind = "pen" | "highlighter" | "arrow" | "box" | "redact" | "blur" | "pixelate";
export type Mark = { kind: MarkKind; points: [number, number][]; colour: string; /** line width, fraction of the shorter side */ width: number };

export const MARK_LABEL: Record<MarkKind, string> = { pen: "Pen", highlighter: "Highlighter", arrow: "Arrow", box: "Box", redact: "Hide (solid)", blur: "Blur", pixelate: "Pixelate" };
export const isArea = (k: MarkKind) => k === "box" || k === "redact" || k === "blur" || k === "pixelate";

/** Pixelate: each block of `block` x `block` pixels becomes its average colour. */
export function pixelate(d: Uint8ClampedArray, w: number, h: number, block: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(d.length), b = Math.max(1, Math.round(block));
  for (let by = 0; by < h; by += b) for (let bx = 0; bx < w; bx += b) {
    const s = [0, 0, 0, 0]; let n = 0;
    for (let y = by; y < Math.min(h, by + b); y++) for (let x = bx; x < Math.min(w, bx + b); x++) { const i = (y * w + x) * 4; for (let c = 0; c < 4; c++) s[c] += d[i + c]; n++; }
    for (let y = by; y < Math.min(h, by + b); y++) for (let x = bx; x < Math.min(w, bx + b); x++) { const i = (y * w + x) * 4; for (let c = 0; c < 4; c++) out[i + c] = s[c] / n; }
  }
  return out;
}

/** Strong blur of each channel (three box passes). */
export function blurRgba(d: Uint8ClampedArray, w: number, h: number, r: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(d.length), n = w * h;
  for (let c = 0; c < 4; c++) {
    const p = new Float32Array(n);
    for (let i = 0; i < n; i++) p[i] = d[i * 4 + c];
    const b = blurPlane(p, w, h, r);
    for (let i = 0; i < n; i++) out[i * 4 + c] = b[i];
  }
  return out;
}

/** The box a two-point mark covers, in pixels of a w x h picture. */
export function areaPx(m: Mark, w: number, h: number) {
  const [[x0, y0], [x1, y1]] = [m.points[0], m.points[m.points.length - 1]];
  const x = Math.round(Math.min(x0, x1) * w), y = Math.round(Math.min(y0, y1) * h);
  return { x, y, w: Math.max(1, Math.round(Math.max(x0, x1) * w) - x), h: Math.max(1, Math.round(Math.max(y0, y1) * h) - y) };
}

/** What a blur or pixelate mark does and where, or null if it covers nothing. Both are sized from the box: blocks of
 *  1/12 of its shorter side (at least 6 pixels), blur over 1/8 of it, so a face or a number can't be read back at any
 *  size. */
function areaJob(m: Mark, w: number, h: number): { x: number; y: number; w: number; h: number; job: Job } | null {
  const a = areaPx(m, w, h), x = Math.max(0, a.x), y = Math.max(0, a.y), ww = Math.min(w, a.x + a.w) - x, hh = Math.min(h, a.y + a.h) - y, side = Math.min(ww, hh);
  if (side <= 0) return null;
  return { x, y, w: ww, h: hh, job: m.kind === "pixelate" ? { op: "pixelate", block: Math.max(6, side / 12) } : { op: "blur", radius: Math.max(3, side / 8) } };
}

/** Draws a mark on a canvas of w x h. `run` does the pixel work of blur and pixelate (in the background, normally). */
export async function drawMark(ctx: CanvasRenderingContext2D, m: Mark, w: number, h: number, run: Runner) {
  if (m.kind !== "blur" && m.kind !== "pixelate") return drawLine(ctx, m, w, h);
  const a = areaJob(m, w, h);
  if (!a) return;
  const d = ctx.getImageData(a.x, a.y, a.w, a.h);
  ctx.putImageData(new ImageData(await run(a.job, d.data, a.w, a.h) as Uint8ClampedArray<ArrayBuffer>, a.w, a.h), a.x, a.y);
}

/** Draws a mark that needs no pixel work: all but blur and pixelate. */
export function drawLine(ctx: CanvasRenderingContext2D, m: Mark, w: number, h: number) {
  const lw = Math.max(1, m.width * Math.min(w, h)), P = m.points.map(([x, y]) => [x * w, y * h] as [number, number]);
  ctx.save();
  if (isArea(m.kind)) {
    const a = areaPx(m, w, h);
    if (m.kind === "box") { ctx.strokeStyle = m.colour; ctx.lineWidth = lw; ctx.strokeRect(a.x, a.y, a.w, a.h); }
    else if (m.kind === "redact") { ctx.fillStyle = m.colour; ctx.fillRect(a.x, a.y, a.w, a.h); }
  } else {
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = m.colour;
    ctx.lineWidth = m.kind === "highlighter" ? lw * 3 : lw;
    if (m.kind === "highlighter") ctx.globalAlpha = 0.4;
    ctx.beginPath();
    P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (P.length === 1) ctx.lineTo(P[0][0] + 0.01, P[0][1]);
    ctx.stroke();
    if (m.kind === "arrow" && P.length > 1) {
      const [x1, y1] = P[P.length - 1], [x0, y0] = P[0], ang = Math.atan2(y1 - y0, x1 - x0), head = lw * 4;
      ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(x1 - head * Math.cos(ang - 0.45), y1 - head * Math.sin(ang - 0.45));
      ctx.moveTo(x1, y1); ctx.lineTo(x1 - head * Math.cos(ang + 0.45), y1 - head * Math.sin(ang + 0.45));
      ctx.stroke();
    }
  }
  ctx.restore();
}
