// Original drawings for equation pages. Each is drawn from its equation, as SVG, by draw(t): the page holds the frame at
// `still` seconds, and pictures-play.ts draws the others when the reader presses Play. No drawing is copied from a source.
export type Picture = { entries: string[]; title: string; alt: string; caption: string; w: number; h: number; still: number; loop?: number; draw: (t: number) => string };

const n = (x: number): string => String(Math.round(x * 10) / 10);
const line = (x1: number, y1: number, x2: number, y2: number, cls: string): string => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" class="${cls}"/>`;
const path = (pts: [number, number][], cls: string): string => `<path d="M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}" class="${cls}"/>`;
const dot = (x: number, y: number, r: number, cls: string): string => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" class="${cls}"/>`;
const text = (x: number, y: number, s: string, anchor = "middle", cls = ""): string => `<text x="${n(x)}" y="${n(y)}" text-anchor="${anchor}"${cls ? ` class="${cls}"` : ""}>${s}</text>`;
/** A symbol: italic (Greek stays upright, because the italic theta of the site's font is a different shape), with an upright subscript. */
const sym = (s: string, sub = ""): string => `<tspan class="${/[α-ω]/.test(s) ? "pp-g" : "pp-i"}">${s}</tspan>${sub ? `<tspan dy="3" font-size="0.75em">${sub}</tspan><tspan dy="-3">&#8203;</tspan>` : ""}`;
const range = (a: number, b: number, k: number): number[] => Array.from({ length: k + 1 }, (_, i) => a + ((b - a) * i) / k);
function arrow(x1: number, y1: number, x2: number, y2: number, cls: string, head = 9): string {
  const a = Math.atan2(y2 - y1, x2 - x1), p = (da: number): string => `${n(x2 - head * Math.cos(a + da))},${n(y2 - head * Math.sin(a + da))}`;
  return line(x1, y1, x2 - head * 0.8 * Math.cos(a), y2 - head * 0.8 * Math.sin(a), cls) + `<polygon points="${n(x2)},${n(y2)} ${p(0.4)} ${p(-0.4)}" class="${cls} pp-head"/>`;
}
/** Arc of radius r about (x, y) between two directions, in radians, anticlockwise from the right. */
const arc = (x: number, y: number, r: number, a: number, b: number, cls: string): string => path(range(a, b, 24).map((u) => [x + r * Math.cos(u), y - r * Math.sin(u)]), cls);
const DEG = Math.PI / 180;

// ---------- range of a projectile ----------
export const REACH = 300; // v₀²/g in the drawing's own units: the range at 45°
const THROWS = [{ deg: 30, cls: "pp-b pp-dash" }, { deg: 45, cls: "pp-a" }, { deg: 60, cls: "pp-c pp-dots" }];
const FALL = 170; // drawing units of time for each second shown
/** Place of a projectile after s units of time, with v₀ = 1 and g = 1/REACH. It stays where it lands. */
export function thrown(deg: number, s: number): [number, number] {
  const a = deg * DEG, u = Math.min(s, 2 * Math.sin(a) * REACH);
  return [u * Math.cos(a), u * Math.sin(a) - (u * u) / (2 * REACH)];
}
const projectile: Picture = {
  entries: ["projectile-range"], title: "Three throws at the same speed", w: 360, h: 190, still: 1.3, loop: 4,
  alt: "Three curved paths from one launch point. The path at 45 degrees lands furthest away. The flatter one at 30 degrees and the steeper one at 60 degrees land at the same point, nearer.",
  caption: "45° goes furthest. 30° and 60° add up to 90°, so those two land at the same place, the steeper one later. There is no air in this drawing.",
  draw(t) {
    const x0 = 24, y0 = 152;
    let s = line(8, y0, 352, y0, "pp-ground");
    for (const { deg, cls } of THROWS) s += path(range(0, 2 * Math.sin(deg * DEG) * REACH, 60).map((u) => { const [x, y] = thrown(deg, u); return [x0 + x, y0 - y]; }), cls);
    for (const { deg, cls } of THROWS) { const [x, y] = thrown(deg, t * FALL); s += dot(x0 + x, y0 - y, 5.5, `${cls.split(" ")[0]} pp-full`); }
    s += text(x0 + 130, y0 - 16, "30°") + text(x0 + 262, y0 - 48, "45°") + text(x0 + 122, y0 - 120, "60°");
    const r = REACH * Math.sin(60 * DEG);
    return s + text(x0 + r - 4, y0 + 19, "30° and 60°", "middle", "pp-small") + text(x0 + REACH, y0 + 34, "45°", "middle", "pp-small") + line(x0 + REACH, y0 + 4, x0 + REACH, y0 + 21, "pp-thin");
  },
};

