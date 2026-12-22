// Simplified front and back body outlines with the planner's 15 muscle groups shaded by how an exercise
// counts them: direct (solid), indirect, half a set (hatched), steadied and not counted (dashed outline).
// Pure: returns SVG markup. Shapes are approximate, drawn by this site; positions checked against the figures in
// OpenStax Anatomy and Physiology 2e, ch. 11 (VERIFICATION.md, 22 Dec 2026), not traced from them.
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

const DELT_SIDE = path("M28.5 33 C24.6 33.4 22.9 37 22.7 41 C22.5 46 23.4 51 25 54 C26 48 26.4 40 28.5 33 Z");
const SHAPES: Record<View, Shape[]> = {
  front: [
    { m: "sideDelts", d: DELT_SIDE },
    { m: "frontDelts", d: path("M29.5 33.4 C32 33.5 34.4 34 36.4 34.8 C35.4 40 33 45 29.6 49 C28.2 51 27 52.5 26 54 C26.6 47 27.3 40 29.5 33.4 Z") },
    { m: "chest", d: path("M49 37 C45 35.4 41 34.9 37.6 35.1 C36.6 40 34.5 44 31.6 47.6 C34 49 35.4 53 41 54.4 C45 55 48 54 49 52 Z") },
    { m: "biceps", d: ell(25.5, 62, 3.4, 8.8, 8) },
    { m: "forearms", d: path("M23.8 74 C26.6 75 26.7 81 24.8 86 C23.6 90 22 94 20.6 97 C19.3 94 18.5 89 18.8 84 C19.1 79 20.5 74.5 23.8 74 Z") },
    { m: "abs", d: path("M44 57 H56 Q57 74 56 88 Q54.5 98 52 104 Q50 105 48 104 Q45.5 98 44 88 Q43 74 44 57 Z"), mid: true },
    { m: "abs", d: path("M42.6 59 Q41.7 74 42.8 88 L43.8 95 Q40 94 37.8 90.5 L35.2 62 Q38.5 61.5 42.6 59 Z") },
    { m: "quads", d: path("M37 110 C39 107.8 42 108.2 43.5 112 C46 120 47.4 131 47 140 C46.6 145 44.5 148 42.6 147.4 C41 145.8 40 145.8 38.8 146.2 C36 145 34.9 138 35 130 C35 122 35.8 115 37 110 Z") },
  ],
  back: [
    { m: "lats", d: path("M32.2 47.5 C35 50 40 52.3 43.4 52.8 Q45 60 47 66.5 L45.3 72 C43.2 79 41.2 85 39.4 88 C37.5 84 35.6 72 35 61 C34.5 56 33.5 51 32.2 47.5 Z") },
    { m: "upperBack", d: path("M47.2 25 H52.8 C53.5 30 57 33.4 64 34.7 C61 39.5 59 43 57.5 47 Q54.5 58 50 69 Q45.5 58 42.5 47 C41 43 39 39.5 36 34.7 C43 33.4 46.5 30 47.2 25 Z"), mid: true },
    { m: "sideDelts", d: DELT_SIDE },
    { m: "rearDelts", d: path("M29.5 33.4 C31.8 33.4 33.6 33.9 35 34.8 C36.2 37 37.2 38.7 38.2 40.6 C35 43 32 46 29.6 49 C28.2 51 27 52.5 26 54 C26.6 47 27.3 40 29.5 33.4 Z") },
    { m: "lowerBack", d: path("M46.7 71 H53.3 Q56 82 55.4 94.5 Q50 101 44.6 94.5 Q44 82 46.7 71 Z"), mid: true },
    { m: "triceps", d: ell(25.8, 60, 3.6, 8.6, 8) },
    { m: "glutes", d: ell(43, 105.8, 6.9, 8.7) },
    { m: "hamstrings", d: ell(41.7, 132, 5.8, 16, 2) },
    { m: "calves", d: ell(40.5, 164, 4.4, 11.5) },
  ],
};

/** The muscle groups drawn in each view (only the side deltoids appear in both). */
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
