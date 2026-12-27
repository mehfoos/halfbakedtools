// Drawings: vibration, sound in rooms, control, fracture and fatigue, strong and stiff materials, contact, and signals.
import { arc, area, arrow, axes, box, coil, dot, line, n, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

type Pt = [number, number];
const TAU = 2 * Math.PI;
const rect = (x: number, y: number, w: number, h: number, cls: string): string => area([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], cls);
/** An upright spring between two heights. */
const hung = (x: number, top: number, end: number, turns = 6, r = 8): string => path([[x, top], ...range(0, turns * 2, turns * 2).slice(1, -1).map((i): Pt => [x + (i % 2 ? r : -r), top + 4 + ((end - top - 8) * i) / (turns * 2)]), [x, end]], "pp-line");
const curve = (a: number, b: number, k: number, x: (u: number) => number, y: (u: number) => number, cls: string): string => path(range(a, b, k).map((u): Pt => [x(u), y(u)]), cls);
const tick = (x: number, y: number, label: string): string => line(x, y - 4, x, y + 4, "pp-line") + text(x, y + 19, label);

// ---------- vibration ----------
/** Place after a release from rest at 1, with the damping ratio z. The time s counts in units of 1/ω_n. */
export function release(z: number, s: number): number {
  if (z === 1) return (1 + s) * Math.exp(-s);
  const b = Math.sqrt(Math.abs(1 - z * z));
  return Math.exp(-z * s) * (z < 1 ? Math.cos(b * s) + (z / b) * Math.sin(b * s) : Math.cosh(b * s) + (z / b) * Math.sinh(b * s));
}
const DAMPED = [{ z: 0.1, cls: "pp-a" }, { z: 1, cls: "pp-b pp-dash" }, { z: 2, cls: "pp-c pp-dots" }];
const letGo: Picture = {
  entries: ["damping-ratio"], title: "Let go with weak, critical and strong damping", w: 360, h: 214, still: 1.2, loop: 6,
  alt: "Three equal weights on equal springs are let go from the same height. With a damping ratio of 0.1 the weight swings many times. With 1 it returns without swinging past, and with 2 it creeps back more slowly. A graph shows the three paths.",
  caption: "Three equal weights on equal springs start from rest at the same height. Only the dampers, which are not drawn, are different. With ζ = 0.1 the weight swings many times. With ζ = 1 it comes back without going past the resting line, and with ζ = 2 it does too, but more slowly.",
  draw(t) {
    const mid = 104, A = 54, w = 2.5, gx = 176, px = 11, at = (z: number, s: number): number => mid - A * release(z, s);
    return line(4, 12, 152, 12, "pp-ground") + line(4, mid, 350, mid, "pp-thin") + arrow(gx, mid, 354, mid, "pp-thin", 7) + line(gx, 36, gx, 182, "pp-thin") + text(348, mid + 18, sym("t"))
      + DAMPED.map(({ z, cls }, i) => { const x = 28 + i * 50, y = at(z, w * t); return hung(x, 12, y - 12) + box(x - 15, y - 12, 30, 24) + dot(x, y, 3.5, `${cls.split(" ")[0]} pp-full`) + text(x, 202, `${i ? "" : `${sym("ζ")} = `}${z}`); }).join("")
      + DAMPED.map(({ z, cls }) => curve(0, 15, 150, (s) => gx + px * s, (s) => at(z, s), cls)).join("") + DAMPED.map(({ z, cls }) => dot(gx + px * w * t, at(z, w * t), 5, `${cls.split(" ")[0]} pp-full`)).join("")
      + text(gx + 73, 58, "0.1", "middle", "pp-on") + text(gx + 34, 47, "2") + line(gx + 31, 51, gx + 26, at(2, 2.4) - 3, "pp-thin") + text(gx + 62, 147, "1") + line(gx + 57, 137, gx + 35, at(1, 3.2) + 3, "pp-thin");
  },
};
export const PEAKS = { x: [27, 18, 12, 8], delta: Math.log(1.5) }; // each peak is two thirds of the one before
export const PEAKS_ZETA = PEAKS.delta / Math.hypot(TAU, PEAKS.delta);
const shrinking: Picture = {
  entries: ["logarithmic-decrement", "decrement-damping-ratio"], title: "Every peak is the same share of the last one", w: 360, h: 206, still: 0,
  alt: "A swing dies away. Its peaks are 27, 18, 12 and 8 millimetres high, each two thirds of the one before. Beside it the logarithms of the peaks step down by equal amounts, each marked delta.",
  caption: "Each peak is two thirds as high as the one before. So on a scale of logarithms the peaks go down in equal steps, and one step is the logarithmic decrement δ. Here it is ln(27/18) = 0.41, or a third of ln(27/8), and it belongs to a damping ratio of 0.064. Nothing drives the weight after the start.",
  draw() {
    const gx = 34, mid = 104, k = 2.7, per = 60, lx = 282, ly = (i: number): number => 40 + i * 34;
    let s = arrow(gx, mid, 248, mid, "pp-thin", 7) + arrow(gx, 178, gx, 12, "pp-thin", 7) + text(gx - 8, 20, sym("x"), "end") + text(242, mid + 18, sym("t")) + curve(0, 3.25, 60, (c) => gx + per * c, (c) => mid - k * 27 * 1.5 ** -c, "pp-b pp-dash") + curve(0, 3.25, 200, (c) => gx + per * c, (c) => mid - k * 27 * release(PEAKS_ZETA, (TAU * c) / Math.sqrt(1 - PEAKS_ZETA ** 2)), "pp-a");
    PEAKS.x.forEach((x, i) => { s += line(gx + per * i, mid, gx + per * i, mid - k * x, "pp-line") + dot(gx + per * i, mid - k * x, 4, "pp-a pp-full") + text(gx + per * i + 7, mid - k * x - 6, i === 0 ? `${sym("x", "1")} = 27 mm` : i === 3 ? `${sym("x", "n")} = 8` : String(x), "start", "pp-on"); });
    s += line(gx, 178, gx, 192, "pp-thin") + line(gx + 3 * per, mid, gx + 3 * per, 192, "pp-thin pp-dash") + span(gx, 188, gx + 3 * per, 188, "") + text(gx + 1.5 * per, 181, `${sym("n")} = 3 cycles`);
    s += arrow(lx - 16, 160, lx - 16, 12, "pp-thin", 7) + text(lx - 6, 20, `ln ${sym("x")}`, "start");
    for (const i of [0, 1, 2, 3]) s += (i < 3 ? line(lx + 20 * i, ly(i), lx + 20 * (i + 1), ly(i), "pp-thin") + line(lx + 20 * (i + 1), ly(i), lx + 20 * (i + 1), ly(i + 1), "pp-b") + text(lx + 20 * i + 28, (ly(i) + ly(i + 1)) / 2 + 5, sym("δ"), "start") : "");
    return s + [0, 1, 2, 3].map((i) => dot(lx + 20 * i, ly(i), 4, "pp-a pp-full")).join("");
  },
};
/** The mass on a shaking floor: its movement for each unit of the floor's, and how far it lags. */
export function shaken(r: number, z: number): { size: number; lag: number } {
  const c = 2 * z * r;
  return { size: Math.hypot(1, c) / Math.hypot(1 - r * r, c), lag: Math.atan2(c, 1 - r * r) - Math.atan(c) };
}
export const FLOOR = { zeta: 0.2, r: [0.5, 1, 3] };
const isolation: Picture = {
  entries: ["displacement-transmissibility"], title: "Three machines on shaking floors", w: 360, h: 236, still: 0.8, loop: 4,
  alt: "Three equal machines stand on equal springs and dampers. The floors move by the same small distance but at different rates. The first machine moves a little more than its floor, the second far more, and the third hardly at all.",
  caption: "All floors move up and down by the same distance Y. Shaken at half its natural frequency, the machine moves 1.3 times as far as the floor, and at the natural frequency 2.7 times. Only above √2 times the natural frequency does it move less, here a fifth at three times. The damping ratio is 0.2, and the start of the motion is over.",
  draw(t) {
    return FLOOR.r.map((r, i) => {
      const x = 62 + i * 118, Y = 8, { size, lag } = shaken(r, FLOOR.zeta), w = (TAU / 2) * r, floor = 190 - Y * Math.sin(w * t), A = Y * size, y = 96 - A * Math.sin(w * t - lag), bot = y + 14;
      return line(x - 46, 96 - A, x + 46, 96 - A, "pp-thin pp-dash") + line(x - 46, 96 + A, x + 46, 96 + A, "pp-thin pp-dash") + line(x - 48, floor, x + 48, floor, "pp-ground") + range(0, 8, 8).map((q) => line(x - 40 + q * 11, floor + 1, x - 46 + q * 11, floor + 8, "pp-thin")).join("")
        + hung(x - 13, bot, floor) + path([[x + 6, floor - 48], [x + 6, floor - 1], [x + 22, floor - 1], [x + 22, floor - 48]], "pp-line") + line(x + 14, bot, x + 14, bot + 56, "pp-line") + line(x + 7, bot + 56, x + 21, bot + 56, "pp-a") + box(x - 26, y - 14, 52, 28)
        + text(x, 34, `${size.toFixed(1)} ${sym("Y")}`) + text(x, 226, `${i ? "" : `${sym("r")} = `}${r}`);
    }).join("");
  },
};
/** The force has 0.6 of the squared natural frequency of the machine alone, and the absorber a quarter of its mass. Sizes in units of F₀/k₁. */
export const ABSORBER = { w2: 0.6, m2: 0.25, k2: 0.6 * 0.25, alone: 1 / (1 - 0.6), small: 1 / (0.6 * 0.25) };
const absorber: Picture = {
  entries: ["tuned-vibration-absorber"], title: "The small mass moves instead", w: 360, h: 236, still: 0.5, loop: 2,
  alt: "Two equal machines on springs are pushed up and down by equal forces F. The left one shakes. The right one carries a small mass on its own spring. That mass swings widely, and the machine stands still, with two equal and opposite forces on it.",
  caption: "Both machines are shaken by the same force F. On the right a small mass m₂ is added, with a spring k₂ that suits this one frequency. The mass swings so that its spring pushes and pulls the machine (green arrow) just against F, and the machine stays still. This holds without damping, and only the steady swing at the frequency of the force is shown.",
  draw(t) {
    const s = Math.sin((TAU * t) / 2), u = 4, floor = 216, y0 = 146, F = 32 * s, xl = 80, xr = 244;
    const machine = (x: number, y: number): string => hung(x, y + 20, floor, 5, 12) + box(x - 38, y - 20, 76, 40) + text(x, y + 5, "machine") + vector(x - 50, y, 0, -F, "pp-b") + dot(x - 50, y, 2.5, "pp-b pp-full") + text(x - 62, y + 5, sym("F"));
    const yl = y0 - u * ABSORBER.alone * s, ys = 50 + u * ABSORBER.small * s;
    return line(20, floor, 340, floor, "pp-ground") + [1, -1].map((q) => line(xl - 40, y0 - 20 + q * u * ABSORBER.alone, xl + 48, y0 - 20 + q * u * ABSORBER.alone, "pp-thin pp-dash")).join("") + machine(xl, yl) + machine(xr, y0)
      + hung(xr, ys + 12, y0 - 20, 6, 8) + box(xr - 20, ys - 12, 40, 24) + text(xr, ys + 6, sym("m", "2")) + text(xr + 17, 104, sym("k", "2"), "start", "pp-on") + vector(xr + 50, y0, 0, F, "pp-c") + dot(xr + 50, y0, 2.5, "pp-c pp-full") + text(xr + 60, y0 + 5, `from ${sym("k", "2")}`, "start", "pp-small") + text(xl, 232, "alone", "middle", "pp-small") + text(xr, 232, "with an absorber", "middle", "pp-small");
  },
};
export const BEAM = 0.5969 * Math.PI; // βL of the lowest tone: π/2 times 1.1937
/** Shape of a clamped bar in its lowest tone, at the share u of its length. The free end counts as 1. */
export function plucked(u: number): number {
  const b = BEAM, k = (Math.cosh(b) + Math.cos(b)) / (Math.sinh(b) + Math.sin(b)), f = (x: number): number => Math.cosh(x) - Math.cos(x) - k * (Math.sinh(x) - Math.sin(x));
  return f(b * u) / f(b);
}
const rulers: Picture = {
  entries: ["cantilever-bar-frequencies"], title: "Half as long, four times as fast", w: 360, h: 222, still: 0.25, loop: 2,
  alt: "Two rulers are held at the edge of a table and swing up and down in a single curve. The upper one is half as long and swings four times in the time in which the lower one swings once.",
  caption: "Two rulers of the same material and thickness, each in its lowest tone. The one with half the free length L swings four times as fast. Both are slowed down very much, and the bending is enlarged. Each ruler also has higher tones: the next one is 6.3 times as high as its lowest, so not a whole multiple.",
  draw(t) {
    const x0 = 76, one = (y: number, L: number, turns: number): string => {
      const at = (q: number, cls: string): string => curve(0, 1, 30, (u) => x0 + L * u, (u) => y - 24 * q * plucked(u), cls);
      return at(1, "pp-thin pp-dash") + at(-1, "pp-thin pp-dash") + box(14, y + 2, x0 - 14, 30) + box(38, y - 16, x0 - 38, 14) + line(22, y, x0, y, "pp-a pp-thick") + at(Math.cos((TAU * turns * t) / 2), "pp-a pp-thick") + span(x0, y + 44, x0 + L, y + 44, "", -1);
    };
    return one(46, 120, 4) + text(x0 + 60, 82, `½${sym("L")}`) + text(236, 51, `4${sym("f", "1")}`, "start") + one(154, 240, 1) + text(x0 + 120, 215, sym("L")) + text(330, 126, sym("f", "1"));
  },
};

// ---------- sound in rooms ----------
/** Average number of hits on the walls until 60 dB are lost, by the two formulas. The time between two hits is 4V/(Sc). */
export const hits = (alpha: number): { eyring: number; sabine: number } => ({ eyring: (-6 * Math.LN10) / Math.log(1 - alpha), sabine: (6 * Math.LN10) / alpha });
const room: Picture = {
  entries: ["sabine-reverberation-time", "eyring-reverberation-time"], title: "Each hit takes its share of the sound", w: 360, h: 212, still: 0,
  alt: "Left: a ray of sound bounces around a room and gets weaker at each wall: 1, a half, a quarter, an eighth. Right: the sound level falls in straight lines to minus 60 decibels, steeply for strong absorption. The lines by Eyring reach it sooner than those by Sabine.",
  caption: "Left: the walls take half of the sound at each hit, so the absorption coefficient α is 0.5. Right: the level against the average number of hits; the time until it has fallen by 60 dB is T₆₀. Sabine's formula (dashed) gives a longer time than Eyring's: by 12 % for α = 0.2 and by 39 % for α = 0.5. For less absorption the two come together.",
  draw() {
    const X = 12, Y = 38, W = 128, H = 104, p: Pt[] = [[X + 14, Y + 86]]; let dx = 1, dy = -1.3;
    while (p.length < 5) { const [x, y] = p[p.length - 1]!, a = (dx > 0 ? X + W - x : X - x) / dx, b = (dy > 0 ? Y + H - y : Y - y) / dy, q = Math.min(a, b); p.push([x + dx * q, y + dy * q]); if (a < b) dx = -dx; else dy = -dy; }
    const legs = ["pp-a pp-thick", "pp-a", "pp-line", "pp-thin"], gx = 196, gy = 48, k = 2.05, d = 1.7, u = (a: number, e: "eyring" | "sabine", cls: string): string => line(gx, gy, gx + k * hits(a)[e], gy + 60 * d, cls);
    let s = rect(X, Y, W, H, "pp-block");
    legs.forEach((c, i) => { s += line(...p[i]!, ...p[i + 1]!, c); });
    legs.forEach((_, i) => { const [a, b] = [p[i]!, p[i + 1]!], [f, ex, ey] = ([[0.3, -9, -4], [0.5, 10, 2], [0.5, 12, 8], [0.25, -12, 8]] as const)[i]!; s += text(a[0] + f * (b[0] - a[0]) + ex, a[1] + f * (b[1] - a[1]) + ey, ["1", "½", "¼", "⅛"][i]!, "middle", "pp-on"); });
    return s + dot(...p[0]!, 5, "pp-b pp-full") + text(X + W / 2, Y + H + 22, `${sym("α")} = 0.5`) + arrow(gx, gy, 354, gy, "pp-thin", 7) + arrow(gx, gy, gx, gy + 60 * d + 24, "pp-thin", 7) + text(354, gy - 8, "hits on the walls", "end", "pp-small") + text(gx - 6, gy + 5, "0", "end") + text(gx - 6, gy + 60 * d + 5, "−60 dB", "end", "pp-on") + line(gx, gy + 60 * d, 354, gy + 60 * d, "pp-line")
      + u(0.5, "eyring", "pp-a") + u(0.5, "sabine", "pp-b pp-dash") + u(0.2, "eyring", "pp-a") + u(0.2, "sabine", "pp-b pp-dash") + text(gx + 50, gy + 60 * d + 19, `${sym("α")} = 0.5`) + text(gx + 134, gy + 60 * d + 19, "0.2") + line(196, 199, 216, 199, "pp-a") + text(221, 204, "Eyring", "start", "pp-small") + line(272, 199, 292, 199, "pp-b pp-dash") + text(297, 204, "Sabine", "start", "pp-small");
  },
};
/** Levels in dB against that of the echoes in the first room. Distances in units of its critical distance. */
export const HALL = { direct: (d: number): number => -20 * Math.log10(d), echo2: 10 * Math.log10(1 / 4), sum: (a: number, b: number): number => 10 * Math.log10(10 ** (a / 10) + 10 ** (b / 10)) };
const nearFar: Picture = {
  entries: ["critical-distance", "adding-sound-levels"], title: "Walking away from a loudspeaker", w: 360, h: 226, still: 0,
  alt: "Sound level against distance from a loudspeaker. The direct sound falls, the level of the echoes is the same everywhere, and the two cross at the critical distance. There the total is 3 decibels higher than either. In a room with weaker echoes the crossing lies twice as far away.",
  caption: "The direct sound gets weaker with the distance, while the echoes are about equally strong everywhere. At the critical distance the two are equal, and together they are 3 dB louder than one alone, not twice as many decibels. In a room of the same size with a quarter of the reverberation time, the echoes are 6 dB weaker and the critical distance is doubled.",
  draw() {
    const gx = 44, gy = 188, px = 66, k = 5.4, y = (L: number): number => 122 - k * L, x = (d: number): number => gx + px * d, a = 10 ** (-17 / 20);
    return axes(gx, gy, 310, 172, "", "") + text(350, gy + 18, "distance", "end", "pp-small") + text(gx + 8, 24, "level", "start", "pp-small") + path([[8, 176], [18, 176], [30, 166], [30, 200], [18, 190], [8, 190]].concat([[8, 176]]) as Pt[], "pp-block")
      + line(gx, y(0), x(4.6), y(0), "pp-c pp-dash") + line(gx, y(HALL.echo2), x(4.6), y(HALL.echo2), "pp-c pp-dots") + curve(a, 3.9, 80, x, (d) => y(HALL.direct(d)), "pp-b") + curve(a * 1.01, 4.6, 80, x, (d) => y(HALL.sum(HALL.direct(d), 0)), "pp-a pp-thick")
      + line(x(1), y(0), x(1), gy, "pp-thin pp-dash") + line(x(2), y(HALL.echo2), x(2), gy, "pp-thin pp-dash") + dot(x(1), y(0), 4.5, "pp-b pp-full") + dot(x(2), y(HALL.echo2), 4.5, "pp-b pp-full") + text(x(1), gy + 19, sym("d", "c")) + text(x(2), gy + 19, `2${sym("d", "c")}`)
      + line(x(1), y(0), x(1), y(HALL.sum(0, 0)), "pp-line") + text(x(1) + 9, y(3) - 9, "3 dB higher", "start") + text(x(4.6), y(0) - 12, "both together", "end") + text(x(4.6), y(0) + 15, "echoes", "end", "pp-small") + text(x(4.6), y(HALL.echo2) + 16, "echoes, other room", "end", "pp-small") + text(x(0.28), 178, "direct", "start", "pp-small") + line(x(0.6), 164, x(0.84), y(HALL.direct(0.84)) + 4, "pp-thin");
  },
};
/** πfρ_v h/(ρ₀c) of the first wall, for sound that arrives straight on. The others have twice as much. */
export const WALLS = [3, 6, 6].map((x) => ({ x, left: 1 / Math.hypot(1, x), lag: Math.atan(x), TL: 10 * Math.log10(1 + x * x) }));
const neighbours: Picture = {
  entries: ["mass-law-transmission-loss"], title: "Twice the wall, or twice the frequency", w: 360, h: 232, still: 0.4, loop: 2,
  alt: "Three walls with the same strong sound wave arriving from the left and a weak one leaving on the right. Behind the second wall, twice as thick, and behind the third, with twice the frequency, the wave is about half as high as behind the first.",
  caption: "The curves show the pressure of the sound before and behind a wall. A wall that is twice as thick has twice the mass, and lets through a wave about half as high: about 6 dB less. Twice the frequency does the same. The sound arrives straight on, only the mass of the wall counts here, and the reflected sound is not drawn.",
  draw(t) {
    return WALLS.map((o, i) => {
      const y = 46 + i * 76, th = i === 1 ? 18 : 9, x0 = 176, k = TAU / (i === 2 ? 32 : 64), w = (TAU * (i === 2 ? 2 : 1)) / 2, p = (x: number): number => y - 20 * Math.sin(w * t - k * (x - x0)), q = (x: number): number => y - 20 * o.left * Math.sin(w * t - k * (x - x0 - th) - o.lag);
      return line(8, y, x0, y, "pp-thin") + line(x0 + th, y, 352, y, "pp-thin") + curve(8, x0, 170, (x) => x, p, "pp-a") + curve(x0 + th, 352, 160, (x) => x, q, "pp-b") + rect(x0, y - 34, th, 62, "pp-block") + text(12, y - 27, i === 2 ? `2${sym("f")}` : sym("f"), "start") + text(x0 - 7, y - 27, i === 1 ? `2${sym("h")}` : sym("h"), "end") + text(352, y - 18, `${sym("TL")} = ${Math.round(o.TL)} dB`, "end");
    }).join("");
  },
};

// ---------- control ----------
export const LAGS = [1 / 3, 1, 3].map((wT) => ({ wT, size: 1 / Math.hypot(1, wT), lag: Math.atan(wT) }));
const follower: Picture = {
  entries: ["first-order-frequency-response"], title: "Too slow to follow", w: 360, h: 226, still: 0.5, loop: 6,
  alt: "Three rows, each with a damper fixed to a wall, a joint, and a spring whose free end is moved back and forth. With slow movement the joint follows almost fully. With movement nine times as fast it moves by only a third as much.",
  caption: "The right end of each spring is moved back and forth by the same distance X. The damper holds the joint back, so it moves only by Y, between the dashed lines, and comes later. Moved slowly it follows almost fully, and when ωT is 3 it moves by about a third of X. T is the same in all rows, the parts have no mass, and the start of the motion is over.",
  draw(t) {
    return line(14, 10, 14, 206, "pp-ground") + LAGS.map(({ wT, size, lag }, i) => {
      const y = 50 + i * 66, X = 30, w = (TAU / 6) * [1, 3, 9][i]!, e = 262 + X * Math.sin(w * t), j = 150 + X * size * Math.sin(w * t - lag), lim = (c: number, a: number, cls: string): string => [-1, 1].map((q) => line(c + q * a, y - 24, c + q * a, y + 24, cls)).join("");
      return lim(150, X * size, "pp-thin pp-dash") + lim(262, X, "pp-thin pp-dash") + path([[114, y - 12], [36, y - 12], [36, y + 12], [114, y + 12]], "pp-line") + line(14, y, 36, y, "pp-line") + line(j - 72, y, j, y, "pp-line") + line(j - 72, y - 10, j - 72, y + 10, "pp-a pp-thick") + coil(j, e, y, 7, 8) + dot(j, y, 6, "pp-b pp-full") + dot(e, y, 6, "pp-a pp-full") + text(352, y + 5, `${sym("ω")}${sym("T")} = ${["⅓", "1", "3"][i]}`, "end");
    }).join("") + span(150 - 30 * LAGS[0]!.size, 17, 150 + 30 * LAGS[0]!.size, 17, "") + text(188, 22, `2${sym("Y")}`, "start") + span(232, 17, 292, 17, "") + text(302, 22, `2${sym("X")}`, "start") + text(150, 218, "joint", "middle", "pp-small") + text(262, 218, "moved end", "middle", "pp-small");
  },
};
export const STEP = [0.3, 0.6].map((z) => ({ z, over: Math.exp((-Math.PI * z) / Math.sqrt(1 - z * z)), peak: Math.PI / Math.sqrt(1 - z * z), settled: 4 / z }));
const jump: Picture = {
  entries: ["step-overshoot", "settling-time"], title: "Past the goal and back", w: 360, h: 226, still: 0,
  alt: "Two curves climb from zero to a final value. The one with a damping ratio of 0.3 shoots 37 percent past it and swings for a long time. The one with 0.6 goes past by 9 percent and settles in about half the time. A narrow band around the final value is shaded.",
  caption: "The system is told at one moment to go from 0 to a new value. M_p is how far it shoots past, as a part of that value: 37 % with ζ = 0.3 and 9 % with ζ = 0.6. The shaded band is 2 % to each side, and from the settling time t_s on, here even a little earlier, the curve stays inside it. Twice the damping ratio with the same ω_n halves t_s.",
  draw() {
    const gx = 34, gy = 186, px = 18.4, k = 112, X = (s: number): number => gx + px * s, Y = (v: number): number => gy - k * v, [a, b] = [STEP[0]!, STEP[1]!];
    return axes(gx, gy, 318, 172, sym("t"), "") + rect(gx, Y(1.02), 308, k * 0.04, "pp-area") + line(gx, Y(1), 342, Y(1), "pp-thin") + text(gx - 6, Y(1) + 5, "1", "end") + text(gx - 6, gy + 5, "0", "end") + curve(0, 16.6, 200, X, (s) => Y(1 - release(b.z, s)), "pp-b pp-dash") + curve(0, 16.6, 200, X, (s) => Y(1 - release(a.z, s)), "pp-a")
      + span(X(a.peak), Y(1), X(a.peak), Y(1 + a.over), "") + text(X(a.peak) + 27, Y(1.24), sym("M", "p"), "start") + text(X(a.peak) + 27, Y(1.38), `${sym("ζ")} = 0.3`, "start") + text(X(2.6), Y(0.62), `${sym("ζ")} = 0.6`, "start")
      + [a, b].map((o) => line(X(o.settled), Y(1), X(o.settled), gy + 6, "pp-thin pp-dash") + dot(X(o.settled), Y(1 - release(o.z, o.settled)), 4, `${o === a ? "pp-a" : "pp-b"} pp-full`) + text(X(o.settled), gy + 21, sym("t", "s")) + text(X(o.settled), gy + 36, `${sym("ζ")} = ${o.z}`, "middle", "pp-small")).join("");
  },
};
export const LOOPS = [9, 19].map((G) => ({ G, e: 1 / (1 + G), Y: G / (1 + G) })); // X = 1 and H = 1
const feedback: Picture = {
  entries: ["closed-loop-gain", "steady-state-error-step"], title: "Follow the numbers round the loop", w: 360, h: 236, still: 0,
  alt: "Two feedback loops with an input of 1. In the first the gain is 9, the difference 0.1 and the output 0.9. In the second the gain is 19, the difference 0.05 and the output 0.95.",
  caption: "The output Y goes back through H and is subtracted from the input X. The difference, times the gain G, makes the output, so it cannot be zero: nothing would be left to drive the output. It is the error e_ss that stays, 1/(1 + K_DC), where K_DC = GH is the steady gain once round the loop, here a plain number. A gain of 19 in place of 9 halves it, but the output changes by only 6 %.",
  draw() {
    return LOOPS.map(({ G, e, Y }, i) => {
      const y = 38 + i * 116, z = y + 52;
      return arrow(14, y, 71, y, "pp-a") + dot(84, y, 13, "pp-wheel") + arrow(97, y, 172, y, "pp-b") + box(172, y - 17, 64, 34) + arrow(236, y, 350, y, "pp-a") + dot(288, y, 3.5, "pp-a pp-full") + path([[288, y], [288, z], [236, z]], "pp-a") + arrow(246, z, 236, z, "pp-a") + box(172, z - 15, 64, 30) + line(172, z, 84, z, "pp-a") + arrow(84, z, 84, y + 13, "pp-a")
        + text(84, y + 5, "−") + text(36, y - 9, `${sym("X")} = 1`) + text(134, y - 9, String(e)) + text(204, y + 5, `${sym("G")} = ${G}`) + text(204, z + 5, `${sym("H")} = 1`) + text(318, y - 9, `${sym("Y")} = ${Y}`) + text(128, z - 7, String(Y));
    }).join("");
  },
};
/** An error that dies away while it swings, its sum since the start, and its slope. */
export const ERROR = { d: 0.35, w: 1.35, e: (t: number): number => Math.exp(-0.35 * t) * Math.cos(1.35 * t), sum: (t: number): number => (0.35 + Math.exp(-0.35 * t) * (1.35 * Math.sin(1.35 * t) - 0.35 * Math.cos(1.35 * t))) / (0.35 ** 2 + 1.35 ** 2), slope: (t: number): number => Math.exp(-0.35 * t) * (-0.35 * Math.cos(1.35 * t) - 1.35 * Math.sin(1.35 * t)) };
const three: Picture = {
  entries: ["pid-controller"], title: "Now, so far, and where to", w: 360, h: 214, still: 0.75, loop: 6,
  alt: "A curve of the error against time swings and dies away. At the moving point its height, the shaded area since the start and the slope are marked. Three arrows beside it show the parts P, I and D of the controller, which follow these three.",
  caption: "P follows the error e now, the height of the curve. I follows the shaded area since the start, with area below the line counted as negative, and D follows the slope. The controller adds the three. Here D already pulls back while the error is still positive but falling, which calms the swing.",
  draw(t) {
    const gx = 26, mid = 98, px = 34, k = 76, q = range(0, t, 80), pt = (u: number, v: number): Pt => [gx + px * u, mid - k * v], { e, sum, slope } = ERROR, m = (slope(t) * k) / px, L = 38 / Math.hypot(1, m), [x, y] = pt(t, e(t));
    const part = (cx: number, v: number, cls: string, label: string, small: string): string => vector(cx, mid, 0, -v, `${cls} pp-thick`) + (Math.abs(v) < 3 ? dot(cx, mid, 2.5, `${cls} pp-full`) : "") + text(cx, 188, label) + text(cx, 206, small, "middle", "pp-small");
    return (t > 0.02 ? area([pt(0, 0), ...q.map((u) => pt(u, Math.max(0, e(u)))), pt(t, 0)]) + area([pt(0, 0), ...q.map((u) => pt(u, Math.min(0, e(u)))), pt(t, 0)], "pp-area-b") : "") + arrow(gx, mid, 244, mid, "pp-thin", 7) + arrow(gx, 176, gx, 12, "pp-thin", 7) + text(gx - 8, 22, sym("e"), "end") + text(238, mid + 18, sym("t")) + curve(0, 6, 120, (u) => gx + px * u, (u) => mid - k * e(u), "pp-a")
      + line(x, mid, x, y, "pp-a") + line(x - Math.min(L, x - gx + 6), y + Math.min(L, x - gx + 6) * m, x + L, y - L * m, "pp-c") + dot(x, y, 5, "pp-a pp-full") + line(258, mid, 354, mid, "pp-thin") + part(272, 56 * e(t), "pp-a", "P", "height") + part(306, 72 * sum(t), "pp-b", "I", "area") + part(340, 44 * slope(t), "pp-c", "D", "slope");
  },
};
/** The open loop 2/(1 + iω)³. Its phase passes −180° at ω = √3, and its size passes 1 at √(2^(2/3) − 1). */
export const OPEN = { gain: (w: number): number => 20 * Math.log10(2 / Math.hypot(1, w) ** 3), phase: (w: number): number => -3 * Math.atan(w), unit: Math.sqrt(2 ** (2 / 3) - 1), turned: Math.sqrt(3) };
const margins: Picture = {
  entries: ["gain-margin", "phase-margin"], title: "Two distances from trouble", w: 360, h: 246, still: 0,
  alt: "Two graphs against frequency on a logarithmic scale, one above the other: the size of the gain in decibels and the phase. Where the phase is minus 180 degrees the gain lies below zero decibels by the gain margin. Where the gain is zero decibels the phase lies above minus 180 degrees by the phase margin.",
  caption: "Both graphs show what one trip round the open loop does to a sine wave. At 0 dB it comes back at full strength, and at −180° turned by half a cycle. Both at once would keep the loop swinging. The gain margin G_m is measured where the phase is −180°, here 12 dB, and the phase margin φ_m where the gain is 0 dB, here 68°.",
  draw() {
    const gx = 62, X = (w: number): number => gx + 172 * Math.log10(w / 0.12), g = (L: number): number => 34 - 2 * L, ph = (p: number): number => 142 + (0.4 * p * -180) / Math.PI, end = 5.4, a = X(OPEN.unit), b = X(OPEN.turned), w = range(Math.log(0.12), Math.log(end), 80).map(Math.exp);
    return line(gx, 12, gx, 110, "pp-thin") + line(gx, 136, gx, 232, "pp-thin") + line(gx, g(0), 350, g(0), "pp-line") + line(gx, ph(-Math.PI), 350, ph(-Math.PI), "pp-line") + path(w.map((q): Pt => [X(q), g(OPEN.gain(q))]), "pp-a") + path(w.map((q): Pt => [X(q), ph(OPEN.phase(q))]), "pp-a") + text(gx - 6, g(0) + 5, "0 dB", "end") + text(gx - 6, ph(-Math.PI) + 5, "−180°", "end") + text(gx - 6, ph(0) + 6, "0°", "end")
      + line(a, g(0), a, ph(OPEN.phase(OPEN.unit)), "pp-thin pp-dash") + line(b, g(OPEN.gain(OPEN.turned)), b, ph(-Math.PI), "pp-thin pp-dash") + line(b, g(0), b, g(OPEN.gain(OPEN.turned)), "pp-b pp-thick") + line(a, ph(OPEN.phase(OPEN.unit)), a, ph(-Math.PI), "pp-c pp-thick") + dot(a, g(0), 4, "pp-line pp-full") + dot(b, ph(-Math.PI), 4, "pp-line pp-full")
      + text(b + 9, g(-6) + 1, sym("G", "m"), "start") + text(a - 9, (ph(OPEN.phase(OPEN.unit)) + ph(-Math.PI)) / 2 + 8, sym("φ", "m"), "end") + text(gx + 8, 58, "gain", "start", "pp-small") + text(gx + 8, 172, "phase", "start", "pp-small") + text(348, 130, "frequency", "end", "pp-small");
  },
};

// ---------- fracture and fatigue ----------
/** Pull across the line of a crack of half length a, at the distance x from its middle, in units of the pull far away. */
export const nearCrack = (x: number, a: number): number => x / Math.sqrt(x * x - a * a);
export const CRACKS = [{ a: 9, K: 1, G: 1 }, { a: 36, K: 2, G: 4 }];
const crackTip: Picture = {
  entries: ["stress-intensity-factor", "crack-energy-release-rate", "toughness-fracture-energy"], title: "A crack four times as long", w: 360, h: 246, still: 0,
  alt: "Two plates are pulled up and down by the same stress. One has a short crack in the middle, the other a crack four times as long. A curve shows the stress along the line of the crack. It shoots up at both tips and stays high over a wider zone at the longer crack.",
  caption: "The brown curve shows the stress along the line of the crack, and the dashed line the stress σ far away. A crack four times as long doubles the stress intensity factor K and sets free four times the energy G for each new square metre, as K² = EG says. The plates are elastic and much wider than drawn. The curves are cut off at the top, because at a real tip the material yields.",
  draw() {
    const y0 = 150, k = 24, top = 52, one = (cx: number, { a, K, G }: (typeof CRACKS)[number], name: string): string => {
      const H = 78, W = 80, lim = a / Math.sqrt(1 - (k / H) ** 2), side = (q: number): Pt[] => range(0, 1, 60).map((u) => lim * (W / lim) ** u).map((x): Pt => [cx + q * x, y0 - k * nearCrack(x, a)]);
      return rect(cx - W, top - 14, 2 * W, 158, "pp-block") + [-50, 0, 50].map((d) => arrow(cx + d, top - 14, cx + d, top - 38, "pp-a", 8) + arrow(cx + d, top + 144, cx + d, top + 166, "pp-a", 8)).join("") + line(cx - W, y0 - k, cx + W, y0 - k, "pp-thin pp-dash") + [-1, 1].map((q) => area([...side(q), [cx + q * W, y0], [cx + q * a, y0], [cx + q * a, y0 - H]], "pp-area-b") + path(side(q), "pp-b")).join("")
        + line(cx - W, y0, cx + W, y0, "pp-thin") + `<ellipse cx="${n(cx)}" cy="${n(y0)}" rx="${n(a)}" ry="2.6" class="pp-wheel"/>` + span(cx - a, y0 + 16, cx + a, y0 + 16, "") + text(cx, y0 + 35, name) + text(cx, 238, `${K > 1 ? K : ""}${sym("K")}, ${G > 1 ? G : ""}${sym("G")}`);
    };
    return one(92, CRACKS[0]!, `2${sym("a")}`) + one(268, CRACKS[1]!, `4 × 2${sym("a")}`) + text(108, 24, sym("σ")) + text(284, 24, sym("σ"));
  },
};
export const GOODMAN = [0, 0.5, 0.75].map((m) => ({ m, swing: 0.8 * (1 - m) })); // in units of the tensile strength
const steady: Picture = {
  entries: ["goodman-rule"], title: "The steady pull leaves less room to swing", w: 360, h: 236, still: 0,
  alt: "Three waves of stress over time. The first swings about zero and is the highest. The second swings about half the tensile strength with half the height, and the third about three quarters of it with a quarter of the height. A black bar at the end of each wave reaches from one of two lines to the other, and the lines meet at the tensile strength.",
  caption: "All three swings of the stress give the same lifetime by Goodman's rule. About a mean stress of half the tensile strength σ_ts, only half the swing is allowed, and about three quarters of it a quarter. The two brown lines close in and meet where the mean stress alone equals the strength. Tension counts as upwards.",
  draw() {
    const x0 = 66, W = 268, k = 128, y0 = 156, X = (m: number): number => x0 + W * m, Y = (s: number): number => y0 - k * s;
    return arrow(26, y0, 352, y0, "pp-thin", 7) + arrow(26, 222, 26, 12, "pp-thin", 7) + text(20, 20, sym("σ"), "end") + text(20, y0 + 5, "0", "end") + line(26, Y(1), 346, Y(1), "pp-line") + text(34, Y(1) - 7, "tensile strength", "start", "pp-small") + text(316, Y(1) - 7, sym("σ", "ts"), "end")
      + line(X(0), Y(0.4), X(1), Y(1), "pp-b pp-dash") + line(X(0), Y(-0.4), X(1), Y(1), "pp-b pp-dash") + line(X(0), Y(0), X(1), Y(1), "pp-thin") + dot(X(1), Y(1), 4, "pp-b pp-full")
      + GOODMAN.map(({ m, swing }, i) => curve(-24, 0, 80, (d) => X(m) + d, (d) => Y(m - (swing / 2) * Math.sin((TAU * d) / 12)), "pp-a") + (i < 2 ? span(X(m), Y(m - swing / 2), X(m), Y(m + swing / 2), "", -1) : line(X(m), Y(m - swing / 2), X(m), Y(m + swing / 2), "pp-line")) + (m ? line(X(m), Y(m - swing / 2) + 4, X(m), y0 + 4, "pp-thin pp-dash") : "")).join("")
      + text(X(0) + 8, Y(-0.4) + 18, `${D}${sym("σ", "0")}`, "start") + text(X(0.5) + 8, Y(0.3) + 18, `½${D}${sym("σ", "0")}`, "start", "pp-on") + text(X(0.5), y0 + 20, `½${sym("σ", "ts")}`) + text(X(0.75), y0 + 20, `¾${sym("σ", "ts")}`) + text(X(1) + 6, y0 + 20, sym("σ", "m"), "end");
  },
};
const D = "Δ";
/** Three loads with lives of 1, 2 and 4 by Basquin's law with α = 0.1, and the cycles that each has done. */
export const LIFE = [{ range: 1, Nf: 1, N: 0.5 }, { range: 2 ** -0.1, Nf: 2, N: 0.5 }, { range: 4 ** -0.1, Nf: 4, N: 1 }];
const lives: Picture = {
  entries: ["miners-rule", "basquin-law"], title: "A life used up in shares", w: 360, h: 240, still: 0,
  alt: "Three waves of stress, each a little lower than the one before. The bars beside them show the cycles to failure, 1 to 2 to 4, and a shaded part for the cycles done. The shares used are a half, a quarter and a quarter. In a bar below they fill the whole life.",
  caption: "The long bars show how many cycles each load alone would need to break the part. A swing only 7% smaller doubles that number here, because the exponent α of Basquin's law is 0.1. The shaded part shows the cycles that were done. By Miner's rule the shares used, ½, ¼ and ¼, add up to one whole life, and the part fails.",
  draw() {
    const bx = 122, u = 50; let used = 0, s = "";
    LIFE.forEach(({ range: r, Nf, N }, i) => {
      const y = 38 + i * 54, cls = ["pp-area", "pp-area-b", "pp-water"][i]!, sh = N / Nf;
      s += line(8, y, 104, y, "pp-thin") + curve(10, 102, 120, (x) => x, (x) => y - 22 * r * Math.sin((TAU * (x - 10)) / 18.4), "pp-a") + rect(bx, y - 8, N * u, 16, cls) + rect(bx, y - 8, Nf * u, 16, "pp-frame") + line(bx + N * u, y - 8, bx + N * u, y + 8, "pp-line") + text(bx, y + 25, `${sym("N", String(i + 1))}/${sym("N", `f${i + 1}`)} = ${["½", "¼", "¼"][i]}`, "start");
      s += rect(bx + 200 * used, 202, 200 * sh, 18, cls) + rect(bx + 200 * used, 202, 200 * sh, 18, "pp-frame") + text(bx + 200 * (used + sh / 2), 216, String(i + 1)); used += sh;
    });
    return s + text(bx - 8, 216, "one whole life", "end") + text(56, 182, "stress over time", "middle", "pp-small");
  },
};
/** Crack length after the share u of the run, for growth in proportion to a^(3/2): Paris' law with n = 3 and steady swings of the load. */
export const CRACK = { a0: 13, end: 65, at: (u: number): number => 13 / (1 - u * (1 - Math.sqrt(13 / 65))) ** 2 };
const growing: Picture = {
  entries: ["paris-law"], title: "A crack that gets faster and faster", w: 360, h: 226, still: 4, loop: 6,
  alt: "A plate with a crack at its left edge is pulled again and again. The marks along the crack, one after each equal number of loads, lie further and further apart. A graph of crack length against the number of cycles bends upwards.",
  caption: "The load rises and falls by the same amount each time, and one pull drawn here stands for many thousands. The marks show the tip after equal numbers of cycles. A longer crack has a larger swing of K at its tip, so it grows more in each cycle, here with n = 3. The real plate is much wider than drawn, and the opening is enlarged.",
  draw(t) {
    const u = Math.min(1, t / 6), a = CRACK.at(u), y = 112, x0 = 14, pull = 0.5 - 0.5 * Math.cos(TAU * t), gap = 1.2 + 3.2 * pull * Math.sqrt(a / CRACK.end), gx = 206, gy = 184, px = 130, k = 2.05;
    let s = path([[164, 44], [x0, 44], [x0, y - gap], [x0 + a, y], [x0, y + gap], [x0, 180], [164, 180]], "pp-block") + line(164, 44, 164, 180, "pp-nut") + [34, 80, 126].map((d) => { const L = 10 + 20 * pull; return arrow(x0 + d, 42, x0 + d, 42 - L, "pp-b", 8) + arrow(x0 + d, 182, x0 + d, 182 + L, "pp-b", 8); }).join("") + axes(gx, gy, 146, 160, sym("N"), sym("a"));
    for (let i = 0; i <= Math.floor(u * 6 + 1e-9); i++) { const q = CRACK.at(i / 6); s += line(x0 + q, y + 7, x0 + q, y + 17, "pp-line") + line(gx + (px * i) / 6, gy, gx + (px * i) / 6, gy - k * q, "pp-thin") + line(gx + (px * i) / 6 - 3, gy - k * q, gx + (px * i) / 6 + 3, gy - k * q, "pp-line"); }
    return s + curve(0, u, 60, (q) => gx + px * q, (q) => gy - k * CRACK.at(q), "pp-a") + dot(gx + px * u, gy - k * a, 5, "pp-a pp-full") + dot(x0 + a, y, 3, "pp-a pp-full") + text(x0 + a / 2 + 4, y - 14, sym("a")) + text(gx + 62, gy + 34, "number of cycles", "middle", "pp-small");
  },
};
export const survive = (V: number, stress: number, m = 10): number => Math.exp(-V * stress ** m); // V in units of V₀, stress in units of σ₀
export const PIECES = [{ V: 1, s: 1, n: 100 }, { V: 2, s: 1, n: 50 }, { V: 1, s: 0.9, n: 100 }].map((p) => ({ ...p, whole: Math.round(p.n * survive(p.V, p.s)) }));
/** The numbers 0 to k − 1 in a fixed mixed order. */
const mixed = (k: number): number[] => { let r = 7; return range(0, k - 1, k - 1).map((i) => { r = (r * 1103 + 12345) % 65521; return [r, i] as const; }).sort((a, b) => a[0] - b[0]).map((q) => q[1]); };
const flaws: Picture = {
  entries: ["weibull-survival"], title: "How many pieces are still whole?", w: 360, h: 196, still: 0,
  alt: "Three fields of small glass pieces after a pull, whole ones filled and broken ones dashed with a slash. Of 100 small pieces 37 are whole. Of 50 pieces twice as large at the same stress 7 are whole. Of 100 small pieces at 90 percent of the stress 71 are whole.",
  caption: "Whole pieces are filled, broken ones dashed and crossed. At the stress σ₀, 37 of 100 pieces of volume V₀ survive, but only 7 of 50 pieces twice as large, which more often hold a bad flaw. A stress 10 % lower saves many: 71 of 100. These are the expected numbers for a Weibull modulus m of 10, and a real test would scatter around them.",
  draw() {
    return PIECES.map((p, f) => {
      const x = 14 + f * 117, order = mixed(p.n), w = p.V * 10.4 - 2.6;
      return range(0, p.n - 1, p.n - 1).map((i) => { const per = 10 / p.V, a = x + (i % per) * 10.4 * p.V, b = 12 + Math.floor(i / per) * 12; return order.indexOf(i) < p.whole ? rect(a, b, w, 9, "pp-block") : rect(a, b, w, 9, "pp-dashed") + line(a, b + 9, a + w, b, "pp-thin"); }).join("")
        + text(x + 51, 150, `${p.whole} of ${p.n}`) + text(x + 51, 170, `${p.V > 1 ? "2" : ""}${sym("V", "0")} at ${p.s < 1 ? "0.9" : ""}${sym("σ", "0")}`) + text(x + 51, 188, ["", "larger pieces", "less stress"][f]!, "middle", "pp-small");
    }).join("");
  },
};

// ---------- strength and stiffness ----------
export const DRAWN = [1, 2, 4].map((l) => ({ l, area: 1 / l, nominal: l - 1, strain: Math.log(l) }));
const drawnOut: Picture = {
  entries: ["true-stress", "true-strain"], title: "Doubled, and doubled again", w: 360, h: 230, still: 0,
  alt: "A round bar, the same bar stretched to twice its length, and then to four times its length. It gets thinner, and its cross-section is a half and then a quarter of the first.",
  caption: "The volume stays the same, so a bar twice as long has half the cross-section it had at the start, A₀. The same force then makes twice the true stress, while the nominal stress still counts with A₀. Each doubling adds the same true strain, ln 2 = 0.69, while the nominal strain grows by 1 and then by 2. This holds only while the bar stretches evenly, before a neck forms.",
  draw() {
    return DRAWN.map(({ l, area: A, nominal, strain }, i) => {
      const y = 32 + i * 74, L = 64 * l, d = 36 * Math.sqrt(A), e = d * 0.13;
      return `<path d="M${n(18 + e)} ${n(y - d / 2)}H${n(18 + L)}a${n(e)} ${n(d / 2)} 0 0 1 0 ${n(d)}H${n(18 + e)}" class="pp-block"/><ellipse cx="${n(18 + e)}" cy="${n(y)}" rx="${n(e)}" ry="${n(d / 2)}" class="pp-nut"/>` + dot(324, y, d / 2, "pp-block") + text(324, y + 35, `${["", "½", "¼"][i]}${sym("A", "0")}`) + text(18, y + 35, `${sym("ε", "n")} = ${nominal}`, "start") + text(100, y + 35, `${sym("ε", "t")} = ${i ? strain.toFixed(2) : 0}`, "start") + text(196, y + 35, `${sym("σ", "t")} = ${["", "2", "4"][i]}${sym("σ", "n")}`, "start");
    }).join("");
  },
};
/** A point of the plane with σ_v = 1, in the direction u: s_11 and s_22 when all the other stresses are zero. */
export const onYield = (u: number): Pt => { const c = Math.cos(u), s = Math.sin(u), r = 1 / Math.sqrt(c * c + s * s - c * s); return [r * c, r * s]; };
const yieldCurve: Picture = {
  entries: ["von-mises-stress"], title: "One number for pulls from two sides", w: 360, h: 244, still: 0,
  alt: "A slanted oval on axes for the stresses s11 and s22. Small blocks beside four of its points show the load there: a pull along one axis, a pull along the other, equal pulls along both, and a pull along one with an equal push along the other.",
  caption: "Everywhere on the oval the von Mises stress σ_v is the same, here equal to the yield stress of a simple pulling test. Inside it the metal springs back, and outside it is deformed for good. An equal pull along both axes yields at the same stress as a pull along one, but a pull with an equal push across it yields at only 58 % of that stress. All other stresses are zero here.",
  draw() {
    const cx = 172, cy = 122, k = 74, at = ([a, b]: Pt): Pt => [cx + k * a, cy - k * b], q = 1 / Math.sqrt(3);
    const block = (x: number, y: number, a: number, b: number): string => { const go = (dx: number, dy: number, v: number): string => (v ? [1, -1].map((s) => (v > 0 ? arrow(x + s * dx * 9, y + s * dy * 9, x + s * dx * 24, y + s * dy * 24, "pp-b", 7) : arrow(x + s * dx * 24, y + s * dy * 24, x + s * dx * 9, y + s * dy * 9, "pp-b", 7))).join("") : ""); return rect(x - 9, y - 9, 18, 18, "pp-block") + go(1, 0, a) + go(0, 1, b); };
    const pts: [Pt, Pt, number, number][] = [[[1, 0], [306, 150], 1, 0], [[0, 1], [118, 32], 0, 1], [[1, 1], [312, 48], 1, 1], [[q, -q], [272, 206], 1, -1]];
    return area(range(0, TAU, 120).map((u) => at(onYield(u))), "pp-area") + arrow(54, cy, 338, cy, "pp-thin", 7) + arrow(cx, 236, cx, 12, "pp-thin", 7) + text(338, cy - 8, sym("s", "11")) + text(cx + 8, 20, sym("s", "22"), "start") + path(range(0, TAU, 120).map((u) => at(onYield(u))), "pp-a")
      + pts.map(([p, [x, y], a, b]) => { const [u, v] = at(p), L = Math.hypot(x - u, y - v), g = (L - 30) / L; return line(u, v, u + (x - u) * g, v + (y - v) * g, "pp-thin") + dot(u, v, 4.5, "pp-b pp-full") + block(x, y, a, b); }).join("") + text(cx + k - 10, cy - 9, sym("σ", "v"), "end", "pp-on") + text(cx + 8, cy - k + 24, sym("σ", "v"), "start", "pp-on") + dot(cx, cy, 2.5, "pp-line pp-full");
  },
};
/** Fibres 20 times as stiff as the matrix, with a fifth of the volume. The stiffness is in units of E_m, and zeta is 2l/d. */
export const halpin = (zeta: number, Vf = 0.2, k = 20): number => { const eta = (k - 1) / (k + zeta); return (1 + zeta * eta * Vf) / (1 - eta * Vf); };
export const FIBRES = [{ l: 10, E: halpin(8) }, { l: 100, E: halpin(80) }, { l: 250, E: 0.2 * 20 + 0.8 }]; // all 2.5 thick
const fibres: Picture = {
  entries: ["halpin-tsai-equation", "composite-stiffness-along"], title: "The same fibres, cut shorter", w: 360, h: 232, still: 0,
  alt: "Three pieces of plastic with the same share of stiff fibres along their length. In the first the fibres are short dashes, in the second they are ten times as long, and in the third they run all the way. Bars show the stiffness: 2.4, 4.2 and 4.8 times that of the plastic.",
  caption: "Each piece holds the same amount of the same fibres: a fifth of the volume, and 20 times as stiff as the plastic. Pulled along the fibres, the piece with fibres 4 times as long as thick is, by the Halpin-Tsai estimate, 2.4 times as stiff as the plastic alone. With 40 times it is 4.2 times as stiff, and with unbroken fibres 4.8 times, the most that is possible.",
  draw() {
    const x = 8, W = 250, H = 50, spots = [range(0, 99, 99).map((i): Pt => [(i % 10) * 25 + (Math.floor(i / 10) % 2 ? 13 : 2), 2.5 + 5 * Math.floor(i / 10)]), range(0, 9, 9).map((i): Pt => [[8, 142, 75, 20, 130][i % 5]!, 2.5 + 5 * i]), range(0, 3, 3).map((i): Pt => [0, 6.25 + 12.5 * i])];
    return FIBRES.map(({ l, E }, i) => { const y = 8 + i * 74; return rect(x, y, W, H, "pp-block") + spots[i]!.map(([a, b]) => line(x + a, y + b, x + a + l, y + b, "pp-a")).join("") + text(x, y + 66, ["fibres 4 times as long as thick", "fibres 40 times as long as thick", "unbroken fibres"][i]!, "start", "pp-small") + rect(270, y + 26, 16 * E, 14, "pp-area-b") + rect(270, y + 26, 16 * E, 14, "pp-frame") + text(270, y + 19, `${E.toFixed(1)} ${sym("E", "m")}`, "start"); }).join("");
  },
};

// ---------- contact, holes and vessels ----------
/** Half the gap between two equal balls of radius R at the distance r from the middle, when the spot where they touch has the radius a. */
export function halfGap(r: number, a: number, R: number): number {
  if (r <= a) return 0;
  const s = R / 2, u = ((2 * a * a - r * r) * Math.asin(a / r) + a * Math.sqrt(r * r - a * a)) / (Math.PI * s);
  return R - Math.sqrt(Math.max(0, R * R - r * r)) - (a * a) / s / 2 + u / 2;
}
export const PRESSED = [{ F: 1, a: 11 }, { F: 8, a: 22 }];
const balls: Picture = {
  entries: ["hertz-contact-radius"], title: "Eight times the load, twice the width", w: 360, h: 236, still: 0,
  alt: "Two pairs of half balls are pressed together, one by a single weight and one by eight. The round spot where they touch, drawn below, has twice the radius under eight weights.",
  caption: "Two equal elastic balls are pressed together by one weight and by eight; only the halves near the contact are drawn. They touch in a round spot, shown below as seen from above. Eight times the force F doubles its radius a, because a grows with the cube root of F. The spots are drawn far larger than in hard materials, and the weight of the balls is left out.",
  draw() {
    const R = 56, y = 100, one = (cx: number, { F, a }: { F: number; a: number }): string => {
      const half = (s: number): string => { const top = y - s * (R - a * a / R), e = range(-1, 1, 80).map((u): Pt => [cx + R * Math.sin((u * Math.PI) / 2), y - s * Math.min(R - a * a / R, halfGap(R * Math.abs(Math.sin((u * Math.PI) / 2)), a, R))]); return area([...e, [cx + R, top], [cx - R, top]], "pp-block"); }, topY = y - (R - a * a / R);
      return half(1) + half(-1) + range(0, F - 1, Math.max(1, F - 1)).slice(0, F).map((i) => rect(cx + (F > 1 ? (i % 4) * 15 - 30 : -7.5), topY - 15 * (1 + Math.floor(i / 4)), 15, 15, "pp-nut")).join("") + line(cx - 66, y + (R - a * a / R), cx + 66, y + (R - a * a / R), "pp-ground") + line(cx - a, y, cx + a, y, "pp-b pp-thick") + [-a, a].map((d) => line(cx + d, y + 3, cx + d, 196, "pp-thin pp-dash")).join("") + dot(cx, 200, a, "pp-b pp-water") + line(cx, 200, cx + a, 200, "pp-line") + text(cx + a + 8, 205, F > 1 ? `2${sym("a")}` : sym("a"), "start") + text(cx + (F > 1 ? 38 : 16), topY - 6, `${F > 1 ? F : ""}${sym("F")}`, "start");
    };
    return one(92, PRESSED[0]!) + one(262, PRESSED[1]!) + text(177, 205, "the spot", "middle", "pp-small");
  },
};
/** Stress beside a small round hole in a very wide plate, at r radii from its middle, in units of the stress far away. */
export const besideHole = (r: number): number => 1 + 0.5 / r ** 2 + 1.5 / r ** 4;
const hole: Picture = {
  entries: ["stress-concentration"], title: "The stress crowds beside a hole", w: 360, h: 226, still: 0,
  alt: "A wide plate with a small round hole is pulled to the left and right. Arrows on the line through the middle of the hole show the stress. Far from the hole they are short and equal, and at its edge they are three times as long.",
  caption: "The arrows show the stress on the line through the middle of the hole. Far away it is close to the average σ_avg, the dashed line, and at the edge of the hole it is greatest, σ_max. For a small round hole in an elastic plate much wider than drawn, K is 3. Other shapes and narrower bars have other values of K.",
  draw() {
    const cx = 150, cy = 106, a = 17, k = 27, half = 92, prof = (s: number): Pt[] => range(1, half / a, 60).map((r): Pt => [cx + k * besideHole(r), cy - s * a * r]);
    return rect(48, cy - half, 236, 2 * half, "pp-block") + [-62, 0, 62].map((d) => arrow(48, cy + d, 14, cy + d, "pp-a") + arrow(284, cy + d, 318, cy + d, "pp-a")).join("") + dot(cx, cy, a, "pp-wheel") + line(cx, cy - half, cx, cy - a, "pp-line") + line(cx, cy + a, cx, cy + half, "pp-line") + line(cx + k, cy - half, cx + k, cy + half, "pp-line pp-dash")
      + [1, -1].map((s) => [1, 1.35, 1.8, 2.5, 3.4, 4.3, 5.2].map((r) => arrow(cx, cy - s * a * r, cx + k * besideHole(r), cy - s * a * r, "pp-b", 7)).join("") + path(prof(s), "pp-b")).join("") + text(cx + 3 * k + 8, cy - a + 5, sym("σ", "max"), "start") + text(cx + k, 216, sym("σ", "avg")) + text(cx + 3 * k + 8, cy + a + 5, `${sym("K")} = 3`, "start");
  },
};
export const CYLINDER = { axial: 26, hoop: 52 };
const boiler: Picture = {
  entries: ["axial-stress-cylinder", "hoop-stress-cylinder"], title: "The ends pull on the wall", w: 360, h: 214, still: 0,
  alt: "A closed cylinder under pressure is cut straight across. Arrows marked P push on the round opening, and arrows around the thin ring of wall pull the other way. On a small patch of the wall the arrows around the cylinder are twice as long as those along it.",
  caption: "The cylinder is cut straight across. The pressure P, above that outside, pushes on the whole circle of radius r_i, and only the thin ring of wall, of thickness t, holds the closed end back, with the axial stress σ_A. The patch on the left shows both stresses in the wall: the hoop stress σ_H around the cylinder is twice as large. P is drawn on another scale, and the wall is thinner than drawn.",
  draw() {
    const x = 226, cy = 104, R = 72, t = 9, e = 0.3, X0 = 62, { axial, hoop } = CYLINDER, oval = (r: number, cls: string): string => `<ellipse cx="${x}" cy="${cy}" rx="${n(r * e)}" ry="${n(r)}" class="${cls}"/>`, px = 106, q = 11;
    return `<path d="M${x} ${cy - R}H${X0}a40 ${R} 0 0 0 0 ${2 * R}H${x}" class="pp-block"/>` + oval(R, "pp-block") + oval(R - t, "pp-frame pp-water") + [0, -40, -140, 180].map((d) => { const u = ((d + 90) * Math.PI) / 180, X = x + (R - t / 2) * e * Math.cos(u), Y = cy - (R - t / 2) * Math.sin(u); return arrow(X, Y, X + axial, Y, "pp-b", 9); }).join("") + [-32, 0, 32].map((d) => arrow(x + 52, cy + d, x + 3, cy + d, "pp-a", 8)).join("") + text(x + 62, cy + 5, sym("P"), "start") + text(x + axial + 8, cy - R + 10, sym("σ", "A"), "start")
      + rect(px - q, cy - q, 2 * q, 2 * q, "pp-nut") + [1, -1].map((s) => arrow(px + s * q, cy, px + s * (q + axial), cy, "pp-b", 8) + arrow(px, cy + s * q, px, cy + s * (q + hoop), "pp-c", 8)).join("") + text(px + q + axial + 6, cy + 5, sym("σ", "A"), "start") + text(px + 9, cy - q - hoop + 14, sym("σ", "H"), "start") + text(120, 200, "closed end on the left", "middle", "pp-small");
  },
};

// ---------- signals and amplifiers ----------
export const SAMPLES = { cycles: 5, many: 20, few: 6, alias: 1 }; // cycles and samples in the width of the drawing
const aliasing: Picture = {
  entries: ["sampling-theorem"], title: "Enough samples, and too few", w: 360, h: 226, still: 0,
  alt: "The same wave of five cycles twice. Above, four samples in each cycle mark it well. Below, there are only seven samples, one every five sixths of a cycle, and a much slower wave of one cycle passes through all of them.",
  caption: "Only the dots are stored. Above there are four samples in each cycle, more than the two that are needed, so only this wave fits among those with no higher frequency than W, the highest frequency in the signal. Below, the time T_s between samples is longer than 1/(2W). The slow dashed wave goes through the same dots, and that is the wrong note that comes out.",
  draw() {
    const x0 = 18, W = 324, wave = (y: number, c: number, cls: string): string => curve(0, 1, 260, (u) => x0 + W * u, (u) => y - 34 * Math.cos(TAU * c * u), cls), dots = (y: number, k: number): string => range(0, 1, k).map((u) => line(x0 + W * u, y, x0 + W * u, y - 34 * Math.cos(TAU * SAMPLES.cycles * u), "pp-line") + dot(x0 + W * u, y - 34 * Math.cos(TAU * SAMPLES.cycles * u), 4, "pp-line pp-full")).join("");
    const gap = W / SAMPLES.few, small = W / SAMPLES.many;
    return line(10, 48, 350, 48, "pp-thin") + line(10, 162, 350, 162, "pp-thin") + wave(48, SAMPLES.cycles, "pp-a") + dots(48, SAMPLES.many) + wave(162, SAMPLES.cycles, "pp-a") + wave(162, SAMPLES.alias, "pp-b pp-dash") + dots(162, SAMPLES.few)
      + span(x0, 94, x0 + small, 94, "") + text(x0 + small + 10, 99, sym("T", "s"), "start") + span(x0, 208, x0 + gap, 208, "") + text(x0 + gap + 10, 213, sym("T", "s"), "start") + text(342, 213, "dashed: what comes out", "end", "pp-small");
  },
};
/** Resistances as lengths. The gain is −R_f/R_in on the left, and 1 + R_f/R_0 on the right. */
export const LEVER = { Rin: 42, RfLeft: 84, R0: 42, RfRight: 84, v: 22 };
const levers: Picture = {
  entries: ["inverting-amplifier", "non-inverting-amplifier"], title: "Two amplifiers as levers", w: 360, h: 236, still: 1, loop: 4,
  alt: "Two graphs of voltage as height along two resistors in a row. On the left the line turns about a fixed point at zero volts, so the output goes down when the input goes up. On the right it turns about its earthed end, and the output goes the same way as the input, three times as far.",
  caption: "Heights are voltages, and lengths along the line are resistances. The same current flows through both resistors, so the voltage changes evenly along them, in one straight line. On the left the op-amp holds the middle point at 0 V and the line tips like a seesaw, and on the right it holds the middle point at V_in while one end is earthed. R_f is twice the other resistance, so the gains are −2 and 3.",
  draw(t) {
    const { Rin, RfLeft, R0, RfRight, v } = LEVER, s = v * Math.sin((TAU * t) / 4), y = 106, a = 38, b = 192;
    const row = (x: number, w1: number, w2: number, l1: string, l2: string): string => line(x, 192, x + w1 + w2, 192, "pp-line") + box(x + 7, 185, w1 - 14, 14, "pp-nut") + box(x + w1 + 22, 185, w2 - 44, 14, "pp-nut") + text(x + w1 / 2, 219, l1) + text(x + w1 + w2 / 2, 219, l2) + [0, w1, w1 + w2].map((d) => dot(x + d, 192, 3, "pp-line pp-full") + line(x + d, y, x + d, 189, "pp-thin pp-dash")).join("");
    return line(8, y, 170, y, "pp-thin") + line(184, y, 324, y, "pp-thin") + row(a, Rin, RfLeft, sym("R", "in"), sym("R", "f")) + row(b, R0, RfRight, sym("R", "0"), sym("R", "f")) + line(a, y - s, a + Rin + RfLeft, y + 2 * s, "pp-a pp-thick") + line(b, y, b + R0 + RfRight, y - 3 * s, "pp-a pp-thick")
      + area([[a + Rin, y + 2], [a + Rin - 7, y + 15], [a + Rin + 7, y + 15]], "pp-nut") + area([[b, y + 2], [b - 7, y + 15], [b + 7, y + 15]], "pp-nut") + dot(a, y - s, 5, "pp-c pp-full") + dot(a + Rin + RfLeft, y + 2 * s, 5, "pp-b pp-full") + dot(b + R0, y - s, 5, "pp-c pp-full") + dot(b + R0 + RfRight, y - 3 * s, 5, "pp-b pp-full")
      + text(a - 8, y - s + 5, sym("V", "in"), "end") + text(a + Rin + RfLeft - 4, y + 2 * s + (s < 0 ? -12 : 22), sym("V", "out"), "middle", "pp-on") + text(b + R0 + (s < 0 ? 8 : -6), y - s - (s < 0 ? 8 : 12), sym("V", "in"), s < 0 ? "start" : "middle", "pp-on") + text(b + R0 + RfRight + 9, y - 3 * s + 5, sym("V", "out"), "start") + [a + Rin, b].map((x) => text(x + 7, y + 36, "0 V", "start", "pp-small")).join("");
  },
};

// Added 26 December 2026.
export const CREEP = { LMP: 19800, C: 20, T: (hours: number): number => 19800 / (20 + Math.log10(hours)), at: [{ h: 1, T: 990 }, { h: 100, T: 900 }, { h: 1e4, T: 825 }] };
const creep: Picture = {
  entries: ["larson-miller-parameter"], title: "A short hot test for a long cooler life", w: 360, h: 236, still: 0,
  alt: "A falling curve of temperature against the time until the part breaks, on a scale of equal ratios. Dots mark 990 kelvin at 1 hour, 900 kelvin at 100 hours and 825 kelvin at 10,000 hours. An arrow runs along the curve from the second to the third.",
  caption: "Every point on the curve has the same Larson-Miller parameter. For one and the same stress, the part breaks after 100 hours at 900 K and after 10,000 hours at 825 K. So a test of four days tells how it lasts for more than a year when it is 75 K cooler. The numbers are an example, with C = 20 for a time in hours: the constant has to be fitted to creep tests of the material.",
  draw() {
    const gx = 62, g = 188, X = (h: number): number => gx + 14 + 62 * Math.log10(h), Y = (T: number): number => g - 0.76 * (T - 800);
    let s = axes(gx, g, 292, 172, "", sym("T")) + curve(-0.15, 4.35, 80, (u) => X(10 ** u), (u) => Y(CREEP.T(10 ** u)), "pp-a") + curve(2, 3.85, 40, (u) => X(10 ** u), (u) => Y(CREEP.T(10 ** u)), "pp-b pp-thick") + arrow(X(10 ** 3.7), Y(CREEP.T(10 ** 3.7)), X(10 ** 3.93), Y(CREEP.T(10 ** 3.93)), "pp-b pp-thick", 13);
    for (const { h, T } of CREEP.at) s += line(gx, Y(T), X(h), Y(T), "pp-thin pp-dash") + line(X(h), Y(T), X(h), g + 4, "pp-thin pp-dash") + dot(X(h), Y(T), 5.5, "pp-a pp-full") + text(gx - 5, Y(T) + 5, `${T} K`, "end", "pp-small") + text(X(h), g + 20, h === 1 ? "1 h" : h === 100 ? "100 h" : "10,000 h", "middle", "pp-small");
    return s + text(X(1) + 40, Y(970), "LMP = 19,800 K", "start") + text(X(100) + 12, Y(905), "test: 4 days", "start") + text(352, 119, "in use:", "end") + text(352, 137, "over a year", "end") + text(210, g + 40, `time until it breaks, ${sym("t", "R")}`);
  },
};
export const TOUCH = [{ load: 1, spots: [1, 4, 6] }, { load: 2, spots: [0, 1, 3, 4, 6, 7] }];
const touching: Picture = {
  entries: ["archard-wear"], title: "Metal faces touch only at a few bumps", w: 360, h: 236, still: 0,
  alt: "Two pairs of rough metal bodies pressed together. With the load W they touch at three flattened bumps, and with 2W at six. Below each, the same face seen from above has three or six equal dots.",
  caption: "Even smooth metal faces touch only at the tops of a few tiny bumps, drawn here hugely enlarged (each lower box is the whole face, seen from above). These are flattened for good until the area that touches can carry the load: W divided by the hardness H, however large the faces are. Metal is torn off only there (the loose grains), so twice the load means twice the wear for each metre of sliding. How much comes off, given by the coefficient K, has to be measured.",
  draw() {
    const places: Pt[] = [[30, 16], [78, 34], [122, 14], [52, 40], [104, 42], [140, 32]];
    return TOUCH.map(({ load, spots }, i) => {
      const x = 14 + 176 * i, w = 156, y = 84, s0 = w / 8;
      const rim = (up: number): Pt[] => range(0, 7, 7).flatMap((k): Pt[] => { const c = x + s0 * (k + 0.5), d = spots.includes(k) ? 0 : 4, e = spots.includes(k) ? 4 : 1; return [[c - s0 / 2, y + up * 11], [c - e, y + up * d], [c + e, y + up * d], [c + s0 / 2, y + up * 11]]; });
      return area([[x, y - 26], ...rim(-1), [x + w, y - 26]], "pp-block") + area([[x, y + 26], ...rim(1), [x + w, y + 26]], "pp-block") + spots.map((k) => line(x + s0 * (k + 0.5) - 4, y, x + s0 * (k + 0.5) + 4, y, "pp-b pp-thick")).join("") + spots.filter((k) => k < 7).map((k) => dot(x + s0 * (k + 1) - 1, y + 4, 1.5, "pp-line pp-full")).join("")
        + arrow(x + w / 2, y - 30 - 22 * load, x + w / 2, y - 28, "pp-a") + text(x + w / 2 + 11, y - 40, load > 1 ? `load 2${sym("W")}` : `load ${sym("W")}`, "start")
        + rect(x, 126, w, 56, "pp-nut") + places.slice(0, 3 * load).map(([a, b]) => dot(x + a, 126 + b, 4, "pp-b pp-full")).join("") + text(x + w / 2, 204, "area that touches:") + text(x + w / 2, 225, `${load > 1 ? 2 : ""}${sym("W")}/${sym("H")}`);
    }).join("");
  },
};
export const LINKS = [{ W: 3, SNR: 1000 }, { W: 6, SNR: 1000 }, { W: 3, SNR: 1e6 }].map((l) => ({ ...l, bits: Math.log2(1 + l.SNR), C: 1000 * l.W * Math.log2(1 + l.SNR) })); // kHz, and bits per second
const capacity: Picture = {
  entries: ["shannon-capacity"], title: "Two ways to double the capacity", w: 360, h: 226, still: 0,
  alt: "Three rectangles from one corner on axes of bandwidth and bits per hertz. One is 3 kilohertz wide and 10 high, for 30 kilobits per second. Twice as wide gives 60. Twice as high also gives 60, but needs a signal to noise ratio of a million instead of a thousand.",
  caption: "The capacity C is the area of a rectangle: the bandwidth W times the bits that each hertz can carry in a second, log₂(1 + SNR). A telephone line with 3 kHz and a signal 1000 times as strong as the noise can carry about 30,000 bits per second. Twice the bandwidth doubles that if the signal stays 1000 times as strong as the noise, but to double it with the signal alone, the signal must become about 1000 times stronger again. This is the limit for the best code possible, with white noise added to the signal.",
  draw() {
    const gx = 40, g = 184, k = 40, u = 7, [a, b, c] = LINKS.map((l) => ({ w: k * l.W, h: u * l.bits })) as [{ w: number; h: number }, { w: number; h: number }, { w: number; h: number }];
    return rect(gx + a.w, g - b.h, b.w - a.w, b.h, "pp-area-b") + rect(gx, g - c.h, c.w, c.h - a.h, "pp-area") + rect(gx, g - a.h, a.w, a.h, "pp-block") + path([[gx + a.w, g - b.h], [gx + b.w, g - b.h], [gx + b.w, g]], "pp-b pp-dash") + path([[gx, g - c.h], [gx + c.w, g - c.h], [gx + c.w, g - a.h]], "pp-a pp-dash") + axes(gx, g, 312, 162, "", "")
      + text(gx + 10, g - 152, `log₂(1 + SNR)`, "start") + text(gx - 6, g - 65, "10", "end") + text(gx - 6, g - 135, "20", "end") + text(gx + a.w, g + 18, "3 kHz") + text(gx + b.w, g + 18, "6 kHz") + text(gx + 180, g + 36, `bandwidth ${sym("W")}`)
      + text(gx + 60, g - 40, "30 kbit/s") + text(gx + 60, g - 20, "SNR = 1000") + text(gx + 180, g - 40, "60 kbit/s in all") + text(gx + 180, g - 20, `twice ${sym("W")}`) + text(gx + c.w + 10, g - 118, "60 kbit/s in all", "start") + text(gx + c.w + 10, g - 98, "SNR = 1,000,000", "start");
  },
};

export const MACHINES: Picture[] = [
  letGo, shrinking, isolation, absorber, rulers, room, nearFar, neighbours, follower, jump, feedback, three, margins, crackTip, steady, lives, growing, flaws, drawnOut, yieldCurve, fibres, balls, hole, boiler, aliasing, levers,
  creep, touching, capacity,
];
