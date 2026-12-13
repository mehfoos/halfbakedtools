// Background replacement and tone changes on RGBA pixels. Pure functions. Method: ../pages/methods.astro.

export interface Tone { brightness: number; contrast: number; saturation: number }  // each -100 to 100, 0 = unchanged
export const NO_TONE: Tone = { brightness: 0, contrast: 0, saturation: 0 };

/** Brightness adds up to ±25% of full scale; contrast scales distance from mid-grey by (1 + c/100); saturation scales distance from the pixel's own grey (Rec. 709 luma weights) by (1 + s/100). */
export function applyTone(px: Uint8ClampedArray, t: Tone): void {
  if (!t.brightness && !t.contrast && !t.saturation) return;
  const b = (t.brightness / 100) * 63.75, c = 1 + t.contrast / 100, s = 1 + t.saturation / 100;
  for (let i = 0; i < px.length; i += 4) {
    let r = px[i], g = px[i + 1], bl = px[i + 2];
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * bl;
    r = y + (r - y) * s; g = y + (g - y) * s; bl = y + (bl - y) * s;
    px[i] = (r - 127.5) * c + 127.5 + b; px[i + 1] = (g - 127.5) * c + 127.5 + b; px[i + 2] = (bl - 127.5) * c + 127.5 + b;
  }
}

/** Box-blurs a 0..1 mask in place with radius `r` (two passes, rows then columns), to soften its edge. */
export function softenMask(m: Float32Array, w: number, h: number, r: number): void {
  if (r < 1) return;
  const tmp = new Float32Array(m.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0, n = 0;
    for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) { s += m[y * w + k]; n++; }
    tmp[y * w + x] = s / n;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0, n = 0;
    for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) { s += tmp[k * w + x]; n++; }
    m[y * w + x] = s / n;
  }
}

/** Sharpens a soft outline: values up to `lo` become 0, from `hi` become 1, smooth (smoothstep) between. */
export function hardenMask(m: Float32Array, lo: number, hi: number): void {
  for (let i = 0; i < m.length; i++) {
    const t = Math.min(1, Math.max(0, (m[i] - lo) / (hi - lo)));
    m[i] = t * t * (3 - 2 * t);
  }
}

/** Replaces the background: each pixel becomes person × mask + colour × (1 − mask). */
export function replaceBackground(px: Uint8ClampedArray, mask: Float32Array, rgb: [number, number, number]): void {
  for (let i = 0, j = 0; i < px.length; i += 4, j++) {
    const a = Math.min(1, Math.max(0, mask[j]));
    px[i] = px[i] * a + rgb[0] * (1 - a); px[i + 1] = px[i + 1] * a + rgb[1] * (1 - a); px[i + 2] = px[i + 2] * a + rgb[2] * (1 - a);
    px[i + 3] = 255;
  }
}

export const hexToRgb = (hex: string): [number, number, number] => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) throw new Error(`not a colour: ${hex}`);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
