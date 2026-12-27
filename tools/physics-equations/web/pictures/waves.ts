// Oscillations, waves and sound.
import { DEG, arc, area, arrow, axes, box, coil, dot, line, n, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

const TAU = 2 * Math.PI;
/** A label with an upright index, such as f with 1. */
const lab = (s: string, sub: string, rest = ""): string => sym(s, sub) + rest;
/** The curve y = f(x) between two places, drawn about the level mid. */
const wave = (x1: number, x2: number, mid: number, f: (x: number) => number, cls: string, k = 96): string => path(range(x1, x2, k).map((x) => [x, mid - f(x)]), cls);

// ---------- simple harmonic motion ----------
const swing: Picture = {
  entries: ["shm-position"], title: "A weight on a spring, and its position in time", w: 360, h: 210, still: 0.5, loop: 6,
  alt: "A weight hangs from a spring and moves up and down between two dashed lines marked A and minus A. Beside it a cosine curve shows its position against time, with a dot at the same height as the weight.",
  caption: "The height of the weight, drawn against time, is a cosine curve. Here it is let go from the top, at x = A, so the phase φ is 0. Friction is left out.",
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

// ---------- standing wave ----------
const standing: Picture = {
  entries: ["standing-wave"], title: "Two waves that pass through each other", w: 360, h: 210, still: 0.4, loop: 4,
  alt: "Two equal waves, one dashed and one dotted, travel in opposite directions. Their sum, a thick line, swings up and down in place between fixed points called nodes.",
  caption: "Two equal waves, each of amplitude A, pass through each other. The dashed one moves to the right and the dotted one to the left. The thick line is their sum. It never moves at the nodes, marked with dots, and swings by up to 2A halfway between them.",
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
  caption: "The source sends out circles at a steady rate, but moves on between one and the next. Ahead of it they reach a listener at rest more often, which is a higher pitch. Behind it they arrive less often. Here the source moves at half the speed of sound.",
  draw(t) {
    const v = 44, vs = v / 2, T = 0.62, y = 104, at = (u: number): number => 70 + vs * u;
    let s = "";
    for (let u = Math.floor(t / T) * T; u >= -6; u -= T) { const r = v * (t - u); if (r > 1 && r < 330) s += dot(at(u), y, r, "pp-ring"); }
    s = `<clipPath id="pp-sky"><rect width="360" height="190"/></clipPath><g clip-path="url(#pp-sky)">${s}</g>` + dot(at(t), y, 7, "pp-b pp-full") + arrow(at(t) + 10, y, at(t) + 44, y, "pp-b");
    return s + text(at(t) + 28, y - 9, sym("v", "s"), "middle", "pp-on") + text(8, 210, "behind: lower pitch", "start", "pp-small") + text(352, 210, "ahead: higher pitch", "end", "pp-small");
  },
};

// ---------- masses on springs ----------
const springs: Picture = {
  entries: ["spring-angular-frequency", "spring-period", "spring-frequency"], title: "The same mass on a stiffer spring", w: 360, h: 190, still: 1.15, loop: 4,
  alt: "Two equal blocks swing to and fro on springs, one above the other. The lower spring is four times as stiff, and its block makes two full swings while the upper one makes one.",
  caption: "Both blocks have the same mass and slide without friction. The lower spring is four times as stiff. Its block swings twice as often, because the frequency grows with the square root of the stiffness. A wider swing would take the same time.",
  draw(t) {
    let s = line(20, 14, 20, 160, "pp-ground") + line(200, 14, 200, 172, "pp-thin pp-dash");
    for (const [y, T, k, turns] of [[70, 4, sym("k"), 11], [150, 2, `4${sym("k")}`, 6]] as const) { const x = 200 + 62 * Math.cos((TAU * t) / T); s += line(20, y, 352, y, "pp-ground") + coil(20, x - 20, y - 18, turns, 10) + box(x - 20, y - 36, 40, 35) + text(x, y - 13, sym("m")) + text(38, y - 38, k); }
    return s + text(200, 186, "rest position", "middle", "pp-small");
  },
};
const pull: Picture = {
  entries: ["shm-equation-of-motion", "shm-velocity", "shm-acceleration", "shm-maximum-acceleration"], title: "Velocity and acceleration during a swing", w: 360, h: 170, still: 0.55, loop: 4,
  alt: "A block on a spring moves between minus A and A. An arrow a always points back to the middle and is longest at the ends. An arrow v is longest in the middle and disappears at the ends.",
  caption: "The acceleration a always points back to the rest position 0. It is largest at the two ends, where the spring is stretched or squeezed most. The velocity v is largest in the middle and zero at the ends. There is no friction.",
  draw(t) {
    const c = 200, A = 84, u = (TAU * t) / 4, x = c + A * Math.cos(u), y = 126;
    let s = line(20, 70, 20, y, "pp-ground") + line(20, y, 352, y, "pp-ground") + coil(20, x - 22, y - 18, 10, 10) + box(x - 22, y - 36, 44, 35);
    for (const [d, l] of [[-A, `−${sym("A")}`], [0, "0"], [A, sym("A")]] as const) s += line(c + d, y + 2, c + d, y + 11, "pp-line") + text(c + d, y + 28, l);
    return s + line(x, 30, x, y - 36, "pp-thin pp-dots") + vector(x, 34, -68 * Math.cos(u), 0, "pp-b", sym("a")) + vector(x, 66, -62 * Math.sin(u), 0, "pp-a", sym("v")) + dot(x, 34, 2.5, "pp-b pp-full") + dot(x, 66, 2.5, "pp-a pp-full");
  },
};
const circle: Picture = {
  entries: ["angular-frequency", "shm-maximum-speed"], title: "A swing as the shadow of a steady turn", w: 360, h: 236, still: 0.5, loop: 4,
  alt: "A point goes round a circle of radius A at a steady rate. Straight below it a second point swings to and fro along a line, always at the same sideways position.",
  caption: "The upper point goes round at a steady rate, through ω radians each second, so one full turn of 2π radians takes one period T. The lower point has the same sideways position, and that is simple harmonic motion. The arrows are velocities. In the middle the lower point is as fast as the upper one, so its largest speed is Aω.",
  draw(t) {
    const cx = 180, cy = 96, R = 62, a = (TAU * t) / 4, x = cx + R * Math.cos(a), y = cy - R * Math.sin(a), V = 46, b = 206;
    return dot(cx, cy, R, "pp-line") + line(cx - R - 24, cy, cx + R + 24, cy, "pp-thin") + line(x, y, x, b, "pp-thin pp-dash") + line(cx - R, b, cx + R, b, "pp-ground") + line(cx - R, b - 5, cx - R, b + 5, "pp-line") + line(cx + R, b - 5, cx + R, b + 5, "pp-line") + line(cx, cy, x, y, "pp-a")
      + (a > 0.12 ? arc(cx, cy, 20, 0, a, "pp-c") : "") + (a > 0.6 ? text(cx + 34 * Math.cos(a / 2), cy - 34 * Math.sin(a / 2) + 5, `${sym("ω")}${sym("t")}`, "middle", "pp-on") : "") + vector(x, y, -V * Math.sin(a), -V * Math.cos(a), "pp-b", `${sym("A")}${sym("ω")}`, 15) + dot(x, y, 6, "pp-a pp-full")
      + vector(x, b, -V * Math.sin(a), 0, "pp-b") + dot(x, b, 6, "pp-a pp-full") + text(cx - R, b + 22, `−${sym("A")}`) + text(cx + R, b + 22, sym("A"));
  },
};
const well: Picture = {
  entries: ["shm-energy", "shm-speed-at-position"], title: "Energy passing to and fro", w: 360, h: 222, still: 0.62, loop: 4,
  alt: "A bowl-shaped curve shows the energy U of a spring against position x. A dashed level line shows the total. At a moving position the height is split into U below the curve and K above it. A column on the right shows the same split.",
  caption: "The curve is the energy U stored in the spring at each position x. The rest, up to the dashed line, is the kinetic energy K of the block. At the ends all of it is U, in the middle all of it is K. The total does not change without friction.",
  draw(t) {
    const cx = 134, A = 98, E = 132, g = 182, q = Math.cos((TAU * t) / 4), x = cx + A * q, u = E * q * q, X = 288, w = 36;
    let s = axes(cx, g, 128, 160, sym("x"), "") + line(cx - A - 14, g, cx, g, "pp-thin") + line(cx - A - 14, g - E, X + w, g - E, "pp-thin pp-dash") + wave(cx - A - 6, cx + A + 6, g, (p) => E * ((p - cx) / A) ** 2, "pp-line") + line(x, g, x, g - u, "pp-b pp-thick") + line(x, g - u, x, g - E, "pp-a pp-thick") + dot(x, g - u, 5, "pp-a pp-full");
    s += area([[X, g], [X + w, g], [X + w, g - u], [X, g - u]], "pp-area-b") + area([[X, g - u], [X + w, g - u], [X + w, g - E], [X, g - E]]) + line(X, g - u, X + w, g - u, "pp-line") + box(X, g - E, w, E, "pp-frame");
    s += (u > 14 ? text(X + w + 9, g - u / 2 + 5, sym("U"), "start") : "") + (E - u > 14 ? text(X + w + 9, g - (E + u) / 2 + 5, sym("K"), "start") : "") + text(X + w / 2, g - E - 12, lab("E", "Total"));
    return s + text(cx - A, g + 20, `−${sym("A")}`) + text(cx, g + 20, "0") + text(cx + A, g + 20, sym("A"));
  },
};

// ---------- pendulums ----------
const SWING = 12 * DEG;
const pendulums: Picture = {
  entries: ["simple-pendulum-period", "simple-pendulum-angular-frequency"], title: "A pendulum four times as long", w: 360, h: 224, still: 0.1, loop: 4,
  alt: "Two pendulums hang from one beam. One is four times as long as the other. The short one makes two full swings while the long one makes one.",
  caption: "The long pendulum is four times as long as the short one, and one full swing takes twice as long. The mass of the bob makes no difference. This holds for small swings, like these of 12° to each side.",
  draw(t) {
    let s = line(40, 14, 330, 14, "pp-ground");
    for (const [x0, L, T] of [[120, 45, 2], [236, 180, 4]] as const) { const a = SWING * Math.cos((TAU * t) / T), x = x0 + L * Math.sin(a), y = 14 + L * Math.cos(a); s += line(x0, 14, x0, 14 + L + 16, "pp-thin pp-dash") + line(x0, 14, x, y, "pp-line") + dot(x, y, 9, "pp-a pp-full"); }
    return s + span(76, 14, 76, 59, sym("L")) + span(306, 14, 306, 194, `4${sym("L")}`, -1);
  },
};
const tilt: Picture = {
  entries: ["simple-pendulum-equation-of-motion"], title: "What brings a pendulum back", w: 360, h: 226, still: 0.2, loop: 4,
  alt: "A bob on a string swings through a small angle theta. Its weight mg points straight down. A second arrow, along the path, points back to the lowest point and grows and shrinks with the angle.",
  caption: "Only the part of the weight along the path, mg sin θ, moves the bob. It is drawn at three times the scale of mg. It points back to the lowest place, and for small angles it grows in step with θ. The pull of the string is not drawn.",
  draw(t) {
    const x0 = 180, L = 134, a = 14 * DEG * Math.cos((TAU * t) / 4), x = x0 + L * Math.sin(a), y = 14 + L * Math.cos(a), W = 52, f = 3 * W * Math.sin(a), up = Math.PI * 1.5;
    return line(130, 14, 230, 14, "pp-ground") + line(x0, 14, x0, 14 + L + 14, "pp-thin pp-dash") + arc(x0, 14, L, up - 20 * DEG, up + 20 * DEG, "pp-thin pp-dots") + line(x0, 14, x, y, "pp-line") + (Math.abs(a) > 0.05 ? arc(x0, 14, 74, up, up + a, "pp-c") + text(x0 + 24 * Math.sign(a), 80, sym("θ"), "middle", "pp-on") : "")
      + vector(x, y, 0, W, "pp-b", `${sym("m")}${sym("g")}`) + vector(x, y, -f * Math.cos(a), f * Math.sin(a), "pp-a", `${sym("m")}${sym("g")} sin ${sym("θ")}`, 42) + dot(x, y, 9, "pp-block");
  },
};
/** A uniform rod hung by its end has I = m·rod²/3 and L = rod/2, so it keeps time with a small bob on a string of length I/(mL). */
export const ROD = { rod: 156, bob: (2 * 156) / 3 };
const rod: Picture = {
  entries: ["physical-pendulum-period"], title: "A swinging rod and a bob that keeps time with it", w: 360, h: 206, still: 0.12, loop: 3,
  alt: "A rod hangs from its upper end and swings. Beside it a small bob on a string two thirds as long as the rod swings exactly in step. The centre of mass of the rod is marked halfway down.",
  caption: "The rod is evenly thick and swings about its upper end. L runs from there to its centre of mass, marked with a dot. Because its mass is spread out, it keeps time with a small bob on a string two thirds as long as the rod, not half as long. The swings are small.",
  draw(t) {
    const a = SWING * Math.cos((TAU * t) / 3), y0 = 20, at = (x0: number, r: number, side = 0): [number, number] => [x0 + r * Math.sin(a) + side * Math.cos(a), y0 + r * Math.cos(a) - side * Math.sin(a)], [bx, by] = at(262, ROD.bob);
    return line(70, 12, 330, 12, "pp-ground") + area([at(130, -6, 8), at(130, ROD.rod, 8), at(130, ROD.rod, -8), at(130, -6, -8)], "pp-block") + dot(130, y0, 3.5, "pp-line pp-full") + dot(...at(130, ROD.rod / 2), 5, "pp-b pp-full") + span(...at(130, 0, -22), ...at(130, ROD.rod / 2, -22), sym("L"))
      + line(262, 12, 262, y0, "pp-line") + line(262, y0, bx, by, "pp-line") + dot(bx, by, 8, "pp-a pp-full") + text(262, 176, "2/3 of the rod's length", "middle", "pp-small");
  },
};
const ring = (x: number, y: number, r: number, cls: string, from = 0, to = TAU): string => path(range(from, to, 40).map((u) => [x + r * Math.cos(u), y - 0.34 * r * Math.sin(u)]), cls);
const twist: Picture = {
  entries: ["torsional-pendulum-period"], title: "Two discs twisting on wires", w: 360, h: 206, still: 0.75, loop: 4,
  alt: "Two flat discs of equal mass hang from equal wires and twist to and fro. The second disc is twice as wide and thinner. It takes twice as long for each twist.",
  caption: "The wires are the same and the discs have the same mass. The right one is twice as wide, so its moment of inertia is four times as large, and each full twist takes twice as long. The marks show how far each disc has turned from its rest line.",
  draw(t) {
    let s = line(40, 14, 340, 14, "pp-ground");
    for (const [x, r, thick, T, l] of [[92, 34, 16, 2, sym("I")], [244, 68, 4, 4, `4${sym("I")}`]] as const) {
      const y = 134, a = 65 * DEG * Math.cos((TAU * t) / T), at = (u: number): [number, number] => [x + r * Math.cos(u), y - 0.34 * r * Math.sin(u)];
      s += area([...range(0, Math.PI, 24).map(at), ...range(Math.PI, TAU, 24).map((u): [number, number] => [at(u)[0], at(u)[1] + thick])], "pp-block") + ring(x, y, r, "pp-line", Math.PI, TAU) + line(x, y, ...at(0), "pp-thin pp-dash") + line(x, y, ...at(a), "pp-b") + dot(...at(a), 4.5, "pp-b pp-full") + line(x, 14, x, y, "pp-line") + text(x + 10, 66, sym("κ"), "start") + text(x, 194, l);
    }
    return s;
  },
};

// ---------- damped and driven ----------
export const DAMP = 0.36; // b/2m in the drawing, for each second
const hung = (x: number, top: number, end: number, turns = 8, r = 10): string => path([[x, top], ...range(0, turns * 2, turns * 2).slice(1, -1).map((i): [number, number] => [x + (i % 2 ? r : -r), top + 5 + ((end - top - 10) * i) / (turns * 2)]), [x, end]], "pp-line");
const damped: Picture = {
  entries: ["damped-position", "damped-equation-of-motion"], title: "A swing that dies away", w: 360, h: 216, still: 1.5, loop: 6,
  alt: "A weight on a spring moves up and down inside a liquid. Its position against time is a wave that gets smaller and smaller between two dashed curves.",
  caption: "The liquid resists the motion with a force that grows in step with the speed, and takes energy away. The dashed curves mark the size of the swings, which shrinks by the same share in each equal time. The damping here is weak enough for the weight to keep swinging.",
  draw(t) {
    const mid = 120, A = 54, T = 1.5, f = (u: number): number => A * Math.exp(-DAMP * u) * Math.cos((TAU * u) / T), y = mid - f(t), left = 124, per = 36;
    let s = box(14, 52, 76, 146, "pp-water") + path([[14, 40], [14, 198], [90, 198], [90, 40]], "pp-line") + line(24, 14, 80, 14, "pp-ground") + hung(52, 14, y - 13) + box(34, y - 13, 36, 26);
    s += arrow(left, mid, 352, mid, "pp-thin", 7) + arrow(left, mid + A + 14, left, mid - A - 22, "pp-thin", 7) + text(left - 9, mid - A + 5, lab("A", "0"), "end") + text(left + 9, mid - A - 14, sym("x"), "start") + text(348, mid + 18, sym("t"));
    for (const q of [1, -1]) s += wave(left, left + 6 * per, mid, (x) => q * A * Math.exp((-DAMP * (x - left)) / per), "pp-b pp-dash", 30);
    return s + wave(left, left + 6 * per, mid, (x) => f((x - left) / per), "pp-a", 150) + line(70, y, left + t * per, y, "pp-c pp-dots") + dot(left + t * per, y, 5.5, "pp-a pp-full");
  },
};
export const ZETA = 0.1; // b/(2mω₀) of the three driven weights
/** Swing for each unit of slow, steady push (F₀/k), at r times the natural angular frequency. */
export const response = (r: number, z: number): number => 1 / Math.hypot(r * r - 1, 2 * z * r);
const driven: Picture = {
  entries: ["driven-amplitude", "driven-equation-of-motion"], title: "Shaken slowly, in rhythm, and fast", w: 360, h: 226, still: 1, loop: 4,
  alt: "Three equal weights hang on equal springs whose upper ends move up and down by the same small distance. The first is driven slowly and moves a little. The second is driven at its natural rhythm and swings widely. The third is driven fast and hardly moves.",
  caption: "The upper ends all move up and down by the same small distance, and through the springs this drives each weight with a force of the same largest size F_0. The rhythms differ: half, equal to and twice the natural angular frequency ω_0. The dashed lines mark how far each weight swings: widely at its own rhythm, because the damping is weak, which is resonance. The first irregular moments are already over.",
  draw(t) {
    let s = "";
    [0.5, 1, 2].forEach((r, i) => {
      const x = 64 + i * 116, X = 7, w = Math.PI * r, A = X * response(r, ZETA), lag = Math.atan2(2 * ZETA * r, 1 - r * r), top = 24 + X * Math.sin(w * t), y = 132 + A * Math.sin(w * t - lag);
      s += line(x - 48, 132 - A, x + 48, 132 - A, "pp-thin pp-dash") + line(x - 48, 132 + A, x + 48, 132 + A, "pp-thin pp-dash") + line(x - 26, top, x + 26, top, "pp-ground") + hung(x, top, y - 13) + box(x - 18, y - 13, 36, 26) + text(x, 214, `${["½ ", "", "2 "][i]}${lab("ω", "0")}`);
    });
    return s;
  },
};
const peaks: Picture = {
  entries: ["quality-factor", "driven-amplitude"], title: "A sharp resonance and a broad one", w: 360, h: 226, still: 0,
  alt: "Two curves of amplitude against driving frequency, both with their peak near omega nought. One is tall and narrow, the other low and broad. The width of each is marked at 71 percent of its height.",
  caption: "The same system with weak damping (solid) and with three times as much (dashed), pushed equally hard. Δω is the width where the energy is half its largest value, which is at 71% of the height. The narrow peak has the higher quality Q.",
  draw() {
    const gx = 40, gy = 186, px = 150, py = 14.4, f = (z: number) => (x: number): number => py * response((x - gx) / px, z), w = lab("ω", "0");
    let s = axes(gx, gy, 308, 168, sym("ω"), sym("A")) + line(gx + px, gy, gx + px, gy + 6, "pp-line") + text(gx + px, gy + 22, w) + wave(gx, gx + 290, gy, f(0.05), "pp-a", 290) + wave(gx, gx + 290, gy, f(0.15), "pp-b pp-dash", 100);
    for (const [z, cls] of [[0.05, "pp-a"], [0.15, "pp-b"]] as const) {
      const top = response(Math.sqrt(1 - 2 * z * z), z) / Math.SQRT2, c = 1 - 2 * z * z, h = Math.sqrt(c * c - 1 + 1 / (top * top)), a = gx + px * Math.sqrt(c - h), b = gx + px * Math.sqrt(c + h), y = gy - py * top;
      s += line(a, y, b, y, cls) + dot(a, y, 3, `${cls} pp-full`) + dot(b, y, 3, `${cls} pp-full`) + (z < 0.1 ? text(b + 9, y + 5, `Δ${sym("ω")}`, "start") : text(a - 9, y - 1, `Δ${sym("ω")}`, "end"));
    }
    return s;
  },
};

// ---------- travelling waves ----------
const travel: Picture = {
  entries: ["wave-speed", "wave-function", "wave-speed-angular"], title: "The wave moves on, the string only up and down", w: 360, h: 196, still: 1.2, loop: 4,
  alt: "A wave travels to the right. The distance between two crests is marked lambda. One marked point of the string moves only up and down.",
  caption: "The pattern moves to the right at speed v. The brown point is a piece of the string: it only goes up and down, by at most A. While it does so once, the pattern moves on by exactly one wavelength λ. Heights are enlarged.",
  draw(t) {
    const L = 124, A = 36, mid = 104, x0 = 32, f = (x: number): number => A * Math.sin((TAU * (x - x0)) / L - (TAU * t) / 4), c = x0 + L / 4 + (L * t) / 4, s = 246;
    return line(x0, mid - A, 350, mid - A, "pp-thin pp-dash") + line(x0, mid + A, 350, mid + A, "pp-thin pp-dash") + line(x0, mid, 350, mid, "pp-thin") + text(x0 - 6, mid - A + 5, sym("A"), "end") + text(x0 - 6, mid + 5, "0", "end") + text(x0 - 6, mid + A + 5, `−${sym("A")}`, "end")
      + wave(x0, 350, mid, f, "pp-a", 120) + line(c, mid - A, c, 46, "pp-thin") + line(c + L, mid - A, c + L, 46, "pp-thin") + span(c, 46, c + L, 46, sym("λ"), -1) + arrow(c, 166, c + 48, 166, "pp-c") + text(c + 60, 171, sym("v")) + line(s, mid - A, s, mid + A, "pp-b pp-dots") + dot(s, mid - f(s), 6, "pp-b pp-full");
  },
};
const bent: Picture = {
  entries: ["wave-equation"], title: "Curved most, pulled back most", w: 360, h: 176, still: 0.5, loop: 4,
  alt: "A wave on a string with arrows at several points. The arrows point back to the rest line. They are longest at the crests and troughs and vanish where the string crosses the rest line.",
  caption: "The arrows show the acceleration of points on the string. Where the string is sharply curved, at the crests and troughs, its tension pulls it back hardest. Where it is straight, there is no acceleration. Heights are enlarged.",
  draw(t) {
    const L = 160, A = 56, mid = 88, f = (x: number): number => A * Math.sin((TAU * (x - 20)) / L - (TAU * t) / 4);
    let s = line(14, mid, 346, mid, "pp-thin pp-dash") + wave(14, 346, mid, f, "pp-a", 120);
    for (let x = 30; x < 345; x += 30) s += vector(x, mid - f(x), 0, 0.72 * f(x), "pp-b") + dot(x, mid - f(x), 3.5, "pp-b pp-full");
    return s;
  },
};
/** Three strings: tension and linear density as multiples of the first one. */
export const STRINGS = [{ F: 1, mu: 1 }, { F: 4, mu: 1 }, { F: 1, mu: 4 }].map((s) => ({ ...s, v: Math.sqrt(s.F / s.mu) }));
const strings: Picture = {
  entries: ["wave-speed-string", "linear-density"], title: "A race of pulses on three strings", w: 360, h: 236, still: 2.5, loop: 3,
  alt: "Three strings are pulled tight by hanging weights, and a pulse runs along each. The pulse on the string with four times the tension has gone twice as far as the first. The one on the string with four times the mass per metre has gone half as far.",
  caption: "Weights pull the strings tight, and each pulse starts at its dashed mark. With four times the tension F_T, the pulse runs twice as fast. On a string with four times the mass per metre μ, it runs half as fast. The heights of the pulses are enlarged.",
  draw(t) {
    let s = "";
    STRINGS.forEach(({ F, mu, v }, i) => {
      const y = 40 + i * 74, x = 44 + 41 * v * t, cls = mu > 1 ? "pp-a pp-thick" : "pp-ring";
      s += line(44, y - 30, 44, y + 5, "pp-thin pp-dash");
      s += line(24, y - 12, 24, y + 14, "pp-ground") + wave(24, 316, y, (u) => 24 * Math.exp(-(((u - x) / 9) ** 2)), cls, 146) + line(325, y + 9, 325, y + 23, cls) + dot(316, y + 9, 9, "pp-wheel") + range(0, F - 1, Math.max(1, F - 1)).slice(0, F).map((q) => box(314, y + 23 + 11 * q, 22, 11)).join("");
      s += text(34, y + 22, `${F > 1 ? F : ""}${lab("F", "T")}, ${mu > 1 ? mu : ""}${sym("μ")}`, "start");
    });
    return s;
  },
};
const lumps: Picture = {
  entries: ["wave-energy-per-wavelength", "wave-power-string"], title: "Where the energy of a wave sits", w: 360, h: 230, still: 1, loop: 4,
  alt: "A wave on a string, and below it the energy in each piece of the string. The energy is largest where the string crosses its rest line and zero at the crests and troughs. The lumps of energy move along with the wave.",
  caption: "The lower curve is the energy of each short piece of the string. It is largest where the string crosses its rest line, because there it moves fastest and is stretched most. At the crests it is zero. The shaded part is the energy of one wavelength. The lumps travel with the wave, and that is how it carries power.",
  draw(t) {
    const L = 148, x0 = 16, A = 26, mid = 50, g = 196, H = 74, p = (x: number): number => (TAU * (x - x0)) / L - (TAU * t) / 4, e = (x: number): number => H * Math.cos(p(x)) ** 2, c = x0 + L / 4 + (L * t) / 4;
    return line(x0, mid, 348, mid, "pp-thin") + wave(x0, 348, mid, (x) => A * Math.sin(p(x)), "pp-a", 120) + area([[c, g], ...range(c, c + L, 60).map((x): [number, number] => [x, g - e(x)]), [c + L, g]], "pp-area-b") + line(x0, g, 348, g, "pp-line") + wave(x0, 348, g, e, "pp-b", 150)
      + line(c, mid - A, c, g, "pp-thin pp-dash") + line(c + L, mid - A, c + L, g, "pp-thin pp-dash") + text(c + L / 4, g - 18, lab("E", "λ"), "middle", "pp-on") + text(x0, 112, "energy", "start", "pp-small pp-on") + span(c, g + 10, c + L, g + 10, "") + text(c + L / 2, g + 25, sym("λ"));
  },
};
const tiles: Picture = {
  entries: ["intensity-spherical", "intensity-distance", "intensity"], title: "The same power on more and more area", w: 360, h: 216, still: 0,
  alt: "Straight lines spread out from a point source and pass through three squares at distances r, 2r and 3r. The squares are made of 1, 4 and 9 equal tiles.",
  caption: "The same power passes through all three squares. Twice as far away it is spread over 4 tiles, three times as far away over 9. So each tile gets a quarter, then a ninth. Each square is a small piece of a sphere, drawn flat, and no energy is lost on the way.",
  draw() {
    const x0 = 22, y0 = 100, R = 96, at = (r: number, y: number, z: number): [number, number] => [x0 + r * R + 0.42 * z, y0 - y - 0.24 * z], h = 19;
    let s = "";
    for (const [y, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) s += line(x0, y0, ...at(3, 3 * h * y, 3 * h * z), "pp-thin");
    for (const k of [3, 2, 1]) {
      const m = k * h;
      s += area([at(k, m, m), at(k, m, -m), at(k, -m, -m), at(k, -m, m)], k === 2 ? "pp-area-b" : "pp-area");
      for (const q of range(-m, m, k)) s += line(...at(k, q, -m), ...at(k, q, m), "pp-line") + line(...at(k, -m, q), ...at(k, m, q), "pp-line");
      s += text(x0 + k * R - 8, 186, `${k > 1 ? k : ""}${sym("r")}`) + text(x0 + k * R - 8, 206, ["1 tile", "4 tiles", "9 tiles"][k - 1], "middle", "pp-small");
    }
    return s + dot(x0, y0, 6, "pp-b pp-full") + text(x0 - 6, 128, "source", "start", "pp-small pp-on");
  },
};

// ---------- waves on top of each other ----------
const phases: Picture = {
  entries: ["interference-amplitude"], title: "In step, partly in step, and opposite", w: 360, h: 226, still: 0,
  alt: "Three pairs of equal waves and their sums. In step, the sum is twice as high. A third of a cycle apart, the sum is as high as one wave. Half a cycle apart, the sum is a flat line.",
  caption: "Above are two equal waves, one dashed and one dotted, that move the same way. Below is their sum. For waves of a given height A, the height of the sum depends only on the phase difference φ between them. It is 2A in step, A at a third of a cycle and nothing at half a cycle.",
  draw() {
    let s = "";
    [0, TAU / 3, Math.PI].forEach((phi, i) => {
      const x = 10 + i * 119, k = TAU / 51, A = 20, w = 102;
      s += text(x + w / 2, 18, `${sym("φ")} = ${["0", "2π/3", "π"][i]}`) + line(x, 60, x + w, 60, "pp-thin") + wave(x, x + w, 60, (u) => A * Math.sin(k * (u - x)), "pp-b pp-dash", 60) + wave(x, x + w, 60, (u) => A * Math.sin(k * (u - x) + phi), "pp-c pp-dots", 60) + line(x, 146, x + w, 146, "pp-thin");
      s += wave(x, x + w, 146, (u) => 2 * A * Math.cos(phi / 2) * Math.sin(k * (u - x) + phi / 2), "pp-a pp-thick", 60) + text(x + w / 2, 212, `${lab("A", "R")} = ${["2" + sym("A"), sym("A"), "0"][i]}`);
    });
    return s;
  },
};
const modes: Picture = {
  entries: ["standing-wave-wavelength", "standing-wave-frequency"], title: "The waves that fit on a string", w: 360, h: 232, still: 0.2, loop: 4,
  alt: "Three strings of length L, held at both ends, swing with one, two and three loops. The second swings twice as often as the first, and the third three times as often.",
  caption: "The ends are held, so only whole numbers of half waves fit between them. With 2 or 3 of them the wavelength is 1/2 or 1/3 of the first, and the string swings 2 or 3 times as often. The motion is slowed down and enlarged.",
  draw(t) {
    let s = "";
    [1, 2, 3].forEach((m, i) => {
      const y = 36 + i * 64, x = 92, L = 250, f = (u: number): number => 23 * Math.sin((m * Math.PI * (u - x)) / L), c = Math.cos((m * TAU * t) / 4);
      s += line(x, y, x + L, y, "pp-thin") + wave(x, x + L, y, f, "pp-thin pp-dash", 60) + wave(x, x + L, y, (u) => -f(u), "pp-thin pp-dash", 60) + wave(x, x + L, y, (u) => c * f(u), "pp-a pp-thick", 72) + range(0, m, m).map((q) => dot(x + (q * L) / m, y, 4, "pp-line pp-full")).join("");
      s += text(8, y - 3, `${sym("n")} = ${m}`, "start") + text(8, y + 17, `${lab("λ", String(m))} = ${["2" + sym("L"), sym("L"), "2" + sym("L") + "/3"][i]}`, "start");
    });
    return s + span(92, 204, 342, 204, sym("L"));
  },
};

// ---------- sound ----------
const air: Picture = {
  entries: ["sound-displacement-wave", "sound-pressure-wave"], title: "Air squeezed and thinned by a sound", w: 360, h: 214, still: 0.6, loop: 3,
  alt: "Upright lines stand for thin layers of air. They crowd together in some places and spread out in others, and this pattern moves to the right. A curve below shows the pressure, high where the lines are crowded.",
  caption: "Each upright line is a thin layer of air. The layers only swing to and fro, like the thick brown one, which moves by at most s_max to each side (the bracket under it), but the pattern of squeezed and thinned air travels on to the right. The curve shows the pressure change ΔP, highest where the air is squeezed. The swings are much enlarged.",
  draw(t) {
    const L = 128, k = TAU / L, sm = 9, p = (x: number): number => k * (x - 20) - (TAU * t) / 3, g = 166;
    let s = line(12, 14, 350, 14, "pp-ground") + line(12, 98, 350, 98, "pp-ground");
    for (let x = 26; x < 344; x += 7) { const u = x + sm * Math.cos(p(x)), on = x === 180; s += line(u, on ? 17 : 19, u, on ? 95 : 93, on ? "pp-b pp-thick" : "pp-ring"); }
    const m = 180 + sm;
    s += line(180 - sm, 106, m, 106, "pp-b") + line(180 - sm, 102, 180 - sm, 110, "pp-b") + line(m, 102, m, 110, "pp-b");
    return s + arrow(26, g, 352, g, "pp-thin", 7) + arrow(26, g + 40, 26, g - 44, "pp-thin", 7) + wave(26, 340, g, (x) => 30 * Math.sin(p(x)), "pp-a", 110) + text(32, g - 38, `Δ${sym("P")}`, "start") + text(348, g + 18, sym("x"));
  },
};
const tubes = (closed: boolean) => (t: number): string => {
  const x0 = 92, L = 236, ms = closed ? [1, 3, 5] : [1, 2, 3];
  let s = "";
  ms.forEach((m, i) => {
    const y = 34 + i * 64, k = (m * Math.PI) / (closed ? 2 * L : L), shape = (u: number): number => (closed ? Math.sin(k * u) : Math.cos(k * u)), c = Math.cos((m * TAU * t) / (closed ? 6 : 4));
    s += line(x0, y - 23, x0 + L, y - 23, "pp-ground") + line(x0, y + 23, x0 + L, y + 23, "pp-ground") + (closed ? line(x0, y - 24, x0, y + 24, "pp-a pp-thick") : "");
    for (let u = closed ? 6 : 0; u <= L; u += closed ? 11.5 : 11.8) s += line(x0 + u + 8 * c * shape(u), y - 19, x0 + u + 8 * c * shape(u), y + 19, "pp-thin");
    for (const q of [1, -1]) s += wave(x0, x0 + L, y, (x) => q * 17 * shape(x - x0), q > 0 ? "pp-b" : "pp-b pp-dash", 60);
    s += text(8, y - 3, `${sym("n")} = ${m}`, "start") + text(8, y + 17, `${lab("λ", String(m))} = ${closed ? "4" + sym("L") + (m > 1 ? `/${m}` : "") : m === 2 ? sym("L") : "2" + sym("L") + (m > 1 ? `/${m}` : "")}`, "start");
  });
  return s + span(x0, 200, x0 + L, 200, sym("L"));
};
const closedTube: Picture = {
  entries: ["tube-closed-wavelength", "tube-closed-frequency"], title: "Sounds that fit in a tube with one closed end", w: 360, h: 228, still: 0.3, loop: 6,
  alt: "Three tubes closed on the left and open on the right. Curves show how far the air swings at each place. They are zero at the closed end and largest at the open end, with 1, 3 and 5 quarter waves in the tube.",
  caption: "The brown curves show how far the air can swing at each place. At the closed end it cannot move, and at the open end it swings most. So 1, 3, 5 or any odd number of quarter waves fit, but no even number. The grey lines are layers of air. Their swings are enlarged and slowed down.",
  draw: tubes(true),
};
const openTube: Picture = {
  entries: ["tube-open-wavelength", "tube-open-frequency"], title: "Sounds that fit in a tube open at both ends", w: 360, h: 228, still: 0.3, loop: 4,
  alt: "Three tubes open at both ends. Curves show how far the air swings at each place. They are largest at both ends, with 1, 2 and 3 half waves in the tube.",
  caption: "The brown curves show how far the air can swing at each place. It swings most at the two open ends. So 1, 2, 3 or any whole number of half waves fit. The grey lines are layers of air. Their swings are enlarged and slowed down.",
  draw: tubes(false),
};
const beats: Picture = {
  entries: ["beat-frequency"], title: "Two tones that drift in and out of step", w: 360, h: 226, still: 0,
  alt: "Two waves of slightly different frequency drawn over each other for one second. Their sum below swells twice and fades in between.",
  caption: "One second of two equally strong tones, with 10 and 12 swings a second. Where they are in step the sum is loud. Where they are opposite it fades. That happens 12 − 10 = 2 times a second. Tones that we can hear swing much faster, but beat in the same way.",
  draw() {
    const x0 = 20, W = 320, a = (f: number, q: number) => (x: number): number => q * 20 * Math.cos((TAU * f * (x - x0)) / W), one = a(10, 1), two = a(12, -1);
    let s = line(x0, 38, x0 + W, 38, "pp-thin") + wave(x0, x0 + W, 38, one, "pp-b", 240) + wave(x0, x0 + W, 38, two, "pp-c pp-dots", 240) + line(x0, 124, x0 + W, 124, "pp-thin") + wave(x0, x0 + W, 124, (x) => one(x) + two(x), "pp-a", 320);
    for (const q of [1, -1]) s += wave(x0, x0 + W, 124, (x) => q * 40 * Math.abs(Math.sin((TAU * (x - x0)) / W)), "pp-thin pp-dash", 120);
    for (const [q, l] of [[0.25, "loud"], [0.5, "quiet"], [0.75, "loud"]] as const) s += text(x0 + q * W, 184, l, "middle", "pp-small");
    return s + span(x0, 196, x0 + W, 196, "1 second");
  },
};
export const EAR = 0.5; // speed of the moving listener, as a share of the speed of sound
const listener: Picture = {
  entries: ["doppler-moving-observer"], title: "A listener who goes to meet the sound", w: 360, h: 206, still: 4.1, loop: 5.2,
  alt: "Rings of sound spread from a source that stands still. A listener on the left stands still too. A listener on the right moves towards the source and has met more rings in the same time.",
  caption: "The source stands still and sends out rings evenly. The listener on the left also stands still. The one on the right moves towards the source at half the speed of sound and meets three rings while the other meets two. So the pitch is one and a half times as high.",
  draw(t) {
    const v = 40, T = 0.5, sx = 130, y = 88, x = 350 - v * EAR * t;
    let s = "";
    for (let r = v * (t % T); r < 250; r += v * T) if (r > 7) s += dot(sx, y, r, "pp-ring");
    s = `<clipPath id="pp-air"><rect width="360" height="168"/></clipPath><g clip-path="url(#pp-air)">${s}</g>` + dot(sx, y, 7, "pp-b pp-full") + dot(30, y, 8, "pp-c pp-full") + dot(x, y, 8, "pp-c pp-full") + arrow(x - 10, y, x - 42, y, "pp-c") + text(x - 26, y - 11, lab("v", "o"), "middle", "pp-on");
    return s + text(8, 184, "at rest", "start", "pp-small") + text(8, 201, `rings met: ${Math.floor(t / T + 1e-9)}`, "start", "pp-small") + text(352, 184, "moving", "end", "pp-small") + text(352, 201, `rings met: ${Math.floor((t / T) * (1 + EAR) + 1e-9)}`, "end", "pp-small");
  },
};
export const JET = { v: 40, vs: 80, theta: Math.asin(40 / 80) };
const cone: Picture = {
  entries: ["shock-wave-angle", "mach-number"], title: "Faster than its own sound", w: 360, h: 226, still: 1.3, loop: 2,
  alt: "A source moves to the right faster than the rings of sound it sends out. The rings all touch two straight lines that form a cone behind it. The angle between the cone and the path is theta.",
  caption: "The source moves at twice the speed of sound, which is Mach 2. It outruns every ring it sends out, and the rings pile up along the two straight lines: the shock wave. In a time t the sound goes vt and the source goes v_s t. Their ratio is sin θ, here 1/2.",
  draw(t) {
    const { v, vs, theta: th } = JET, y = 112, x = 136 + vs * t, u = t + 1.05, px = x - vs * u, r = v * u, back = 230;
    let s = "";
    for (let e = Math.floor(t / 0.35) * 0.35; e > -5; e -= 0.35) { const q = v * (t - e); if (q > 1 && q < 190) s += dot(136 + vs * e, y, q, "pp-thin"); }
    s = `<clipPath id="pp-jet"><rect width="360" height="226"/></clipPath><g clip-path="url(#pp-jet)">${s}${line(x, y, x - back * Math.cos(th), y - back * Math.sin(th), "pp-a pp-thick")}${line(x, y, x - back * Math.cos(th), y + back * Math.sin(th), "pp-a pp-thick")}${dot(px, y, r, "pp-ring")}</g>`;
    s += line(px, y, x, y, "pp-line") + line(px, y, px + r * Math.sin(th), y - r * Math.cos(th), "pp-c") + dot(px, y, 3, "pp-line pp-full") + arc(x, y, 60, Math.PI - th, Math.PI, "pp-line") + text(x - 43 * Math.cos(th / 2), y - 43 * Math.sin(th / 2) + 5, sym("θ"), "middle", "pp-on");
    return s + text(px + r * Math.sin(th) * 0.5 - 9, y - r * Math.cos(th) * 0.5 - 2, `${sym("v")}${sym("t")}`, "end", "pp-on") + text(px + 24, y + 20, `${lab("v", "s")}${sym("t")}`, "middle", "pp-on") + arrow(x + 8, y, x + 46, y, "pp-b") + text(x + 26, y - 9, lab("v", "s"), "middle", "pp-on") + dot(x, y, 6, "pp-b pp-full");
  },
};

// Added 26 December 2026.
export const PERIODS = [{ T: 0.5, f: 2 }, { T: 0.1, f: 10 }]; // in seconds, and swings in each second
const perSecond: Picture = {
  entries: ["period-frequency"], title: "Swings in one second", w: 360, h: 216, still: 0,
  alt: "Two wavy curves of position against time, over the same second. In the upper one a full swing takes 0.5 seconds and two fit. In the lower one a full swing takes 0.1 seconds and ten fit.",
  caption: "Each curve shows the position of something that swings to and fro, over the same second. The period T is the time for one full swing, there and back, and the frequency f is the number of swings in each second, so f = 1/T. A fifth of the period gives five times the frequency. This works for any motion that repeats at regular intervals, and one swing per second is called one hertz.",
  draw() {
    const x0 = 24, w = 312, g = 188;
    let s = [0, 0.5, 1].map((u) => line(x0 + w * u, 38, x0 + w * u, g + 6, "pp-thin pp-dots") + text(x0 + w * u, g + 23, u ? `${u} s` : "0")).join("");
    PERIODS.forEach(({ T, f }, i) => { const y = 66 + 86 * i; s += line(x0, y, x0 + w, y, "pp-thin") + wave(x0, x0 + w, y, (x) => 21 * Math.sin((TAU * (x - x0)) / (w * T)), i ? "pp-b" : "pp-a", 240) + span(x0, y - 31, x0 + w * T, y - 31, "") + text(x0 - 5, y - 40, `${sym("T")} = ${T} s`, "start", "pp-on") + text(x0 + w, y - 28, `${sym("f")} = ${f} per second`, "end", "pp-on"); });
    return s + arrow(x0, g, 354, g, "pp-line", 7) + text(x0 + w * 0.75, g + 23, "time", "middle", "pp-small");
  },
};
export const PACKED = [{ lambda: 0.5, k: 4 * Math.PI }, { lambda: 0.25, k: 8 * Math.PI }]; // in metres, and radians per metre
const packed: Picture = {
  entries: ["wave-number"], title: "Radians in one metre", w: 360, h: 240, still: 0,
  alt: "Two sine waves over the same metre of a ruler. Two full waves of the upper one fit, which is 4 pi radians. Four full waves of the lower one fit, which is 8 pi radians.",
  caption: "Two waves at one moment, over the same metre. One full wave is one cycle, or 2π radians, and the numbers under each curve count the radians from the left. The wave number k is the number of radians in each metre, so half the wavelength λ gives twice the wave number. Both waves are sine curves that keep repeating.",
  draw() {
    const x0 = 20, w = 226, g = 212;
    let s = "";
    PACKED.forEach(({ lambda, k }, i) => {
      const y = 52 + 98 * i;
      s += line(x0, y, x0 + w, y, "pp-thin") + wave(x0, x0 + w, y, (x) => 18 * Math.sin((k * (x - x0)) / w), i ? "pp-b" : "pp-a", 160) + span(x0, y - 27, x0 + w * lambda, y - 27, "") + text(x0 + (w * lambda) / 2, y - 22, sym("λ"), "middle", "pp-on");
      for (let j = 0; j * lambda <= 1; j++) s += line(x0 + w * lambda * j, y - 4, x0 + w * lambda * j, y + 25, "pp-line") + text(x0 + w * lambda * j, y + 40, j ? `${2 * j}π` : "0");
      s += text(260, y - 2, `${sym("k")} = ${2 / lambda}π rad/m`, "start") + text(260, y + 17, `≈ ${k.toFixed(1)} rad/m`, "start");
    });
    s += line(x0, g, x0 + w, g, "pp-ground");
    for (const u of range(0, 1, 10)) s += line(x0 + w * u, g, x0 + w * u, g + (Math.round(u * 10) % 5 ? 4 : 8), "pp-line");
    return s + text(x0, g + 23, "0") + text(x0 + w / 2, g + 23, "0.5 m") + text(x0 + w, g + 23, "1 m");
  },
};

export const WAVES: Picture[] = [swing, standing, siren, springs, pull, circle, well, pendulums, tilt, rod, twist, damped, driven, peaks, travel, bent, strings, lumps, tiles, phases, modes, air, closedTube, openTube, beats, listener, cone, perSecond, packed];
