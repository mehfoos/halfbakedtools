// Print sheets: how many photos fit on a sheet of paper, and where. Pure functions. Method: ../pages/methods.astro.

export interface Paper { id: string; label: string; wMm: number; hMm: number }

// Inch sizes are converted at exactly 25.4 mm per inch. ISO sizes from ISO 216; Letter is 8.5 x 11 inches.
export const PAPERS: Paper[] = [
  { id: "3.5x5in", label: "3.5 × 5 in", wMm: 88.9, hMm: 127 },
  { id: "4x6in", label: "4 × 6 in", wMm: 101.6, hMm: 152.4 },
  { id: "5x7in", label: "5 × 7 in", wMm: 127, hMm: 177.8 },
  { id: "10x15cm", label: "10 × 15 cm", wMm: 100, hMm: 150 },
  { id: "13x18cm", label: "13 × 18 cm", wMm: 130, hMm: 180 },
  { id: "a4", label: "A4", wMm: 210, hMm: 297 },
  { id: "letter", label: "US Letter", wMm: 215.9, hMm: 279.4 },
];

export interface Sheet { wMm: number; hMm: number; cols: number; rows: number; spots: { x: number; y: number }[] }

/** Photos in a grid, upright, `gap` apart, at least `margin` from the paper's edge, the grid centred. Tries the paper both ways round and keeps whichever fits more (portrait on a tie). */
export function layoutSheet(paper: Paper, photo: { w: number; h: number }, gap: number, margin: number, limit = Infinity): Sheet {
  const fit = (W: number, H: number) => {
    const cols = Math.max(0, Math.floor((W - 2 * margin + gap) / (photo.w + gap) + 1e-9));
    const rows = Math.max(0, Math.floor((H - 2 * margin + gap) / (photo.h + gap) + 1e-9));
    return { W, H, cols, rows };
  };
  const a = fit(paper.wMm, paper.hMm), b = fit(paper.hMm, paper.wMm);
  const g = b.cols * b.rows > a.cols * a.rows ? b : a;
  const n = Math.min(g.cols * g.rows, Math.max(0, Math.floor(limit)));
  const usedW = g.cols * photo.w + (g.cols - 1) * gap, usedH = g.rows * photo.h + (g.rows - 1) * gap;
  const x0 = (g.W - usedW) / 2, y0 = (g.H - usedH) / 2, spots: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / g.cols), c = i % g.cols;
    spots.push({ x: x0 + c * (photo.w + gap), y: y0 + r * (photo.h + gap) });
  }
  return { wMm: g.W, hMm: g.H, cols: g.cols, rows: g.rows, spots };
}

/** Pixels for a length in millimetres at a given dots per inch. */
export const mmToPx = (mm: number, dpi: number) => Math.round((mm / 25.4) * dpi);
