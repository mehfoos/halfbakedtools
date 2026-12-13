// The "Adjust" sliders: pure arithmetic on 8-bit RGBA pixels, no DOM, tested in Node.
// Every formula here is this tool's own choice (no standard defines what "brightness 30" means); the methods page
// prints them. Values are 0-1 inside, each slider runs from -100 to 100 with 0 meaning "unchanged".

export type Adjust = {
  brightness: number; contrast: number; highlights: number; shadows: number; whites: number; blacks: number;
  saturation: number; vibrance: number; warmth: number; tint: number; vignette: number; sharpen: number;
};

export const SLIDERS: { key: keyof Adjust; label: string; min: number; help: string }[] = [
  { key: "brightness", label: "Brightness", min: -100, help: "Lighter or darker midtones; pure black and white stay." },
  { key: "contrast", label: "Contrast", min: -100, help: "Spreads tones away from (or towards) middle grey." },
  { key: "highlights", label: "Highlights", min: -100, help: "Light areas only. Lower to bring back detail in a bright sky." },
  { key: "shadows", label: "Shadows", min: -100, help: "Dark areas only. Raise to see into shadows." },
  { key: "whites", label: "White point", min: -100, help: "Where white starts. Raise to make the lightest tones white." },
  { key: "blacks", label: "Black point", min: -100, help: "Where black starts. Lower to make the darkest tones black." },
  { key: "saturation", label: "Saturation", min: -100, help: "All colours stronger or weaker; -100 is black and white." },
  { key: "vibrance", label: "Vibrance", min: -100, help: "Like saturation, but mostly changes muted colours." },
  { key: "warmth", label: "Warmth", min: -100, help: "Towards orange (warmer) or blue (cooler)." },
  { key: "tint", label: "Tint", min: -100, help: "Towards magenta or green." },
  { key: "vignette", label: "Vignette", min: -100, help: "Darker (or lighter) corners." },
  { key: "sharpen", label: "Sharpen", min: 0, help: "Crisper edges (unsharp mask)." },
];

export const NO_ADJUST: Adjust = { brightness: 0, contrast: 0, highlights: 0, shadows: 0, whites: 0, blacks: 0, saturation: 0, vibrance: 0, warmth: 0, tint: 0, vignette: 0, sharpen: 0 };

export const isNeutral = (a: Adjust) => (Object.keys(NO_ADJUST) as (keyof Adjust)[]).every((k) => !a[k]);

/** Weights of red, green and blue in brightness: the Y row of CSS Color 4's lin_sRGB_to_XYZ matrix (sample code),
 *  as exact fractions. That matrix is for linear light; this tool applies it to the stored (gamma-encoded) values,
 *  an approximation stated on the methods page. */
export const LUMA = [87098 / 409605, 175762 / 245763, 12673 / 175545];

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** One pixel's colour (0-1 each) through the tone and colour steps, in this order:
 *  1 white balance, 2 white and black points, 3 brightness, 4 contrast, 5 highlights and shadows,
 *  6 saturation and vibrance. (Vignette and sharpen depend on position or neighbours: see `applyAdjust`.) */
export function tone(rgb: [number, number, number], a: Adjust): [number, number, number] {
  let [r, g, b] = rgb;
  // 1. White balance: warmth scales red up and blue down by up to 20%; tint scales green down (magenta) or up.
  const w = a.warmth / 100 * 0.2, t = a.tint / 100 * 0.2;
  r *= 1 + w; b *= 1 - w; g *= 1 - t;
  // 2. Levels: input black lo and white hi are stretched to 0 and 1. Each slider moves its end by up to a quarter.
  const lo = -a.blacks / 400, hi = 1 - a.whites / 400;
  const lv = (v: number) => (v - lo) / (hi - lo);
  r = lv(r); g = lv(g); b = lv(b);
  // 3. Brightness: a gamma curve v^(2^(-x)), x from -1 to 1, so 0 and 1 stay put.
  const gamma = Math.pow(2, -a.brightness / 100);
  const br = (v: number) => (v <= 0 ? v : Math.pow(v, gamma));
  r = br(r); g = br(g); b = br(b);
  // 4. Contrast: distance from 0.5 times (1 + c) for c > 0, or (1 + c/2) below (so -100 halves it).
  const k = a.contrast >= 0 ? 1 + a.contrast / 100 : 1 + a.contrast / 200;
  r = 0.5 + (r - 0.5) * k; g = 0.5 + (g - 0.5) * k; b = 0.5 + (b - 0.5) * k;
  // 5. Shadows and highlights: add up to 0.25 to all three, weighted by (1 - L)^2 for shadows and L^2 for
  //    highlights, where L is the pixel's brightness (LUMA) after step 4.
  if (a.shadows || a.highlights) {
    const L = clamp01(LUMA[0] * r + LUMA[1] * g + LUMA[2] * b);
    const d = 0.25 * (a.shadows / 100 * (1 - L) * (1 - L) + a.highlights / 100 * L * L);
    r += d; g += d; b += d;
  }
  r = clamp01(r); g = clamp01(g); b = clamp01(b);
  // 6. Saturation: move each channel away from (or towards) L by (1 + s). Vibrance: the same, scaled by how
  //    muted the pixel is (1 - its saturation, max - min).
  if (a.saturation || a.vibrance) {
    const L = LUMA[0] * r + LUMA[1] * g + LUMA[2] * b;
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    const s = 1 + a.saturation / 100 + a.vibrance / 100 * (1 - sat);
    r = clamp01(L + (r - L) * s); g = clamp01(L + (g - L) * s); b = clamp01(L + (b - L) * s);
  }
  return [r, g, b];
}

