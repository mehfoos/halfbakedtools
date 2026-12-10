// Make it look scanned: the rules (pure, tested in Node). The browser side, which draws each page with PDF.js and
// runs these rules on its pixels, is scanui.ts.
//
// How it works (DECISIONS.md, 2026-12-10): each page is drawn as a picture at the chosen detail, turned by a small
// angle and shifted a little, as a sheet laid on scanner glass would be; then its pixels are changed: a slight
// blur, paper that is not quite white and ink that is not quite black, darker or lighter print, uneven light near
// one edge, grain and dust specks; for black and white, every pixel is then made pure black or pure white. The
// saved file holds only these pictures, one per page, at each page's original size. Every random choice comes from
// a seed, so the preview is exactly the saved page, and "New random look" just changes the seed.
import { PDFDocument } from "@cantoo/pdf-lib";

export type ScanColour = "colour" | "grey" | "bw";
/** The border round the sheet: none; a grey line where the sheet's edge casts a shadow on a closed white lid;
 *  or dark, as with the lid open or a document feeder with a black backing. */
export type ScanEdge = "none" | "grey" | "dark";
/** The gap between the sheet and the edge of the scan, on each side, as a share of the page's shorter side
 *  (about 1.3 mm on A4). Scanner makers describe such borders as thin lines of about 1 mm. */
export const EDGE_GAP = 0.006;
export type ScanOptions = {
  strength: number;   // 0 to 100: how worn the copy looks (grain, blur, specks, uneven light, greyer paper)
  colour: ScanColour;
  darkness: number;   // -50 (lighter print) to 50 (darker print); 0 leaves the print as it is
  tilt: number;       // the largest tilt, in degrees (0 to 5)
  edge: ScanEdge;     // a dark border where the scanner shows around the sheet
  vary: boolean;      // each page gets its own tilt, shift and uneven light; otherwise every page gets the same
  dpi: number;        // dots per inch of the pictures
  seed: number;       // fixes every random choice
};
export const SCAN_DEFAULTS: ScanOptions = { strength: 40, colour: "grey", darkness: 0, tilt: 1, edge: "grey", vary: true, dpi: 150, seed: 1 };
export const SCAN_DPIS = [100, 150, 200, 300] as const;
export const TILT_MAX = 5;

const clamp = (x: number, lo: number, hi: number, fallback: number) => (Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : fallback);
/** Options with every value in range (a settings file or a typed box can hold anything). */
export function scanOptions(o: Partial<ScanOptions>): ScanOptions {
  const d = SCAN_DEFAULTS;
  return {
    strength: clamp(Number(o.strength), 0, 100, d.strength),
    colour: o.colour === "colour" || o.colour === "bw" || o.colour === "grey" ? o.colour : d.colour,
    darkness: clamp(Number(o.darkness), -50, 50, d.darkness),
    tilt: clamp(Number(o.tilt), 0, TILT_MAX, d.tilt),
    edge: o.edge === "none" || o.edge === "grey" || o.edge === "dark" ? o.edge : d.edge,
    vary: o.vary ?? d.vary,
    dpi: (SCAN_DPIS as readonly number[]).includes(Number(o.dpi)) ? Number(o.dpi) : d.dpi,
    seed: Number.isInteger(o.seed) ? (o.seed! >>> 0) : d.seed,
  };
}

/** A small, fast generator of numbers in [0, 1) from a 32-bit seed (mulberry32): the same seed, the same numbers. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const mix = (a: number, b: number) => { let h = Math.imul((a >>> 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b >>> 0) + 0x7f4a7c15, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };

/** What happens to one page. Lengths are shares of the page's width or height, so the look is the same at any detail. */
export type PageLook = {
  angle: number;      // degrees, positive turns clockwise
  dx: number; dy: number;   // shift, as shares of the page's width and height
  blur: number;       // 0 to 1: how much of each pixel is replaced by the average of its neighbours
  noise: number;      // spread of the grain, in levels of 255
  specks: number;     // dust specks per square inch
  shade: number;      // 0 to 1: how much darker the edge in shadow is
  side: 0 | 1 | 2 | 3;      // which edge is in shadow: top, right, bottom, left
  paper: number;      // the level white paper comes out at
  ink: number;        // the level black ink comes out at
  gamma: number;      // above 1 darkens the print, below 1 lightens it
  fade: number;       // 0 to 1: how much colour is lost (colour only)
  grain: number;      // seed for the grain and specks
  gap: number;        // the scanner edge: gap between sheet and scan edge, as a share of the shorter side (0: none)
  bed: number;        // the level the scanner shows through the gap: near white (a closed lid) or dark
  waves: number[];    // the sheet edge's unevenness: per side, three (frequency, phase) pairs
};

/**
 * The look of page `index` (counted from 0 in each file). With `vary` off, every page gets page 0's look, apart
 * from the grain, which is never the same twice on a real scanner either. Strength 0 and tilt 0 give a page that
 * changes only in colour (greyscale or black and white) and darkness.
 */
