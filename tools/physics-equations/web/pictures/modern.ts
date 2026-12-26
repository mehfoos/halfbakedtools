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
  entries: ["time-dilation"], title: "A clock at rest and a clock that moves", w: 360, h: 146, still: 7.6, loop: 8,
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
  entries: ["velocity-addition-relativistic"], title: "Two velocities that do not simply add up", w: 360, h: 210, still: 3.4, loop: 4,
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
  entries: ["probability-from-wave-function", "wave-function-normalization", "expectation-value-position"], title: "Where a particle is likely to be found", w: 360, h: 226, still: 6.4, loop: 7,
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

export const MODERN: Picture[] = [
  lightClock, tickTriangle, shorter, addition, spaceTime, redBlue, energyTriangle,
  glow, photons, photoelectric, compton, matterWave, likely, uncertainty, boxStates, stationary, ladder, tunnelling,
  hydrogen, bohr, cloud, directions, spin, shells, rotation, lattice, diode, nuclei, defect, fusion, decay, track, expanding,
];
