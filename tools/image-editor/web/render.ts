// Draws an edited picture: geometry (web/geometry.ts, web/warp.ts), crop, then the sliders (web/adjust.ts), the
// looks (web/look.ts), drawing (web/marks.ts), text, and the frame (web/frame.ts). The same code draws the small
// on-screen preview and the full-size saved picture, so what you see is what is saved. The heavy pixel work goes to
// `run` (web/pixels.ts), normally a background worker, so drawing a large picture doesn't hold up the page.
import { isNeutral as noAdjust, type Adjust } from "./adjust.ts";
import { isNeutralLook, type Look } from "./look.ts";
import { coverScale, cropPixels, turnedSize, FULL, type Geometry } from "./geometry.ts";
import { drawMark, blurRgba, type Mark } from "./marks.ts";
import { here, type Job, type Runner } from "./pixels.ts";
import { framePad, isNoFrame, type Frame } from "./frame.ts";
import { blendSource, type Local, type LensBlur, type Blend } from "./local.ts";

export type TextItem = {
  text: string;
  /** Centre of the text, as fractions of the picture (after crop, before frame). */
  x: number; y: number;
  /** Letter height as a fraction of the picture's height. */
  size: number;
  colour: string;
  /** "none", or a colour for a box behind the text. */
  box: string;
  font: "sans-serif" | "serif" | "monospace" | "cursive";
  bold: boolean;
  align: "left" | "center" | "right";
  /** Added 18 Dec 2026; absent in older edits means off / 0 / 100. */
  italic?: boolean;
  underline?: boolean;
  /** Outline thickness as % of the letter height (0 = none), and its colour. */
  outline?: number;
  outlineColour?: string;
  shadow?: boolean;
  /** 0-100 % */
  opacity?: number;
  /** Turn, degrees clockwise, -180 to 180. */
  angle?: number;
};

export type Edits = { geo: Geometry; adj: Adjust; look: Look; marks: Mark[]; texts: TextItem[]; frame: Frame;
  /** Step 3 (18 Dec 2026): healed spots, painted and placed adjustments, background blur. */
  local: Local[]; lens: LensBlur;
  /** Double exposure; the second picture itself is passed to render() as opts.second (kept out of the undo history). */
  blend: Blend };

/** Size of the picture after crop (before frame and before any resize on saving), for a source of w x h. */
export function croppedSize(w: number, h: number, geo: Geometry) {
  const t = turnedSize(w, h, geo.turns), c = cropPixels(t.w, t.h, geo.crop);
  return { w: c.w, h: c.h };
}
/** Size of the finished picture, frame included. */
export function finishedSize(w: number, h: number, e: Edits) {
  const c = croppedSize(w, h, e.geo);
  return isNoFrame(e.frame) ? c : (({ w, h }) => ({ w, h }))(framePad(c.w, c.h, e.frame));
}

/** `scale`: output size relative to `src`. `view`: this drawing's size relative to the full picture (a preview drawn
 *  from a smaller copy), so effects that reach across pixels (sharpen, structure, dehaze, glow) look the same. */
export type RenderOpts = { scale?: number; view?: number;
  /** Does the heavy pixel work; without it, it is done on the page. */
  run?: Runner;
  /** The second picture for a double exposure. */
  second?: HTMLCanvasElement | null };

/** Draws `src` (w x h) with all the edits. `scale` < 1 draws smaller. */
export async function render(src: CanvasImageSource, w: number, h: number, e: Edits, opts: RenderOpts = {}): Promise<HTMLCanvasElement> {
  return addOver(await renderPicture(src, w, h, e, opts), e, opts.run);
}