export function pageLook(o: ScanOptions, index: number): PageLook {
  const r = rng(mix(o.seed, o.vary ? index : 0)), s = o.strength / 100;
  const angle = (r() * 2 - 1) * o.tilt || 0;   // || 0: no -0
  const dx = (r() * 2 - 1) * 0.004 * s || 0, dy = (r() * 2 - 1) * 0.004 * s || 0;
  const shade = s * (0.08 + 0.12 * r()), side = Math.floor(r() * 4) as PageLook["side"];
  return {
    angle, dx, dy, shade, side,
    blur: 0.6 * s,
    noise: 18 * s,
    specks: 0.6 * s * s,
    paper: Math.round(255 - 14 * s),
    ink: Math.round(30 * s),
    gamma: 2 ** (o.darkness / 50),
    fade: 0.25 * s,
    grain: mix(o.seed ^ 0x5bd1e995, index),
    gap: o.edge === "none" ? 0 : EDGE_GAP * (0.7 + 0.6 * r()),
    bed: o.edge === "dark" ? Math.round(28 + 30 * r()) : Math.round(255 - 14 * s - 10 - 12 * r()),
    waves: Array.from({ length: 4 * 3 * 2 }, (_, k) => (k % 2 ? r() * 2 * Math.PI : 0.5 + r() * 4)),
  };
}

/** Black and white: pixels darker than this level become black (after the darkness curve, which moves the print). */
export const BW_THRESHOLD = 160;

/**
 * Changes the pixels of a page already drawn turned and shifted (RGBA, `w` x `h`, `pxPerInch` dots per inch), in
 * place. The order is a scanner's: blur (the lens), tone (paper, ink, darkness, faded colour), uneven light, grain,
 * dust; black and white is decided last, so grain makes letter edges ragged, as on a real scan.
 */
export function scanPixels(px: Uint8ClampedArray, w: number, h: number, look: PageLook, colour: ScanColour, pxPerInch: number): void {
  const n = w * h, grey = colour !== "colour";
  // 1. blur: mix each pixel with the average of the 3 x 3 block around it
  if (look.blur > 0 && w > 2 && h > 2) {
    const chans = grey ? 1 : 3, src = new Float32Array(n * chans);
    for (let i = 0; i < n; i++) {
      const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2];
      if (grey) src[i] = 0.299 * r + 0.587 * g + 0.114 * b; else { src[i * 3] = r; src[i * 3 + 1] = g; src[i * 3 + 2] = b; }
    }
    const a = look.blur;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const y0 = y > 0 ? y - 1 : y, y1 = y < h - 1 ? y + 1 : y, x0 = x > 0 ? x - 1 : x, x1 = x < w - 1 ? x + 1 : x, k = (y1 - y0 + 1) * (x1 - x0 + 1);
      for (let c = 0; c < chans; c++) {
        let sum = 0;
        for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) sum += src[(yy * w + xx) * chans + c];
        const v = (1 - a) * src[(y * w + x) * chans + c] + (a * sum) / k, o = (y * w + x) * 4;
        if (grey) { px[o] = px[o + 1] = px[o + 2] = v; } else px[o + c] = v;
      }
    }
  } else if (grey) for (let i = 0; i < n; i++) { const o = i * 4, v = 0.299 * px[o] + 0.587 * px[o + 1] + 0.114 * px[o + 2]; px[o] = px[o + 1] = px[o + 2] = v; }
  // 2. tone: darkness (a curve), then black-to-white squeezed into ink-to-paper; colour fades towards grey a little
  const span = look.paper - look.ink, curve = new Uint8ClampedArray(256);
  for (let v = 0; v < 256; v++) curve[v] = look.ink + span * Math.pow(v / 255, look.gamma);
  // 3. uneven light: darker towards one edge, fading over a tenth of the page
  const across = look.side === 1 || look.side === 3 ? w : h, reach = Math.max(1, across * 0.1);
  const light = new Float32Array(across);
  for (let d = 0; d < across; d++) light[d] = 1 - look.shade * Math.exp(-d / reach);
  const g = rng(look.grain), gauss = () => (g() + g() + g() - 1.5) * 2;   // near-normal, spread about 1
  // the scanner edge: only pixels near the border are measured; the sheet's own edge gets a soft dark rim
  const near = look.gap > 0 ? Math.ceil(look.gap * Math.min(w, h) + Math.abs(Math.sin((look.angle * Math.PI) / 180)) * Math.max(w, h) + Math.abs(look.dx) * w + Math.abs(look.dy) * h + 4 * (pxPerInch / 150) + 4) : -1;
  const rim = 1.6 * (pxPerInch / 150);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 4, d = look.side === 0 ? y : look.side === 2 ? h - 1 - y : look.side === 1 ? w - 1 - x : x;
    let f = light[d];
    const noise = look.noise ? gauss() * look.noise : 0;
    if (near >= 0 && (x < near || y < near || x >= w - near || y >= h - near)) {
      const inside = insideSheet(look, w, h, x, y, pxPerInch);
      if (inside < 0) {   // the scanner itself; a light lid also catches the sheet's shadow just outside its edge
        const v = (look.bed > 128 ? look.bed * (1 - 0.35 * Math.exp(inside / rim)) * f : look.bed) + noise * 0.6;
        px[o] = px[o + 1] = px[o + 2] = v; px[o + 3] = 255; continue;
      }
      f *= 1 - 0.6 * Math.exp(-inside / rim);   // the sheet's edge catches a shadow
    }
    if (grey) { const v = curve[px[o]] * f + noise; px[o] = px[o + 1] = px[o + 2] = v; }
    else {
      let r = curve[px[o]], gg = curve[px[o + 1]], b = curve[px[o + 2]];
      if (look.fade) { const m = 0.299 * r + 0.587 * gg + 0.114 * b; r += (m - r) * look.fade; gg += (m - gg) * look.fade; b += (m - b) * look.fade; }
      px[o] = r * f + noise; px[o + 1] = gg * f + noise; px[o + 2] = b * f * 0.985 + noise;   // paper a touch warm
    }
    px[o + 3] = 255;
  }
  // 4. dust: small dark specks, a dot or two across at 150 dots per inch
  const count = Math.round(look.specks * (w / pxPerInch) * (h / pxPerInch));
  for (let i = 0; i < count; i++) {
    const cx = g() * w, cy = g() * h, rad = (0.4 + g() * 1.1) * (pxPerInch / 150), level = look.ink + g() * 60;
    for (let y = Math.max(0, Math.floor(cy - rad)); y <= Math.min(h - 1, Math.ceil(cy + rad)); y++)
      for (let x = Math.max(0, Math.floor(cx - rad)); x <= Math.min(w - 1, Math.ceil(cx + rad)); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 > rad * rad) continue;
        const o = (y * w + x) * 4; px[o] = Math.min(px[o], level); px[o + 1] = Math.min(px[o + 1], level); px[o + 2] = Math.min(px[o + 2], level);
      }
  }
  // 5. black and white: each pixel pure black or pure white
  if (colour === "bw") {
    const t = BW_THRESHOLD;
    for (let i = 0; i < n; i++) { const o = i * 4, v = px[o] < t ? 0 : 255; px[o] = px[o + 1] = px[o + 2] = v; }
  }
}