/** All sliders applied to an image, returning a new pixel array (alpha unchanged). */
export function applyAdjust(src: Uint8ClampedArray, width: number, height: number, a: Adjust): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src.length);
  const vig = a.vignette / 100, cx = (width - 1) / 2, cy = (height - 1) / 2, rmax = Math.hypot(cx, cy) || 1;
  const toneOn = !isNeutral({ ...a, vignette: 0, sharpen: 0 });
  for (let y = 0, i = 0; y < height; y++) {
    for (let x = 0; x < width; x++, i += 4) {
      let r = src[i] / 255, g = src[i + 1] / 255, b = src[i + 2] / 255;
      if (toneOn) [r, g, b] = tone([r, g, b], a);
      if (vig) {
        // 7. Vignette: multiply by 1 - v * d^2 (darker) or add v * d^2 of the way to white (lighter), where d is the
        //    distance from the centre, 0 at the centre and 1 in the corners. Starts gently, strongest in the corners.
        const d = Math.hypot(x - cx, y - cy) / rmax, f = d * d;
        if (vig > 0) { const m = 1 - vig * f; r *= m; g *= m; b *= m; }
        else { const m = -vig * f; r += (1 - r) * m; g += (1 - g) * m; b += (1 - b) * m; }
      }
      out[i] = r * 255; out[i + 1] = g * 255; out[i + 2] = b * 255; out[i + 3] = src[i + 3];
    }
  }
  return a.sharpen ? sharpen(out, width, height, a.sharpen / 100) : out;
}

/** 8. Sharpen (unsharp mask): v + amount * 1.5 * (v - mean of v and its 8 neighbours). Edges reuse the nearest pixel. */
export function sharpen(src: Uint8ClampedArray, width: number, height: number, amount: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src.length), k = amount * 1.5;
  for (let y = 0; y < height; y++) {
    const ys = [Math.max(0, y - 1), y, Math.min(height - 1, y + 1)];
    for (let x = 0; x < width; x++) {
      const xs = [Math.max(0, x - 1), x, Math.min(width - 1, x + 1)], i = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        for (const yy of ys) for (const xx of xs) sum += src[(yy * width + xx) * 4 + c];
        out[i + c] = src[i + c] + k * (src[i + c] - sum / 9);
      }
      out[i + 3] = src[i + 3];
    }
  }
  return out;
}

/** Warmth and tint (-100 to 100) that make a colour (0-1 each) neutral grey under step 1 of `tone`: red and blue
 *  equal (warmth), then green equal to them (tint). Used by "pick a white or grey spot". Limited to -100..100. */
export function neutralise(r: number, g: number, b: number): { warmth: number; tint: number } {
  const lim = (v: number) => Math.round(Math.max(-100, Math.min(100, v)));
  if (r + b <= 0 || g <= 0) return { warmth: 0, tint: 0 };
  const w = (b - r) / (0.2 * (r + b));                  // r(1 + 0.2w) = b(1 - 0.2w)
  const wc = Math.max(-1, Math.min(1, w)), rb = r * (1 + 0.2 * wc);
  const t = (1 - rb / g) / 0.2;                          // g(1 - 0.2t) = rb
  return { warmth: lim(wc * 100), tint: lim(t * 100) };
}