// ---------- simple harmonic motion ----------
const swing: Picture = {
  entries: ["shm-position"], title: "A weight on a spring, and its position in time", w: 360, h: 210, still: 0.7, loop: 6,
  alt: "A weight hangs from a spring and moves up and down between two dashed lines marked A and minus A. Beside it a cosine curve shows its position against time, with a dot at the same height as the weight.",
  caption: "The height of the weight, drawn against time, is a cosine curve. Here it is let go from the top, at x = A, so the phase φ is 0.",
  draw(t) {
    const mid = 118, A = 52, T = 3, w = (2 * Math.PI) / T, x = A * Math.cos(w * t), y = mid - x, left = 118, per = 72;
    const top = 14, turns = 9, end = y - 13;
    const spring: [number, number][] = [[52, top], ...range(0, turns * 2, turns * 2).slice(1, -1).map((i): [number, number] => [52 + (i % 2 ? 11 : -11), top + 6 + ((end - top - 12) * i) / (turns * 2)]), [52, end]];
    let s = line(24, top, 80, top, "pp-ground") + path(spring, "pp-line") + `<rect x="34" y="${n(y - 13)}" width="36" height="26" rx="3" class="pp-block"/>`;
    s += line(left, mid - A, 350, mid - A, "pp-thin pp-dash") + line(left, mid + A, 350, mid + A, "pp-thin pp-dash") + arrow(left, mid, 352, mid, "pp-thin", 7) + arrow(left, mid + A + 14, left, mid - A - 18, "pp-thin", 7);
    s += text(110, mid - A + 4, sym("A"), "end") + text(110, mid + 4, "0", "end") + text(110, mid + A + 4, `−${sym("A")}`, "end") + text(left + 9, mid - A - 12, sym("x"), "start") + text(348, mid + 17, sym("t"));
    s += path(range(0, 6, 90).map((u) => [left + u * per * 0.5, mid - A * Math.cos(w * u)]), "pp-a");
    return s + line(70, y, left + t * per * 0.5, y, "pp-c pp-dots") + dot(left + t * per * 0.5, y, 5.5, "pp-a pp-full");
  },
};

