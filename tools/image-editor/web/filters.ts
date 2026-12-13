// Ready-made looks ("Filters"). Each is this tool's own combination of the sliders and look tools, not a copy of any
// app's filter. Choosing one replaces the sliders and looks (crop, drawing, text and frame stay); you can then
// change any slider. The methods page lists every setting.
import { NO_ADJUST, LUMA, type Adjust } from "./adjust.ts";
import { NO_LOOK, type Look, type Lut } from "./look.ts";

/** Sepia as a 2 x 2 x 2 colour table: each corner goes to its brightness, tinted from near-black brown to cream. */
export function sepiaLut(): Lut {
  const data = new Float32Array(8 * 3);
  for (let b = 0; b < 2; b++) for (let g = 0; g < 2; g++) for (let r = 0; r < 2; r++) {
    const v = LUMA[0] * r + LUMA[1] * g + LUMA[2] * b, i = ((b * 2 + g) * 2 + r) * 3;
    data[i] = 0.08 + 0.92 * v; data[i + 1] = 0.04 + 0.86 * v; data[i + 2] = 0.72 * v;
  }
  return { name: "Sepia", size: 2, data };
}

export type Filter = { id: string; label: string; adj: Partial<Adjust>; look: Partial<Look> };

export const FILTERS: Filter[] = [
  { id: "none", label: "Original", adj: {}, look: {} },
  { id: "vivid", label: "Vivid", adj: { contrast: 15, saturation: 25, vibrance: 20 }, look: {} },
  { id: "warm", label: "Warm", adj: { warmth: 35, vibrance: 10 }, look: {} },
  { id: "cool", label: "Cool", adj: { warmth: -35, tint: -5 }, look: {} },
  { id: "fade", label: "Fade", adj: { saturation: -20 }, look: { curve: [[0, 0.12], [1, 0.92]] } },
  { id: "matte", label: "Matte", adj: { contrast: -10 }, look: { curve: [[0, 0.08], [0.25, 0.25], [0.75, 0.78], [1, 0.95]] } },
  { id: "detail", label: "Detail", adj: { shadows: 40, highlights: -40 }, look: { structure: 70 } },
  { id: "drama", label: "Drama", adj: { contrast: 20, saturation: -15, vignette: 20 }, look: { structure: 60 } },
  { id: "film", label: "Film", adj: { contrast: 10 }, look: { curve: [[0, 0.05], [1, 0.97]], grain: 35 } },
  { id: "vintage", label: "Vintage", adj: { warmth: 25, saturation: -25, vignette: 25 }, look: { curve: [[0, 0.1], [1, 0.93]], grain: 25 } },
  { id: "mono", label: "Black and white", adj: {}, look: { bw: "neutral" } },
  { id: "noir", label: "Noir", adj: { contrast: 40, vignette: 30 }, look: { bw: "red" } },
  { id: "sepia", label: "Sepia", adj: {}, look: { lut: sepiaLut(), lutStrength: 100 } },
];

export function applyFilter(f: Filter): { adj: Adjust; look: Look } {
  return { adj: { ...NO_ADJUST, ...f.adj }, look: { ...NO_LOOK, ...f.look } };
}