/**
 * Where to draw the page on the turned sheet: the transform (canvas order: translate, rotate, translate) that turns
 * the page by `look.angle` about its centre and shifts it, for a `w` x `h` picture. Corners turned off the sheet are
 * cut off; the gaps they leave are filled with white paper (then toned like the rest).
 */
export function placement(look: PageLook, w: number, h: number) {
  const g = look.gap * Math.min(w, h), fit = Math.min((w - 2 * g) / w, (h - 2 * g) / h);   // the sheet shrinks to leave the gap
  return { cx: w / 2 + look.dx * w, cy: h / 2 + look.dy * h, radians: (look.angle * Math.PI) / 180, fit };
}

/**
 * How far the pixel at (x, y) is inside the sheet, in pixels (negative: outside, where the scanner shows). The
 * sheet's edges wobble slightly along their length (three slow waves per side, about a pixel at 150 dots per
 * inch), so the dark border is uneven, as on a real scan.
 */
export function insideSheet(look: PageLook, w: number, h: number, x: number, y: number, pxPerInch: number): number {
  const at = placement(look, w, h), c = Math.cos(at.radians), s = Math.sin(at.radians);
  const ox = x + 0.5 - at.cx, oy = y + 0.5 - at.cy, u = c * ox + s * oy, v = -s * ox + c * oy;   // into the sheet's own frame
  const hw = (w * at.fit) / 2, hh = (h * at.fit) / 2, amp = 0.9 * (pxPerInch / 150);
  const wob = (side: number, along: number, len: number) => {
    let sum = 0;
    for (let k = 0; k < 3; k++) { const f = look.waves[(side * 3 + k) * 2], p = look.waves[(side * 3 + k) * 2 + 1]; sum += Math.sin((along / len) * f * 2 * Math.PI + p); }
    return (amp * sum) / 3 * 1.5;
  };
  return Math.min(hh + v + wob(0, u, hw), hw - u + wob(1, v, hh), hh - v + wob(2, u, hw), hw + u + wob(3, v, hh));
}

/** A rebuilt page: a JPEG or PNG picture shown at `width` x `height` points. */
export type ScannedPage = { image: Uint8Array; png: boolean; width: number; height: number };

/** A new PDF holding only the pictures, one per page, each filling a page of its original size. */
export async function scannedPdf(pages: ScannedPage[]): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  for (const p of pages) {
    const img = p.png ? await out.embedPng(p.image) : await out.embedJpg(p.image);
    out.addPage([p.width, p.height]).drawImage(img, { x: 0, y: 0, width: p.width, height: p.height });
  }
  return out.save();
}