// ---------- refraction ----------
export const GLASS = { n1: 1, n2: 1.5, in: 50 * DEG };
export const bent = Math.asin((GLASS.n1 * Math.sin(GLASS.in)) / GLASS.n2);
const refraction: Picture = {
  entries: ["snells-law"], title: "Light going from air into glass", w: 360, h: 270, still: 0, loop: 1.2,
  alt: "A beam of light comes down from the left through air and enters glass. In the glass its wave fronts are closer together and the beam is turned towards the dashed perpendicular, so the second angle is smaller than the first.",
  caption: "The short lines are wave fronts. Light is slower in glass, so they are closer together there. The side of a front that enters first slows down first, and that turns the beam. Drawn for refractive indices 1 and 1.5.",
  draw(t) {
    const cx = 170, cy = 134, half = 24, L1 = 27, len = 168;
    const beam = (a: number, up: boolean, w: number, gap: number, id: string): string => {
      const dx = Math.sin(a), dy = Math.cos(a), sgn = up ? -1 : 1; // the beam travels along (dx, dy), down the page
      let s = "";
      for (let i = -1; i < 9; i++) {
        const u = ((up ? -i : i) + t / 1.2) * gap;
        s += line(cx + dx * u - dy * w, cy + dy * u + dx * w, cx + dx * u + dy * w, cy + dy * u - dx * w, up ? "pp-front" : "pp-front pp-front-b");
      }
      const edge = (o: number): string => { const e = o * w; return line(cx + e / dy, cy, cx + e / dy + sgn * dx * len, cy + sgn * dy * len, "pp-thin"); };
      return `<clipPath id="${id}"><rect x="0" y="${up ? 0 : cy}" width="360" height="${up ? cy : 270 - cy}"/></clipPath><g clip-path="url(#${id})">${s}${edge(-1)}${edge(1)}</g>`;
    };
    const w2 = (half * Math.cos(bent)) / Math.cos(GLASS.in);
    let s = `<rect x="0" y="${cy}" width="360" height="${270 - cy}" class="pp-glass"/>` + line(0, cy, 360, cy, "pp-line") + line(cx, 14, cx, 256, "pp-thin pp-dash");
    s += beam(GLASS.in, true, half, L1, "pp-air") + beam(bent, false, w2, (L1 * GLASS.n1) / GLASS.n2, "pp-in");
    const [a, b] = [GLASS.in, bent], r1 = 150, r2 = 122;
    s += arrow(cx - Math.sin(a) * r1, cy - Math.cos(a) * r1, cx - 1, cy - 1, "pp-a") + arrow(cx, cy, cx + Math.sin(b) * r2, cy + Math.cos(b) * r2, "pp-a");
    s += arc(cx, cy, 62, 90 * DEG, 90 * DEG + a, "pp-c") + arc(cx, cy, 62, -90 * DEG, -90 * DEG + b, "pp-c");
    s += text(cx - 77 * Math.sin(a / 2), cy - 77 * Math.cos(a / 2) + 4, sym("θ", "1"), "middle", "pp-on") + text(cx + 78 * Math.sin(b / 2), cy + 78 * Math.cos(b / 2) + 4, sym("θ", "2"), "middle", "pp-on");
    return s + text(350, 26, `air, ${sym("n", "1")}`, "end") + text(350, 258, `glass, ${sym("n", "2")}`, "end");
  },
};

// ---------- torque ----------
const spanner: Picture = {
  entries: ["torque"], title: "A force on a spanner", w: 360, h: 238, still: 0,
  alt: "A spanner turns about a nut. An arrow r runs from the nut to the point where a force F acts at an angle theta. The distance from the nut to the line of the force is marked r sine theta.",
  caption: "What counts is how far the line of the force passes from the axis: r sin θ. The same force pulling straight along the spanner would pass through the axis and turn nothing.",
  draw() {
    const ox = 62, oy = 124, r = 200, th = 60 * DEG, px = ox + r, F = 84, fx = Math.cos(th), fy = -Math.sin(th);
    // foot of the perpendicular from the axis to the line of the force
    const u = -r * Math.cos(th), qx = px + fx * u, qy = oy + fy * u;
    let s = `<path d="M${ox} ${oy - 11}H${px + 14}a11 11 0 0 1 0 22H${ox}z" class="pp-block"/>` + dot(ox, oy, 25, "pp-block") + `<polygon points="${range(0, 5, 5).map((i) => `${n(ox + 13 * Math.cos(i * 60 * DEG))},${n(oy + 13 * Math.sin(i * 60 * DEG))}`).join(" ")}" class="pp-nut"/>`;
    s += line(px + fx * (F + 22), oy + fy * (F + 22), qx - fx * 14, qy - fy * 14, "pp-thin pp-dash");
    s += line(ox, oy, qx, qy, "pp-c") + path([[qx + fx * 9, qy + fy * 9], [qx + fx * 9 - (qx - ox) / 173 * 9, qy + fy * 9 - (qy - oy) / 173 * 9], [qx - (qx - ox) / 173 * 9, qy - (qy - oy) / 173 * 9]], "pp-thin");
    s += arrow(ox, oy, px, oy, "pp-a") + line(px, oy, px + 52, oy, "pp-thin pp-dash") + arrow(px, oy, px + fx * F, oy + fy * F, "pp-b") + dot(px, oy, 4, "pp-a pp-full") + arc(px, oy, 32, 0, th, "pp-line") + dot(ox, oy, 3, "pp-a pp-full");
    s += arc(ox, oy, 40, 40 * DEG, 150 * DEG, "pp-line") + arrow(ox - 40 * Math.cos(35 * DEG), oy - 40 * Math.sin(35 * DEG), ox - 40 * Math.cos(20 * DEG), oy - 40 * Math.sin(20 * DEG), "pp-line", 9);
    return s + text((ox + px) / 2 + 12, oy - 18, sym("r")) + text(px + fx * F + 13, oy + fy * F + 6, sym("F")) + text(px + 44 * Math.cos(th / 2) + 2, oy - 44 * Math.sin(th / 2) + 5, sym("θ")) + text((ox + qx) / 2 - 6, (oy + qy) / 2 + 30, `${sym("r")} sin ${sym("θ")}`) + text(ox - 4, oy - 52, sym("τ"));
  },
};

