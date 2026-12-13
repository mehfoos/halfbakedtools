// Draws an edited picture: geometry (web/geometry.ts), then the sliders (web/adjust.ts), then text. The same code
// draws the small on-screen preview and the full-size saved picture, so what you see is what is saved.
import { applyAdjust, isNeutral as noAdjust, type Adjust } from "./adjust.ts";
import { coverScale, cropPixels, turnedSize, FULL, type Geometry } from "./geometry.ts";

export type TextItem = {
  text: string;
  /** Centre of the text, as fractions of the finished picture. */
  x: number; y: number;
  /** Letter height as a fraction of the finished picture's height. */
  size: number;
  colour: string;
  /** "none", or a colour for a box behind the text. */
  box: string;
  font: "sans-serif" | "serif" | "monospace" | "cursive";
  bold: boolean;
  align: "left" | "center" | "right";
};

export type Edits = { geo: Geometry; adj: Adjust; texts: TextItem[] };

/** Size of the finished picture (before any resize on saving) for a source of w x h. */
export function finishedSize(w: number, h: number, geo: Geometry) {
  const t = turnedSize(w, h, geo.turns), c = cropPixels(t.w, t.h, geo.crop);
  return { w: c.w, h: c.h };
}

/** Draws `src` (w x h) with the edits. `crop` false draws the whole frame (for the crop screen). `scale` < 1 draws
 *  smaller (the preview). `texts` false leaves the text out (the text screen draws it as boxes you can move). */
export function render(src: CanvasImageSource, w: number, h: number, e: Edits, opts: { scale?: number; crop?: boolean; texts?: boolean } = {}): HTMLCanvasElement {
  const scale = opts.scale ?? 1, g = e.geo;
  const t = turnedSize(w, h, g.turns);
  const c = cropPixels(t.w, t.h, opts.crop === false ? FULL : g.crop);
  const out = document.createElement("canvas");
  out.width = Math.max(1, Math.round(c.w * scale)); out.height = Math.max(1, Math.round(c.h * scale));
  const ctx = out.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.scale(out.width / c.w, out.height / c.h);
  ctx.translate(-c.x + t.w / 2, -c.y + t.h / 2);
  if (g.angle) { ctx.rotate(g.angle * Math.PI / 180); const k = coverScale(t.w, t.h, g.angle); ctx.scale(k, k); }
  ctx.rotate(g.turns * Math.PI / 2);
  ctx.scale(g.flipH ? -1 : 1, g.flipV ? -1 : 1);
  ctx.drawImage(src, -w / 2, -h / 2, w, h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!noAdjust(e.adj)) {
    const d = ctx.getImageData(0, 0, out.width, out.height);
    // Sharpening works on neighbouring pixels, so on a smaller preview its strength is scaled to look the same.
    const adj = e.adj.sharpen && scale < 1 ? { ...e.adj, sharpen: e.adj.sharpen * Math.max(0.35, scale) } : e.adj;
    d.data.set(applyAdjust(d.data, out.width, out.height, adj));
    ctx.putImageData(d, 0, 0);
  }
  if (opts.texts !== false && opts.crop !== false) for (const item of e.texts) drawText(ctx, item, out.width, out.height);
  return out;
}

export const FONT_LABEL: Record<TextItem["font"], string> = { "sans-serif": "Plain", serif: "Serif", monospace: "Typewriter", cursive: "Handwriting" };

/** Draws one text item on a picture of w x h. Fonts are the visitor's own system fonts of each kind. */
export function drawText(ctx: CanvasRenderingContext2D, it: TextItem, w: number, h: number) {
  const lines = it.text.split("\n"), px = Math.max(1, it.size * h), lh = px * 1.2;
  ctx.save();
  ctx.font = `${it.bold ? "bold " : ""}${px}px ${it.font}`;
  ctx.textBaseline = "middle";
  const widths = lines.map((l) => ctx.measureText(l).width), bw = Math.max(...widths), bh = lh * lines.length;
  const cx = it.x * w, cy = it.y * h, left = cx - bw / 2, top = cy - bh / 2;
  if (it.box !== "none") {
    const pad = px * 0.3;
    ctx.fillStyle = it.box;
    ctx.beginPath();
    ctx.roundRect(left - pad, top - pad * 0.6, bw + pad * 2, bh + pad * 1.2, pad * 0.6);
    ctx.fill();
  }
  ctx.fillStyle = it.colour;
  lines.forEach((l, i) => {
    const x = it.align === "left" ? left : it.align === "right" ? left + bw - widths[i] : cx - widths[i] / 2;
    ctx.fillText(l, x, top + lh * (i + 0.5));
  });
  ctx.restore();
}

/** The box a text item covers, as fractions of the picture (for the handles on screen). */
export function textBox(ctx: CanvasRenderingContext2D, it: TextItem, w: number, h: number) {
  const lines = it.text.split("\n"), px = Math.max(1, it.size * h);
  ctx.save();
  ctx.font = `${it.bold ? "bold " : ""}${px}px ${it.font}`;
  const bw = Math.max(...lines.map((l) => ctx.measureText(l).width));
  ctx.restore();
  const bh = px * 1.2 * lines.length;
  return { x: it.x - bw / 2 / w, y: it.y - bh / 2 / h, w: bw / w, h: bh / h };
}
