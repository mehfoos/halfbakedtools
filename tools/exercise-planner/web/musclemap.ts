// Simplified front and back body outlines with the planner's 15 muscle groups shaded by how an exercise
// counts them: direct (solid), indirect, half a set (hatched), steadied and not counted (dashed outline).
// Pure: returns SVG markup. Shapes and positions are approximate, drawn by this site (see the methods page).
import type { Exercise, Muscle } from "./catalogue.ts";

export type Level = "direct" | "indirect" | "steadied";
export type View = "front" | "back";

/** How one exercise counts each muscle group. */
export function levelsFor(e: Exercise): Partial<Record<Muscle, Level>> {
  const out: Partial<Record<Muscle, Level>> = {};
  for (const m of e.steadies ?? []) out[m] = "steadied";
  for (const m of e.indirect) out[m] = "indirect";
  for (const m of e.direct) out[m] = "direct";
  return out;
}

// viewBox 0 0 100 200, the figure facing the viewer (front) or facing away (back). Shapes are given for the
// viewer's left side and mirrored, except those on the midline.
type Shape = { m: Muscle; d: string; mid?: true };
const ell = (cx: number, cy: number, rx: number, ry: number, rot = 0) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ""}/>`;
const path = (d: string) => `<path d="${d}"/>`;

const SHAPES: Record<View, Shape[]> = {
  front: [
    { m: "sideDelts", d: ell(25.6, 41, 2.6, 5.2, 8) },
    { m: "frontDelts", d: ell(31, 39.5, 4, 5.2, 10) },
    { m: "chest", d: path("M49 40 C44 39 37 40 35.5 44 C35 49 38 53 44 53.5 C47 53.5 49 52 49 50 Z") },
    { m: "biceps", d: ell(25.4, 56, 3.4, 9, 8) },
    { m: "forearms", d: ell(20.6, 87, 3, 10.5, 9) },
    { m: "abs", d: path("M44 56 H56 Q57 74 55 90 Q50 93 45 90 Q43 74 44 56 Z"), mid: true },
    { m: "quads", d: ell(41.6, 126, 6, 17, 2) },
  ],
  back: [
    { m: "upperBack", d: path("M50 27 L62 36 L57 52 L50 60 L43 52 L38 36 Z"), mid: true },
    { m: "sideDelts", d: ell(25.6, 41, 2.6, 5.2, 8) },
    { m: "rearDelts", d: ell(31, 39.5, 4, 5.2, 10) },
    { m: "lats", d: path("M38 48 L43 55 L46 79 L39 77 Q35 66 34.5 54 Z") },
    { m: "lowerBack", d: path("M45 66 H55 L56 92 Q50 95 44 92 Z"), mid: true },
    { m: "triceps", d: ell(25.4, 56, 3.4, 9, 8) },
    { m: "forearms", d: ell(20.6, 87, 3, 10.5, 9) },
    { m: "glutes", d: ell(43.2, 106, 7, 8) },
    { m: "hamstrings", d: ell(41.6, 132, 5.6, 15, 2) },
    { m: "calves", d: ell(40.4, 164, 4.4, 10.5) },
  ],
};

/** The muscle groups drawn in each view (forearms and side deltoids appear in both). */
export const DRAWN: Record<View, Muscle[]> = {
  front: [...new Set(SHAPES.front.map((s) => s.m))],
  back: [...new Set(SHAPES.back.map((s) => s.m))],
};

const OUTLINE = "#b9b49a", BODY = "#f4f2e6", NONE = "#e2dfcc", INK = "#000080";
const MIRROR = `transform="translate(100 0) scale(-1 1)"`;
// The body silhouette: head, neck, torso and limbs as thick round-ended strokes, the same in both views.
const LIMBS = `<g stroke="${OUTLINE}" stroke-linecap="round" fill="none">`
  + `<path d="M28.5 38 L24 72" stroke-width="12"/><path d="M24 72 L18.5 104" stroke-width="9.5"/>`
  + `<path d="M42.5 104 L41 150" stroke-width="16"/><path d="M41 150 L40.5 186" stroke-width="10.5"/></g>`
  + `<g stroke="${BODY}" stroke-linecap="round" fill="none">`
  + `<path d="M28.5 38 L24 72" stroke-width="10.6"/><path d="M24 72 L18.5 104" stroke-width="8.1"/>`
  + `<path d="M42.5 104 L41 150" stroke-width="14.6"/><path d="M41 150 L40.5 186" stroke-width="9.1"/></g>`;
const BODY_SVG = `<g>${LIMBS}</g><g ${MIRROR}>${LIMBS}</g>`
  + `<path d="M29 34 Q50 29 71 34 Q73 46 66 60 L63 92 Q66 100 65 108 L35 108 Q34 100 37 92 L34 60 Q27 46 29 34 Z" fill="${BODY}" stroke="${OUTLINE}" stroke-width="0.7"/>`
  + `<rect x="45" y="23" width="10" height="9" fill="${BODY}" stroke="${OUTLINE}" stroke-width="0.7"/>`
  + `<circle cx="50" cy="15" r="9.5" fill="${BODY}" stroke="${OUTLINE}" stroke-width="0.7"/>`;

let uid = 0;
const style = (lv: Level | undefined, hatch: string) =>
  lv === "direct" ? `fill="${INK}" stroke="${INK}" stroke-width="0.6"`
  : lv === "indirect" ? `fill="url(#${hatch})" stroke="${INK}" stroke-width="0.8"`
  : lv === "steadied" ? `fill="${NONE}" stroke="${INK}" stroke-width="0.8" stroke-dasharray="1.6 1.2"`
  : `fill="${NONE}" stroke="${OUTLINE}" stroke-width="0.5"`;

/** One view as an SVG string; `label` is the accessible name (plain text, escaped here). */
export function muscleMapSvg(levels: Partial<Record<Muscle, Level>>, view: View, label: string): string {
  const hatch = `mm-hatch-${++uid}`;
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const shapes = SHAPES[view].map((s) => {
    const g = `<g ${style(levels[s.m], hatch)} data-muscle="${s.m}" data-level="${levels[s.m] ?? "none"}">${s.d}</g>`;
    return s.mid ? g : g + `<g ${MIRROR}>${g}</g>`;
  }).join("");
  return `<svg viewBox="0 0 100 200" class="musclemap" role="img" aria-label="${esc(label)}">`
    + `<defs><pattern id="${hatch}" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">`
    + `<rect width="3" height="3" fill="#fff"/><line x1="0" y1="0" x2="0" y2="3" stroke="${INK}" stroke-width="1.3"/></pattern></defs>`
    + BODY_SVG + shapes + `</svg>`;
}

/** A small swatch for the legend, drawn the same way as the map. */
export function swatch(lv: Level | "none"): string {
  const hatch = `mm-hatch-${++uid}`;
  return `<svg viewBox="0 0 14 10" width="20" height="14" aria-hidden="true" class="mm-swatch">`
    + `<defs><pattern id="${hatch}" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">`
    + `<rect width="3" height="3" fill="#fff"/><line x1="0" y1="0" x2="0" y2="3" stroke="${INK}" stroke-width="1.3"/></pattern></defs>`
    + `<rect x="1" y="1" width="12" height="8" rx="2" ${style(lv === "none" ? undefined : lv, hatch)}/></svg>`;
}