// ---------- standing wave ----------
const standing: Picture = {
  entries: ["standing-wave"], title: "Two waves that pass through each other", w: 360, h: 210, still: 0.4, loop: 4,
  alt: "Two equal waves, one dashed and one dotted, travel in opposite directions. Their sum, a thick line, swings up and down in place between fixed points called nodes.",
  caption: "The dashed wave moves to the right and the dotted one to the left. The thick line is their sum. It never moves at the nodes, marked with dots, and swings by up to 2A halfway between them.",
  draw(t) {
    const x0 = 20, L = 320, k = (2 * Math.PI * 1.5) / L, w = (2 * Math.PI) / 4, A = 34, mid = 104;
    const wave = (f: (x: number) => number, cls: string): string => path(range(0, L, 96).map((x) => [x0 + x, mid - f(x)]), cls);
    let s = line(x0, mid, x0 + L, mid, "pp-thin");
    s += wave((x) => 2 * A * Math.sin(k * x), "pp-thin pp-dash") + wave((x) => -2 * A * Math.sin(k * x), "pp-thin pp-dash");
    s += wave((x) => A * Math.sin(k * x - w * t), "pp-b pp-dash") + wave((x) => A * Math.sin(k * x + w * t), "pp-c pp-dots") + wave((x) => 2 * A * Math.sin(k * x) * Math.cos(w * t), "pp-a pp-thick");
    for (const i of [0, 1, 2, 3]) s += dot(x0 + (i * L) / 3, mid, 4.5, "pp-a pp-full");
    const ax = x0 + L / 6;
    return s + arrow(ax, mid, ax, mid - 2 * A, "pp-line", 7) + text(ax + 7, mid - 2 * A - 8, `2${sym("A")}`, "start") + text(x0 + L / 3, 200, "node", "middle", "pp-small") + line(x0 + L / 3, mid + 8, x0 + L / 3, 187, "pp-thin");
  },
};

// ---------- Doppler effect ----------
const siren: Picture = {
  entries: ["doppler-effect", "doppler-moving-source"], title: "Sound from a moving source", w: 360, h: 220, still: 5.2, loop: 7,
  alt: "Circles of sound spread from a source that moves to the right. Ahead of it the circles are crowded together, and behind it they are spread out.",
  caption: "The source sends out circles at a steady rate, but moves on between one and the next. Ahead of it they arrive more often, which is a higher pitch. Behind it they arrive less often. Here the source moves at half the speed of sound.",
  draw(t) {
    const v = 44, vs = v / 2, T = 0.62, y = 104, at = (u: number): number => 70 + vs * u;
    let s = "";
    for (let u = Math.floor(t / T) * T; u >= -6; u -= T) { const r = v * (t - u); if (r > 1 && r < 330) s += dot(at(u), y, r, "pp-ring"); }
    s = `<clipPath id="pp-sky"><rect width="360" height="190"/></clipPath><g clip-path="url(#pp-sky)">${s}</g>` + dot(at(t), y, 7, "pp-b pp-full") + arrow(at(t) + 10, y, at(t) + 44, y, "pp-b");
    return s + text(at(t) + 28, y - 9, sym("v", "s"), "middle", "pp-on") + text(8, 210, "behind: lower pitch", "start", "pp-small") + text(352, 210, "ahead: higher pitch", "end", "pp-small");
  },
};

export const PICTURES: Picture[] = [projectile, swing, refraction, spanner, standing, siren];
export const picturesOf = (id: string): Picture[] => PICTURES.filter((p) => p.entries.includes(id));
