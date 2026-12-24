// Shapes as small calculators: give the sizes, get the moment of inertia or the properties of a cross-section.
// The formulas are in this tool's formula language. Pure data and functions; shapes-ui.ts puts them on a page.
import { evaluate, parseExpr } from "../expr.ts";

export type Size = { s: string; name: string; mass?: true };
export type Result = { kind: "inertia" | "area" | "second-moment" | "polar" | "section-modulus"; name: string; f: string; show?: string }; // show: a shorter way to write the formula
export type Shape = {
  id: string; name: string; axis?: string; sizes: Size[]; results: Result[];
  larger?: [string, string][]; // pairs of sizes of which the first must be the larger
  ref: string; where: string; note?: string; art: string; // the drawing: SVG inside a box of 160 by 120
};
export type ShapeGroup = { id: "bodies" | "sections"; title: string; plain: string; shapes: Shape[] };

const M: Size = { s: "M", name: "mass", mass: true }, R: Size = { s: "R", name: "radius" }, L: Size = { s: "L", name: "length" };
const fig = "Section 10.4, the figure of rotational inertias of simple shapes";
const inertia = (f: string): Result[] => [{ kind: "inertia", name: "Moment of inertia", f }];
const statics = "Chapter 7, “Properties of Common Shapes”, and Chapter 10, “Moments of Inertia Table”";
const composite = "Chapter 10, “Composite Area Method”, applied here to the shapes of its table";

/** Results of a section that is the same on both sides of its two axes: height h and width w are written as formulas of the sizes. */
const over = (I: string, whole: string): string => (whole.startsWith("2*") ? `${I}/${whole.slice(2)}` : `2*${I}/${whole}`);
const section = (area: string, ix: string, iy: string, h: string, w: string, polar?: string): Result[] => [
  { kind: "area", name: "Area", f: area },
  { kind: "second-moment", name: "Second moment of area about the level axis x", f: ix },
  { kind: "second-moment", name: "Second moment of area about the upright axis y", f: iy },
  { kind: "section-modulus", name: "Section modulus about x", f: `(${ix})/((${h})/2)`, show: over("I_x", h) },
  { kind: "section-modulus", name: "Section modulus about y", f: `(${iy})/((${w})/2)`, show: over("I_y", w) },
  ...(polar ? [{ kind: "polar" as const, name: "Polar second moment of area", f: polar }] : []),
];

// ---------- drawings ----------
const t = (x: number, y: number, s: string): string => `<text x="${x}" y="${y}">${s}</text>`;
const line = (d: string, cls = "sh-size"): string => `<path class="${cls}" d="${d}"/>`;
const axis = (x1: number, y1: number, x2: number, y2: number): string => `<path class="sh-axis" d="M${x1} ${y1}L${x2} ${y2}"/>`;
const upright = axis(80, 6, 80, 114);
const cross = axis(14, 60, 146, 60) + upright + t(149, 57, "x") + t(84, 12, "y");
const disc = (h: number, inner = ""): string => `<path class="sh-body" d="M35 ${60 - h}v${2 * h}a45 14 0 0 0 90 0v${-2 * h}"/><ellipse class="sh-body" cx="80" cy="${60 - h}" rx="45" ry="14"/>${inner}`;

