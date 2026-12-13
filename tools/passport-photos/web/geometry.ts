// Where the photo frame sits on the visitor's picture. Pure functions, no browser APIs. Method: ../pages/methods.astro.
// Coordinates are source-image pixels, y downwards. A "place" is the frame's centre, its tilt and its scale.

export interface Pt { x: number; y: number }
export interface Face { eyeL: Pt; eyeR: Pt; chin: Pt; crown: Pt | null }
/** cx, cy: frame centre; angle: tilt of the eye line in radians (the frame is turned by this much, so the output is level); pxPerMm: source pixels per millimetre of the printed photo. */
export interface Place { cx: number; cy: number; angle: number; pxPerMm: number }

const rot = (p: Pt, o: Pt, a: number): Pt => {
  const c = Math.cos(a), s = Math.sin(a), dx = p.x - o.x, dy = p.y - o.y;
  return { x: o.x + dx * c - dy * s, y: o.y + dx * s + dy * c };
};

export const eyeMid = (f: Face): Pt => ({ x: (f.eyeL.x + f.eyeR.x) / 2, y: (f.eyeL.y + f.eyeR.y) / 2 });
export const eyeTilt = (f: Face): number => Math.atan2(f.eyeR.y - f.eyeL.y, f.eyeR.x - f.eyeL.x);

/** Chin-to-crown height in source pixels, measured square to the eye line. */
export function headPx(f: Face): number | null {
  if (!f.crown) return null;
  const o = eyeMid(f), a = -eyeTilt(f);
  return rot(f.chin, o, a).y - rot(f.crown, o, a).y;
}

/**
 * Automatic placement: level the eye line, scale so chin to crown is `headMm`, centre the frame on the eye midpoint
 * across, and centre the head (crown to chin) from top to bottom. The vertical centring is this site's choice, not an
 * official rule (the presets' sources give no position for the head).
 */
export function autoPlace(f: Face, frameMm: { w: number; h: number }, headMm: number, straighten = true): Place | null {
  const hp = headPx(f);
  if (hp === null || !(hp > 0) || !(headMm > 0) || !(frameMm.h > headMm)) return null;
  const angle = straighten ? eyeTilt(f) : 0, o = eyeMid(f);
  const crown = rot(f.crown!, o, -angle), chin = rot(f.chin, o, -angle);
  const centre = rot({ x: o.x, y: (crown.y + chin.y) / 2 }, o, angle);
  return { cx: centre.x, cy: centre.y, angle, pxPerMm: hp / headMm };
}

/** The head height, in millimetres on the printed photo, that a place gives. */
export function headMmAt(f: Face, p: Place): number | null {
  const hp = headPx(f);
  return hp === null ? null : hp / p.pxPerMm;
}

/** The frame's four corners in source pixels (top left, top right, bottom right, bottom left). */
export function frameCorners(p: Place, frameMm: { w: number; h: number }): Pt[] {
  const hw = (frameMm.w * p.pxPerMm) / 2, hh = (frameMm.h * p.pxPerMm) / 2, c = { x: p.cx, y: p.cy };
  return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([x, y]) => rot({ x: c.x + x, y: c.y + y }, c, p.angle));
}

/** True when the whole frame lies on the picture (otherwise part of the output would be empty). */
export function frameInside(p: Place, frameMm: { w: number; h: number }, imgW: number, imgH: number): boolean {
  return frameCorners(p, frameMm).every((q) => q.x >= -0.5 && q.y >= -0.5 && q.x <= imgW + 0.5 && q.y <= imgH + 0.5);
}

/**
 * Top of the head from a person mask (values 0 to 1, row by row, `w` wide): walk up from the eye midpoint, square to
 * the eye line, along several lines across the middle of the face, and return the highest point still inside the
 * outline (mask at least 0.5). Hair counts as head, as the outline includes it. Null if no line leaves the outline
 * before the picture's edge (the head is cut off, so its top can't be known).
 */
export function crownFromMask(mask: ArrayLike<number>, w: number, h: number, f: Face): Pt | null {
  const o = eyeMid(f), a = eyeTilt(f), eyeGap = Math.hypot(f.eyeR.x - f.eyeL.x, f.eyeR.y - f.eyeL.y);
  const up = { x: Math.sin(a), y: -Math.cos(a) }, across = { x: Math.cos(a), y: Math.sin(a) };
  const at = (x: number, y: number) => {
    const xi = Math.round(x), yi = Math.round(y);
    return xi < 0 || yi < 0 || xi >= w || yi >= h ? -1 : mask[yi * w + xi];
  };
  let best: { d: number; p: Pt } | null = null;
  for (let k = -2; k <= 2; k++) {
    const off = (k / 2) * 0.25 * eyeGap, sx = o.x + across.x * off, sy = o.y + across.y * off;
    let last: Pt | null = null, out = 0, found = false;
    for (let d = 0; d < 4 * (w + h); d++) {
      const x = sx + up.x * d, y = sy + up.y * d, v = at(x, y);
      if (v < 0) break;                      // left the picture while still inside the outline
      if (v >= 0.5) { last = { x, y }; out = 0; } else if (++out >= 3 && last) { found = true; break; }
    }
    if (found && last) {
      const d = (last.x - o.x) * up.x + (last.y - o.y) * up.y;
      if (!best || d > best.d) best = { d, p: last };
    }
  }
  return best ? best.p : null;
}
