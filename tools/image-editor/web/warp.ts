// Perspective (keystone) correction: pure arithmetic, tested in Node. The output keeps the frame's size and is
// always filled: one edge of the picture is stretched out to the frame, never shrunk away from it.

/** v: -100 to 100, positive stretches the top (for lines that lean in towards the top, as with a tall building
 *  photographed from below); h: -100 to 100, positive stretches the left side. Returns the four source corners
 *  (top-left, top-right, bottom-right, bottom-left) as fractions of the picture. At ±100 an edge is taken from
 *  30% less of the picture than the opposite edge. */
export function keystoneQuad(v: number, h: number): [number, number][] {
  const a = 0.3 * v / 100, b = 0.3 * h / 100;
  const q: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]];
  if (a > 0) { q[0][0] += a / 2; q[1][0] -= a / 2; } else if (a < 0) { q[3][0] -= a / 2; q[2][0] += a / 2; }
  if (b > 0) { q[0][1] += b / 2; q[3][1] -= b / 2; } else if (b < 0) { q[1][1] -= b / 2; q[2][1] += b / 2; }
  return q;
}

/** The projective map from the unit square (u, v) to a quadrilateral (corners in the order of keystoneQuad), as
 *  [a, b, c, d, e, f, g, h]: x = (a u + b v + c) / (g u + h v + 1), y = (d u + e v + f) / (g u + h v + 1).
 *  (The standard square-to-quadrilateral solution.) */
export function squareToQuad(q: [number, number][]): number[] {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  if (Math.abs(sx) < 1e-12 && Math.abs(sy) < 1e-12) return [x1 - x0, x2 - x1, x0, y1 - y0, y2 - y1, y0, 0, 0];
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h];
}

export function mapPoint(m: number[], u: number, v: number): [number, number] {
  const z = m[6] * u + m[7] * v + 1;
  return [(m[0] * u + m[1] * v + m[2]) / z, (m[3] * u + m[4] * v + m[5]) / z];
}

/** Redraws a w x h RGBA picture through the keystone correction, sampling between pixels (bilinear). */
export function warp(src: Uint8ClampedArray, w: number, h: number, v: number, hz: number): Uint8ClampedArray {
  const m = squareToQuad(keystoneQuad(v, hz)), out = new Uint8ClampedArray(src.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [sx, sy] = mapPoint(m, (x + 0.5) / w, (y + 0.5) / h);
    const fx = Math.min(w - 1, Math.max(0, sx * w - 0.5)), fy = Math.min(h - 1, Math.max(0, sy * h - 0.5));
    const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1), ax = fx - x0, ay = fy - y0;
    const o = (y * w + x) * 4;
    for (let c = 0; c < 4; c++) {
      const top = src[(y0 * w + x0) * 4 + c] * (1 - ax) + src[(y0 * w + x1) * 4 + c] * ax;
      const bot = src[(y1 * w + x0) * 4 + c] * (1 - ax) + src[(y1 * w + x1) * 4 + c] * ax;
      out[o + c] = top * (1 - ay) + bot * ay;
    }
  }
  return out;
}