export const SHAPES: ShapeGroup[] = [
  {
    id: "bodies", title: "Moments of inertia of bodies", plain: "How hard a body is to set turning about an axis, from its mass and its sizes.",
    shapes: [
      { id: "hoop", name: "Thin ring (hoop)", axis: "through its middle, at right angles to the ring", sizes: [M, R], results: inertia("M*R^2"), ref: "openstax-up1", where: fig,
        art: `<ellipse class="sh-line" cx="80" cy="60" rx="48" ry="17"/>${upright}${line("M80 60h48")}${t(100, 54, "R")}` },
      { id: "disc", name: "Solid cylinder or disc", axis: "along its own axis", sizes: [M, R], results: inertia("M*R^2/2"), ref: "openstax-up1", where: fig,
        art: `${disc(18)}${upright}${line("M80 42h45")}${t(98, 37, "R")}` },
      { id: "ring-cylinder", name: "Hollow cylinder with a thick wall", axis: "along its own axis", sizes: [M, { s: "R_1", name: "inner radius" }, { s: "R_2", name: "outer radius" }], larger: [["R_2", "R_1"]],
        results: inertia("M*(R_1^2 + R_2^2)/2"), ref: "openstax-up1", where: fig,
        art: `${disc(18, `<ellipse class="sh-hole" cx="80" cy="42" rx="25" ry="8"/>`)}${upright}${line("M80 42h-25")}${line("M80 42l40 -6")}${t(58, 38, "R₁")}${t(112, 28, "R₂")}` },
      { id: "cylinder-across", name: "Solid cylinder, turned end over end", axis: "through its middle, at right angles to its length", sizes: [M, R, L], results: inertia("M*R^2/4 + M*L^2/12"), ref: "openstax-up1", where: fig,
        art: `<path class="sh-body" d="M28 42h104a7 18 0 0 1 0 36h-104"/><ellipse class="sh-body" cx="28" cy="60" rx="7" ry="18"/>${upright}${line("M28 90h104M28 86v8M132 86v8")}${t(100, 103, "L")}${line("M28 60v-18")}${t(8, 54, "R")}` },
      { id: "rod-middle", name: "Thin rod, about its middle", axis: "through its middle, at right angles to the rod", sizes: [M, L], results: inertia("M*L^2/12"), ref: "openstax-up1", where: fig,
        art: `<rect class="sh-body" x="20" y="56" width="120" height="8" rx="3"/>${upright}${line("M20 80h120M20 76v8M140 76v8")}${t(108, 95, "L")}` },
      { id: "rod-end", name: "Thin rod, about one end", axis: "through one end, at right angles to the rod", sizes: [M, L], results: inertia("M*L^2/3"), ref: "openstax-up1", where: fig,
        art: `<rect class="sh-body" x="24" y="56" width="120" height="8" rx="3"/>${axis(24, 6, 24, 114)}${line("M24 80h120M144 76v8")}${t(82, 95, "L")}` },
      { id: "sphere", name: "Solid ball", axis: "through its centre", sizes: [M, R], results: inertia("2*M*R^2/5"), ref: "openstax-up1", where: fig,
        art: `<circle class="sh-body" cx="80" cy="60" r="42"/><path class="sh-thin" d="M38 60a42 12 0 0 0 84 0"/>${upright}${line("M80 60h42")}${t(98, 54, "R")}` },
      { id: "shell", name: "Thin hollow ball", axis: "through its centre", sizes: [M, R], results: inertia("2*M*R^2/3"), ref: "openstax-up1", where: fig,
        art: `<circle class="sh-line" cx="80" cy="60" r="42"/><path class="sh-thin" d="M38 60a42 12 0 0 0 84 0a42 12 0 0 0 -84 0"/>${upright}${line("M80 60h42")}${t(98, 54, "R")}` },
      { id: "hoop-diameter", name: "Thin ring, turned about a diameter", axis: "along any diameter of the ring", sizes: [M, R], results: inertia("M*R^2/2"), ref: "openstax-up1", where: fig,
        art: `<circle class="sh-line" cx="80" cy="60" r="42"/>${upright}${line("M80 60h42")}${t(98, 54, "R")}` },
      { id: "slab", name: "Flat plate or block", axis: "through its middle, at right angles to the sides a and b", sizes: [M, { s: "a", name: "one side" }, { s: "b", name: "the other side" }], results: inertia("M*(a^2 + b^2)/12"), ref: "openstax-up1", where: fig,
        art: `<path class="sh-body" d="M20 66l36 -22h84l-36 22zM20 66v10h84v-10M104 76l36 -22v-10"/>${axis(80, 6, 80, 55)}${axis(80, 78, 80, 114)}${t(58, 92, "a")}${t(128, 76, "b")}` },
    ],
  },
  {
    id: "sections", title: "Properties of cross-sections", plain: "Area, second moment of area and section modulus of the end face of a beam or shaft. The axes x and y go through the centroid, the balance point of the face.",
    shapes: [
      { id: "rectangle", name: "Rectangle", sizes: [{ s: "b", name: "width" }, { s: "h", name: "height" }], results: section("b*h", "b*h^3/12", "b^3*h/12", "h", "b"), ref: "baker-statics", where: statics,
        art: `<rect class="sh-body" x="48" y="22" width="64" height="76"/>${cross}${t(94, 112, "b")}${t(116, 40, "h")}` },
      { id: "circle", name: "Circle", sizes: [{ s: "r", name: "radius" }], results: section("pi*r^2", "pi*r^4/4", "pi*r^4/4", "2*r", "2*r", "pi*r^4/2"), ref: "baker-statics", where: statics, note: "The polar second moment is the sum of the other two.",
        art: `<circle class="sh-body" cx="80" cy="60" r="40"/>${cross}${line("M80 60l28 -28")}${t(97, 52, "r")}` },
      { id: "tube", name: "Round tube", sizes: [{ s: "r_o", name: "outer radius" }, { s: "r_i", name: "inner radius" }], larger: [["r_o", "r_i"]],
        results: section("pi*(r_o^2 - r_i^2)", "pi*(r_o^4 - r_i^4)/4", "pi*(r_o^4 - r_i^4)/4", "2*r_o", "2*r_o", "pi*(r_o^4 - r_i^4)/2"), ref: "baker-statics", where: composite, note: "The outer circle less the inner one.",
        art: `<path class="sh-body" fill-rule="evenodd" d="M40 60a40 40 0 1 0 80 0a40 40 0 1 0 -80 0M55 60a25 25 0 1 0 50 0a25 25 0 1 0 -50 0"/>${cross}${line("M80 60l28 -28")}${line("M80 60l-18 -18")}${t(108, 28, "rₒ")}${t(58, 58, "rᵢ")}` },
      { id: "box", name: "Rectangular tube (box)", sizes: [{ s: "B", name: "outer width" }, { s: "H", name: "outer height" }, { s: "b", name: "inner width" }, { s: "h", name: "inner height" }], larger: [["B", "b"], ["H", "h"]],
        results: section("B*H - b*h", "(B*H^3 - b*h^3)/12", "(B^3*H - b^3*h)/12", "H", "B"), ref: "baker-statics", where: composite, note: "The outer rectangle less the inner one, with the same centre.",
        art: `<path class="sh-body" fill-rule="evenodd" d="M44 22h72v76h-72zM56 34h48v52h-48z"/>${cross}${t(94, 112, "B")}${t(120, 40, "H")}${t(88, 82, "b")}${t(92, 50, "h")}` },
      { id: "i-section", name: "I-section", sizes: [{ s: "B", name: "width of the flanges" }, { s: "H", name: "whole height" }, { s: "t_f", name: "thickness of each flange" }, { s: "t_w", name: "thickness of the web" }], larger: [["B", "t_w"], ["H/2", "t_f"]],
        results: section("2*B*t_f + (H - 2*t_f)*t_w", "(B*H^3 - (B - t_w)*(H - 2*t_f)^3)/12", "(2*t_f*B^3 + (H - 2*t_f)*t_w^3)/12", "H", "B"), ref: "baker-statics", where: composite,
        note: "Made of three rectangles, with square inside corners. A rolled steel beam has rounded ones, so its maker's figures are a little larger.",
        art: `<path class="sh-body" d="M44 22h72v13h-30v50h30v13h-72v-13h30v-50h-30z"/>${cross}${t(94, 112, "B")}${t(120, 52, "H")}${t(46, 49, "t_f").replace("t_f", "t<tspan dy=\"3\" font-size=\"9\">f</tspan>")}${t(90, 78, "t_w").replace("t_w", "t<tspan dy=\"3\" font-size=\"9\">w</tspan>")}` },
      { id: "triangle", name: "Right-angled triangle", sizes: [{ s: "b", name: "base" }, { s: "h", name: "height" }],
        results: [{ kind: "area", name: "Area", f: "b*h/2" }, { kind: "second-moment", name: "Second moment of area about the level axis x", f: "b*h^3/36" }, { kind: "second-moment", name: "Second moment of area about the upright axis y", f: "b^3*h/36" }], ref: "baker-statics", where: statics,
        note: "The centroid is a third of the height above the base and a third of the base from the upright side.",
        art: `<path class="sh-body" d="M50 96v-76l84 76z"/>${axis(30, 71, 146, 71)}${axis(78, 10, 78, 112)}${t(149, 68, "x")}${t(82, 16, "y")}${t(110, 110, "b")}${t(38, 46, "h")}` },
      { id: "semicircle", name: "Half circle", sizes: [{ s: "r", name: "radius" }],
        results: [{ kind: "area", name: "Area", f: "pi*r^2/2" }, { kind: "second-moment", name: "Second moment of area about the level axis x", f: "(pi/8 - 8/(9*pi))*r^4" }, { kind: "second-moment", name: "Second moment of area about the upright axis y", f: "pi*r^4/8" }], ref: "baker-statics", where: statics,
        note: "The centroid is 4r/(3π) above the flat side.",
        art: `<path class="sh-body" d="M34 90a46 46 0 0 1 92 0z"/>${axis(14, 70, 146, 70)}${upright}${t(149, 67, "x")}${t(84, 12, "y")}${line("M80 90h46")}${t(102, 104, "r")}` },
      { id: "quarter-circle", name: "Quarter circle", sizes: [{ s: "r", name: "radius" }],
        results: [{ kind: "area", name: "Area", f: "pi*r^2/4" }, { kind: "second-moment", name: "Second moment of area about the level axis x", f: "(pi/8 - 8/(9*pi))*r^4/2" }, { kind: "second-moment", name: "Second moment of area about the upright axis y", f: "(pi/8 - 8/(9*pi))*r^4/2" }], ref: "baker-statics", where: statics,
        note: "The centroid is 4r/(3π) from each straight side.",
        art: `<path class="sh-body" d="M44 98v-76a76 76 0 0 1 76 76z"/>${axis(24, 66, 146, 66)}${axis(76, 8, 76, 112)}${t(149, 63, "x")}${t(80, 14, "y")}${t(104, 112, "r")}` },
    ],
  },
];

