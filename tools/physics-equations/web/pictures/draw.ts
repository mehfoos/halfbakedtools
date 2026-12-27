// What the drawings are made of. Each drawing comes from its equation, as SVG, by draw(t): the page holds the frame at `still`
// seconds, and pictures-play.ts draws the others when the reader presses Play. No drawing is copied from a source.
export type Picture = { entries: string[]; title: string; alt: string; caption: string; sources?: { ref: string; where: string }[]; w: number; h: number; still: number; loop?: number; draw: (t: number) => string };

export const n = (x: number): string => String(Math.round(x * 10) / 10);
export const line = (x1: number, y1: number, x2: number, y2: number, cls: string): string => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" class="${cls}"/>`;
export const path = (pts: [number, number][], cls: string): string => `<path d="M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}" class="${cls}"/>`;
export const dot = (x: number, y: number, r: number, cls: string): string => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" class="${cls}"/>`;
export const text = (x: number, y: number, s: string, anchor = "middle", cls = ""): string => `<text x="${n(x)}" y="${n(y)}" text-anchor="${anchor}"${cls ? ` class="${cls}"` : ""}>${s}</text>`;
/** A symbol: italic (Greek stays upright, because the italic theta of the site's font is a different shape), with an upright subscript. */
export const sym = (s: string, sub = ""): string => `<tspan class="${/[α-ω]/.test(s) ? "pp-g" : "pp-i"}">${s}</tspan>${sub ? `<tspan dy="3" font-size="0.75em">${sub}</tspan><tspan dy="-3">&#8203;</tspan>` : ""}`;
export const range = (a: number, b: number, k: number): number[] => Array.from({ length: k + 1 }, (_, i) => a + ((b - a) * i) / k);
export function arrow(x1: number, y1: number, x2: number, y2: number, cls: string, head = 9): string {
  const a = Math.atan2(y2 - y1, x2 - x1), p = (da: number): string => `${n(x2 - head * Math.cos(a + da))},${n(y2 - head * Math.sin(a + da))}`;
  return line(x1, y1, x2 - head * 0.8 * Math.cos(a), y2 - head * 0.8 * Math.sin(a), cls) + `<polygon points="${n(x2)},${n(y2)} ${p(0.4)} ${p(-0.4)}" class="${cls} pp-head"/>`;
}
/** Arc of radius r about (x, y) between two directions, in radians, anticlockwise from the right. */
export const arc = (x: number, y: number, r: number, a: number, b: number, cls: string): string => path(range(a, b, 24).map((u) => [x + r * Math.cos(u), y - r * Math.sin(u)]), cls);
export const DEG = Math.PI / 180;
export const area = (pts: [number, number][], cls = "pp-area"): string => `<polygon points="${pts.map(([x, y]) => `${n(x)},${n(y)}`).join(" ")}" class="${cls}"/>`;
export const box = (x: number, y: number, w: number, h: number, cls = "pp-block"): string => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${cls === "pp-block" ? 3 : 0}" class="${cls}"/>`;
/** An arrow with its label just past the head, or nothing when it is too short to see. */
export function vector(x: number, y: number, dx: number, dy: number, cls: string, label = "", gap = 11): string {
  const L = Math.hypot(dx, dy);
  if (L < 3) return "";
  return arrow(x, y, x + dx, y + dy, cls, Math.min(9, L * 0.6)) + (label ? text(x + dx * (1 + gap / L), y + dy * (1 + gap / L) + 5, label, "middle", "pp-on") : "");
}
/** Axes of a small graph, with the origin at (x, y). */
export const axes = (x: number, y: number, w: number, h: number, across: string, up: string): string =>
  arrow(x, y, x + w, y, "pp-thin", 7) + arrow(x, y, x, y - h, "pp-thin", 7) + text(x + w - 4, y + 17, across) + text(x - 6, y - h + 8, up, "end");
/** A length marked between two ends. */
export function span(x1: number, y1: number, x2: number, y2: number, label: string, side = 1): string {
  const L = Math.hypot(x2 - x1, y2 - y1), a = ((y1 - y2) / L) * side, b = ((x2 - x1) / L) * side;
  const end = (x: number, y: number): string => line(x - a * 5, y - b * 5, x + a * 5, y + b * 5, "pp-line");
  return line(x1, y1, x2, y2, "pp-line") + end(x1, y1) + end(x2, y2) + text((x1 + x2) / 2 + a * 16, (y1 + y2) / 2 + b * 14 + 5, label, "middle", "pp-on");
}
/** A trolley standing on y, with its left end at x. */
export const trolley = (x: number, y: number, w: number, label = ""): string => box(x, y - 34, w, 26) + dot(x + 10, y - 5, 5, "pp-wheel") + dot(x + w - 10, y - 5, 5, "pp-wheel") + (label ? text(x + w / 2, y - 16, label) : "");
/** A spring lying between two points on one level. */
export const coil = (x1: number, x2: number, y: number, turns = 8, r = 9): string => path([[x1, y], [x1 + 6, y], ...range(0, turns * 2, turns * 2).slice(1, -1).map((i): [number, number] => [x1 + 6 + ((x2 - x1 - 12) * i) / (turns * 2), y + (i % 2 ? r : -r)]), [x2 - 6, y], [x2, y]], "pp-line");
