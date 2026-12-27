// Relativity, quantum physics, atoms, solids, nuclei and cosmology.
import { DEG, arc, area, arrow, axes, box, dot, line, n, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

const D = (s: string): string => `Δ${sym(s)}`;
const frac = (x: number): number => x - Math.floor(x);
const hash = (i: number): number => frac(Math.sin((i + 1) * 12.9898) * 43758.5453); // looks random, but is the same every time
export const gamma = (beta: number): number => 1 / Math.sqrt(1 - beta * beta);

// ---------- special relativity ----------
export const CLOCK = { beta: 0.6, moving: 4, rest: 5 }; // whole ticks in the same time: 5/4 is gamma at 0.6c
const zigzag = (u: number): number => 1 - Math.abs(1 - (u % 2)); // height of a pulse that bounces between 0 and 1
const lightClock: Picture = {
  entries: ["time-dilation"], title: "A clock at rest and a clock that moves", w: 360, h: 146, still: 8, loop: 8,
  alt: "Two clocks made of a pulse of light between two mirrors. The one at rest sends its light straight up and down. The one that moves past sends its light along a longer zigzag. The clock at rest has made 5 ticks and the moving one 4.",
  caption: "Each clock ticks when its light is back at the lower mirror. We stand beside the left clock. Light has the same speed in both, but in the moving clock it has further to go. So we find that the moving clock ticks more slowly, 4 times to our 5.",
  draw(t) {
    const H = 44, y = 92, x0 = 80, run = 2 * CLOCK.rest * H, s = Math.min(1, t / 7.2) * run, x = x0 + CLOCK.beta * s, up = s / gamma(CLOCK.beta) / H, turns = range(0, 8, 8).filter((i) => i < up);
    const clock = (cx: number, h: number): string => line(cx - 13, y + 4, cx + 13, y + 4, "pp-ground") + line(cx - 13, y - H - 4, cx + 13, y - H - 4, "pp-ground") + dot(cx, y - h * H, 4.5, "pp-b pp-full");
    const count = (k: number): string => `${k} ${k === 1 ? "tick" : "ticks"}`, done = (k: number): number => Math.floor(k / 2 + 1e-6);
    return path([...turns.map((i): [number, number] => [x0 + (i * H * CLOCK.beta * gamma(CLOCK.beta)), y - zigzag(i) * H]), [x, y - zigzag(up) * H]], "pp-b pp-dots") + line(30, y, 30, y - H, "pp-b pp-dots") + clock(30, zigzag(s / H)) + clock(x, zigzag(up)) + line(56, 14, 56, 134, "pp-thin")
      + text(6, 26, "at rest", "start", "pp-small") + text(212, 26, "moving at 0.6 of the speed of light", "middle", "pp-small") + text(6, 124, count(done(s / H)), "start") + text(212, 124, count(done(up)));
  },
};
const tickTriangle: Picture = {
  entries: ["time-dilation", "lorentz-factor"], title: "One tick of a light clock, seen by two observers", w: 360, h: 216, still: 0,
  alt: "Left, light goes straight up and down between two mirrors, over a height c times delta tau over 2. Right, the same clock moves sideways, and the light goes up and down along two slanted lines, each c times delta t over 2 long. The clock moves on by v times delta t.",
  caption: "Left is what someone who travels with the clock sees. Right is what someone sees whom the clock passes at a steady v, here 0.6c. Both find the same speed of light c, so the longer path takes more time: Δt is longer than Δτ. Each half of the right side is a right-angled triangle, and Pythagoras' theorem gives the ratio Δt/Δτ = 1/√(1 − v²/c²), the relativistic factor γ, here 1.25.",
  draw() {
    const H = 124, y = 166, half = H * CLOCK.beta * gamma(CLOCK.beta), a = 142, m = a + half, b = m + half, mirror = (x: number, q: number): string => line(x - 17, q, x + 17, q, "pp-ground");
    return mirror(34, y + 3) + mirror(34, y - H - 3) + arrow(30, y, 30, y - H, "pp-b") + arrow(38, y - H, 38, y, "pp-b") + text(47, y - H / 2 + 5, `${sym("c")}${D("τ")}/2`, "start")
      + mirror(a, y + 3) + mirror(b, y + 3) + mirror(m, y - H - 3) + line(m, y, m, y - H, "pp-c pp-dash") + arrow(a, y, m, y - H, "pp-b") + arrow(m, y - H, b, y, "pp-b") + text(a + half / 2 - 8, y - H / 2 - 8, `${sym("c")}${D("t")}/2`, "end") + text(m + 5, y - 22, `${sym("c")}${D("τ")}/2`, "start", "pp-on") + span(a, y + 18, b, y + 18, `${sym("v")}${D("t")}`);
  },
};
const shorter: Picture = {
  entries: ["length-contraction"], title: "The same rocket at three speeds", w: 360, h: 238, still: 0,
  alt: "Three drawings of one rocket. At rest it is longest. At 0.6 of the speed of light it is 0.8 times as long, and at 0.8 of the speed of light 0.6 times as long. Its height stays the same.",
  caption: "This is the length we would measure as the rocket passes us at a steady speed. It is shorter along its motion only, and just as tall. Someone on board always measures the full length L₀. The arrows show velocity.",
  draw() {
    return [0, 0.6, 0.8].map((b, i) => {
      const y = 30 + i * 76, k = 1 / gamma(b), x = (u: number): number => 22 + 200 * k * u, L = i ? `${sym("L")} = ${n(k)} ${sym("L", "0")}` : sym("L", "0");
      return area([[x(0), y - 14], [x(0.7), y - 14], [x(0.88), y - 8], [x(1), y], [x(0.88), y + 8], [x(0.7), y + 14], [x(0), y + 14]], "pp-block") + [0.3, 0.45, 0.6].map((u) => `<ellipse cx="${n(x(u))}" cy="${y}" rx="${n(5 * k)}" ry="5" class="pp-nut"/>`).join("") + line(x(0.12), y - 14, x(0.12), y + 14, "pp-line") + span(x(0), y + 28, x(1), y + 28, L) + vector(x(1) + 10, y, 80 * b, 0, "pp-a") + text(x(1) + 18 + 80 * b, y + 5, i ? `${sym("v")} = ${b}${sym("c")}` : "at rest", "start");
    }).join("");
  },
};
export const ADD = { v: 0.6, w: 0.6, u: 1.2 / 1.36 }; // w is u′
const addition: Picture = {
  entries: ["velocity-addition-relativistic"], title: "Two velocities that do not simply add up", w: 360, h: 210, still: 4, loop: 4,
  alt: "Four arrows grow from one starting line. The ship reaches 0.6, the probe it sends ahead 0.88 and light 1. A dashed arrow for the plain sum, 1.2, goes past light.",
  caption: "A ship passes us at v = 0.6c and sends a probe ahead at u′ = 0.6c, as measured on the ship. The arrows show how far each has gone since then, as we measure it. Plain adding would put the probe ahead of light. The true u is 0.88c, so it stays behind.",
  draw(t) {
    const s = Math.min(1, t / 3), x0 = 20, k = 250, row = (i: number, u: number, cls: string, label: string): string => vector(x0, 32 + i * 46, u * k * s, 0, cls) + text(x0 + 6, 24 + i * 46, label, "start", "pp-on");
    return line(x0, 10, x0, 190, "pp-line") + (s > 0.05 ? line(x0 + k * s, 10, x0 + k * s, 190, "pp-thin pp-dash") : "") + row(0, ADD.v, "pp-c", `ship: ${sym("v")} = 0.6${sym("c")}`) + row(1, ADD.u, "pp-a", `probe: ${sym("u")} = 0.88${sym("c")}`) + row(2, 1, "pp-b", `light: ${sym("c")}`) + row(3, ADD.v + ADD.w, "pp-line pp-dash", `plain sum: ${sym("v")} + ${sym("u′")} = 1.2${sym("c")} (wrong)`);
  },
};
export const EVENT = { beta: 0.6, x1: 2, t1: 1 }; // x′ and ct′, in the same unit of length
export const seen = { x: gamma(EVENT.beta) * (EVENT.x1 + EVENT.beta * EVENT.t1), t: gamma(EVENT.beta) * (EVENT.t1 + EVENT.beta * EVENT.x1) };
const spaceTime: Picture = {
  entries: ["lorentz-transformation-position", "lorentz-transformation-time", "spacetime-interval"], title: "One event, two observers", w: 360, h: 240, still: 0,
  alt: "A graph with distance x across and time, as ct, upwards. A second pair of axes, x prime and ct prime, leans towards the slanted line of light between them. One event is read off on both pairs of axes: x is 3.25 and ct is 2.75 on the upright pair, x prime is 2 and ct prime is 1 on the slanted pair.",
  caption: "We read the event on the upright axes, along the dashed lines: x = 3.25 and ct = 2.75. An observer who moves along x at v = 0.6c, and passes us at the origin, where both clocks read zero, uses the slanted axes, along the dotted lines, and finds x′ = 2 and ct′ = 1. The ct′ axis is that observer's own path, and the x′ axis joins the events that happen at time zero for them. Both find the same speed of light and the same x² − (ct)², here 3, the square of the space-time interval from the origin. The slanted scale is drawn about 1.5 times as wide, so read the numbers and do not compare the two with a ruler.",
  draw() {
    const ox = 46, oy = 212, k = 56, g = gamma(EVENT.beta), at = (x: number, ct: number): [number, number] => [ox + k * x, oy - k * ct], P = at(seen.x, seen.t), X = at(g * EVENT.x1, g * EVENT.beta * EVENT.x1), T = at(g * EVENT.beta * EVENT.t1, g * EVENT.t1), end = at(4.4, 2.64), up = at(2.1, 3.5), l = at(3.45, 3.45);
    return axes(ox, oy, 304, 204, sym("x"), `${sym("c")}${sym("t")}`) + line(ox, oy, ...l, "pp-b pp-thick") + arrow(ox, oy, ...end, "pp-a") + arrow(ox, oy, ...up, "pp-a") + line(...P, P[0], oy, "pp-line pp-dash") + line(...P, ox, P[1], "pp-line pp-dash") + line(...P, ...X, "pp-a pp-dots") + line(...P, ...T, "pp-a pp-dots")
      + dot(P[0], oy, 3, "pp-line pp-full") + dot(ox, P[1], 3, "pp-line pp-full") + dot(...X, 3.5, "pp-a pp-full") + dot(...T, 3.5, "pp-a pp-full") + dot(...P, 6, "pp-b pp-full") + text(P[0] + 12, P[1] + 5, "event", "start") + text(end[0] + 8, end[1] - 6, sym("x′")) + text(up[0] - 8, up[1] + 6, `${sym("c")}${sym("t′")}`, "end") + text(l[0] + 7, l[1] + 8, "light", "start")
      + text(P[0], oy + 17, "3.25", "middle", "pp-small") + text(ox + 8, P[1] - 7, "2.75", "start", "pp-small") + text(X[0] + 9, X[1] + 15, "2", "start", "pp-small") + text(T[0] - 9, T[1] + 3, "1", "end", "pp-small");
  },
};
export const SHIFT = { beta: 0.5, behind: Math.sqrt(1.5 / 0.5), ahead: Math.sqrt(0.5 / 1.5) };
const redBlue: Picture = {
  entries: ["relativistic-doppler", "relativistic-doppler-frequency", "redshift-recession-speed"], title: "Light from a source that moves", w: 360, h: 222, still: 5.2, loop: 7,
  alt: "Circles of light spread from a source that moves to the right. Ahead of it the circles are crowded together, and behind it they are far apart.",
  caption: "Each circle is a crest of the light, and all move at the same speed c. Behind the source the crests are further apart: a longer wavelength, or red shift. Ahead they are closer together: a blue shift. Drawn for half the speed of light, with the slower ticking of the moving source included. Behind the source the wavelength is 1.73 times as long, which is a redshift z of 0.73.",
  draw(t) {
    const c = 44, v = c * SHIFT.beta, own = 0.55, T = own * gamma(SHIFT.beta), y = 96, at = (u: number): number => 80 + v * u;
    let s = "";
    for (let u = Math.floor(t / T) * T; u >= -14; u -= T) { const r = c * (t - u); if (r > 1) s += dot(at(u), y, r, "pp-ring"); }
    s = `<clipPath id="pp-space"><rect width="360" height="176"/></clipPath><g clip-path="url(#pp-space)">${s}</g>` + dot(at(t), y, 7, "pp-b pp-full") + arrow(at(t) + 10, y, at(t) + 44, y, "pp-b") + text(at(t) + 28, y - 9, sym("v"), "middle", "pp-on");
    return s + text(8, 197, "behind", "start", "pp-small") + text(8, 215, `${sym("λ", "obs")} = 1.73 ${sym("λ", "s")}`, "start") + text(352, 197, "ahead", "end", "pp-small") + text(352, 215, `${sym("λ", "obs")} = 0.58 ${sym("λ", "s")}`, "end");
  },
};
const mc2 = `${sym("m")}${sym("c")}²`;
const energyTriangle: Picture = {
  entries: ["energy-momentum-relation", "total-energy-relativistic", "rest-energy", "kinetic-energy-relativistic"], title: "Energy as the long side of a triangle", w: 360, h: 206, still: 0,
  alt: "Two right-angled triangles with the same base, m c squared. The upright side is p c and the long side is the total energy E. The one for the faster particle is taller. An arc marks off the base on the long side, and what is left over is the kinetic energy K.",
  caption: "The same particle at 0.6 and at 0.8 of the speed of light. Its rest energy mc², the base, stays the same. The total energy E is the long side. The arc marks off the rest energy on it, and the thick part that is left is the kinetic energy.",
  draw() {
    const one = (x: number, b: number): string => {
      const k = 100, y = 162, g = gamma(b), h = k * g * b, a = Math.atan2(h, k), at = (r: number): [number, number] => [x + r * Math.cos(a), y - r * Math.sin(a)], mid = at(k * g * 0.46);
      return path([[x + k - 9, y], [x + k - 9, y - 9], [x + k, y - 9]], "pp-thin") + line(x, y, x + k, y, "pp-c") + line(x + k, y, x + k, y - h, "pp-b") + line(x, y, x + k, y - h, "pp-a") + line(...at(k), ...at(k * g), "pp-a pp-thick") + arc(x, y, k, 0, a, "pp-thin pp-dash")
        + text(x + k / 2, y + 18, mc2) + text(x + k + 7, y - h / 2 + 5, `${sym("p")}${sym("c")}`, "start") + text(mid[0] - 10, mid[1] - 6, sym("E"), "end") + text((at(k)[0] + at(k * g)[0]) / 2 - 9, (at(k)[1] + at(k * g)[1]) / 2 - 5, sym("K", "rel"), "end") + text(x + k / 2, y + 38, `${sym("u")} = ${b}${sym("c")}`);
    };
    return one(26, 0.6) + one(212, 0.8);
  },
};

// ---------- light as photons ----------
/** Planck's law, in units of its peak at 6000 K; the wavelength is in micrometres. */
export const planck = (um: number, T: number): number => { const f = (l: number, K: number): number => (l > 0.05 ? l ** -5 / (Math.exp(14387.77 / (l * K)) - 1) : 0); return f(um, T) / f(2897.77 / 6000, 6000); };
const glow: Picture = {
  entries: ["planck-radiation-law", "wien-displacement-law"], title: "The glow of a blackbody at three temperatures", w: 360, h: 226, still: 0,
  alt: "Three curves of intensity against wavelength, for 4000, 5000 and 6000 kelvin. The hotter curve is higher everywhere, and its peak is at a shorter wavelength. A band marks the light that we can see.",
  caption: "A hotter blackbody gives off more from each square metre at every wavelength, and its peak moves to shorter wavelengths. The dots mark the peaks. At 6000 K, a little hotter than the surface of the Sun, the peak lies in the light that we can see.",
  draw() {
    const gx = 34, gy = 186, px = 155, py = 146, lam = range(0.1, 1.95, 110), curve = (T: number, cls: string): string => path(lam.map((l) => [gx + l * px, gy - py * planck(l, T)]), cls), peak = (T: number): string => dot(gx + (2897.77 / T) * px, gy - py * planck(2897.77 / T, T), 4.5, "pp-b pp-full");
    return box(gx + 0.38 * px, 22, 0.32 * px, gy - 22, "pp-glass") + text(gx + 0.54 * px, 16, "visible", "middle", "pp-small") + axes(gx, gy, 316, 170, sym("λ"), sym("I")) + curve(6000, "pp-a") + curve(5000, "pp-c pp-dash") + curve(4000, "pp-line pp-dots") + path(range(3700, 6000, 30).map((T) => [gx + (2897.77 / T) * px, gy - py * planck(2897.77 / T, T)]), "pp-thin") + [4000, 5000, 6000].map(peak).join("")
      + [0.5, 1, 1.5].map((l) => line(gx + l * px, gy, gx + l * px, gy + 5, "pp-line") + text(gx + l * px, gy + 19, String(l), "middle", "pp-small")).join("") + text(gx + 1.25 * px, gy + 34, "micrometres", "middle", "pp-small") + [["pp-a", "6000 K"], ["pp-c pp-dash", "5000 K"], ["pp-line pp-dots", "4000 K"]].map(([c, name], i) => line(230, 50 + i * 20, 262, 50 + i * 20, c) + text(270, 55 + i * 20, name, "start")).join("");
  },
};
/** Two waves, the second with half the wavelength, each with an energy bar and an arrow for its momentum. */
const duo = (e1: number, e2: number, E: string, E2: string, p: string): string => [1, 2].map((k, i) => {
  const y = 50 + i * 98, lam = 56 / k, h = i ? e2 : e1, x0 = 14 + lam / 4;
  return path(range(0, 168, 168).map((u) => [14 + u, y - 18 * Math.sin((2 * Math.PI * u) / lam)]), "pp-a") + span(x0, y - 27, x0 + lam, y - 27, "", 1) + text(x0 + lam + 8, y - 22, i ? `${sym("λ")}/2` : sym("λ"), "start") + box(212, y + 24 - h, 16, h, "pp-area") + box(212, y + 24 - h, 16, h, "pp-frame") + text(220, y + 42, i ? E2 : E) + arrow(258, y, 258 + 42 * k, y, "pp-b") + text(258 + 21 * k, y + 22, i ? `2${p}` : p);
}).join("") + line(4, 102, 356, 102, "pp-thin");
const photons: Picture = {
  entries: ["photon-energy", "photon-energy-wavelength", "photon-momentum"], title: "Half the wavelength, twice the energy", w: 360, h: 196, still: 0,
  alt: "Two light waves, the second with half the wavelength. Beside the second one, the bar for the energy of a photon is twice as high and the arrow for its momentum twice as long.",
  caption: "With half the wavelength, light has twice the frequency. Each photon then carries twice the energy (the bar) and twice the momentum (the arrow). A brighter beam of the same light has more photons, not photons with more energy.",
  draw: () => duo(32, 64, sym("E", "f"), `2${sym("E", "f")}`, sym("p", "f")),
};
const matterWave: Picture = {
  entries: ["de-broglie-wavelength", "free-particle-energy", "de-broglie-wavelength-kinetic-energy"], title: "Twice the momentum, half the wavelength", w: 360, h: 196, still: 0,
  alt: "The matter waves of a slow and a fast particle. The fast one has twice the momentum and half the wavelength, and its energy bar is four times as high.",
  caption: "The curve is the real part of the wave function of a free particle, such as an electron, and not its path. With twice the momentum p (the arrow), the wavelength λ is half as long. Far below the speed of light, the kinetic energy (the bar) is then four times as large.",
  draw: () => duo(16, 64, sym("E", "k"), `4${sym("E", "k")}`, sym("p")),
};
const photoelectric: Picture = {
  entries: ["photoelectric-equation", "cutoff-frequency", "cutoff-wavelength"], title: "What one photon can do to an electron in a metal", w: 360, h: 232, still: 0,
  alt: "An energy diagram. Three arrows of different length start from the energy of an electron in the metal. The first is too short to reach the line where the electron is free. The second just reaches it. The third goes past it, and the part above the line is K max.",
  caption: "Height is energy. An electron needs at least φ to leave the metal, and one photon gives it hf. Below the cut-off frequency f_c that is too little, however bright the light. Above it, the part left over is K_max, the largest kinetic energy with which electrons leave. The cut-off wavelength λ_c is c/f_c, and longer waves free no electrons.",
  draw() {
    const y0 = 178, phi = 84, free = y0 - phi, one = (x: number, k: number, label: string, h: string): string => arrow(x, y0, x, y0 - k * phi, "pp-b") + text(x + 9, y0 - 32, h, "start", "pp-on") + text(x, y0 + 44, label);
    return box(0, free, 360, phi, "pp-water") + line(0, free, 360, free, "pp-line pp-dash") + line(0, y0, 360, y0, "pp-ground") + text(8, free - 9, "free from the metal", "start", "pp-small") + text(8, y0 + 19, "in the metal", "start", "pp-small") + span(40, y0, 40, free, sym("φ"), -1)
      + one(112, 0.65, `${sym("f")} below ${sym("f", "c")}`, `${sym("h")}${sym("f")}`) + one(204, 1, `${sym("f")} = ${sym("f", "c")}`, `${sym("h")}${sym("f", "c")}`) + one(296, 1.75, `${sym("f")} above ${sym("f", "c")}`, `${sym("h")}${sym("f")}`) + span(280, free, 280, free - 0.75 * phi, "") + text(271, free - 27, sym("K", "max"), "end");
  },
};
export const COMPTON = { c: 10, in: 20, out: (th: number): number => 20 + 10 * (1 - Math.cos(th)) }; // wavelengths in drawing units
const wave = (x: number, y: number, a: number, L: number, lam: number, amp: number, cls: string): string => path(range(0, L, Math.round(L)).map((u) => { const q = amp * Math.sin((2 * Math.PI * u) / lam); return [x + u * Math.cos(a) - q * Math.sin(a), y - u * Math.sin(a) - q * Math.cos(a)]; }), cls);
const compton: Picture = {
  entries: ["compton-shift", "compton-wavelength"], title: "X-rays that bounce off an electron", w: 360, h: 230, still: 0,
  alt: "Left, an X-ray wave comes in from the left, meets an electron and leaves upwards with a longer wavelength. An arrow shows the momentum that the electron gets. Right, three scattered waves for 0, 90 and 180 degrees, each longer than the one before.",
  caption: "The photon gives some of its energy to a free electron that was at rest, so it leaves with a longer wavelength. The shift is λ_c at 90° and 2λ_c straight back, whatever the incoming wavelength λ. It is easy to see here because λ is drawn as only 2λ_c, or 4.9 pm. The brown arrow is the momentum of the electron afterwards.",
  draw() {
    const x = 122, y = 122, k = 116, one = (i: number, deg: number, label: string): string => { const q = 36 + i * 74, lam = COMPTON.out(deg * DEG); return text(232, q - 13, `${sym("θ")} = ${deg}°`, "start") + wave(232, q + 8, 0, 120, lam, 8, "pp-c") + span(232 + lam / 4, q + 24, 232 + lam * 1.25, q + 24, "") + text(232 + lam * 1.25 + 8, q + 30, label, "start"); };
    return line(214, 10, 214, 220, "pp-thin") + line(x, y, x + 78, y, "pp-thin pp-dash") + wave(8, y, 0, 100, COMPTON.in, 9, "pp-a") + wave(x, y - 12, 90 * DEG, 100, COMPTON.out(90 * DEG), 9, "pp-c") + arc(x, y, 30, 0, 90 * DEG, "pp-line") + text(x + 32, y - 25, sym("θ")) + vector(x, y, k * 0.5, k / 3, "pp-b") + dot(x, y, 6, "pp-b pp-full") + text(50, y - 18, sym("λ")) + text(x - 16, 60, sym("λ′"), "end") + text(x - 10, y + 24, "electron", "end", "pp-small") + text(x + 34, y + 58, "its momentum", "middle", "pp-small")
      + one(0, 0, sym("λ")) + one(1, 90, `${sym("λ")} + ${sym("λ", "c")}`) + one(2, 180, `${sym("λ")} + 2${sym("λ", "c")}`);
  },
};

// ---------- the wave function ----------
const bell = (u: number, s: number): number => Math.exp((-u * u) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
export const FOUND = { f: (x: number): number => 0.65 * bell(x - 118, 27) + 0.35 * bell(x - 236, 20), mean: 0.65 * 118 + 0.35 * 236, from: 224, to: 258 }; // |Ψ|² along the drawing
const CUM = range(4, 344, 1360).map(((sum) => (x: number): [number, number] => [x, (sum += FOUND.f(x) / 4)])(0));
const SPOTS = range(0, 89, 89).map((i) => ({ x: CUM.find(([, s]) => s >= frac((i + 1) * 0.618034) * 0.998)![0], y: 172 + 34 * hash(i + 300) }));
const likely: Picture = {
  entries: ["probability-from-wave-function", "wave-function-normalization", "expectation-value-position"], title: "Where a particle is likely to be found", w: 360, h: 226, still: 7, loop: 7,
  alt: "A curve with one large and one smaller hump shows the square of the wave function along a line. A slice of it is shaded. Dots below, one for each measurement, collect under the humps.",
  caption: "The shaded area is the probability P of finding the particle between x and x + Δx, and the whole area under the curve is 1. Each dot is the result for a new particle prepared in the same way. Nobody can foretell a single result, but many of them follow the curve. The dashed line is their average in the long run.",
  draw(t) {
    const gy = 146, py = 11500, { from: a, to: b } = FOUND, at = (x: number): [number, number] => [x, gy - py * FOUND.f(x)], shown = SPOTS.slice(0, Math.floor(1 + t * 15));
    return area([[a, gy], ...range(a, b, 20).map(at), [b, gy]], "pp-area-b") + path(range(6, 336, 120).map(at), "pp-a") + arrow(6, gy, 352, gy, "pp-thin", 7) + line(a, gy, a, at(a)[1], "pp-b") + line(b, gy, b, at(b)[1], "pp-b") + line(FOUND.mean, 30, FOUND.mean, 212, "pp-c pp-dash") + shown.map((p) => dot(p.x, p.y, 2.6, p.x >= a && p.x <= b ? "pp-b pp-full" : "pp-a")).join("")
      + text(64, 40, `|${sym("Ψ")}|²`) + text(a + 17, gy - 18, sym("P")) + text(a - 3, gy + 17, sym("x")) + text(b + 5, gy + 17, `${sym("x")} + ${D("x")}`, "start") + text(FOUND.mean, 22, `<tspan text-decoration="overline">${sym("x")}</tspan>`);
  },
};
const HBAR = 2 * 9 * 30; // Δx·Δp = ħ/2 in the drawing's own units
export const PACKETS = [9, 30].map((dx) => ({ dx, dp: HBAR / 2 / dx }));
const uncertainty: Picture = {
  entries: ["uncertainty-position-momentum"], title: "A sharp position means a spread-out momentum", w: 360, h: 232, still: 0,
  alt: "Two rows of two bell curves. Above, the curve for the position is narrow and the one for the momentum is wide. Below, it is the other way round.",
  caption: "Each row is one quantum state, and the curves show how likely each position and each momentum is. When one is narrow, the other must be wide. For the two states drawn here Δx times Δp is exactly ħ/2, the smallest value there can be. Most states give more.",
  draw() {
    const hump = (cx: number, y: number, s: number, cls: string, ar: string, name: string, sub: string): string => {
      const pts = range(-78, 78, 104).map((u): [number, number] => [cx + u, y - 1780 * bell(u, s)]), top = 1780 * bell(s, s);
      return area(pts, ar) + path(pts, cls) + arrow(cx - 80, y, cx + 82, y, "pp-thin", 7) + text(cx + 78, y + 17, name) + line(cx, y, cx, y - 1780 * bell(0, s), "pp-thin pp-dash") + line(cx + s, y, cx + s, y - top, "pp-line") + arrow(cx + (s < 12 ? -16 : 0), y - top * 0.4, cx + (s < 12 ? 0 : s), y - top * 0.4, "pp-line", 6) + (s < 12 ? arrow(cx + s + 16, y - top * 0.4, cx + s, y - top * 0.4, "pp-line", 6) + text(cx + s + 20, y - top * 0.4 + 5, sub, "start") : text(cx + s + 9, y - top - 3, sub, "start", "pp-on"));
    };
    return PACKETS.map(({ dx, dp }, i) => hump(92, 92 + i * 116, dx, "pp-a", "pp-area", sym("x"), D("x")) + hump(270, 92 + i * 116, dp, "pp-b", "pp-area-b", sym("p"), D("p"))).join("") + line(4, 118, 356, 118, "pp-thin");
  },
};
const boxStates: Picture = {
  entries: ["box-energy-levels", "box-wave-function"], title: "A particle between two walls", w: 360, h: 236, still: 0,
  alt: "Two walls a distance L apart. Between them, three waves with one, two and three half waves are drawn at the heights of their energies, which are 1, 4 and 9 times the lowest.",
  caption: "The walls are so high that the particle can never get past them. So the wave function ψ must be zero at both, and only whole numbers of half waves fit. Each curve is drawn at the height of its energy. At least one half wave must fit, so the energy is never zero, and three of them have nine times the energy of one.",
  draw() {
    const x0 = 78, L = 186, y0 = 206, e = 19;
    return line(x0, y0, x0 + L, y0, "pp-line") + box(x0 - 14, 8, 14, y0 - 8, "pp-water") + box(x0 + L, 8, 14, y0 - 8, "pp-water") + line(x0, 8, x0, y0, "pp-ground") + line(x0 + L, 8, x0 + L, y0, "pp-ground") + [1, 2, 3].map((k) => { const y = y0 - e * k * k; return line(x0, y, x0 + L, y, "pp-thin pp-dash") + path(range(0, L, 93).map((u) => [x0 + u, y - 15 * Math.sin((k * Math.PI * u) / L)]), "pp-a") + text(x0 - 20, y + 5, `${sym("ψ", String(k))}`, "end") + text(x0 + L + 20, y + 5, k > 1 ? `${k * k} ${sym("E", "1")}` : sym("E", "1"), "start"); }).join("")
      + text(x0, y0 + 20, "0") + text(x0 + L, y0 + 20, sym("L")) + text(x0 + L / 2, y0 + 20, sym("x"));
  },
};
const stationary: Picture = {
  entries: ["stationary-state"], title: "A state that swings but does not move", w: 360, h: 226, still: 0.7, loop: 4,
  alt: "Above, two parts of a wave function swing up and down in turn between fixed dashed limits. Below, the square of its size, two humps, stays exactly the same.",
  caption: "Above are the real part (solid) and the imaginary part (dotted) of the wave function Ψ of a particle between two walls. They swing in turn. Below is |Ψ|², which gives the probability of finding the particle at each place. It never changes, which is why the state is called stationary.",
  draw(t) {
    const x0 = 60, L = 230, a = (Math.PI * t) / 2, f = (u: number): number => Math.sin((2 * Math.PI * u) / L), one = (y: number, k: number, g: (u: number) => number, cls: string): string => path(range(0, L, 92).map((u) => [x0 + u, y - k * g(u)]), cls);
    return line(x0, 10, x0, 206, "pp-ground") + line(x0 + L, 10, x0 + L, 206, "pp-ground") + line(x0, 66, x0 + L, 66, "pp-thin") + line(x0, 206, x0 + L, 206, "pp-line") + one(66, 48, f, "pp-thin pp-dash") + one(66, -48, f, "pp-thin pp-dash") + one(66, 48 * Math.cos(a), f, "pp-a") + one(66, -48 * Math.sin(a), f, "pp-b pp-dots")
      + area([[x0, 206], ...range(0, L, 92).map((u): [number, number] => [x0 + u, 206 - 62 * f(u) ** 2]), [x0 + L, 206]]) + one(206, 62, (u) => f(u) ** 2, "pp-a") + text(x0 - 12, 71, sym("Ψ"), "end") + text(x0 - 10, 180, `|${sym("Ψ")}|²`, "end") + text(x0 + L + 8, 211, sym("x"), "start");
  },
};
/** Wave functions of the oscillator for n = 0 to 3; q is βx. */
export const oscillator = (k: number, q: number): number => ([1, 2 * q, 4 * q * q - 2, 8 * q ** 3 - 12 * q][k] / Math.sqrt(2 ** k * [1, 1, 2, 6][k] * Math.sqrt(Math.PI))) * Math.exp((-q * q) / 2);
const ladder: Picture = {
  entries: ["quantum-oscillator-energy", "oscillator-ground-state-wave-function", "vibrational-energy-molecule"], title: "Evenly spaced steps of energy", w: 360, h: 226, still: 0,
  alt: "A bowl-shaped curve of potential energy with four level lines, evenly spaced. A wave function is drawn on each: a single bell on the lowest, and one more hump on each line above.",
  caption: "The bowl is the potential energy of something on an ideal spring, such as the atoms in a molecule at low energies. Its energy can only be on one of the lines, a step of ħω apart. The lowest is half a step above the bottom, never at zero. The curve on each line is the wave function ψ, which reaches a little way past the bowl.",
  draw() {
    const cx = 172, y0 = 204, e = 46, px = 39, y = (k: number): number => y0 - e * (k + 0.5);
    return path(range(-2.92, 2.92, 60).map((q) => [cx + q * px, y0 - (e * q * q) / 2]), "pp-line") + [0, 1, 2, 3].map((k) => line(30, y(k), 306, y(k), "pp-thin pp-dash") + path(range(-3.5, 3.5, 100).map((q) => [cx + q * px, y(k) - 21 * oscillator(k, q)]), k ? "pp-a" : "pp-b") + text(312, y(k) + 5, `${sym("n")} = ${k}`, "start")).join("") + span(46, y(1), 46, y(2), "") + text(39, (y(1) + y(2)) / 2 + 5, `${sym("ħ")}${sym("ω")}`, "end") + arrow(24, y0, 330, y0, "pp-thin", 7) + text(326, y0 + 17, sym("x"));
  },
};
export const BARRIER = { share: 0.8, bL: 1.5 }; // E/U₀ and βL
/** The exact wave at u, in units of 1/k from the front of the barrier, for an incoming wave of size 1: real and imaginary part. */
export const tunnel = ((): ((u: number) => [number, number]) => {
  const g = Math.sqrt(1 / BARRIER.share - 1), W = BARRIER.bL / g; // β/k, and the width of the barrier in units of 1/k
  const c = Math.cosh(BARRIER.bL), s = Math.sinh(BARRIER.bL); // inside, up to a factor: cosh β(x−L) + i(k/β) sinh β(x−L)
  const f: [number, number] = [c, -s / g], d: [number, number] = [-g * s, c]; // value and slope at the front
  const A: [number, number] = [(f[0] + d[1]) / 2, (f[1] - d[0]) / 2], B: [number, number] = [(f[0] - d[1]) / 2, (f[1] + d[0]) / 2], m = A[0] ** 2 + A[1] ** 2;
  return (u) => {
    const C = Math.cos(u), S = Math.sin(u);
    const z: [number, number] = u < 0 ? [(A[0] + B[0]) * C + (B[1] - A[1]) * S, (A[1] + B[1]) * C + (A[0] - B[0]) * S] : u < W ? [Math.cosh(g * (u - W)), Math.sinh(g * (u - W)) / g] : [Math.cos(u - W), Math.sin(u - W)];
    return [(z[0] * A[0] + z[1] * A[1]) / m, (z[1] * A[0] - z[0] * A[1]) / m];
  };
})();
const tunnelling: Picture = {
  entries: ["tunnelling-probability", "tunnelling-probability-exact", "transmission-coefficient", "barrier-decay-constant"], title: "A wave that leaks through a barrier", w: 360, h: 220, still: 0.3, loop: 3,
  alt: "A wave comes from the left to a barrier that is higher than the energy of the particle. Inside the barrier the wave fades. Behind it a small wave with the same wavelength goes on.",
  caption: "The curve is the real part of the wave function, drawn on the dashed line of the particle's energy E; its height above that line is not energy. The barrier U_0 is higher than E, so a ball would always bounce back, but the wave only fades inside. In front of the barrier the incoming and the reflected wave overlap, so the wave there is up to nearly twice as high as the incoming one alone. Behind it the wavelength is the same as before, because the particle loses no energy, and the wave is about a third as high as the incoming one. So here about 1 particle in 8 gets through.",
  draw(t) {
    const lam = 80, k = (2 * Math.PI) / lam, x0 = 186, L = BARRIER.bL / Math.sqrt(1 / BARRIER.share - 1) / k, base = 196, U = 150, y = base - BARRIER.share * U, w = (2 * Math.PI * t) / 3;
    return box(x0, base - U, L, U, "pp-water") + path([[4, base], [x0, base], [x0, base - U], [x0 + L, base - U], [x0 + L, base], [356, base]], "pp-ground") + line(4, y, 356, y, "pp-thin pp-dash") + path(range(4, 356, 352).map((x) => { const [a, b] = tunnel((x - x0) * k); return [x, y - 26 * (a * Math.cos(w) + b * Math.sin(w))]; }), "pp-a")
      + span(x0, base + 10, x0 + L, base + 10, "") + text(x0 + L + 8, base + 17, sym("L"), "start") + span(x0 + L + 16, base, x0 + L + 16, base - U, "") + text(x0 + L + 24, base - 40, sym("U", "0"), "start") + span(152, base, 152, y, "") + text(144, base - 26, sym("E"), "end");
  },
};

// ---------- atoms ----------
export const EV = 13.6;
const hydrogen: Picture = {
  entries: ["hydrogen-energy-levels", "hydrogen-photon-energy", "bohr-transition-condition", "rydberg-formula"], title: "Jumps between the levels of hydrogen", w: 360, h: 230, still: 0,
  alt: "Three energy levels of hydrogen, at minus 13.6, minus 3.4 and minus 1.5 electronvolts, and the line where the electron is free. Three arrows show jumps down. Beside each is the wave of its photon: long for the jump from 3 to 2, short for the jumps down to 1.",
  caption: "When the electron drops to a lower level, the atom gives off a photon with exactly the difference in energy. A bigger drop gives a shorter wave. The waves on the right are drawn to the same scale: 656 nm (red light) for the jump from 3 to 2, and 122 and 103 nm (ultraviolet) for the two down to level 1.",
  draw() {
    const y = (k: number): number => 24 + (EV / k ** 2) * 13.6, lam = (a: number, b: number): number => 91.13 / (1 / b ** 2 - 1 / a ** 2) / 11, jump = (x: number, a: number, b: number, q: number, cls: string): string => arrow(x, y(a), x, y(b), cls) + text(262, q - 13, `${a} → ${b}`, "start", "pp-small") + wave(262, q + 3, 0, 92, lam(a, b), 7, cls);
    return line(102, 24, 240, 24, "pp-line pp-dash") + text(96, 20, "free, 0 eV", "end", "pp-small") + [1, 2, 3].map((k) => line(102, y(k), 240, y(k), "pp-ground") + text(96, y(k) + 5 + (k === 3 ? 3 : 0), `${sym("n")} = ${k}, ${["−13.6", "−3.4", "−1.5"][k - 1]} eV`, "end", "pp-small")).join("") + jump(128, 3, 2, 52, "pp-b") + jump(170, 2, 1, 122, "pp-a") + jump(212, 3, 1, 192, "pp-c");
  },
};
const bohr: Picture = {
  entries: ["bohr-orbit-radius", "bohr-radius", "bohr-speed", "bohr-quantization"], title: "The first three orbits of Bohr's model", w: 360, h: 222, still: 0,
  alt: "Three circles round a nucleus, with radii 1, 4 and 9 times the Bohr radius. The velocity arrow on the first is longest. On the second it is half as long and on the third a third.",
  caption: "This is Bohr's model of the hydrogen atom. Its one electron is a small ball that can be on any of these circles. The radii grow as 1, 4, 9 and the speed (arrows) falls as 1, ½, ⅓, so the angular momentum grows as 1, 2, 3. The model gives the right energies, but today's quantum theory has no such orbits.",
  draw() {
    const cx = 112, cy = 111, a0 = 11, row = (k: number, r: string, v: string): string => text(228, 42 + k * 34, `${sym("n")} = ${k}`, "start") + text(274, 42 + k * 34, `${r}${sym("a", "0")},`, "start") + text(310, 42 + k * 34, v, "start");
    const one = (k: number, deg: number, cls: string): string => { const r = a0 * k * k, a = deg * DEG, x = cx + r * Math.cos(a), y = cy - r * Math.sin(a); return vector(x, y, (-72 / k) * Math.sin(a), (-72 / k) * Math.cos(a), cls) + dot(x, y, 5, `${cls} pp-full`); };
    return [1, 2, 3].map((k) => dot(cx, cy, a0 * k * k, "pp-line")).join("") + dot(cx, cy, 3.5, "pp-line pp-full") + one(1, 90, "pp-a") + one(2, -60, "pp-b") + one(3, 40, "pp-c") + text(228, 38, "orbit, radius, speed", "start", "pp-small") + row(1, "", sym("v", "1")) + row(2, "4", `${sym("v", "1")}/2`) + row(3, "9", `${sym("v", "1")}/3`);
  },
};
/** Probability of finding the electron of hydrogen (n = 1) nearer than q Bohr radii. */
export const within = (q: number): number => 1 - Math.exp(-2 * q) * (1 + 2 * q + 2 * q * q);
const CLOUD = range(1, 150, 149).map((i) => { const want = frac(i * 0.5698403) * 0.995; let a = 0, b = 6; for (let j = 0; j < 30; j++) { const m = (a + b) / 2; if (within(m) < want) a = m; else b = m; } return { q: a * Math.sqrt(1 - (2 * hash(i + 500) - 1) ** 2), a: 2 * Math.PI * hash(i) }; }); // seen from one side: the square root is the part of the distance across our view
const cloud: Picture = {
  entries: ["hydrogen-radial-probability", "radial-probability-density-general"], title: "Where the electron of hydrogen is found", w: 360, h: 224, still: 0,
  alt: "Left, a cloud of dots round a nucleus, thickest near the middle, with a dashed circle at the Bohr radius. Right, a curve of the probability against the distance, with its peak at the same distance.",
  caption: "The electron has no path here. Each dot is one measurement on a new atom in its lowest state, seen from one side. The dots are thickest at the nucleus. But there is more room further out, so the most likely distance is not zero. It is the Bohr radius a₀, the dashed circle, where the curve P is highest.",
  draw() {
    const cx = 110, cy = 112, a0 = 23, gx = 246, gy = 168, P = (q: number): number => 4 * q * q * Math.exp(-2 * q);
    const pts = range(0, 4.2, 70).map((q): [number, number] => [gx + q * a0, gy - 190 * P(q)]);
    return CLOUD.map((p) => dot(cx + p.q * a0 * Math.cos(p.a), cy - p.q * a0 * Math.sin(p.a), 1.8, "pp-a pp-full")).join("") + dot(cx, cy, a0, "pp-b pp-dash") + dot(cx, cy, 3.5, "pp-b pp-full") + area([...pts, [gx + 4.2 * a0, gy]]) + path(pts, "pp-a") + axes(gx, gy, 108, 126, sym("r"), sym("P")) + line(gx + a0, gy, gx + a0, gy - 190 * P(1), "pp-line pp-dash") + text(gx + a0, gy + 18, sym("a", "0"));
  },
};
const cone = (x: number, y: number, r: number, h: number): string => `<ellipse cx="${n(x)}" cy="${n(y - h)}" rx="${n(r)}" ry="${n(r * 0.16)}" class="pp-dashed"/>`;
export const TILT = (m: number, l: number): number => Math.acos(m / Math.sqrt(l * (l + 1)));
const directions: Picture = {
  entries: ["orbital-angular-momentum", "orbital-angular-momentum-z", "orbital-angular-momentum-angle"], title: "Only some directions are allowed", w: 360, h: 234, still: 0,
  alt: "Five arrows of equal length from one point, at five fixed angles to an upright z axis. Their heights along the axis are 2, 1, 0, minus 1 and minus 2 times h-bar.",
  caption: "These arrows are the angular momentum L of an electron with l = 2, and all are √6 ħ long. Measured along a chosen direction z, only the five values mħ are possible, so only five angles θ are. The rest of the direction is not fixed: L can lie anywhere on its cone, whose rim is drawn dashed.",
  draw() {
    const x = 170, y = 122, k = 40, L = k * Math.sqrt(6), top = TILT(1, 2);
    return [-2, -1, 0, 1, 2].map((m) => { const a = TILT(m, 2), r = L * Math.sin(a); return cone(x, y, r, m * k) + arrow(x, y, x + r, y - m * k, "pp-a") + text(x + 110, y - m * k + 5, `${sym("m")} = ${String(m).replace("-", "−")}`, "start"); }).join("") + arrow(x, 230, x, 8, "pp-line", 8) + text(x + 12, 17, sym("z"), "start") + arc(x, y, 34, 90 * DEG - top, 90 * DEG, "pp-b") + text(x + 23, y - 40, sym("θ"), "middle", "pp-on")
      + [-2, -1, 0, 1, 2].map((m) => dot(x, y - m * k, 3, "pp-line pp-full") + text(48, y - m * k + 5, `${m === 0 ? "0" : `${m < 0 ? "−" : ""}${Math.abs(m) > 1 ? 2 : ""}${sym("ħ")}`}`, "end")).join("") + text(48, 20, sym("L", "z"), "end");
  },
};
const spin: Picture = {
  entries: ["spin-angular-momentum", "spin-angular-momentum-z", "spin-magnetic-moment-z"], title: "Spin up and spin down", w: 360, h: 226, still: 0,
  alt: "Two arrows S of equal length, each at a fixed angle to an upright z axis. One points partly up and one partly down, with half an h-bar along the axis. A dashed arrow for the magnetic moment points the opposite way in each.",
  caption: "Measured along any chosen direction z, the spin S of an electron gives one of only two results: ½ħ up or ½ħ down. The arrow itself is longer, about 0.87ħ, so it never points straight along z. The rest of its direction is not fixed: the dashed ring shows where the tip can lie. The magnetic moment μ, not to scale, points the other way because the charge is negative.",
  draw() {
    const k = 118, r = k * Math.sqrt(0.5), one = (x: number, m: 1 | -1): string => { const y = 104, h = (m * k) / 2; return cone(x, y, r, h) + arrow(x, 196, x, 12, "pp-line", 8) + text(x + 11, 21, sym("z"), "start") + arrow(x, y, x + r, y - h, "pp-a") + arrow(x, y, x - r * 0.6, y + h * 0.6, "pp-b pp-dash") + dot(x, y - h, 3, "pp-line pp-full") + dot(x, y, 3, "pp-line pp-full") + text(x + r * 0.62, y - h * 0.62 + (m > 0 ? 22 : -10), sym("S")) + text(x - r * 0.6 - 9, y + h * 0.6 + 5, sym("μ"), "end") + text(x - 8, y - h + (m > 0 ? -16 : 28), `${m > 0 ? "" : "−"}½${sym("ħ")}`, "end", "pp-on") + text(x, 216, m > 0 ? `spin up, ${sym("m", "s")} = ½` : `spin down, ${sym("m", "s")} = −½`); };
    return one(92, 1) + one(268, -1);
  },
};
const shells: Picture = {
  entries: ["subshell-capacity", "shell-capacity"], title: "Room for electrons", w: 360, h: 178, still: 0,
  alt: "Rows of boxes for the shells n equal to 1, 2 and 3. The s subshell has one box, p three and d five. Each box holds one arrow up and one down. The rows hold 2, 8 and 18 electrons.",
  caption: "Each box is one value of m and holds two electrons, one spin up and one spin down. A subshell has 2l + 1 boxes: one for s, three for p and five for d. Each new shell has one more subshell, which adds up to 2n². The drawing shows the room there is, not the order in which it fills.",
  draw() {
    const X = [58, 90, 162], b = 20;
    return ["s", "p", "d"].map((c, l) => text(X[l] + (b * (2 * l + 1)) / 2, 18, c)).join("") + text(318, 18, `2${sym("n")}²`) + [1, 2, 3].map((k) => { const y = 34 + (k - 1) * 48; return text(8, y + 19, `${sym("n")} = ${k}`, "start") + range(0, k - 1, Math.max(1, k - 1)).filter((l, i) => i < k).map((l) => range(0, 2 * l, Math.max(1, 2 * l)).slice(0, 2 * l + 1).map((i) => { const x = X[l] + i * b; return box(x, y, b, 28, "pp-frame") + arrow(x + 6.5, y + 24, x + 6.5, y + 4, "pp-a", 6) + arrow(x + 13.5, y + 4, x + 13.5, y + 24, "pp-b", 6); }).join("")).join("") + text(318, y + 19, String(2 * k * k)); }).join("");
  },
};

// ---------- molecules and solids ----------
const rotation: Picture = {
  entries: ["rotational-energy-molecule", "rotational-transition-energy", "selection-rule-rotational", "characteristic-rotational-energy"], title: "Steps that grow", w: 360, h: 222, still: 0,
  alt: "Four energy levels of a turning molecule at 0, 2, 6 and 12 times its characteristic energy. Arrows between neighbours are 2, 4 and 6 times that energy long.",
  caption: "The energy of rotation of a molecule can only be on lines like these, and there are more above. Every line is a whole number of times one small energy, E_0r, which is typical of the molecule. When it takes in light, it climbs just one line at a time, and each step is larger than the last by the same amount. The molecule has two atoms and is slightly positive at one end and negative at the other, like HCl.",
  draw() {
    const y = (l: number): number => 200 - 14.5 * l * (l + 1), E = sym("E", "0r");
    return [0, 1, 2, 3].map((l) => line(64, y(l), 270, y(l), "pp-ground") + text(56, y(l) + 5, `${sym("l")} = ${l}`, "end") + text(280, y(l) + 5, l ? `${l * (l + 1)} ${E}` : "0", "start")).join("") + [0, 1, 2].map((l) => { const x = 100 + l * 54; return arrow(x, y(l), x, y(l + 1), "pp-b") + text(x + 8, (y(l) + y(l + 1)) / 2 + 6, `${2 * (l + 1)} ${E}`, "start", "pp-on"); }).join("");
  },
};
const lattice: Picture = {
  entries: ["madelung-energy"], title: "One ion among its neighbours", w: 360, h: 170, still: 0,
  alt: "One layer of a salt crystal, with positive and negative ions in turn. From one positive ion, solid lines go to the nearest ions, which are negative, at a distance r. Dashed lines go to the next ones, which are positive and 1.41 times as far.",
  caption: "One layer of a crystal of table salt; the sizes are not to scale. The ion in the middle is pulled by its nearest neighbours (solid lines), which have the opposite charge and lie at the distance r, centre to centre. It is pushed by the next ones (dashed lines), which have the same charge and are √2 times as far. The forces cancel, because the neighbours lie evenly all round, but the energies do not. The Madelung constant α adds the energies up over the whole crystal, the layers above and below included, and the total is negative: that holds the crystal together.",
  draw() {
    const cx = 180, cy = 85, k = 52, R = (plus: boolean): number => (plus ? 10 : 20); // chloride is about twice as wide, OpenStax UP3 9.3; not to scale
    let s = "";
    for (let i = -3; i <= 3; i++) for (let j = -1; j <= 1; j++) { const plus = (i + j) % 2 === 0, x = cx + i * k, y = cy + j * k; s += dot(x, y, R(plus), i || j ? "pp-block" : "pp-b") + text(x, y + 5, plus ? "+" : "−"); }
    for (const [i, j] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) s += line(cx + i * 11, cy + j * 11, cx + i * (k - 21), cy + j * (k - 21), "pp-a");
    for (const [i, j] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) s += line(cx + i * 8, cy + j * 8, cx + i * (k - 8), cy + j * (k - 8), "pp-c pp-dash");
    return s;
  },
};
export const DIODE = (mV: number): number => Math.exp(mV / 25.852) - 1; // current in units of I₀ at 300 K
const diode: Picture = {
  entries: ["diode-current"], title: "A one-way street for current", w: 360, h: 212, still: 0,
  alt: "The same diode twice, with p-type material on the left and n-type on the right. With plus on the p side, a long arrow shows a large current. With plus on the n side, a tiny arrow shows a small current the other way.",
  caption: "With the plus side on the p-type material, 60 mV already drives a current of about 9 times I_0, and each further 60 mV makes it about 10 times larger. Turned round, the same 60 mV lets through less than I_0, and a larger reverse voltage never lets through more than I_0, short of breakdown. The arrows show the current, to scale, at 300 K (27 °C).",
  draw() {
    const one = (y: number, mV: number, name: string, says: string): string => { const plus = mV > 0, I = DIODE(mV) * 10, x = plus ? 134 : 226; return line(56, y, 304, y, "pp-line") + box(130, y - 18, 50, 36, "pp-block") + box(180, y - 18, 50, 36, "pp-glass") + box(130, y - 18, 100, 36, "pp-frame") + line(180, y - 18, 180, y + 18, "pp-line") + text(155, y + 5, "p") + text(205, y + 5, "n") + dot(45, y, 11, "pp-wheel") + dot(315, y, 11, "pp-wheel") + text(45, y + 5, plus ? "+" : "−") + text(315, y + 5, plus ? "−" : "+") + vector(x, y - 32, I, 0, "pp-b") + text(plus ? 236 : 210, y - 27, says, plus ? "start" : "end") + text(180, y + 36, name, "middle", "pp-small"); };
    return one(52, 60, "forward, 60 mV", `9.2 ${sym("I", "0")}`) + line(4, 102, 356, 102, "pp-thin") + one(158, -60, "reverse, −60 mV", `0.9 ${sym("I", "0")}`);
  },
};

// ---------- nuclei, particles and the universe ----------
export const radius = (A: number): number => 1.2 * Math.cbrt(A); // fm
const nuclei: Picture = {
  entries: ["nuclear-radius"], title: "Three nuclei to scale", w: 360, h: 232, still: 0,
  alt: "Three discs for the nuclei of helium-4, iron-56 and uranium-238. Uranium is about four times as wide as helium.",
  caption: "The number after the name is A, the count of protons and neutrons. Uranium-238 has about 60 times as many as helium-4, but it is only about 4 times as wide. They are packed about equally tightly in all nuclei, so it is the volume that grows in step with A. The radii come from the equation, with r₀ = 1.2 fm. Real nuclei have no sharp edge.",
  draw() {
    const k = 11, y = 98, one = (x: number, A: number, name: string, r: string): string => dot(x, y, radius(A) * k, "pp-block") + line(x, y, x + radius(A) * k, y, "pp-a") + dot(x, y, 2.5, "pp-a pp-full") + text(x, 202, name) + text(x, 221, `${r} fm`, "middle", "pp-small");
    return one(40, 4, "helium-4", "1.9") + one(130, 56, "iron-56", "4.6") + one(272, 238, "uranium-238", "7.4") + text(130 + 25, y - 6, sym("r")) + text(272 + 41, y - 6, sym("r"));
  },
};
const cluster = (x: number, y: number, kinds: string, r = 8): string => { const at: Record<number, [number, number][]> = { 1: [[0, 0]], 2: [[-1, 0], [1, 0]], 3: [[-1, 0.6], [1, 0.6], [0, -1.1]], 4: [[-1, -1], [1, 1], [1, -1], [-1, 1]] }; return at[kinds.length].map(([a, b], i) => dot(x + a * r, y + b * r, r, kinds[i] === "p" ? "pp-b pp-full" : "pp-block")).join(""); };
const ELECTRON = 0.000549; // u, OpenStax UP3 10.6
export const HELIUM = { parts: 2 * 1.0072765 + 2 * 1.008665, whole: 4.002603 - 2 * ELECTRON }; // u: proton and neutron from OpenStax UP3 10.2; the nucleus is the helium-4 atom of 10.6 without its electrons
/** A bar of mass whose left part is cut off, so that a small difference can be seen. */
const massBar = (x0: number, y: number, len: number, ar: string): string => box(x0, y, len, 20, ar) + box(x0, y, len, 20, "pp-frame") + path([[x0 + 10, y - 4], [x0 + 6, y + 6], [x0 + 14, y + 14], [x0 + 10, y + 24]], "pp-line");
const defect: Picture = {
  entries: ["mass-defect", "nuclear-binding-energy"], title: "The whole has less mass than its parts", w: 360, h: 196, still: 0,
  alt: "Two protons and two neutrons apart, with a bar for their mass of 4.0319 u. Below, the helium nucleus they form, with a shorter bar for 4.0015 u. The difference is marked as delta m.",
  caption: "Two protons and two neutrons have more mass apart than together in a helium nucleus. The missing mass Δm times c² is the binding energy, about 28 MeV: what it would take to pull the nucleus apart. It is only 0.75% of the mass, so the bars are cut off and start at 3.99 u.",
  draw() {
    const x0 = 92, k = 5600, len = (m: number): number => (m - 3.99) * k, a = len(HELIUM.parts), b = len(HELIUM.whole);
    return dot(20, 26, 8, "pp-b pp-full") + dot(58, 30, 8, "pp-b pp-full") + dot(26, 62, 8, "pp-block") + dot(64, 66, 8, "pp-block") + massBar(x0, 38, a, "pp-area") + text(x0 + 24, 30, "apart: 4.0319 u", "start") + cluster(42, 132, "ppnn") + massBar(x0, 122, b, "pp-area") + text(x0 + 24, 163, "together: 4.0015 u", "start") + line(x0 + a, 58, x0 + a, 140, "pp-thin pp-dash") + span(x0 + b, 132, x0 + a, 132, "") + text(x0 + (a + b) / 2, 122, `${D("m")} = 0.0304 u`, "middle", "pp-on")
      + dot(98, 186, 5, "pp-b pp-full") + text(108, 190, "proton", "start", "pp-small") + dot(172, 186, 5, "pp-block") + text(182, 190, "neutron", "start", "pp-small");
  },
};
export const FUSION = { before: 2.014102 + 3.016049 - 2 * ELECTRON, after: HELIUM.whole + 1.008665, helium: HELIUM.whole, neutron: 1.008665 }; // u, nuclei without electrons; the atoms hydrogen-2 and hydrogen-3 are from OpenStax UP3 10.6
const fusion: Picture = {
  entries: ["nuclear-reaction-energy"], title: "Two light nuclei join", w: 360, h: 208, still: 2.7, loop: 4,
  alt: "A nucleus of hydrogen-2 and one of hydrogen-3 meet. A helium nucleus and a neutron fly apart, the neutron about four times as fast. Two bars show that the total mass afterwards is smaller by delta m.",
  caption: "Two kinds of heavy hydrogen join to make helium and a neutron. The total mass of the nuclei is smaller afterwards, and the energy Δm c², 17.6 MeV, goes into motion. The neutron is lighter and flies off about four times as fast as the helium. The mass bars are cut off and start at 5.00 u.",
  draw(t) {
    const y = 40, m = 188, q = Math.max(0, 1.5 - t), z = Math.max(0, t - 1.5), v = 60, x0 = 66, k = 8400, a = (FUSION.before - 5) * k, b = (FUSION.after - 5) * k;
    const s = t < 1.5 ? cluster(m - 13 - 18 * q, y, "pn") + cluster(m + 13 + 12 * q, y, "pnn") + text(m - 13 - 18 * q, y - 22, "hydrogen-2", "end", "pp-small") + text(m + 13 + 12 * q, y - 22, "hydrogen-3", "start", "pp-small") : cluster(m - 10 - (v * z * FUSION.neutron) / FUSION.helium, y, "ppnn") + cluster(m + 10 + v * z, y, "n") + text(m - 10 - (v * z * FUSION.neutron) / FUSION.helium, y - 22, "helium-4", "end", "pp-small") + text(Math.min(m + 10 + v * z, 330), y - 16, "neutron", "middle", "pp-small");
    return s + text(x0 - 8, 105, "before", "end", "pp-small") + massBar(x0, 90, a, "pp-area") + text(x0 + 24, 105, "5.0291 u", "start") + text(x0 - 8, 145, "after", "end", "pp-small") + massBar(x0, 130, b, "pp-area") + text(x0 + 20, 145, "5.0102 u", "start") + line(x0 + a, 110, x0 + a, 148, "pp-thin pp-dash") + span(x0 + b, 140, x0 + a, 140, `${D("m")} = 0.0189 u`)
      + dot(98, 194, 5, "pp-b pp-full") + text(108, 198, "proton", "start", "pp-small") + dot(172, 194, 5, "pp-block") + text(182, 198, "neutron", "start", "pp-small");
  },
};
export const DECAY = { start: 64, half: 1.2 };
/** Nuclei left after t seconds of the drawing. */
export const left = (t: number): number => DECAY.start * 2 ** (-t / DECAY.half);
const ORDER = range(0, 63, 63).map((i): [number, number] => [hash(i), i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
const decay: Picture = {
  entries: ["radioactive-decay-law", "half-life", "decay-rate", "activity-decay"], title: "Half of what is left, again and again", w: 360, h: 202, still: 1.8, loop: 6,
  alt: "A square of 64 nuclei. Full dots turn into empty ones in no clear order. The graph beside it shows the number left: 64, then 32 after one half-life, 16 after two, 8 after three and 4 after four.",
  caption: "In each half-life, half of the nuclei that are left decay, not half of the first number. So the dots go out more and more slowly: the number of decays in each second, the activity, falls in step with the number that is left, and halves in every half-life too. Nobody can tell which one goes next. Real decays come at random, so with only 64 nuclei the count would stray a little from the curve. With very many it follows it closely.",
  draw(t) {
    const u = Math.min(t, 4 * DECAY.half), N = left(u), gx = 200, gy = 164, px = 34, py = 2;
    return ORDER.map((i, k) => dot(22 + (i % 8) * 18, 26 + Math.floor(i / 8) * 18, 6, k + 0.5 < N ? "pp-a pp-full" : "pp-thin")).join("") + text(85, 184, `${ORDER.filter((_, k) => k + 0.5 < N).length} left`) + axes(gx, gy, 152, 146, sym("t"), sym("N"))
      + [1, 2, 3, 4].map((k) => { const y = gy - py * 64 / 2 ** k; return line(gx, y, gx + k * px, y, "pp-thin pp-dots") + line(gx + k * px, gy, gx + k * px, y, "pp-thin pp-dash"); }).join("") + path(range(0, 4.2, 60).map((k) => [gx + k * px, gy - (py * 64) / 2 ** k]), "pp-a") + dot(gx + (u / DECAY.half) * px, gy - py * N, 5.5, "pp-b pp-full") + text(gx - 6, gy - 123, "64", "end", "pp-small") + text(gx - 6, gy - 59, "32", "end", "pp-small") + text(gx - 6, gy - 27, "16", "end", "pp-small") + span(gx, gy + 12, gx + px, gy + 12, "") + text(gx + px / 2, gy + 32, sym("T", "½"));
  },
};
const track: Picture = {
  entries: ["accelerator-momentum"], title: "Reading momentum from a curved track", w: 360, h: 216, still: 0,
  alt: "Two particles enter a magnetic field at the same point. Their tracks are half circles. The one with twice the momentum has twice the radius.",
  caption: "Two protons enter a uniform magnetic field at the black arrow. The field points into the page (the crosses) and bends each path into half a circle about its centre (the dots). Twice the momentum p gives twice the radius r, so the track tells the momentum. The protons lose no energy here.",
  draw() {
    const x = 300, y = 178, r = 64;
    let s = "";
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const a = 20 + i * 40, b = 28 + j * 42; s += line(a - 3, b - 3, a + 3, b + 3, "pp-thin") + line(a - 3, b + 3, a + 3, b - 3, "pp-thin"); }
    s += line(0, y, 360, y, "pp-line pp-dash") + arc(x - r, y, r, 0, Math.PI, "pp-b pp-dash") + arc(x - 2 * r, y, 2 * r, 0, Math.PI, "pp-a") + arrow(x, y + 34, x, y - 4, "pp-line") + arrow(x - 2 * r, y - 22, x - 2 * r, y, "pp-b") + arrow(x - 4 * r, y - 22, x - 4 * r, y, "pp-a");
    s += dot(x - r, y, 3, "pp-b pp-full") + dot(x - 2 * r, y, 3, "pp-a pp-full");
    const e = 50 * DEG, f = 118 * DEG;
    return s + line(x - r, y, x - r + r * Math.cos(e), y - r * Math.sin(e), "pp-thin") + text(x - r + 10, y - 32, sym("r"), "end", "pp-on") + line(x - 2 * r, y, x - 2 * r + 2 * r * Math.cos(f), y - 2 * r * Math.sin(f), "pp-thin") + text(x - 2 * r - 44, y - 56, `2${sym("r")}`, "end", "pp-on") + text(x - 2 * r + 14, y + 20, sym("p")) + text(x - 4 * r + 12, y + 20, `2${sym("p")}`);
  },
};
const GALAXIES: [number, number][] = [[62, -22], [124, -44], [-54, -46], [-118, -14], [-70, 34], [-128, 68], [18, 60], [92, 50], [6, -70], [132, 18], [-126, -72], [44, 30]];
const expanding: Picture = {
  entries: ["hubble-law"], title: "The further away, the faster", w: 360, h: 216, still: 4, loop: 5,
  alt: "Galaxies move away from us on all sides. The arrow on each shows its velocity, and it is longer for a galaxy that is further away. One twice as far has an arrow twice as long.",
  caption: "The space between the galaxies grows, so one that is twice as far away moves away twice as fast. We are not at a centre: from any other galaxy the picture would look the same. The arrows show velocity. The drawing leaves out the galaxies' own motions, which matter for near ones.",
  draw(t) {
    const cx = 174, cy = 110, a = Math.exp(0.15 * (t - 5)), k = 0.34;
    const [d, e] = [GALAXIES[0], GALAXIES[1]];
    return line(cx, cy, cx + e[0] * a, cy + e[1] * a, "pp-thin pp-dash") + GALAXIES.map(([x, y]) => vector(cx + x * a, cy + y * a, x * a * k, y * a * k, "pp-b") + `<ellipse cx="${n(cx + x * a)}" cy="${n(cy + y * a)}" rx="5" ry="3" transform="rotate(${(x * 7) % 90} ${n(cx + x * a)} ${n(cy + y * a)})" class="pp-block"/>`).join("") + dot(cx, cy, 6, "pp-a pp-full") + text(cx - 10, cy + 6, "us", "end", "pp-on")
      + text(cx + d[0] * a - 2, cy + d[1] * a - 11, sym("d"), "middle", "pp-on") + text(cx + e[0] * a - 2, cy + e[1] * a - 11, `2${sym("d")}`, "middle", "pp-on");
  },
};

// Added 26 December 2026.
const small = (x: number, y: number, s: string, anchor = "middle"): string => text(x, y, s, anchor, "pp-small pp-on");
/** A wavy arrow for light: whole half waves and then the head. */
const ray = (x: number, y: number, a: number, halves: number, lam: number, amp: number, cls: string): string => { const L = (halves * lam) / 2, c = Math.cos(a), s = Math.sin(a); return wave(x, y, a, L, lam, amp, cls) + arrow(x + L * c, y - L * s, x + (L + 11) * c, y - (L + 11) * s, cls, 8); };
export const quantum = (k: number, f: number): number => k * f; // E_n in units of h times the lower frequency
const quanta: Picture = {
  entries: ["energy-quanta-oscillator"], title: "Energy in whole steps", w: 360, h: 240, still: 0,
  alt: "Two ladders of energy levels on one scale. The left one has six evenly spaced lines. The right one, for an oscillator with twice the frequency, has three lines with gaps twice as large. On each, a dot drops by one line and a small wave leaves.",
  caption: "Height is energy. In Planck's model of the atoms in the wall of a hot cavity, an oscillator can only be on a line, never between two. One step is hf, so an oscillator that vibrates twice as fast has steps twice as high. It gives off or takes in energy one whole step at a time. The brown waves are the energy that leaves.",
  draw() {
    const y0 = 204, e = 27, one = (x: number, W: number, f: number, from: number, sp: number, name: string, step: string, law: string): string => {
      const y = (k: number): number => y0 - e * quantum(k, f), top = 6 / f, m = (y(from) + y(from - 1)) / 2;
      return text(x + W / 2, 24, name) + line(x - 8, y0, x + W + 8, y0, "pp-line") + text(x - 14, y0 + 5, "0", "end") + range(1, top, top - 1).map((k) => line(x, y(k), x + W, y(k), "pp-a") + text(x - 8, y(k) + 5, `${sym("n")} = ${k}`, "end")).join("")
        + span(x + W + 12, y(sp), x + W + 12, y(sp - 1), "") + text(x + W + 21, (y(sp) + y(sp - 1)) / 2 + 5, step, "start") + arrow(x + 16, y(from), x + 16, y(from - 1) - 1, "pp-b", 8) + dot(x + 16, y(from), 5, "pp-b pp-full") + ray(x + 28, m, 0, 5 * f, 24 / f, 5, "pp-b") + text(x + W / 2, 228, law);
    };
    return one(56, 78, 1, 4, 2, `vibrates at ${sym("f")}`, `${sym("h")}${sym("f")}`, `${sym("E", "n")} = ${sym("n")}${sym("h")}${sym("f")}`) + one(232, 78, 2, 2, 3, `vibrates at 2${sym("f")}`, `2${sym("h")}${sym("f")}`, `${sym("E", "n")} = ${sym("n")} × 2${sym("h")}${sym("f")}`);
  },
};
export const TUBE = { fast: 1.5, slow: 0.5, half: 0.75, stop: 1.5, pace: 1.7 }; // eV, eV, volts, volts, seconds shown for each unit of time
/** Share of the gap covered, and velocity, after s units of time, for kinetic energy K in eV against V volts. An electron stays where it lands. */
export function crossing(K: number, V: number, s: number): { x: number; v: number } {
  const v0 = Math.sqrt(2 * K), end = K > V ? (v0 - Math.sqrt(2 * (K - V))) / V : (2 * v0) / V;
  return s >= end - 1e-9 ? { x: K > V ? 1 : 0, v: 0 } : { x: v0 * s - (V * s * s) / 2, v: v0 - V * s };
}
const stopping: Picture = {
  entries: ["stopping-potential"], title: "The voltage that stops the fastest electrons", w: 360, h: 232, still: 1.963, loop: 5,
  alt: "Two tubes, each with a metal plate at the left, marked plus, and a collector at the right, marked minus. Light frees electrons from the metal. In the upper tube the faster electron reaches the collector and the slower one turns back. In the lower tube, with twice the voltage, even the faster one only just gets to the collector and turns back.",
  caption: "Light frees electrons from the metal, and the reversed voltage pulls them back. Crossing costs each electron the energy e times the voltage. With 0.75 V the fastest electrons still arrive, and slower ones turn back on the way. At the stopping potential ΔV_s they come to rest just short of the collector, so K_max = e ΔV_s: here 1.5 eV and 1.5 V, as an example. The arrows show velocity. The tube is empty of air, and only the electric force acts between the plates.",
  draw(t) {
    const a = 56, W = 232, R = 5, x = (f: number): number => a + R + 2 + f * (W - 2 * R - 4), tube = (y: number, V: number, says: string): string => box(a - 14, y, W + 28, 74, "pp-frame") + line(a, y + 22, a, y + 68, "pp-ground") + line(a + W, y + 22, a + W, y + 68, "pp-ground") + ray(a + 84, y + 8, 191 * DEG, 5, 28, 4, "pp-c") + text(a - 24, y + 24, "+") + text(a + W + 24, y + 24, "−") + small(a - 18, y + 60, "metal", "end") + small(a + W + 19, y + 60, "collector", "start")
      + [TUBE.fast, TUBE.slow].map((K, i) => { const q = y + 38 + i * 21, c = crossing(K, V, t / TUBE.pace), far = Math.min(1, K / V), cls = i ? "pp-a" : "pp-b"; return line(x(0), q, x(far), q, "pp-thin pp-dash") + vector(x(c.x), q, c.v * 19, 0, cls) + dot(x(c.x), q, R, `${cls} pp-full`); }).join("") + small(a + 166, y + 27, `${sym("K", "max")} = 1.5 eV`) + small(a + 166, y + 65, "0.5 eV", "start") + text(180, y + 92, says);
    return tube(4, TUBE.half, "0.75 V: a current still flows") + tube(122, TUBE.stop, `Δ${sym("V", "s")} = 1.5 V: no current`);
  },
};
export const MATTER = { beta: 0.6, c: 52, lam: 30, S: 40, x0: 100 }; // the wavelength, the width and the start are free choices
export const matterCrest = (t: number): number => MATTER.x0 + MATTER.beta * MATTER.c * t + (1 / MATTER.beta - MATTER.beta) * MATTER.c * (t - 2); // place of the marked crest
const crests: Picture = {
  entries: ["matter-wave-speed"], title: "Crests that outrun their own particle", w: 360, h: 236, still: 2, loop: 4,
  alt: "Above, a short pulse of light moves to the right. Below, a wider packet of waves, for a particle, moves more slowly. A marked crest inside it runs forward from its back to its front. Three arrows compare the speeds: 0.6 for the particle, 1 for light and 1.67 for the crests.",
  caption: "The particle is found where its packet of waves is, and the packet moves at u, here 0.6c. The crests inside run at λf = c/β, 1.67c, faster than light. But each appears at the back of the packet and dies away at its front, so it carries nothing. The slower the particle, the faster its crests. Energy and momentum are the relativistic ones, and the spreading of the packet is left out.",
  draw(t) {
    const { beta, c, lam, S, x0 } = MATTER, burst = (y: number, m: number, crest: number, l: number, s: number): string => path(range(4, 356, 352).map((x) => [x, y - 25 * Math.exp(-(((x - m) / s) ** 2) / 2) * Math.cos((2 * Math.PI * (x - crest)) / l)]), "pp-a"), m = x0 + beta * c * t, crest = matterCrest(t), h = 25 * Math.exp(-(((crest - m) / S) ** 2) / 2), rim = (k: number): string => path(range(4, 356, 88).map((x) => [x, 114 - k * 25 * Math.exp(-(((x - m) / S) ** 2) / 2)]), "pp-thin pp-dash");
    const bar = (y: number, f: number, label: string, v: string, cls: string): string => arrow(130, y, 130 + 76 * f, y, cls, 8) + text(122, y + 5, label, "end") + text(138 + 76 * f, y + 5, v, "start");
    return burst(42, x0 + c * t, x0 + c * t, 18, 13) + text(8, 18, "light", "start") + line(4, 74, 356, 74, "pp-thin") + rim(1) + rim(-1) + burst(114, m, crest, lam, S) + (h > 2 ? line(crest, 114, crest, 114 - h, "pp-b") + dot(crest, 114 - h, 4.5, "pp-b pp-full") : "") + text(8, 92, "particle", "start", "pp-on") + line(4, 150, 356, 150, "pp-thin")
      + bar(172, beta, `particle, ${sym("u")}`, `0.6${sym("c")}`, "pp-a") + bar(197, 1, "light", sym("c"), "pp-line") + bar(222, 1 / beta, `crests, ${sym("λ")}${sym("f")}`, `1.67${sym("c")}`, "pp-b");
  },
};
export const LASTS = [1, 3]; // lifetimes of two states, in units of Δt
export const sharp = (x: number, k: number): number => 1 / (1 + (x * k) ** 2); // the peak of a state that lasts k times Δt; x in units of ΔE
const blurred: Picture = {
  entries: ["uncertainty-energy-time"], title: "The shorter it lasts, the less exact its energy", w: 360, h: 228, still: 0,
  alt: "Left, two curves show how many states are still there: one falls quickly and one three times as slowly. Right, two peaks at the same energy: the quickly falling state has a wide peak, and the other a peak one third as wide.",
  caption: "The solid state lasts Δt and the dashed one three times as long, so the energy of the dashed one is three times as sharp. Here Δt is the lifetime, after which 37 % are left, and ΔE is measured from the middle of a peak to where it has half its height. Taken like this, ΔE times Δt is exactly ħ/2, the limit in the formula. A state that lasts 10⁻⁸ s has an energy uncertain by 3 × 10⁻⁸ eV. Each peak is drawn against its own highest value. ΔE and Δt belong to the same state.",
  draw() {
    const x = 20, y = 180, u = 33, H = 126, c = 262, G = 34, half = y - H / 2, cls = ["pp-a", "pp-b pp-dash"], low = y - H / Math.E;
    return axes(x, y, 146, 158, "", "") + LASTS.map((T, i) => path(range(0, 4.2, 60).map((q) => [x + u * q, y - H * Math.exp(-q / T)]), cls[i]!) + line(x + u * T, y, x + u * T, low, "pp-thin pp-dash") + dot(x + u * T, low, 4, i ? "pp-b pp-full" : "pp-a pp-full") + text(x + u * T, y + 18, `${i ? 3 : ""}${D("t")}`)).join("") + small(x + 36, 32, "share still there", "start") + small(x + 142, y + 37, "time", "end") + line(x + u, low, x + 3 * u, low, "pp-thin pp-dots") + small(x + u * 1.62, low + 17, "37 %", "start")
      + axes(184, y, 168, 158, "", "") + LASTS.map((T, i) => path(range(-74, 78, 152).map((d) => [c + d, y - H * sharp(d / G, T)]), cls[i]!)).join("") + line(c, y, c, y - H, "pp-thin pp-dash") + small(192, 32, "how likely", "start") + line(c, half, c + G, half, "pp-a") + dot(c + G, half, 3.5, "pp-a pp-full") + text(c + G + 8, half + 3, D("E"), "start", "pp-on")
      + line(c - G / 3, half, c, half, "pp-b pp-thick") + text(c - 34, half - 12, `${D("E")}/3`, "end", "pp-on") + line(c - 33, half - 15, c - G / 3 - 2, half - 2, "pp-thin") + text(346, y + 18, sym("E")) + small(c, y + 18, "same energy");
  },
};
export const FREE = { s0: 12, k0: 215 / (2 * 144 * Math.sqrt(3)), x0: 46, end: Math.sqrt(3) }; // width and wave number at the start; the end in units of T
/** Free Gaussian packet after q units of T = 2ms₀²/ħ: real part, imaginary part and |Ψ|², with height 1 at the start. */
export function freePacket(x: number, q: number): { re: number; im: number; p: number } {
  const { s0, k0, x0 } = FREE, go = 2 * k0 * s0 * s0 * q, u = x - x0 - go, w = 1 + q * q, r = w ** -0.25 * Math.exp((-u * u) / (4 * s0 * s0 * w)), a = -Math.atan(q) / 2 + (u * u * q) / (4 * s0 * s0 * w) + k0 * (x - x0 - go / 2);
  return { re: r * Math.cos(a), im: r * Math.sin(a), p: r * r };
}
const spreading: Picture = {
  entries: ["schrodinger-equation-time-dependent"], title: "A wave function on the move", w: 360, h: 236, still: 3, loop: 6,
  alt: "Above, a short group of waves moves to the right and grows wider and lower. Below, a shaded bell does the same: at the end it is twice as wide and half as high. A small ball under it keeps pace with its middle.",
  caption: "The equation takes the wave function Ψ as it is now and tells what it is a moment later. The curve is the real part of Ψ and the shaded bell is |Ψ|², which shows where the particle is likely to be. No force acts here (U = 0), so the bell moves on steadily, as a ball would. It also spreads, because the packet is a mixture of many momenta. This is motion along one line, far below the speed of light.",
  draw(t) {
    const q = (FREE.end * t) / 6, xs = range(8, 344, 336), y1 = 58, y2 = 186, mid = FREE.x0 + 2 * FREE.k0 * FREE.s0 ** 2 * q;
    return line(8, y1, 344, y1, "pp-thin") + path(xs.map((x) => [x, y1 - 44 * freePacket(x, q).re]), "pp-a") + area([[8, y2], ...xs.map((x): [number, number] => [x, y2 - 70 * freePacket(x, q).p]), [344, y2]]) + path(xs.map((x) => [x, y2 - 70 * freePacket(x, q).p]), "pp-a") + arrow(8, y2, 352, y2, "pp-thin", 7) + text(348, y2 + 20, sym("x")) + text(350, 20, `real part of ${sym("Ψ")}`, "end") + text(350, 122, `|${sym("Ψ")}|²`, "end") + dot(mid, y2 + 17, 6, "pp-b pp-full") + small(8, y2 + 42, "a ball with the same steady velocity", "start");
  },
};
/** Wave function of a pair between two walls, one in the lowest state and one in the next; sign +1 for whole-number spin, −1 for spin ½. Places as shares of L. */
export const pairWave = (a: number, b: number, sign: number): number => Math.sin(Math.PI * a) * Math.sin(2 * Math.PI * b) + sign * Math.sin(2 * Math.PI * a) * Math.sin(Math.PI * b);
const exchange: Picture = {
  entries: ["identical-particles"], title: "What happens when two particles swap", w: 360, h: 240, still: 0,
  alt: "Two square maps of the wave function of a pair of particles. In the left one, for whole-number spin, the pattern is the same on both sides of the diagonal. In the right one, for spin one half, squares on one side face rings on the other, and the diagonal itself is empty.",
  caption: "Two particles of one kind between two walls: each point of a map is a place x₁ for the first and x₂ for the second. Blue squares mean plus, brown rings minus, and a larger mark means that Ψ is further from zero. A swap mirrors the map in the dashed line. For whole-number spin nothing changes. For two particles of spin ½ whose spins point the same way, every sign changes, so Ψ must be zero on the line, where both are at the same place. If both were in the same state, the map would be empty: no two electrons can share a state.",
  draw() {
    const N = 14, k = 10, y0 = 186, one = (x0: number, sign: number, name: string, law: string): string => {
      let s = box(x0, y0 - N * k, N * k, N * k, "pp-frame");
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const p = pairWave((i + 0.5) / N, (j + 0.5) / N, sign), r = (4.9 * Math.abs(p)) / 1.76, x = x0 + (i + 0.5) * k, y = y0 - (j + 0.5) * k; if (r > 0.5) s += p > 0 ? box(x - r, y - r, 2 * r, 2 * r, "pp-dense") : dot(x, y, Math.max(0.6, r - 1.1), "pp-b"); }
      const c = x0 + 70, m = y0 - 70;
      return s + line(x0 - 6, y0 + 6, x0 + N * k + 6, y0 - N * k - 6, "pp-line pp-dash") + arrow(c, m, c + 21, m + 21, "pp-line", 8) + arrow(c, m, c - 21, m - 21, "pp-line", 8) + text(x0 + 70, 18, name, "middle", "pp-small") + text(x0 + 74, y0 + 18, sym("x", "1")) + text(x0 - 8, m + 5, sym("x", "2"), "end") + text(x0 + 70, y0 + 42, law);
    };
    return one(28, 1, "whole-number spin", `${sym("Ψ", "21")} = ${sym("Ψ", "12")}`) + one(212, -1, "spin ½, same direction", `${sym("Ψ", "21")} = −${sym("Ψ", "12")}`);
  },
};
export const ION = (Z: number, k: number): number => (Z * Z * EV) / k ** 2; // depth of level k in eV
const deeper: Picture = {
  entries: ["hydrogen-ionization-energy"], title: "What it takes to free the electron", w: 360, h: 240, still: 0,
  alt: "Two energy scales side by side. In hydrogen, level 1 lies 13.6 electronvolts below the line where the electron is free, and level 2 lies 3.4 below. In a helium ion with one electron, level 1 lies 54.4 below and level 2 lies at the height of level 1 of hydrogen.",
  caption: "Height is energy, counted as zero for a free electron at rest. E₀, 13.6 eV, frees the electron of hydrogen from its lowest level, n = 1. From n = 2 only 3.4 eV is needed. A helium ion with one electron left has twice the charge on its nucleus (Z = 2), so each of its levels is four times as deep and 54.4 eV is needed from n = 1. The levels above n = 2 are left out.",
  draw() {
    const top = 34, y = (d: number): number => top + 3.45 * d, lev = (a: number, b: number, Z: number, k: number, cls = "pp-ground"): string => line(a, y(ION(Z, k)), b, y(ION(Z, k)), cls);
    return line(66, top, 288, top, "pp-line pp-dash") + small(60, top + 1, "free, 0 eV", "end") + text(112, 16, "hydrogen") + text(240, 16, `helium ion, ${sym("Z")} = 2`) + lev(66, 158, 1, 1) + lev(66, 158, 1, 2) + lev(196, 288, 2, 1) + lev(196, 288, 2, 2) + line(158, y(EV), 196, y(EV), "pp-thin pp-dots")
      + small(60, y(3.4) + 8, `${sym("n")} = 2`, "end") + small(60, y(EV) + 5, `${sym("n")} = 1`, "end") + small(294, y(EV) + 5, `${sym("n")} = 2`, "start") + small(294, y(4 * EV) + 5, `${sym("n")} = 1`, "start") + arrow(86, y(EV), 86, top, "pp-b") + arrow(140, y(3.4), 140, top, "pp-c", 7) + arrow(216, y(4 * EV), 216, top, "pp-b")
      + text(66, y(EV) + 22, `${sym("E", "0")} = 13.6 eV`, "start") + small(146, y(3.4) + 17, "3.4 eV") + text(225, y(36), `${sym("Z")}²${sym("E", "0")}`, "start") + text(225, y(36) + 19, "= 54.4 eV", "start");
  },
};
const littleMagnet: Picture = {
  entries: ["orbital-magnetic-moment"], title: "A circling electron is a small magnet", w: 360, h: 236, still: 0.62, loop: 4,
  alt: "Two orbits seen at a slant, each with an electron going round a nucleus. An arrow for the angular momentum L points up from the middle and one for the magnetic moment points down. In the right orbit the electron goes twice as fast and both arrows are twice as long.",
  caption: "The electron goes round in a circle, seen here at a slant. The angular momentum L points up. The electron is negative, so the current (green) runs against its motion, and the magnetic moment μ points down, against L. On the right the electron goes twice as fast round a circle of the same size: L and μ are both twice as long, and their ratio stays e/(2m_e). The lengths of L and μ are on different scales. The spin of the electron is left out.",
  draw(t) {
    const cy = 116, R = 70, q = 0.36, one = (cx: number, k: number): string => {
      const a = (2 * Math.PI * k * t) / 4 - 2.2, at = (u: number, s = 1): [number, number] => [cx + s * R * Math.cos(u), cy - s * R * q * Math.sin(u)], [x, y] = at(a), [vx, vy] = [-Math.sin(a), -q * Math.cos(a)];
      const up = arrow(cx, cy, cx, cy - 42 * k, "pp-a") + text(cx - 9, cy - 42 * k + 12, `${k > 1 ? 2 : ""}${sym("L")}`, "end", "pp-on"), back = path(range(1.3, 0.72, 14).map((u) => at(u, 1.24)), "pp-c"), [ex, ey] = at(0.6, 1.24), [fx, fy] = at(0.72, 1.24);
      return path(range(0, 2 * Math.PI, 72).map((u) => at(u)), "pp-line") + back + arrow(fx, fy, ex, ey, "pp-c", 9) + (k > 1 ? "" : small(cx + 30, cy - 38, "current", "start")) + up + arrow(cx, cy, cx, cy + 42 * k, "pp-b") + text(cx + 9, cy + 42 * k, `${k > 1 ? 2 : ""}${sym("μ")}`, "start", "pp-on") + dot(cx, cy, 4.5, "pp-line pp-full")
        + vector(x, y, vx * 24 * k, vy * 24 * k, "pp-line") + dot(x, y, 8, "pp-nut") + text(x, y + 5, "−");
    };
    return one(92, 1) + one(268, 2) + small(92, 230, "at one speed") + small(268, 230, "twice as fast");
  },
};
export const zeeman = (m: number, B: number): number => m * B; // extra energy in units of μ_B times the full field drawn
const fan: Picture = {
  entries: ["orbital-magnetic-moment-z", "zeeman-energy"], title: "A magnetic field splits a level", w: 360, h: 240, still: 0,
  alt: "Energy against magnetic field. One level fans out into three straight lines, for m equal to plus 1, 0 and minus 1. Beside the lines, small arrows show the magnetic moment: against the field on the top line, none on the middle one and along the field on the lowest.",
  caption: "A field B along z, from outside, grows from left to right. One level of hydrogen, here with l = 1, splits into three, each moved by U = m μ_B B. The brown arrows on the right show the part of the electron's magnetic moment along the field (grey): μ_z = −μ_B m. The energy is lowest where the two point the same way. A level has 2l + 1 values of m, so l = 2 would give five lines with the same spacing. At 1 T one step is only 58 μeV. The spin of the electron is left out.",
  draw() {
    const x0 = 62, W = 128, y0 = 104, e = 62, y = (m: number): number => y0 - e * zeeman(m, 1), X = 286, muB = sym("μ", "B");
    return line(14, y0, x0, y0, "pp-a") + small(34, y0 - 10, `${sym("l")} = 1`) + [1, 0, -1].map((m) => line(x0, y0, x0 + W, y(m), "pp-a") + text(x0 + W + 7, y(m) + 5, `${sym("m")} = ${m > 0 ? "+1" : m ? "−1" : "0"}`, "start")).join("") + span(x0 + W - 22, y0, x0 + W - 22, y0 - e * (1 - 22 / W), "") + text(x0 + W - 31, y0 - 11, `${muB}&#8201;${sym("B")}`, "end")
      + arrow(x0, 194, x0 + W + 8, 194, "pp-thin", 7) + text(x0 + W + 14, 199, sym("B"), "start") + small(x0, 212, "no field") + arrow(14, 160, 14, 18, "pp-thin", 7) + small(20, 20, "energy", "start") + line(256, 12, 256, 214, "pp-thin")
      + [1, 0, -1].map((m) => arrow(X - 16, y(m) + 19, X - 16, y(m) - 19, "pp-thin", 8) + (m ? arrow(X, y(m) - 19 * m, X, y(m) + 19 * m, "pp-b") : dot(X, y(m), 3.5, "pp-b pp-full")) + small(X + 9, y(m) + 5, m ? `${m > 0 ? "−" : "+"}${muB}` : "0", "start")).join("") + small(X - 16, 212, sym("B")) + small(X + 2, 212, sym("μ", "z"), "start") + text(x0 + 60, 233, `${sym("U")} = ${sym("m")}&#8201;${muB}&#8201;${sym("B")}`);
  },
};
export const kAlpha = (Z: number): number => ((Z - 1) ** 2 * EV * 0.75) / 1000; // keV
const innermost: Picture = {
  entries: ["k-alpha-energy", "moseley-law"], title: "X-rays that tell which metal was hit", w: 360, h: 236, still: 0,
  alt: "Two atoms, copper and molybdenum, each a nucleus with two rings. The inner ring has one electron and one empty place. An electron drops from the outer ring into the gap, and an X-ray leaves. The wave from molybdenum is about half as long.",
  caption: "An electron has been knocked out of the innermost shell, K. One from the next shell, L, drops into the gap, and an X-ray leaves with the difference in energy ΔE. The electron left in K hides one of the Z charges of the nucleus, so Z − 1 count: 28 for copper and 41 for molybdenum. ΔE and the frequency f go with (Z − 1)², so √f goes with Z − 1. This is an estimate that leaves out other forces between electrons. The other electrons are not drawn, and only the waves are to scale with each other.",
  draw() {
    const one = (cx: number, Z: number, name: string): string => {
      const cy = 98, r1 = 34, r2 = 66, lam = 32 * (28 / (Z - 1)) ** 2, a = 40 * DEG, at = (r: number): [number, number] => [cx + r * Math.cos(a), cy - r * Math.sin(a)], n2 = Math.round(128 / lam);
      return dot(cx, cy, r1, "pp-line") + dot(cx, cy, r2, "pp-line") + dot(cx, cy, 16, "pp-block") + small(cx, cy + 5, `+${Z}`).replace(" pp-on", "") + dot(cx - r1, cy, 5, "pp-a pp-full") + arrow(...at(r2), ...at(r1 + 6), "pp-b", 8) + dot(...at(r2), 5, "pp-a pp-full") + dot(...at(r1), 5.5, "pp-nut")
        + small(cx, cy + r1 + 15, "K") + small(cx, cy + r2 + 16, "L") + text(cx, 18, name) + ray(cx - 37, 192, 0, n2, lam, 7, "pp-b") + text(cx, 228, `${D("E")} = ${n(kAlpha(Z))}${Number.isInteger(Number(n(kAlpha(Z)))) ? ".0" : ""} keV`);
    };
    return one(92, 29, `copper, ${sym("Z")} = 29`) + one(268, 42, `molybdenum, ${sym("Z")} = 42`);
  },
};
export const JUMPS = [{ a: [2, 1], b: [1, 0] }, { a: [3, 1], b: [1, 0] }, { a: [3, 0], b: [2, 1] }, { a: [3, 2], b: [2, 1] }, { a: [3, 1], b: [2, 0] }, { a: [2, 0], b: [1, 0] }, { a: [3, 2], b: [1, 0] }]; // [n, l] before and after; the last two are forbidden
const columns: Picture = {
  entries: ["selection-rule-orbital"], title: "One column to the side at each jump", w: 360, h: 240, still: 0,
  alt: "The levels of hydrogen sorted into three columns, for l equal to 0, 1 and 2. Five solid arrows for allowed jumps run between neighbouring columns. Two dashed arrows with a cross on them, from 2s to 1s and from 3d to 1s, stay in one column or skip one.",
  caption: "Height is energy, not to scale. When an atom gives off a photon, its electron drops to a lower level, and l must change by exactly 1: each solid arrow goes to a neighbouring column. The crossed-out jumps keep l or change it by 2. They are called forbidden, though they do happen, very rarely. Taking in a photon follows the same rule, with the arrows turned round. This holds for hydrogen and other atoms where one electron makes the jump.",
  draw() {
    const Y = [0, 208, 104, 48], cx = [84, 194, 304], half = 32, name = (p: number[]): string => `${p[0]}${"spd"[p[1]!]}`, lv = (p: number[]): string => line(cx[p[1]!]! - half, Y[p[0]!]!, cx[p[1]!]! + half, Y[p[0]!]!, "pp-ground") + text(p[1] === 0 ? cx[0]! - half - 6 : cx[p[1]!]! + half + 5, Y[p[0]!]! + 5, name(p), p[1] === 0 ? "end" : "start");
    // where each arrow starts and ends on its level line, counted from the middle of the line
    const ends = [[-18, 22], [-14, 8], [10, -10], [-20, 22], [-28, 26], [-20, -20], [28, 31]];
    const jump = ({ a, b }: { a: number[]; b: number[] }, i: number): string => {
      const x1 = cx[a[1]!]! + ends[i]![0]!, y1 = Y[a[0]!]!, x2 = cx[b[1]!]! + ends[i]![1]!, y2 = Y[b[0]!]! - 1, no = i > 4, f = i > 5 ? 0.3 : 0.5, mx = x1 + (x2 - x1) * f, my = y1 + (y2 - y1) * f;
      return arrow(x1, y1, x2, y2, no ? "pp-line pp-dash" : "pp-b", 8) + (no ? line(mx - 6, my - 6, mx + 6, my + 6, "pp-ground") + line(mx - 6, my + 6, mx + 6, my - 6, "pp-ground") : "");
    };
    return [0, 1, 2].map((l) => text(cx[l]!, 20, `${sym("l")} = ${l}`)).join("") + [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [3, 2]].map(lv).join("") + JUMPS.map(jump).join("") + line(200, 196, 224, 196, "pp-b") + small(230, 201, "allowed", "start") + line(200, 217, 224, 217, "pp-line pp-dash") + small(230, 222, "forbidden", "start");
  },
};
export const SALT = { E_transfer: 1.52, U_coul: -6.1, U_ex: 0.32 }; // eV, the worked example of the record
const saltSteps: Picture = {
  entries: ["ionic-bond-energy"], title: "Three steps to a bond", w: 360, h: 240, still: 0,
  alt: "A staircase of energies. It starts at zero with two separate atoms, goes up by 1.52 electronvolts when an electron moves over, drops by 6.10 as the ions come together, and goes up by 0.32. It ends at minus 4.26.",
  caption: "Height is energy, and the numbers are for one unit of table salt, NaCl. Moving an electron from sodium to chlorine costs 1.52 eV. The attraction gives back 6.10 eV as the ions come together. The push between their inner electrons costs 0.32 eV. The total U_form is below zero, so the bond forms by itself, and 4.26 eV is needed to get the two neutral atoms back. The ions are at their equilibrium distance, where the energy is lowest.",
  draw() {
    const y = (E: number): number => 90 - 22 * E, a = SALT.E_transfer, b = a + SALT.U_coul, c = b + SALT.U_ex, pair = (x: number, q: number, gap: number, l: string, r: string, big = 0): string => dot(x - gap, q, 11, "pp-block") + dot(x + gap, q, 11 + big, "pp-block") + small(x - gap, q + 5, l).replace(" pp-on", "") + small(x + gap, q + 5, r).replace(" pp-on", "");
    return line(8, y(0), 352, y(0), "pp-thin pp-dash") + line(14, y(0), 92, y(0), "pp-ground") + pair(53, y(0) - 20, 20, "Na", "Cl") + small(53, y(0) + 18, "neutral atoms") + line(92, y(a), 242, y(a), "pp-ground") + pair(190, y(a) - 22, 20, "+", "−") + small(118, y(a) - 20, "ions, apart") + arrow(100, y(0), 100, y(a), "pp-b") + text(107, y(a / 2) + 5, `${sym("E", "transfer")} = 1.52 eV`, "start", "pp-on")
      + arrow(232, y(a), 232, y(b), "pp-a") + text(224, y(-1.9), `${sym("U", "coul")} =`, "end") + text(224, y(-1.9) + 19, "−6.10 eV", "end") + line(224, y(b), 264, y(b), "pp-ground") + arrow(255, y(b), 255, y(c), "pp-c", 6) + text(218, y(b) + 1, `${sym("U", "ex")} = 0.32 eV`, "end") + line(246, y(c), 352, y(c), "pp-ground") + pair(296, y(c) - 18, 11, "+", "−") + small(292, y(c) - 38, "joined") + text(292, y(c) + 23, `${sym("U", "form")} = −4.26 eV`) + small(348, y(0) - 7, "0 eV", "end");
  },
};
export const reduced = (a: number, b: number): number => (a * b) / (a + b);
const standIn: Picture = {
  entries: ["moment-of-inertia-diatomic"], title: "One mass that stands in for two", w: 360, h: 240, still: 0.6, loop: 6,
  alt: "Two rows. On the left a molecule of two atoms turns about its centre of mass, marked by a cross. On the right a single mass turns in step at the end of a rod of the same length. With equal atoms the cross is in the middle; in hydrogen chloride it lies almost at the chlorine atom.",
  caption: "Two atoms turn about their centre of mass (the cross). A single mass μ, turning about a fixed pin at the full distance r₀, has the same moment of inertia, I = μr₀². With equal atoms, μ is half of one of them. In hydrogen chloride, HCl, the light hydrogen atom, m₁, does nearly all the moving, and μ is only a little less than its mass. The atoms are treated as points a fixed distance apart, so the sizes of the discs mean nothing.",
  draw(t) {
    const r0 = 44, a = (2 * Math.PI * t) / 6, c = Math.cos(a), s = Math.sin(a), rod = (x: number, y: number, p: number, q: number, rp: number, rq: number): string => {
      const at = (u: number): [number, number] => [x + u * c, y - u * s], m = (p - q) / 2;
      return line(...at(-q), ...at(p), "pp-line") + (rq ? dot(...at(-q), rq, "pp-block") : "") + dot(...at(p), rp, "pp-block") + text(x + m * c + 14 * s, y - m * s + 14 * c + 5, sym("r", "0"), "middle", "pp-on");
    };
    return [[62, 1, 1, 9, 9], [178, 1, 35.4, 6, 13]].map(([y, m1, m2, d1, d2], i) => { const p = (r0 * m2!) / (m1! + m2!), Y = y!; return rod(62, Y, p, r0 - p, d1!, d2!) + line(58, Y - 4, 66, Y + 4, "pp-b") + line(58, Y + 4, 66, Y - 4, "pp-b") + rod(298, Y, r0, 0, i ? 6 : 7, 0) + dot(298, Y, 4, "pp-b pp-full")
      + small(180, Y - 34, i ? "HCl" : "equal atoms") + text(180, Y - 13, i ? `${sym("m", "1")} = 1 u` : `${sym("m", "1")} = ${sym("m", "2")}`) + (i ? text(180, Y + 8, `${sym("m", "2")} = 35.4 u`) + text(180, Y + 36, `${sym("μ")} = ${reduced(1, 35.4).toFixed(2)} u`) : text(180, Y + 14, `${sym("μ")} = ½ ${sym("m", "1")}`)); }).join("") + line(4, 120, 356, 120, "pp-thin");
  },
};
export const saltWell = (r: number, k = 8): number => -(1 / r - r ** -k / k); // U in units of αe²/(4πε₀r₀), with r in units of r₀
const crystal: Picture = {
  entries: ["ionic-crystal-dissociation-energy"], title: "Where the ions of a crystal settle", w: 360, h: 238, still: 0,
  alt: "A graph of energy against the distance between neighbouring ions. The attraction is a dashed curve below zero, and the repulsion a dotted curve that shoots up at short distances. Their sum has its lowest point at the distance r nought. Its depth below zero is marked as the dissociation energy.",
  caption: "Added up over the whole crystal, the electric forces pull the ions together at every distance (dashed). The ions also push each other away sharply when they come too close (dotted). The sum U is lowest at r₀, and there they settle. Further out the sum runs along the dashed curve. The depth at r₀, U_diss, is the energy to take the crystal apart into separate ions, for each pair. It is the attraction less the 1/n that the repulsion takes back. The curves are for n = 8, and the distance scale starts at 0.6 r₀, not at zero. For table salt the formula gives about 7.9 eV, a few per cent less than the measured value. The repulsion is a simple formula, A/rⁿ, with n and A fitted to measurements.",
  draw() {
    const y0 = 72, k = 122, X = (r: number): number => 72 + (r - 0.6) * 113, y = (u: number): number => y0 - k * u, c = X(1), low = y(saltWell(1)), curve = (a: number, f: (r: number) => number, cls: string): string => path(range(a, 2.95, 140).map((r) => [X(r), y(f(r))]), cls), key = (q: number, cls: string, s: string): string => line(236, q, 264, q, cls) + small(270, q + 5, s, "start");
    return arrow(72, y0, 352, y0, "pp-thin", 7) + arrow(72, 214, 72, 10, "pp-thin", 7) + text(64, 20, sym("U"), "end") + text(346, y0 - 9, sym("r")) + line(c, y0, c, 214, "pp-thin pp-dash") + text(c, 231, sym("r", "0")) + curve(0.86, (r) => -1 / r, "pp-b pp-dash") + curve(0.832, (r) => r ** -8 / 8, "pp-c pp-dots") + curve(0.805, saltWell, "pp-a pp-thick")
      + line(52, low, c, low, "pp-thin pp-dots") + span(52, y0, 52, low, "") + text(44, (y0 + low) / 2 + 5, sym("U", "diss"), "end") + dot(c, low, 5, "pp-a pp-full") + line(c, low, c, y(-1), "pp-line") + line(c - 4, y(-1), c + 4, y(-1), "pp-line") + line(c + 3, (low + y(-1)) / 2 + 2, c + 20, 203, "pp-thin") + small(c + 22, 213, `1/${sym("n")} of the attraction`, "start") + key(146, "pp-b pp-dash", "attraction") + key(164, "pp-c pp-dots", "repulsion") + key(182, "pp-a pp-thick", `sum, ${sym("U")}`);
  },
};
export const CUBE = [[1, 1, 1], [2, 1, 1], [2, 2, 1], [3, 1, 1], [2, 2, 2], [3, 2, 1]].map((q) => ({ q, E: q.reduce((s, x) => s + x * x, 0), sets: [...new Set([[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((o) => o.map((i) => q[i]).join(", ")))] }));
const sharedLevels: Picture = {
  entries: ["free-electron-energy-levels"], title: "Different states on one level", w: 360, h: 232, still: 0,
  alt: "A ladder of six energy levels at 3, 6, 9, 11, 12 and 14 units. On them stand 1, 3, 3, 3, 1 and 6 boxes. Beside each level are the sets of three whole numbers that give its energy.",
  caption: "Height is energy, in units of E₁ = π²ħ²/(2mₑL²). A free electron in a cube of edge L has one whole number for each of the three directions, and only the sum of their squares sets its energy. So different sets can share a level. Each box is one set, with room for two electrons of opposite spin. E₁ is 0.38 eV in a cube 1 nm wide, but 10¹⁴ times smaller in one 1 cm wide, where the levels all but merge. Here the electrons do not act on each other, and the walls are infinitely high.",
  draw() {
    const y = (E: number): number => 252 - 15 * E;
    return small(8, 16, "energy", "start") + small(104, 16, "sets") + text(166, 16, `(${sym("n", "1")}, ${sym("n", "2")}, ${sym("n", "3")})`, "start", "pp-small") + CUBE.map(({ E, sets }) => text(52, y(E) + 4, `${E} ${sym("E", "1")}`, "end") + line(60, y(E), 154, y(E), "pp-a") + sets.map((_, i) => box(107 - sets.length * 7 + i * 14 + 2, y(E) - 11.5, 10, 10, "pp-area-b") + box(107 - sets.length * 7 + i * 14 + 2, y(E) - 11.5, 10, 10, "pp-frame")).join("") + small(166, y(E) + 3, sets.length > 5 ? "(3, 2, 1) in its six orders" : sets.map((s) => `(${s})`).join(" "), "start")).join("");
  },
};
export const GAIN = { beta: 100, base: [10, 20] }; // the gain, and base currents in microamperes; made up
const transistor: Picture = {
  entries: ["transistor-current-gain"], title: "A small current that controls a large one", w: 360, h: 238, still: 0,
  alt: "A transistor drawn twice as three layers: emitter, a thin base, and collector. A thin arrow goes into the base, a thick one into the collector and a thick one out of the emitter. In the lower drawing both the thin and the thick arrows are twice as wide.",
  caption: "The arrows show the currents in a junction transistor of the npn type. A small current I_B into the thin base lets a current β times as large, I_c, flow in at the collector. Both leave through the emitter. Twice the small current gives twice the large one, as long as the circuit outside can supply it, and that is how a weak signal is made stronger. Here β is 100, an example: it differs from one transistor to the next. The widths show only the doubling, not the 100 to 1.",
  draw() {
    const fat = (x1: number, x2: number, y: number, w: number): string => area([[x1, y - w / 2], [x2 + 12, y - w / 2], [x2 + 12, y - w / 2 - 5], [x2, y], [x2 + 12, y + w / 2 + 5], [x2 + 12, y + w / 2], [x1, y + w / 2]], "pp-dense"), one = (y: number, k: number): string => {
      const Ib = GAIN.base[k - 1]!, h = 21, b = 2 * k - 1.1; // half the width, less half the outline
      return box(84, y - h, 78, 2 * h, "pp-glass") + box(178, y - h, 78, 2 * h, "pp-glass") + box(162, y - h, 16, 2 * h) + box(84, y - h, 172, 2 * h, "pp-frame") + text(123, y + 5, "n") + text(170, y + 5, "p") + text(217, y + 5, "n") + fat(340, 260, y, 6 * k) + fat(80, 12, y, 6 * k) + area([[170 - b, y + 52], [170 + b, y + 52], [170 + b, y + 32], [174 + b, y + 32], [170, y + 23], [166 - b, y + 32], [170 - b, y + 32]], "pp-b pp-full")
        + text(308, y - 16, `${sym("I", "c")} = ${(Ib * GAIN.beta) / 1000} mA`) + text(182, y + 46, `${sym("I", "B")} = ${Ib} μA`, "start") + text(44, y - 16, `${sym("I", "c")} + ${sym("I", "B")}`);
    };
    return small(116, 16, "emitter") + small(170, 16, "base") + small(228, 16, "collector") + one(45, 1) + line(4, 110, 356, 110, "pp-thin") + one(155, 2) + text(180, 230, `${sym("I", "c")} = 100 ${sym("I", "B")}`);
  },
};
const ROT = [0, 2, 6]; // l(l+1), in units of E_0r
export const vibLine = (l1: number, l2: number): number => l2 * (l2 + 1) - l1 * (l1 + 1); // energy of the line less ħω, in units of E_0r
const vibration: Picture = {
  entries: ["selection-rule-vibrational"], title: "One step up, and one turn more or less", w: 360, h: 236, still: 0,
  alt: "Two groups of three energy levels, for n equal to 0 and 1, and a dashed level for n equal to 2. Four solid arrows go from the lower to the upper group, each with a change of l by one. Two dashed arrows are crossed out. On the right, a spectrum with four lines and a gap in the middle.",
  caption: "When a molecule takes in light, its vibration number n goes up by exactly 1, and its rotation number l changes by 1 in the same jump, up or down. Of the crossed-out jumps, the first leaves l as it is and the second climbs two steps of n. So the lines in the light that is taken in lie on both sides of ħω, one step of vibration, with a gap at ħω itself. Neighbouring lines are 2E_0r apart, where E_0r is the characteristic rotational energy of the molecule. This holds for molecules of two atoms with an electric dipole moment, such as HCl, but not H₂ or N₂. The levels of rotation are drawn far too wide apart.",
  draw() {
    const k = 7, base = (v: number): number => 212 - 90 * v, y = (v: number, l: number): number => base(v) - k * ROT[l]!, up = (x: number, a: number, b: number): string => arrow(x, y(0, a), x, y(1, b), "pp-b", 8), no = (x: number, l: number, y2: number): string => arrow(x, y(0, l), x, y2, "pp-line pp-dash", 8) + line(x - 6, 144, x + 6, 156, "pp-ground") + line(x - 6, 156, x + 6, 144, "pp-ground"), c = 306, e = 8.5;
    return [0, 1].map((v) => [0, 1, 2].map((l) => line(48, y(v, l), 204, y(v, l), "pp-a") + small(210, y(v, l) + 5, `${sym("l")} = ${l}`, "start")).join("") + small(42, y(v, 1) - 3, `${sym("n")} = ${v}`, "end")).join("") + line(48, base(2), 204, base(2), "pp-a pp-dash") + small(42, base(2) + 5, `${sym("n")} = 2`, "end") + up(64, 0, 1) + up(86, 1, 2) + up(108, 1, 0) + up(130, 2, 1) + no(156, 0, y(1, 0)) + no(186, 1, base(2))
      + line(252, 14, 252, 222, "pp-thin") + small(c, 40, "light that") + small(c, 57, "is taken in") + [[2, 1], [1, 0], [0, 1], [1, 2]].map(([a, b]) => line(c + e * vibLine(a!, b!), 108, c + e * vibLine(a!, b!), 164, "pp-b pp-thick")).join("") + line(c, 108, c, 172, "pp-line pp-dots") + arrow(260, 164, 354, 164, "pp-thin", 7) + text(c, 189, `${sym("ħ")}${sym("ω")}`) + small(354, 212, "energy", "end") + span(c + 2 * e, 98, c + 4 * e, 98, "") + text(c + 3 * e, 88, `2${sym("E", "0r")}`);
  },
};
/** Binding energy per particle in MeV by the five-constant fit of the entry semi-empirical-mass-formula; Z left out: the best one, without the pairing term. */
export function fitted(A: number, Z?: number): number {
  const c = 0.71 * A ** (-1 / 3), z = Z ?? (4 * 23.09) / (2 * c + (8 * 23.09) / A), even = Z === undefined ? 0 : Z % 2 && (A - Z) % 2 ? -1 : Z % 2 || (A - Z) % 2 ? 0 : 1;
  return 15.67 - 17.04 * A ** (-1 / 3) - (23.09 * (A - 2 * z) ** 2) / (A * A) - (c * z * z) / A + (14.55 * even) / A ** 1.5;
}
export const BOUND = [[2, 2.24 / 2], [4, 28.296 / 4], [7, 39.245 / 7], [10, 64.75 / 10]] as const; // A and MeV per particle: hydrogen-2, helium-4, lithium-7, boron-10
const bindingCurve: Picture = {
  entries: ["binding-energy-per-nucleon"], title: "Up to iron, and down again", w: 360, h: 240, still: 0,
  alt: "A graph of binding energy per nucleon against mass number. Four dots for light nuclei jump about, with helium-4 high above its neighbours. From there a curve rises to a flat top near iron, at almost 9, and sinks slowly to about 7.7 at uranium. One arrow, joining, and one, splitting, both point towards the top.",
  caption: "BEN is the binding energy of a nucleus shared out among its A protons and neutrons, so it is an average. The dots are measured values for four light nuclei: hydrogen-2, helium-4, lithium-7 and boron-10. The curve, drawn from A = 16 on, is a formula with constants fitted to measured binding energies, and real nuclei lie a little above or below it. It is highest near iron, at almost 9 MeV. Any step towards the top sets energy free: light nuclei do it by joining, heavy ones by splitting. Helium-4 is bound especially tightly for its size.",
  draw() {
    const x0 = 44, y0 = 198, X = (A: number): number => x0 + 1.22 * A, y = (b: number): number => y0 - 16.4 * b;
    return axes(x0, y0, 308, 186, "", "") + small(x0 + 8, 18, "BEN in MeV", "start") + [0, 2, 4, 6, 8].map((b) => line(x0 - 4, y(b), x0, y(b), "pp-line") + small(x0 - 8, y(b) + 5, String(b), "end")).join("") + [50, 100, 150, 200].map((A) => line(X(A), y0, X(A), y0 + 4, "pp-line") + small(X(A), y0 + 18, String(A))).join("") + text(X(125), 235, `mass number ${sym("A")}`)
      + path(range(16, 242, 113).map((A) => [X(A), y(fitted(A))]), "pp-a") + path(BOUND.map(([A, b]) => [X(A), y(b)]), "pp-thin") + BOUND.map(([A, b]) => dot(X(A), y(b), 3.5, "pp-b pp-full")).join("") + small(X(2) + 9, y(1.12) + 5, "hydrogen-2", "start") + line(X(4) + 4, y(7.07), X(21), y(7.07) + 2, "pp-thin") + small(X(23), y(7.07) + 9, "helium-4", "start")
      + line(X(56), y(fitted(56)) - 5, X(56), y(fitted(56)) + 5, "pp-line") + small(X(56) - 3, y(8) + 7, "iron-56", "start") + line(X(238), y(fitted(238)) - 5, X(238), y(fitted(238)) + 5, "pp-line") + small(X(238) + 14, y(6.6) + 9, "uranium-238", "end") + arrow(X(8), 46, X(42), 46, "pp-c") + small(X(8), 38, "joining", "start") + arrow(X(136), 40, X(84), 40, "pp-c") + small(X(140), 45, "splitting", "start");
  },
};
export const LIVED = range(1, 16, 15).map((i) => -Math.log((i - 0.5) / 16)); // lives of 16 nuclei, in units of the mean lifetime, longest first
const lives: Picture = {
  entries: ["mean-lifetime"], title: "Sixteen nuclei, sixteen lives", w: 360, h: 236, still: 0,
  alt: "Sixteen bars of different length, sorted with the longest on top. A dashed upright line marks the half-life, which eight bars reach. A solid line further right marks the mean lifetime, which six bars reach.",
  caption: "Each bar is the life of one nucleus, from the start until it decays. Half of the lives are over before the half-life (dashed). A few last much longer, and they pull the average up: the mean lifetime, 1/λ, is 1.44 half-lives. After that time about 37 % of the nuclei are left, here 6 of 16. Real lives are random, and the bars show how they are typically spread. The nuclei are all of one kind and follow the decay law.",
  draw() {
    const x0 = 20, k = 88, y0 = 36, T = `<tspan text-decoration="overline">${sym("T")}</tspan>`, h = x0 + k * Math.LN2, m = x0 + k;
    return LIVED.map((t, i) => box(x0, y0 + i * 10, k * t, 6.5, "pp-area") + line(x0 + k * t, y0 + i * 10, x0 + k * t, y0 + i * 10 + 6.5, "pp-a")).join("") + line(h, 27, h, 200, "pp-b pp-dash") + line(m, 27, m, 200, "pp-b") + small(h + 4, 21, "half-life", "end") + text(m - 4, 21, `${T} = 1/${sym("λ")}`, "start") + arrow(x0, 200, 350, 200, "pp-thin", 7) + small(350, 218, "time", "end")
      + [1, 2, 3].map((i) => line(x0 + k * i, 200, x0 + k * i, 205, "pp-line") + text(x0 + k * i, 227, `${i > 1 ? i : ""}${T}`)).join("") + small(200, 142, "8 of 16 outlive", "start") + small(200, 158, "the half-life,", "start") + small(200, 174, "6 the mean lifetime", "start");
  },
};
export const SAMPLES = [{ N: 40, rate: 0.1 }, { N: 80, rate: 0.1 }, { N: 40, rate: 0.2 }];
const clicks: Picture = {
  entries: ["activity"], title: "How many decay in one second", w: 360, h: 216, still: 0,
  alt: "Three samples of nuclei drawn as rings, with those that decay in the next second filled in. The first has 40 nuclei and 4 filled, the second 80 nuclei and 8 filled, the third 40 nuclei of another kind and 8 filled.",
  caption: "The filled dots are the nuclei that decay in the next second. The decay constant λ tells what share of them that is, as long as the share is small: here about one in ten, or about one in five for the other kind on the right. The activity A = λN is how many decay per second, so twice as many nuclei, or twice the λ, gives twice the activity. Which nuclei go is chance, so the count varies around A from one second to the next. Each sample is of one kind, and these numbers are made up.",
  draw() {
    return SAMPLES.map(({ N, rate }, i) => {
      const x = 14 + i * 120, gone = new Set(range(0, N - 1, N - 1).sort((a, b) => hash(a + 60 * i) - hash(b + 60 * i)).slice(0, Math.round(N * rate)));
      return range(0, N - 1, N - 1).map((j) => dot(x + 6 + (j % 8) * 12.5, 136 - Math.floor(j / 8) * 12.5, gone.has(j) ? 5 : 4, gone.has(j) ? "pp-b pp-full" : i > 1 ? "pp-line" : "pp-ring")).join("") + text(x + 50, 164, `${sym("N")} = ${N}`) + text(x + 50, 184, `${sym("λ")} = ${rate} per s`) + text(x + 50, 205, `${sym("A")} = ${n(N * rate)} per s`) + (i ? line(x - 13, 14, x - 13, 206, "pp-thin") : "");
    }).join("");
  },
};
export const CARRIERS = [1, 3]; // masses of two exchange particles, in units of m
const messenger: Picture = {
  entries: ["exchange-particle-range", "exchange-particle-time"], title: "The heavier the messenger, the shorter its reach", w: 360, h: 222, still: 0.75, loop: 3,
  alt: "Two rows. In each, a small particle runs from one large dot to another and vanishes. In the lower row the small particle is three times as heavy, and the two dots are three times closer together. It crosses in a third of the time.",
  caption: "Two particles act on each other by exchanging a third one (brown). It needs at least its rest energy E = mc², and the uncertainty principle allows that only for about Δt = h/E. Even at close to the speed of light it gets no further than about d = cΔt = h/(mc). With three times the mass it lasts a third as long and reaches a third as far. For the heavy W boson, 80 GeV, that is about 5 × 10⁻²⁶ s and 1.5 × 10⁻¹⁷ m. These are only estimates.",
  draw(t) {
    return CARRIERS.map((k, i) => { const y = 58 + i * 108, a = 40, d = 270 / k, f = ((t / 3) * k) % 1; return text(a - 10, y - 30, `mass ${k > 1 ? 3 : ""}${sym("m")}, lasts ${k > 1 ? `${D("t")}/3` : D("t")}`, "start") + line(a, y, a + d, y, "pp-b pp-dash") + dot(a, y, 11, "pp-block") + dot(a + d, y, 11, "pp-block") + arrow(a + 11 + f * (d - 30), y, a + 23 + f * (d - 34), y, "pp-b", 10) + span(a, y + 24, a + d, y + 24, k > 1 ? `${sym("d")}/3` : sym("d"), -1); }).join("") + line(4, 112, 356, 112, "pp-thin");
  },
};
export const COUNTED = [{ rows: [3, 4, 3, 2], Z: 6, N: 6 }, { rows: [3, 4, 4, 3], Z: 6, N: 8 }].map((c) => ({ ...c, A: c.Z + c.N }));
const counted: Picture = {
  entries: ["mass-number"], title: "Count the protons and the neutrons", w: 360, h: 226, still: 0,
  alt: "Two nuclei drawn as clusters of balls. Each has six protons, marked with a plus sign. The first has six neutrons and the mass number 12, the second has eight neutrons and the mass number 14.",
  caption: "The mass number A is a count: all the protons (Z of them) and all the neutrons (N of them) together. Both nuclei are carbon, because both have 6 protons. The one with 6 neutrons is called carbon-12, and the one with 8 is carbon-14. A real nucleus is not a flat cluster with sharp edges.",
  draw() {
    return COUNTED.map(({ rows, Z, N, A }, i) => {
      const cx = 92 + 176 * i, r = 12.5; let k = 0, s = "";
      const total = Z + N;
      rows.forEach((m, j) => { const shift = i === 1 ? (j === 1 ? -r / 2 : j === 2 ? r / 2 : j === 0 ? -r / 2 : r / 2) : 0; for (let c = 0; c < m; c++, k++) { const x = cx + shift + (c - (m - 1) / 2) * 2 * r, y = 48 + j * r * Math.sqrt(3), p = Math.floor(((k + 1) * Z) / total) > Math.floor((k * Z) / total); s += dot(x, y, r - 0.6, p ? "pp-nut" : "pp-block") + (p ? dot(x, y, r - 0.6, "pp-area-b") + line(x - 5, y, x + 5, y, "pp-b") + line(x, y - 5, x, y + 5, "pp-b") : ""); } });
      return s + text(cx, 22, `carbon-${A}`) + text(cx, 150, `${sym("Z")} = ${Z}, ${sym("N")} = ${N}`) + text(cx, 174, `${sym("A")} = ${Z} + ${N} = ${A}`);
    }).join("") + dot(96, 206, 9, "pp-nut") + dot(96, 206, 9, "pp-area-b") + line(91, 206, 101, 206, "pp-b") + line(96, 201, 96, 211, "pp-b") + text(112, 211, "proton", "start") + dot(206, 206, 9, "pp-block") + text(222, 211, "neutron", "start");
  },
};

export const MODERN: Picture[] = [
  lightClock, tickTriangle, shorter, addition, spaceTime, redBlue, energyTriangle,
  glow, photons, photoelectric, compton, matterWave, likely, uncertainty, boxStates, stationary, ladder, tunnelling,
  hydrogen, bohr, cloud, directions, spin, shells, rotation, lattice, diode, nuclei, defect, fusion, decay, track, expanding,
  quanta, stopping, crests, blurred, spreading, exchange, deeper, littleMagnet, fan, innermost, columns, saltSteps, standIn, crystal, sharedLevels, transistor, vibration, bindingCurve, lives, clicks, messenger,
  counted,
];