/** What is wrong with the sizes, or "" if nothing is. */
export function problem(s: Shape, v: Record<string, number>): string {
  for (const z of s.sizes) if (!(v[z.s] > 0)) return `The ${z.name} must be a number above 0.`;
  const nameOf = (x: string): string => (x.endsWith("/2") ? `half the ${s.sizes.find((z) => z.s === x.slice(0, -2))!.name}` : `the ${s.sizes.find((z) => z.s === x)!.name}`);
  for (const [big, small] of s.larger ?? []) if (!(evaluate(parseExpr(big), v) > v[small])) return `${nameOf(big)[0].toUpperCase()}${nameOf(big).slice(1)} must be larger than ${nameOf(small)}.`;
  return "";
}
/** Each result in SI units, from sizes in SI units. */
export const work = (s: Shape, v: Record<string, number>): number[] => s.results.map((r) => evaluate(parseExpr(r.f), v));
export const UNIT = { inertia: "kg*m^2", area: "m^2", "second-moment": "m^4", polar: "m^4", "section-modulus": "m^3" } as const;
export const SECTION_UNIT = { area: 2, "second-moment": 4, polar: 4, "section-modulus": 3 } as const;
/** The shapes that can give the result a calculator asks for ("shape:second-moment"). */
export const shapesFor = (use: string): Shape[] => { const kind = use.replace("shape:", ""); return SHAPES.flatMap((g) => g.shapes).filter((s) => s.results.some((r) => r.kind === kind)); };
