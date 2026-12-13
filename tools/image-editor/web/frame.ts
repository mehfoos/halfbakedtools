// "Frame": space added around the picture, filled with a colour or with the picture itself blurred and enlarged
// (for making a picture square or adding a border). Arithmetic only here; drawing is in render.ts.

export type Frame = { /** space on each side, as % of the picture's shorter side, 0-50 */ space: number; fill: "colour" | "blur"; colour: string;
  /** make the result this shape (width / height) by adding space on two sides, or 0 to add the same on all sides */ ratio: number };
export const NO_FRAME: Frame = { space: 0, fill: "colour", colour: "#ffffff", ratio: 0 };
export const isNoFrame = (f: Frame) => !f.space && !f.ratio;

/** Padding in pixels on each side for a picture of w x h: first the even space, then whatever the chosen shape
 *  still needs, split between the two sides. */
export function framePad(w: number, h: number, f: Frame) {
  const s = Math.round(f.space / 100 * Math.min(w, h));
  let left = s, right = s, top = s, bottom = s;
  if (f.ratio) {
    const W = w + 2 * s, H = h + 2 * s;
    if (W / H < f.ratio) { const extra = Math.round(H * f.ratio) - W; left += Math.floor(extra / 2); right += Math.ceil(extra / 2); }
    else { const extra = Math.round(W / f.ratio) - H; top += Math.floor(extra / 2); bottom += Math.ceil(extra / 2); }
  }
  return { left, right, top, bottom, w: w + left + right, h: h + top + bottom };
}