/** Steps 1 to 4b: everything but drawing, text and frame. */
export async function renderPicture(src: CanvasImageSource, w: number, h: number, e: Edits, opts: RenderOpts = {}): Promise<HTMLCanvasElement> {
  const scale = opts.scale ?? 1, view = (opts.view ?? 1) * scale, g = e.geo, run = opts.run ?? here;
  const pixels = async (c: CanvasRenderingContext2D, job: Job) => {
    const { width, height } = c.canvas, d = c.getImageData(0, 0, width, height);
    c.putImageData(new ImageData(await run(job, d.data, width, height) as Uint8ClampedArray<ArrayBuffer>, width, height), 0, 0);
  };
  const t = turnedSize(w, h, g.turns);
  // 1. The turned, flipped and straightened frame.
  const F = canvas(Math.max(1, Math.round(t.w * scale)), Math.max(1, Math.round(t.h * scale)));
  let ctx = F.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = "high";
  ctx.scale(F.width / t.w, F.height / t.h);
  ctx.translate(t.w / 2, t.h / 2);
  if (g.angle) { ctx.rotate(g.angle * Math.PI / 180); const k = coverScale(t.w, t.h, g.angle); ctx.scale(k, k); }
  ctx.rotate(g.turns * Math.PI / 2);
  ctx.scale(g.flipH ? -1 : 1, g.flipV ? -1 : 1);
  ctx.drawImage(src, -w / 2, -h / 2, w, h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // 2. Perspective.
  if (g.persp.v || g.persp.h) await pixels(ctx, { op: "warp", v: g.persp.v, h: g.persp.h });
  // 3. Crop.
  let out = F;
  if (g.crop.x || g.crop.y || g.crop.w !== 1 || g.crop.h !== 1) {
    const c = cropPixels(t.w, t.h, g.crop), sx = F.width / t.w, sy = F.height / t.h;
    out = canvas(Math.max(1, Math.round(c.w * scale)), Math.max(1, Math.round(c.h * scale)));
    ctx = out.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(F, c.x * sx, c.y * sy, c.w * sx, c.h * sy, 0, 0, out.width, out.height);
  }
  // 4. Healing (on the picture before the sliders), sliders and looks, painted and placed adjustments, background
  //    blur (web/pixels.ts, "colour").
  const lens = e.lens.shape !== "none" && e.lens.strength > 0;
  if (!noAdjust(e.adj) || !isNeutralLook(e.look) || e.local.length || lens)
    await pixels(ctx, { op: "colour", adj: e.adj, look: e.look, local: e.local, lens: lens ? e.lens : null, view });
  // 4b. Double exposure: the second picture laid over with a blend mode.
  if (e.blend.on && opts.second && e.blend.opacity > 0) {
    const sec = opts.second, r = blendSource(sec.width, sec.height, out.width, out.height, e.blend);
    ctx.save(); ctx.globalCompositeOperation = e.blend.mode; ctx.globalAlpha = e.blend.opacity / 100; ctx.imageSmoothingQuality = "high";
    ctx.drawImage(sec, r.x, r.y, r.w, r.h, 0, 0, out.width, out.height); ctx.restore();
  }
  return out;
}

/** Steps 5 and 6 on a picture drawn by renderPicture: drawing and text (onto the canvas given), then the frame. */
export async function addOver(pic: HTMLCanvasElement, e: Pick<Edits, "marks" | "texts" | "frame">, run: Runner = here): Promise<HTMLCanvasElement> {
  const ctx = pic.getContext("2d", { willReadFrequently: true })!;
  for (const m of e.marks) await drawMark(ctx, m, pic.width, pic.height, run);
  for (const item of e.texts) drawText(ctx, item, pic.width, pic.height);
  return isNoFrame(e.frame) ? pic : addFrame(pic, e.frame);
}

function canvas(w: number, h: number) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

/** The picture with space around it: a flat colour, or the picture itself enlarged to cover and blurred (drawn
 *  small, blurred, then enlarged, so it costs the same at any size). */
export function addFrame(pic: HTMLCanvasElement, f: Frame): HTMLCanvasElement {
  const p = framePad(pic.width, pic.height, f), out = canvas(p.w, p.h), ctx = out.getContext("2d")!;
  if (f.fill === "colour") { ctx.fillStyle = f.colour; ctx.fillRect(0, 0, p.w, p.h); }
  else {
    const k = Math.min(1, 160 / Math.max(p.w, p.h)), sw = Math.max(1, Math.round(p.w * k)), sh = Math.max(1, Math.round(p.h * k));
    const small = canvas(sw, sh), sc = small.getContext("2d", { willReadFrequently: true })!;
    const cover = Math.max(sw / pic.width, sh / pic.height);
    sc.drawImage(pic, (sw - pic.width * cover) / 2, (sh - pic.height * cover) / 2, pic.width * cover, pic.height * cover);
    const d = sc.getImageData(0, 0, sw, sh);
    d.data.set(blurRgba(d.data, sw, sh, Math.max(2, Math.min(sw, sh) / 20)));
    sc.putImageData(d, 0, 0);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(small, 0, 0, p.w, p.h);
  }
  ctx.drawImage(pic, p.left, p.top);
  return out;
}

export const FONT_LABEL: Record<TextItem["font"], string> = { "sans-serif": "Plain", serif: "Serif", monospace: "Typewriter", cursive: "Handwriting" };

/** Draws one text item on a picture of w x h. Fonts are the visitor's own system fonts of each kind. */
const fontOf = (it: TextItem, px: number) => `${it.italic ? "italic " : ""}${it.bold ? "bold " : ""}${px}px ${it.font}`;

/** Draws one text item on a picture of w x h. Fonts are the visitor's own system fonts of each kind. The text is
 *  turned about its centre by `angle`; shadow offset and blur are fractions of the letter height. */
export function drawText(ctx: CanvasRenderingContext2D, it: TextItem, w: number, h: number) {
  const lines = it.text.split("\n"), px = Math.max(1, it.size * h), lh = px * 1.2;
  ctx.save();
  ctx.font = fontOf(it, px);
  ctx.textBaseline = "middle";
  const widths = lines.map((l) => ctx.measureText(l).width), bw = Math.max(...widths), bh = lh * lines.length;
  ctx.translate(it.x * w, it.y * h);
  if (it.angle) ctx.rotate(it.angle * Math.PI / 180);
  ctx.globalAlpha = (it.opacity ?? 100) / 100;
  const left = -bw / 2, top = -bh / 2;
  if (it.box !== "none") {
    const pad = px * 0.3;
    ctx.fillStyle = it.box;
    ctx.beginPath();
    ctx.roundRect(left - pad, top - pad * 0.6, bw + pad * 2, bh + pad * 1.2, pad * 0.6);
    ctx.fill();
  }
  if (it.shadow) { ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = px * 0.15; ctx.shadowOffsetX = ctx.shadowOffsetY = px * 0.06; }
  const ow = (it.outline ?? 0) / 100 * px;
  lines.forEach((l, i) => {
    const x = it.align === "left" ? left : it.align === "right" ? left + bw - widths[i] : -widths[i] / 2, y = top + lh * (i + 0.5);
    if (ow > 0) { ctx.lineJoin = "round"; ctx.lineWidth = ow * 2; ctx.strokeStyle = it.outlineColour ?? "#000000"; ctx.strokeText(l, x, y); ctx.shadowColor = "transparent"; }
    ctx.fillStyle = it.colour;
    ctx.fillText(l, x, y);
    if (it.underline && widths[i] > 0) ctx.fillRect(x, y + px * 0.42, widths[i], Math.max(1, px * 0.06));
  });
  ctx.restore();
}

/** The unturned box around a text item, as fractions of the picture (the page turns its outline by `angle`). */
export function textBox(ctx: CanvasRenderingContext2D, it: TextItem, w: number, h: number) {
  const lines = it.text.split("\n"), px = Math.max(1, it.size * h);
  ctx.save();
  ctx.font = fontOf(it, px);
  const bw = Math.max(...lines.map((l) => ctx.measureText(l).width));
  ctx.restore();
  const bh = px * 1.2 * lines.length;
  return { x: it.x - bw / 2 / w, y: it.y - bh / 2 / h, w: bw / w, h: bh / h };
}
