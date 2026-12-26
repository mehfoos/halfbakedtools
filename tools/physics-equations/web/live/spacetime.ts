// Adjustable drawings of fast motion, of gravity as curved space-time, of gravitational waves and of the expanding universe.
import { DEG, arc, area, arrow, box, dot, line, n, path, range, span, sym, text, vector } from "../pictures/draw.ts";
import { say, type Live, type Values } from "./core.ts";
import { colour } from "./light.ts";
import { TAU, clip, type P } from "./parts.ts";

const C = 299792458, G = 6.6743e-11, SUN = 1.3271244e20 / G; // the Sun's mass as units.ts has it
/** Lorentz factor for a speed given as a share of the speed of light. */
export const gam = (v: number): number => 1 / Math.sqrt(1 - v * v);
/** GM/c² in kilometres for a mass in Suns. */
export const km = (M: number): number => (G * M * SUN) / C ** 2 / 1000;
const small = (x: number, y: number, s: string, at = "start", more = ""): string => text(x, y, s, at, `pp-small${more}`);
/** A bar with its value behind it. */
const bar = (x: number, y: number, w: number, h: number, cls: string, label = ""): string => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${h}" class="${cls}"/>` + (label ? small(x + w + 5, y + h - 2, label, "start", " pp-on") : "");
/** A share in per cent that is never rounded up to the whole. */
const partly = (q: number): string => (q < 1 && q >= 0.995 ? "more than 99%" : `${say(q * 100, "", 2)}%`);
/** A measured length without a label. */
const ends = (x1: number, x2: number, y: number): string => line(x1, y, x2, y, "pp-line") + line(x1, y - 5, x1, y + 5, "pp-line") + line(x2, y - 5, x2, y + 5, "pp-line");
/** A small rocket that points right (way = 1) or left, with its nose at x. */
const rocket = (x: number, y: number, way: number, cls: string): string => area([[x, y], [x - 10 * way, y - 6], [x - 24 * way, y - 6], [x - 24 * way, y + 6], [x - 10 * way, y + 6]], `${cls} pp-full`);

// ---------- a journey on two clocks ----------
const FAR = 10; // light-years
/** Years on Earth's clocks and on the ship's clock, and the length of the way for the crew. */
export const journey = (v: number): { earth: number; ship: number; way: number } => ({ earth: FAR / v, ship: FAR / v / gam(v), way: FAR / gam(v) });
const trip: Live = {
  id: "trip", entries: ["lorentz-factor"], title: "Travel to a star 10 light-years away", w: 360, h: 240, moves: true, keeps: true, still: 1.8,
  caption: "A ship passes Earth and flies on at a steady speed to a star at rest relative to Earth. First line: the journey as measured from Earth. Second line: the same journey as measured by the crew, for whom the star comes nearer and the way is shorter. Both lines have one scale. The bars show how much time each clock counts for the whole journey. Played at five Earth years a second.",
  controls: [{ s: "v", name: "speed of the ship, as a share of the speed of light", unit: "c", min: 0.3, max: 0.99, step: 0.01, start: 0.6 }],
  finds: { "lorentz-factor": (v) => journey(v.v).earth / journey(v.v).ship },
  draw(v, t, kept) {
    const { earth, ship, way } = journey(v.v), x = 58, k = 27, part = Math.min(1, ((t * 5) % (earth + 5)) / earth), y = 40, y2 = 104, K = 6.6;
    let s = small(8, 14, "measured from Earth") + line(x, y, x + FAR * k, y, "pp-thin") + dot(x, y, 9, "pp-block") + dot(x + FAR * k, y, 6, "pp-b pp-full") + small(x, y + 26, "Earth", "middle") + small(x + FAR * k, y + 26, "star", "middle") + small(x + 135, y + 20, "10 light-years", "middle") + rocket(x + part * FAR * k, y, 1, "pp-a");
    // for the crew the ship stays and the star comes
    s += small(8, 84, "measured by the crew") + line(x, y2, x + way * k * (1 - part), y2, "pp-thin") + dot(x + way * k * (1 - part), y2, 6, "pp-b pp-full") + rocket(x, y2, 1, "pp-a") + small(x - 14, y2 + 22, "ship", "middle") + small(x + 30, y2 + 22, `${say(way)} light-years at the start`);
    if (part < 1) s += arrow(x + way * k * (1 - part) - 9, y2 - 13, x + way * k * (1 - part) - 33, y2 - 13, "pp-b", 8);
    const row = (Y: number, time: number, cls: string, name: string): string => small(8, Y + 12, name) + bar(x, Y, time * K * part, 15, `${cls} pp-full`) + bar(x, Y, time * K, 15, cls) + small(x + time * K + 6, Y + 12, `${say(time)} y`, "start", " pp-on");
    if (kept) { const q = journey(kept.v); s += line(x + q.earth * K, 163, x + q.earth * K, 184, "pp-kept") + line(x + q.ship * K, 195, x + q.ship * K, 216, "pp-kept"); }
    s += small(8, 156, "time for the whole journey") + row(166, earth, "pp-b", "Earth") + row(198, ship, "pp-a", "ship");
    return s + [0, 10, 20, 30].map((q) => line(x + q * K, 222, x + q * K, 226, "pp-line") + small(x + q * K, 238, q ? String(q) : "0 y", "middle")).join("");
  },
  says(v) {
    const { earth, ship, way } = journey(v.v);
    return `By Earth's clocks the ship needs ${say(earth)} years. Its own clock counts only ${say(ship)} years, because for the crew the way is ${say(way)} light-years long.`;
  },
  guesses: [
    { ask: "The star is 10 light-years away. Can the crew get there in less than 10 years of their own time?", from: { v: 0.6 }, to: { v: 0.8 }, tell: "Yes: at 0.8 of the speed of light their clock counts 7.5 years. They did not outrun light. For them the star was only 6 light-years away." },
    { ask: "Go from 0.60 to 0.98 of the speed of light. Whose time shrinks more, Earth's or the crew's?", from: { v: 0.6 }, to: { v: 0.98 }, tell: "The crew's: from 13.3 to 2.0 years. By Earth's clocks it still takes 10.2 years instead of 16.7, and it can never be less than 10." },
  ],
};

// ---------- a ship that passes ----------
export const shorter = ({ L_0, v }: Values): number => L_0 / gam(v);
const passing: Live = {
  id: "passing-ship", entries: ["length-contraction"], title: "Measure a ship that flies past", w: 360, h: 220, unit: "m", moves: true, keeps: true, still: 1.3, beyond: ["length-contraction"],
  caption: "Top: the ship at rest beside us. Bottom: the same ship flying past, with the length that we measure when we mark both its ends at one moment of our time. Its height does not change, so round windows become narrow. Lengths are to scale; the height is not. An eye or a camera would see something else, because light from different parts takes different times. Played three million times slower than real.",
  controls: [
    { s: "v", name: "speed, as a share of the speed of light", unit: "c", min: 0, max: 0.98, step: 0.01, start: 0.6 },
    { s: "L_0", name: "length of the ship at rest", unit: "m", min: 60, max: 200, step: 5, start: 150 },
  ],
  finds: { "length-contraction": shorter },
  draw(v, t, kept) {
    const k = 1.4, ship = (x: number, y: number, L0: number, sq: number, cls: string, open: boolean): string => {
      const w = L0 * k * sq, at = (q: number): number => x + (q - 0.5) * w, u = (30 * sq) / 2;
      return area([[at(1), y], [at(1) - 2 * u, y - 17], [at(0), y - 17], [at(0), y + 17], [at(1) - 2 * u, y + 17]], cls) + (open ? range(1, 5, 4).map((i) => `<ellipse cx="${n(at(i / 7))}" cy="${y}" rx="${n(5 * sq)}" ry="5" class="pp-wheel"/>`).join("") : "");
    };
    const g = gam(v.v), L = shorter(v), cx = 180, y = 48, y2 = 146, run = 520, x = v.v ? ((cx + (t - 1.3) * v.v * 100 * k + run * 9) % run + run) % run : cx, X = x > 440 ? x - run : x;
    let s = small(8, 14, "at rest") + ship(cx, y, v.L_0, 1, "pp-block", true) + span(cx - (v.L_0 * k) / 2, 84, cx + (v.L_0 * k) / 2, 84, say(v.L_0, "m"), 1);
    s += small(8, 112, "flying past");
    let low = ship(X, y2, v.L_0, 1 / g, "pp-block", true) + ends(X - (L * k) / 2, X + (L * k) / 2, 180);
    if (v.v) low += arrow(X + (L * k) / 2 + 6, y2, X + (L * k) / 2 + 12 + v.v * 34, y2, "pp-a");
    if (kept) low += path([[cx - (shorter(kept) * k) / 2, 198], [cx + (shorter(kept) * k) / 2, 198]], "pp-kept");
    return s + clip("pass", 0, 114, 360, 90, low) + line(0, 206, 360, 206, "pp-line") + small(352, 112, `measured: ${say(L, "m")}`, "end");
  },
  says(v) {
    if (!v.v) return "Both ships are at rest beside us and equally long.";
    const lost = (1 - 1 / gam(v.v)) * 100;
    return `For us the moving ship is ${say(lost, "", 2)}% shorter. Its crew still measures ${say(v.L_0, "m")}: for them it is our things that move past and are shorter.`;
  },
  guesses: [
    { ask: "At half the speed of light, is the ship half as long?", from: { v: 0, L_0: 150 }, to: { v: 0.5, L_0: 150 }, tell: "No, it has lost only 13%. To halve the length it takes 0.87 of the speed of light." },
    { ask: "Double the speed, from 0.3 to 0.6 of the speed of light. Does the loss of length double?", from: { v: 0.3, L_0: 150 }, to: { v: 0.6, L_0: 150 }, tell: "It grows more than fourfold, from 4.6% to 20%. The formula has the square of the speed, and under a root that makes it steeper still near the speed of light." },
    { ask: "Take a ship that is twice as long. Does it lose more metres?", from: { v: 0.8, L_0: 80 }, to: { v: 0.8, L_0: 160 }, tell: "Yes, twice as many: 64 m instead of 32 m. The share is the same, 40% at this speed, whatever is measured." },
  ],
};

// ---------- a probe fired from a ship ----------
export const added = ({ v, u_prime }: Values): number => (v + u_prime) / (1 + v * u_prime);
const fire: Live = {
  id: "fire-ahead", entries: ["velocity-addition-relativistic"], title: "Fire a probe from a fast ship", w: 360, h: 240, unit: "c", moves: true, still: 1.6,
  caption: "Top: ship (navy) and probe (brown) as we see them, both starting from the middle together with two flashes of light (dotted lines). Slowed down very much. Below: velocities on one scale, with right as positive. The dashed lines mark the speed of light. The dashed arrow is the plain sum, which would hold if speeds were added as in everyday life.",
  controls: [
    { s: "v", name: "velocity of the ship, for us", unit: "c", min: -0.95, max: 0.95, step: 0.01, start: 0.5 },
    { s: "u_prime", name: "velocity of the probe, for the crew", unit: "c", min: -0.95, max: 0.95, step: 0.01, start: 0.75 },
  ],
  finds: { "velocity-addition-relativistic": added },
  draw(v, t) {
    const cx = 180, X = 206, k = 72, u = added(v), far = (Math.min(t % 3.2, 2.4) / 2.4) * 168, y = 40;
    let s = small(8, 14, "seen by us") + line(4, y + 20, 356, y + 20, "pp-line") + line(cx, y + 16, cx, y + 24, "pp-line");
    for (const q of [-1, 1]) s += line(cx + q * far, y - 18, cx + q * far, y + 16, "pp-c pp-dots") + line(X + q * k, 96, X + q * k, 226, "pp-c pp-dash") + small(X + q * k, 92, q > 0 ? "c" : "−c", "middle");
    s += small(cx + far + (far > 120 ? -5 : 5), y - 10, "light", far > 120 ? "end" : "start", " pp-on") + (Math.abs(v.v) < 0.005 ? box(cx - 10, y - 6, 20, 12, "pp-a pp-full") : rocket(cx + v.v * far + Math.sign(v.v) * 8, y + 4, Math.sign(v.v), "pp-a")) + dot(cx + u * far, y + 4, 5, "pp-b pp-full");
    const row = (Y: number, q: number, cls: string, name: string, val: string): string => small(6, Y - 7, name, "start", " pp-on") + (Math.abs(q) * k < 3 ? dot(X, Y, 2.5, `${cls} pp-full`) : arrow(X, Y, X + q * k, Y, cls, 9)) + small(354, Y - 7, val, "end", " pp-on");
    s += line(X, 98, X, 226, "pp-thin");
    return s + row(118, v.v, "pp-a", "ship, for us", say(v.v, "c")) + row(150, v.u_prime, "pp-line", "probe, for the crew", say(v.u_prime, "c")) + row(182, u, "pp-b pp-thick", "probe, for us", say(u, "c")) + row(214, v.v + v.u_prime, "pp-thin pp-dash", "plain sum", say(v.v + v.u_prime, "c"));
  },
  says(v) {
    const u = added(v), plain = v.v + v.u_prime, miss = Math.abs(u - plain);
    if (!v.v || !v.u_prime) return `${v.v ? "The probe stays with the ship" : "The ship is at rest for us"}, so there is nothing to correct: the plain sum is right.`;
    if (Math.abs(plain) < 1e-9) return "The two velocities cancel: for us the probe stands still, as the plain sum says too.";
    return `The plain sum is wrong by ${say(miss, "c", 2)}. ${Math.abs(plain) > 1 ? "It would be faster than light, but the probe is not." : Math.abs(u) < Math.abs(plain) ? "For us the probe is slower than that sum." : "For us the probe is faster than that sum."}`;
  },
  guesses: [
    { ask: "The ship flies at 0.9 of the speed of light and fires at 0.9 ahead. Is the probe faster than light?", from: { v: 0.5, u_prime: 0.75 }, to: { v: 0.9, u_prime: 0.9 }, tell: "No: 0.994 of the speed of light. The two add up to 1.8, but the bottom line of the formula divides that by 1.81." },
    { ask: "The crew fires a probe at 0.95 of the speed of light. How much faster does the ship's own speed of 0.5 make it for us?", from: { v: 0, u_prime: 0.95 }, to: { v: 0.5, u_prime: 0.95 }, tell: "Hardly at all: 0.983 instead of 0.95. For light itself the gain is exactly zero. Put 1 for the probe's speed into the formula, and the answer is 1 for any ship." },
    { ask: "Take speeds of only a tenth of the speed of light. How wrong is the plain sum?", from: { v: 0.5, u_prime: 0.5 }, to: { v: 0.1, u_prime: 0.1 }, tell: "By 1%: it gives 0.2 where the truth is 0.198. At the speeds of everyday life the error is far too small to notice." },
  ],
};

// ---------- a velocity across the motion ----------
/** Both parts of the velocity for us, of something with the velocity (u_x_prime, u_y_prime) for the crew. */
export const aside = ({ v, u_x_prime: a, u_y_prime: b }: Values): P => [(a + v) / (1 + v * a), b / gam(v) / (1 + v * a)];
const sideways: Live = {
  id: "sideways", entries: ["velocity-addition-relativistic-transverse"], title: "Throw it sideways out of the ship", w: 360, h: 226, unit: "c", moves: false, keeps: true,
  caption: "The same thrown ball, with its velocity (brown arrow) as the crew measures it on the left and as we measure it on the right, where the ship moves to the right. The circles mark the speed of light. Each dot is the tip of another arrow: balls thrown at the same speed in all directions.",
  controls: [
    { s: "v", name: "velocity of the ship, for us", unit: "c", min: 0, max: 0.95, step: 0.01, start: 0.6 },
    { s: "u_y_prime", name: "velocity across the flight, for the crew", unit: "c", min: 0, max: 0.8, step: 0.01, start: 0.6 },
    { s: "u_x_prime", name: "velocity along the flight, for the crew", unit: "c", min: -0.6, max: 0.6, step: 0.01, start: 0 },
  ],
  finds: { "velocity-addition-relativistic-transverse": (v) => aside(v)[1] },
  draw(v, _t, kept) {
    const R = 76, cy = 108, size = Math.hypot(v.u_x_prime, v.u_y_prime), side = (cx: number, name: string, f: (q: Values) => P): string => {
      const [a, b] = f(v), at = ([p, q]: P): P => [cx + p * R, cy - q * R];
      let s = dot(cx, cy, R, "pp-c pp-dash") + line(cx - R, cy, cx + R, cy, "pp-thin") + line(cx, cy - R, cx, cy + R, "pp-thin") + small(cx, 16, name, "middle");
      if (size > 0.02) for (const w of range(0, TAU, 24).slice(1)) s += dot(...at(f({ ...v, u_x_prime: size * Math.cos(w), u_y_prime: size * Math.sin(w) })), 2, "pp-a pp-full");
      if (kept) { const [p, q] = at(f(kept)); s += line(cx, cy, p, q, "pp-kept"); }
      const [x, y] = at([a, b]);
      return s + line(x, y, x, cy, "pp-b pp-dots") + (Math.hypot(a, b) * R > 4 ? arrow(cx, cy, x, y, "pp-b pp-thick") : dot(cx, cy, 3, "pp-b pp-full")) + small(cx, 204, `across: ${say(b, "c")}`, "middle") + small(cx, 221, `along: ${say(a, "c")}`, "middle");
    };
    return side(90, "for the crew", (q) => [q.u_x_prime, q.u_y_prime]) + side(270, "for us", aside);
  },
  says(v) {
    const [a, b] = aside(v), size = Math.hypot(v.u_x_prime, v.u_y_prime);
    if (!v.u_y_prime) return "The ball has no velocity across the flight, and then it has none for us either.";
    if (!v.v) return "The ship is at rest for us, so we and the crew measure the same.";
    const now = Math.atan2(b, a) / DEG, before = Math.atan2(v.u_y_prime, v.u_x_prime) / DEG, r = b / v.u_y_prime, pushed = size > 0.02 ? " We find all the dots pushed towards the direction of flight." : "";
    if (size > 1 - 1e-9) return before - now < 0.1 ? "This is a flash of light. It is equally fast for us, and at this low speed of the ship its direction hardly changes." : `This is a flash of light. It is equally fast for us, but it points ${say(now, "deg", 3)} away from the direction of flight instead of ${say(before, "deg", 3)}.`;
    if (Math.abs(r - 1) < 0.005) return `Across the flight the ball is as fast for us as for the crew, to within half a per cent.${v.v > 0.15 ? " The slow clock and the throw backwards nearly cancel here." : ""}${pushed}`;
    return `Across the flight the ball is ${say(r, "", 3)} times as fast for us as for the crew.${pushed}`;
  },
  guesses: [
    { ask: "A ball is thrown straight across the ship. The ship gets faster. Does the ball keep its speed across, for us?", from: { v: 0, u_y_prime: 0.6, u_x_prime: 0 }, to: { v: 0.8, u_y_prime: 0.6, u_x_prime: 0 }, tell: "No, it falls to 60% of it, although nothing pushes the ball. The distance across is the same for us and the crew, but the ship's clock runs slow for us, so the crossing takes longer." },
    { ask: "Now a flash of light, sent obliquely forwards. The ship flies at 0.8. How fast is it for us?", from: { v: 0, u_y_prime: 0.8, u_x_prime: 0.6 }, to: { v: 0.8, u_y_prime: 0.8, u_x_prime: 0.6 }, tell: "As fast as before: the arrow still ends on the circle. Only its direction changes, from 53° to 19° away from the direction of flight. A fast source shines mostly ahead." },
  ],
};

// ---------- energy and momentum of something fast ----------
/** Masses in MeV/c², speeds as shares of the speed of light: energies in MeV, momentum in MeV/c. */
export const fast = ({ m, u }: Values): { E: number; K: number; newton: number; p: number } => ({ E: gam(u) * m, K: ((gam(u) * u * u) / (1 + 1 / gam(u))) * m, newton: (m * u * u) / 2, p: gam(u) * m * u });
const speedLine = (y: number, x: number, k: number, u: number, name = "speed"): string => line(x, y, x + k, y, "pp-line") + [0, 0.5, 1].map((q) => line(x + q * k, y - 5, x + q * k, y + 5, q === 1 ? "pp-c pp-thick" : "pp-line") + small(x + q * k, y + 20, q ? (q === 1 ? "c" : "0.5 c") : "0", "middle")).join("") + dot(x + u * k, y, 6, "pp-a pp-full") + small(x - 10, y + 5, name, "end");
const energies: Live = {
  id: "energy-bars", entries: ["kinetic-energy-relativistic", "total-energy-relativistic"], title: "Pay for the last bit of speed", w: 360, h: 216, unit: "MeV", moves: false, keeps: true,
  caption: "Top: the speed, with the speed of light as the limit. Below: the total energy of the particle. The brown part is its rest energy, which it has even when it stands still. The navy part is its kinetic energy. The dashed box is what the everyday formula, half of mass times speed squared, would give for the kinetic energy. All energies are on one scale. The particle at the start is an electron.",
  controls: [
    { s: "u", name: "speed of the particle", unit: "c", min: 0, max: 0.991, step: 0.001, start: 0.9 },
    { s: "m", name: "mass of the particle", unit: "MeV/c²", min: 0.311, max: 0.611, step: 0.01, start: 0.511 },
  ],
  finds: { "kinetic-energy-relativistic": (v) => fast(v).K, "total-energy-relativistic": (v) => fast(v).E },
  draw(v, _t, kept) {
    const { E, K, newton } = fast(v), x = 14, k = 70, y = 104, rest = v.m * k;
    let s = speedLine(26, 70, 250, v.u) + small(x, 84, "energy") + `<rect x="${x}" y="${y}" width="${n(rest)}" height="26" class="pp-b pp-full"/>` + (K > 0 ? `<rect x="${n(x + rest)}" y="${y}" width="${n(K * k)}" height="26" class="pp-a pp-full"/>` : "");
    if (newton > 0) s += `<rect x="${n(x + rest)}" y="${y + 32}" width="${n(newton * k)}" height="16" class="pp-line pp-dash"/>`;
    s += small(x + rest + newton * k + 8, y + 45, newton > 0 ? "½ mass × speed²" : "no kinetic energy", "start", " pp-on");
    if (kept) { const q = fast(kept); s += line(x + q.E * k, y - 8, x + q.E * k, y + 32, "pp-kept"); }
    s += small(x + 2, 180, `rest energy ${say(v.m, "MeV")}`) + small(352, 180, `kinetic energy ${say(K, "MeV")}`, "end");
    return s + [0, 1, 2, 3, 4].map((q) => line(x + q * k, 190, x + q * k, 196, "pp-line") + small(x + q * k, 210, q ? String(q) : "0", "middle")).join("") + line(x, 193, x + 4.65 * k, 193, "pp-line") + small(355, 210, "MeV", "end");
  },
  says(v) {
    const { K, newton } = fast(v);
    if (!v.u) return "At rest it has no kinetic energy, but it still has its rest energy.";
    const r = K / newton, q = K / v.m, first = Math.abs(q - 1) < 0.005 ? "Its kinetic energy is as large as its rest energy, to within half a per cent. " : `Its kinetic energy is ${say(q, "", 3)} times its rest energy. `;
    return first + (r < 1.05 ? "At this speed the everyday formula is still a good approximation." : `The everyday formula gives only ${say(100 / r, "", 2)}% of the kinetic energy.`);
  },
  guesses: [
    { ask: "Go from 0.90 to 0.99 of the speed of light, a tenth faster. How much more kinetic energy does that take?", from: { u: 0.9, m: 0.511 }, to: { u: 0.99, m: 0.511 }, tell: "Almost five times as much, 4.7 times. The nearer to the speed of light, the more each bit of speed costs, without limit. So nothing with mass ever gets there." },
    { ask: "Slow down to a tenth of the speed of light. Is the everyday formula good enough now?", from: { u: 0.9, m: 0.511 }, to: { u: 0.1, m: 0.511 }, tell: "Yes, to within 1%. The rest energy is now 199 times the kinetic energy, but it is there at every speed, so in everyday life nobody notices it." },
  ],
};
/** Total energy in MeV from momentum in MeV/c and mass in MeV/c². */
export const whole = ({ p, m }: Values): number => Math.hypot(p, m);
const triangle: Live = {
  id: "energy-triangle", entries: ["energy-momentum-relation"], title: "Two sides and the energy across", w: 360, h: 240, unit: "MeV", moves: false, keeps: true,
  caption: "The rest energy mc² and the momentum times c are the two short sides of a right-angled triangle. The long side is the total energy E, all on one scale. The thin arc carries the rest energy over to the long side: what is left of it (thick navy) is the kinetic energy. Right: the speed that goes with it, which is pc divided by E.",
  controls: [
    { s: "p", name: "momentum", unit: "MeV/c", min: 0.1, max: 3, step: 0.1, start: 1 },
    { s: "m", name: "mass", unit: "MeV/c²", min: 0, max: 2, step: 0.1, start: 1 },
  ],
  finds: { "energy-momentum-relation": whole },
  draw(v, _t, kept) {
    const x = 60, y = 208, k = 62, E = whole(v), a = Math.atan2(v.p, v.m), X = x + v.m * k, Y = y - v.p * k, side = 318;
    let s = "";
    if (kept) s += path([[x, y], [x + kept.m * k, y], [x + kept.m * k, y - kept.p * k], [x, y]], "pp-kept");
    s += line(x, y, X, y, "pp-b pp-thick") + line(X, y, X, Y, "pp-c pp-thick") + line(x, y, X, Y, "pp-a") + line(x + v.m * k * Math.cos(a), y - v.m * k * Math.sin(a), X, Y, "pp-a pp-thick");
    if (v.m > 0.05) s += arc(x, y, v.m * k, 0, a, "pp-thin");
    s += v.m ? text(x + (v.m * k) / 2, y + 20, `${sym("m")}${sym("c")}²`) : small(x + 6, y + 20, "no mass: no rest energy");
    s += text(X + 8, y - (v.p * k) / 2 + 5, `${sym("p")}${sym("c")}`, "start", "pp-on") + text(x + (v.m * k) / 2 - 12, y - (v.p * k) / 2 - 4, sym("E"), "end", "pp-on");
    s += line(side, y, side, 30, "pp-line") + [0, 1].map((q) => line(side - 6, y - q * 178, side + 6, y - q * 178, q ? "pp-c pp-thick" : "pp-line") + small(side + 11, y + 5 - q * 178, q ? "c" : "0")).join("") + dot(side, y - (v.p / E) * 178, 6, "pp-a pp-full") + small(side, 14, "speed", "middle");
    return s + small(8, 14, "scale") + line(48, 10, 48 + k, 10, "pp-line") + line(48, 6, 48, 14, "pp-line") + line(48 + k, 6, 48 + k, 14, "pp-line") + small(48 + k + 6, 14, "1 MeV");
  },
  says(v) {
    const E = whole(v), b = v.p / E;
    if (!v.m) return "Without mass the triangle folds up into one upright line: all the energy comes from momentum, and the speed is the speed of light.";
    return `This moves at ${b >= 0.9995 ? "more than 0.999" : say(b, "", 3)} of the speed of light. ${b > 0.99 ? "The rest energy hardly counts any more: it moves almost like light." : v.m / E > 0.9 ? "Almost all of the energy is rest energy." : `Of its energy, ${say((v.m / E) * 100, "", 2)}% is rest energy.`}`;
  },
  guesses: [
    { ask: "Double the momentum. Does the total energy double?", from: { p: 1, m: 1 }, to: { p: 2, m: 1 }, tell: "No, it grows by 58%. Only one side of the triangle doubles. The rest energy stays as it is." },
    { ask: "Take the mass away and keep the momentum. Is there any energy left?", from: { p: 1, m: 1 }, to: { p: 1, m: 0 }, tell: "Yes: the energy is then pc. This is how light can carry both energy and momentum without any mass." },
    { ask: "A particle has as much rest energy as momentum times c. Triple the momentum. Does it go three times as fast?", from: { p: 1, m: 1 }, to: { p: 3, m: 1 }, tell: "No, it goes from 0.71 to 0.95 of the speed of light. More momentum lengthens pc and E together, so their ratio stays below 1." },
  ],
};
const PUSH = 0.5; // MeV/c given by one push
/** Speed after k equal pushes from rest, as a share of the speed of light. */
export const afterPushes = (k: number, m: number): number => (k * PUSH) / Math.hypot(k * PUSH, m);
const pushes: Live = {
  id: "equal-pushes", entries: ["momentum-relativistic"], title: "Push it again and again", w: 360, h: 214, unit: "MeV/c", moves: false, keeps: true,
  caption: "A particle starts from rest and gets equal pushes along its way. Each push adds the same momentum, 0.5 MeV/c. The upper line shows its speed after each push (short marks). The lower line shows the speeds if momentum were only mass times velocity: they would soon pass the speed of light, c. The boxes count the pushes needed for the speed that you set.",
  controls: [
    { s: "u", name: "velocity to reach", unit: "c", min: 0, max: 0.99, step: 0.01, start: 0.8 },
    { s: "m", name: "mass of the particle", unit: "MeV/c²", min: 0.5, max: 2, step: 0.001, start: 1 },
  ],
  finds: { "momentum-relativistic": (v) => fast(v).p },
  draw(v, _t, kept) {
    const x = 16, k = 240, y = 52, y2 = 120, need = fast(v).p / PUSH;
    let s = small(x, 16, "speed after each push") + line(x, y, x + k, y, "pp-line") + small(x, 100, "if it were only mass × velocity") + line(x, y2, 356, y2, "pp-line");
    for (let i = 0; i <= need + 1e-9; i++) s += line(x + afterPushes(i, v.m) * k, y - 9, x + afterPushes(i, v.m) * k, y + 9, "pp-a");
    for (let i = 0; i <= need + 1e-9; i++) { const X = x + ((i * PUSH) / v.m) * k; if (X < 356) s += line(X, y2 - 9, X, y2 + 9, "pp-b"); }
    s += line(x + k, y - 20, x + k, y2 + 16, "pp-c pp-dash") + small(x + k, 30, "c", "middle", " pp-on") + dot(x + v.u * k, y, 6, "pp-a pp-full");
    const e = x + (need * PUSH * k) / v.m;
    s += e < 350 ? dot(e, y2, 6, "pp-b pp-full") : arrow(330, y2, 356, y2, "pp-b");
    s += small(x, y + 26, "0", "middle") + small(x + k / 2, y + 26, "0.5 c", "middle", " pp-on") + small(x, 164, `pushes needed: ${say(need)}`);
    const cell = (i: number, part: number): string => { const X = x + (i % 15) * 22, Y = 172 + Math.floor(i / 15) * 20; return `<rect x="${X}" y="${Y}" width="${n(18 * part)}" height="15" class="pp-a pp-full"/><rect x="${X}" y="${Y}" width="18" height="15" class="pp-line"/>`; };
    for (let i = 0; i < need; i++) s += cell(i, Math.min(1, need - i));
    if (kept) s += dot(x + kept.u * k, y, 9, "pp-kept");
    return s;
  },
  says(v) {
    if (!v.u) return "No push yet: at rest there is no momentum.";
    const one = afterPushes(1, v.m), need = fast(v).p / PUSH, next = afterPushes(need + 1, v.m) - v.u;
    if (need < 1 - 1e-9) return `Less than one push is needed. A whole push from rest gives ${say(one, "c", 2)}.`;
    return `The first push from rest gave ${say(one, "c", 2)} of speed. One more push now would add only ${say(next, "c", 2)}.`;
  },
  guesses: [
    { ask: "It takes some pushes to reach 0.6 of the speed of light. How many times as many for 0.9?", from: { u: 0.6, m: 1 }, to: { u: 0.9, m: 1 }, tell: "2.75 times as many for 1.5 times the speed. Each push still gives the same momentum, but less and less speed." },
    { ask: "Take twice the mass and the same speed. How many more pushes?", from: { u: 0.8, m: 1 }, to: { u: 0.8, m: 2 }, tell: "Twice as many. In mass the formula is as plain as the everyday one. Only the speed is different." },
  ],
};

// ---------- one event, two observers ----------
const tidy = (q: number): number => (Math.abs(q) < 1e-12 ? 0 : q);
/** Position in light-years and time in years for the first observer. */
export const first = ({ x_prime: x, t_prime: t, v }: Values): { x: number; t: number } => ({ x: gam(v) * tidy(x + v * t), t: gam(v) * tidy(t + v * x) });
const event = (l: Pick<Live, "id" | "title" | "finds" | "unit" | "guesses" | "says">): Live => ({
  ...l, entries: Object.keys(l.finds), beyond: ["lorentz-transformation-time"], w: 360, h: 240, moves: false, keeps: true,
  caption: "A map of place (across) and time (up). The dot is one event, such as a flash. Navy: the first observer, with straight axes. Brown and dashed: the second observer, who moves relative to the first and passes at zero; the slanted grid shows where this observer counts whole light-years and years. Dotted: light through the zero point. One light-year is as long as one year on the map.",
  controls: [
    { s: "v", name: "velocity of the second observer, for the first", unit: "c", min: -0.6, max: 0.6, step: 0.01, start: 0.5 },
    { s: "x_prime", name: "place of the event, for the second observer", unit: "ly", min: -3, max: 3, step: 0.1, start: 2 },
    { s: "t_prime", name: "time of the event, for the second observer", unit: "y", min: 0, max: 3, step: 0.1, start: 2 },
  ],
  draw(v, _t, kept) {
    const x0 = 180, y0 = 142, k = 22, at = (x: number, t: number): P => [x0 + x * k, y0 - t * k], from = (a: number, b: number): P => { const q = first({ ...v, x_prime: a, t_prime: b }); return at(q.x, q.t); };
    const seg = (a: P, b: P, cls: string): string => line(...a, ...b, cls), e = first(v), E = at(e.x, e.t);
    let g = "";
    for (let i = -9; i <= 9; i++) g += seg(from(i, -9), from(i, 14), "pp-b pp-faint pp-dots") + seg(from(-14, i), from(14, i), "pp-b pp-faint pp-dots");
    g += seg(from(0, -9), from(0, 14), "pp-b pp-dash") + seg(from(-14, 0), from(14, 0), "pp-b pp-dash") + seg(at(-9, -9), at(9, 9), "pp-c pp-dots") + seg(at(9, -9), at(-9, 9), "pp-c pp-dots");
    let s = clip("map", 0, 0, 360, 196, g) + arrow(6, y0, 354, y0, "pp-a", 9) + arrow(x0, 196, x0, 4, "pp-a", 9);
    for (let i = -6; i <= 6; i++) s += line(x0 + i * k, y0 - 3, x0 + i * k, y0 + 3, "pp-line") + (i > -3 ? line(x0 - 3, y0 - i * k, x0 + 3, y0 - i * k, "pp-line") : "");
    s += [-5, 5].map((q) => small(x0 + q * k, y0 + 18, say(q), "middle", " pp-on")).join("") + small(x0 - 8, y0 - 5 * k + 5, "5", "end", " pp-on") + text(350, y0 - 9, sym("x"), "end", "pp-on") + text(x0 + 10, 18, sym("t"), "start", "pp-on");
    s += seg(E, at(e.x, 0), "pp-a pp-dots") + seg(E, at(0, e.t), "pp-a pp-dots") + seg(E, from(v.x_prime, 0), "pp-b") + seg(E, from(0, v.t_prime), "pp-b");
    if (kept) { const q = first(kept); s += dot(...at(q.x, q.t), 7, "pp-kept"); }
    return s + dot(...E, 6, "pp-a pp-full") + line(0, 196, 360, 196, "pp-line") + small(8, 214, `first observer: place ${say(e.x, "ly")}, time ${say(e.t, "y")}`) + small(8, 232, `second observer: place ${say(v.x_prime, "ly")}, time ${say(v.t_prime, "y")}`);
  },
});
const eventPlace = event({
  id: "event-place", title: "Where did it happen?", unit: "ly", finds: { "lorentz-transformation-position": (v) => first(v).x },
  says(v) {
    const e = first(v), slow = v.x_prime + v.v * v.t_prime;
    if (!v.v) return "The two observers do not move relative to each other, so they agree about the place and the time.";
    if (!v.x_prime && !v.t_prime) return "This is the moment and the place where the two observers pass each other. Here all agree on zero.";
    return !e.x ? "For the first observer the event happens at the zero point: the second observer has moved by just as much as the event lies the other way." : `Without relativity the first observer would place it at ${say(slow, "ly")}. ${gam(v.v) < 1.005 ? "At this low speed relativity adds less than half a per cent to that." : `In fact that observer finds ${say(gam(v.v), "", 3)} times as much.`}`;
  },
  guesses: [
    { ask: "The second observer claps hands at their own zero point after 3 years by their own clock. At 0.6 of the speed of light, is that 1.8 light-years away for the first?", from: { v: 0, x_prime: 0, t_prime: 3 }, to: { v: 0.6, x_prime: 0, t_prime: 3 }, tell: "It is further, 2.25 light-years. For the first observer 3.75 years have passed, not 3, and 0.6 times 3.75 is 2.25." },
    { ask: "Now the event is on the other side: 1.8 light-years behind the second observer, after 3 years. Where is it for the first?", from: { v: 0.6, x_prime: 1.8, t_prime: 3 }, to: { v: 0.6, x_prime: -1.8, t_prime: 3 }, tell: "Exactly at the zero point. For the second observer the first has fallen 1.8 light-years behind in those 3 years, so the event happens where the first observer is." },
  ],
});
const eventTime = event({
  id: "event-time", title: "When did it happen?", unit: "y", finds: { "lorentz-transformation-time": (v) => first(v).t },
  says(v) {
    const e = first(v);
    if (!v.v) return "The two observers do not move relative to each other, so they agree about the time.";
    if (!v.t_prime) return v.x_prime ? `For the second observer this happens at the moment when the two pass each other. For the first it is ${say(Math.abs(e.t), "y")} ${e.t > 0 ? "after" : "before"} that.` : "This is the moment and the place where the two observers pass each other. Here all agree on zero.";
    if (Math.abs(e.t / v.t_prime - 1) < 0.01) return `Both observers find almost the same time, about ${say(v.t_prime, "y")}: the difference is less than one per cent.${Math.abs(v.v) > 0.25 ? " The slowing of clocks and the place of the event nearly cancel here." : ""}`;
    return `The second observer's clocks show ${say(v.t_prime, "y")}, those of the first ${say(e.t, "y")}. ${v.x_prime ? "Part of the difference comes from the place of the event, not only from the slowing of clocks." : "This is the plain slowing of a moving clock, because the event is at the second observer's own place."}`;
  },
  guesses: [
    { ask: "For the second observer something happens 3 light-years ahead at the very moment when the two meet. Is it at that moment for the first too?", from: { v: 0, x_prime: 3, t_prime: 0 }, to: { v: 0.6, x_prime: 3, t_prime: 0 }, tell: "No, for the first it happens 2.25 years later. What counts as the same moment depends on who is asked." },
    { ask: "And something 3 light-years behind the second observer, at that same moment?", from: { v: 0.6, x_prime: 3, t_prime: 0 }, to: { v: 0.6, x_prime: -3, t_prime: 0 }, tell: "For the first observer that happens 2.25 years before the two meet. So two events that are at one time for the second observer are 4.5 years apart for the first." },
  ],
});

/** Square of the interval in light-years squared, and the distance between the events. */
export const between = ({ Delta_x: x, Delta_y: y, Delta_z: z, Delta_t: t }: Values): { sq: number; d: number } => ({ sq: x * x + y * y + z * z - t * t, d: Math.hypot(x, y, z) });
const interval: Live = {
  id: "interval", entries: ["spacetime-interval"], title: "Can all agree on what came first?", w: 360, h: 240, unit: "ly^2", moves: true, keeps: false, still: 0,
  caption: "The small ring at zero is the first event, the larger one the second: across is its distance, up its delay, as we measure them. In the shaded part a signal no faster than light can link the two. Press Play: the brown dot shows where observers find the second event who move along the line between the places, at up to 0.6 of the speed of light. It stays on the brown curve, where the interval is the same. For far events it leaves the picture for a while.",
  controls: [
    { s: "Delta_x", name: "distance between the events", unit: "ly", min: -4, max: 4, step: 0.1, start: 1.5 },
    { s: "Delta_t", name: "time between the events", unit: "y", min: 0, max: 4, step: 0.1, start: 3 },
    { s: "Delta_y", name: "distance across, sideways", unit: "ly", min: 0, max: 2, step: 0.1, start: 0, more: true },
    { s: "Delta_z", name: "distance across, up or down", unit: "ly", min: 0, max: 2, step: 0.1, start: 0, more: true },
  ],
  finds: { "spacetime-interval": (v) => between(v).sq },
  draw(v, t) {
    const x0 = 180, y0 = 160, k = 30, { sq, d } = between(v), way = v.Delta_x < 0 ? -1 : 1, X = way * d, at = (a: number, b: number): P => [x0 + a * k, y0 - b * k], T = v.Delta_t;
    let g = area([at(0, 0), at(-8, 8), at(8, 8)]) + line(...at(-8, 8), ...at(8, -8), "pp-c pp-dots") + line(...at(8, 8), ...at(-8, -8), "pp-c pp-dots");
    const S = Math.sqrt(Math.abs(sq)), u = range(-3, 3, 80);
    if (S > 0.05) g += path(u.map((q) => (sq < 0 ? at(S * Math.sinh(q), S * Math.cosh(q)) : at(way * S * Math.cosh(q), S * Math.sinh(q)))), "pp-b pp-dash");
    const w = 0.6 * Math.sin(t * 0.9), f = gam(w), moved = at(f * (X - w * T), f * (T - w * X));
    if (Math.abs(w) > 0.01) g += dot(...moved, 6, "pp-b pp-full");
    let s = clip("cone", 0, 0, 360, 240, g) + arrow(6, y0, 354, y0, "pp-line", 8) + arrow(x0, 234, x0, 6, "pp-line", 8);
    s += [-4, -2, 2, 4].map((q) => line(x0 + q * k, y0 - 4, x0 + q * k, y0 + 4, "pp-line") + small(x0 + q * k, y0 + 19, say(q), "middle", " pp-on")).join("") + [2, 4].map((q) => line(x0 - 4, y0 - q * k, x0 + 4, y0 - q * k, "pp-line") + small(x0 - 8, y0 - q * k + 5, String(q), "end", " pp-on")).join("");
    s += small(352, y0 - 8, "light-years", "end", " pp-on") + small(x0 + 9, 16, "years later", "start", " pp-on") + small(x0 + 9, 234, "earlier", "start", " pp-on");
    return s + dot(x0, y0, 6, "pp-wheel") + dot(...at(X, T), 6, "pp-a pp-full");
  },
  says(v) {
    const { sq, d } = between(v), S = Math.sqrt(Math.abs(sq)), all = d * d + v.Delta_t ** 2;
    if (!all) return "The two events are one and the same, so the interval is zero.";
    if (Math.abs(sq) < 1e-9 * all) return "Only light can be present at both events. Every observer finds an interval of zero, and the same order.";
    if (sq < 0) return `All observers agree which event came first. A clock carried from one to the other at a steady speed counts ${say(S, "y")}.`;
    return `Nothing can be at both events, and observers disagree about which came first. For one of them both happen at the same moment, ${say(S, "ly")} apart.`;
  },
  handle: {
    at: (v) => [180 + (v.Delta_x < 0 ? -1 : 1) * between(v).d * 30, 160 - v.Delta_t * 30],
    drag: (x, y, v) => ({ ...v, Delta_t: (160 - y) / 30, Delta_x: Math.sign(x - 180) * Math.sqrt(Math.max(0, ((x - 180) / 30) ** 2 - v.Delta_y ** 2 - v.Delta_z ** 2)) }),
  },
  guesses: [
    { ask: "The second event is 2 years later. Move it from 1 to 4 light-years away. Do all observers still agree that it came second?", from: { Delta_x: 1, Delta_t: 2, Delta_y: 0, Delta_z: 0 }, to: { Delta_x: 4, Delta_t: 2, Delta_y: 0, Delta_z: 0 }, tell: "No. The square of the interval has changed its sign, from −3 to 12. Light cannot cover the distance in time, and for some observers this event now comes first." },
    { ask: "Two events, 3 light-years and 3 years apart. How large is the interval?", from: { Delta_x: 1.5, Delta_t: 3, Delta_y: 0, Delta_z: 0 }, to: { Delta_x: 3, Delta_t: 3, Delta_y: 0, Delta_z: 0 }, tell: "Zero, although the events are far apart. The time is taken away from the distance here, not added as in Pythagoras. Light goes from one event to the other." },
  ],
};

// ---------- light that changes its colour ----------
/** Wavelength received divided by the wavelength sent, when the source moves away at v. */
export const stretched = (v: number): number => Math.sqrt((1 + v) / (1 - v));
const band = (nm: number): string => (nm < 380 ? "ultraviolet" : nm > 750 ? "infrared" : "visible");
/** The scale of wavelengths (or of frequencies) with the visible part in colour, and marks for some of them. */
function spectrum(y: number, marks: [number, string, string, boolean][], thz = false): string {
  const x = (nm: number): number => 18 + nm * 0.216;
  let s = `<rect x="${n(x(0))}" y="${y}" width="324" height="18" class="pp-dark"/>`;
  for (let q = thz ? 400 : 380; q < (thz ? 789 : 750); q += 10) s += `<g color="${colour(thz ? C / (q + 5) / 1000 : q + 5)}"><rect x="${n(x(q))}" y="${y}" width="2.3" height="18" class="pp-light"/></g>`;
  s += [0, 500, 1000, 1500].map((q) => line(x(q), y + 18, x(q), y + 23, "pp-line") + small(q === 1500 ? 356 : x(q), y + 37, q === 1500 ? `1500 ${thz ? "THz" : "nm"}` : String(q), q === 1500 ? "end" : "middle")).join("");
  const all = marks.filter((m) => m[3]).map((m) => x(m[0])), tight = all.length > 1 && Math.abs(all[0] - all[1]) < 74; // names of marks that are close together lean away from each other
  for (const [nm, cls, name, up] of marks) s += up ? arrow(x(nm), y - 18, x(nm), y - 1, cls, 8) + (tight ? small(x(nm) + (x(nm) > Math.min(...all) ? -6 : 6), y - 22, name, x(nm) > Math.min(...all) ? "start" : "end", " pp-on") : small(x(nm), y - 22, name, x(nm) > 320 ? "end" : "middle", " pp-on")) : line(x(nm), y - 3, x(nm), y + 21, `${cls} pp-thick`);
  return s;
}
const shiftingLight = (l: Pick<Live, "id" | "entries" | "title" | "finds" | "unit" | "guesses" | "beyond">, sent: Live["controls"][number], nm: (v: Values) => number, thz = false): Live => ({
  ...l, w: 360, h: 230, moves: true, keeps: false, still: 0.4,
  caption: `Top: the source (star), its motion as we see it, and its light on the way to us with the ${thz ? "frequency" : "wavelength"} that we receive. Middle: the same light as it is for the source itself. Both waves are on one scale and are played about 500 million million times slower than real. Below: the ${thz ? "frequencies" : "wavelengths"}, with the visible ones in roughly their colours and the rest in black. The source moves straight towards us or straight away.`,
  controls: [{ s: "v", name: "speed at which the source and we move apart", unit: "c", min: -0.6, max: 0.6, step: 0.01, start: 0.2 }, sent],
  draw(v, t) {
    const L = nm(v), R = L * stretched(v.v), of = (q: number): number => (thz ? C / q / 1000 : q), is = (q: number): string => say(of(q), thz ? "THz" : "nm"), k = 0.1, x0 = 54, wave = (y: number, w: number, cls: string): string => path(range(x0, 306, 252).map((x): P => [x, y - 11 * Math.sin((TAU * (x - x0 - t * 60)) / (w * k))]), cls);
    const spike = range(0, TAU, 10).map((a, i): P => [34 + (i % 2 ? 5 : 12) * Math.cos(a), 40 + (i % 2 ? 5 : 12) * Math.sin(a)]);
    let s = area(spike, "pp-b pp-full") + wave(40, R, "pp-a") + small(332, 45, "we", "middle") + small(8, 16, `light on its way to us: ${is(R)}`);
    if (Math.abs(v.v) > 0.02) s += v.v > 0 ? arrow(20, 62, 20 - 10 * Math.min(1, v.v + 0.4), 62, "pp-b", 7) + small(26, 66, "moving away") : arrow(12, 62, 22, 62, "pp-b", 7) + small(26, 66, "coming closer");
    s += small(8, 88, `the same light, for the source: ${is(L)}`) + wave(108, L, "pp-b");
    return s + spectrum(172, [[of(L), "pp-b", "sent", Math.abs(of(R) - of(L)) >= 90], [of(R), "pp-a", "received", true]], thz);
  },
  says(v) {
    const D = stretched(v.v), R = nm(v) * D;
    if (!v.v) return "The source keeps its distance, so we receive the light as it was sent.";
    const end = `We receive ${thz ? `${say(C / R / 1000, "THz")}, which is ` : ""}${say(R, "nm")}: ${band(R)} light.`, g = gam(v.v);
    if (Math.abs(v.v) < 0.006) return `At this low speed the light changes by less than one per cent. ${end}`;
    if (thz) return `The motion alone would multiply the frequency by ${say(1 / (1 + v.v), "", 3)}. ${g < 1.005 ? "The slowing of the source's clock takes off less than half a per cent at this speed." : `The source's clock also runs slow for us, which multiplies it by ${say(1 / g, "", 3)}.`} ${end}`;
    return `The motion alone would make the waves ${say(1 + v.v, "", 3)} times as long. ${g < 1.005 ? "The slowing of the source's clock adds less than half a per cent at this speed." : `The source's clock also runs slow for us, which adds a factor of ${say(g, "", 3)}.`} ${end}`;
  },
});
const lightWave = shiftingLight({
  id: "light-shift", entries: ["relativistic-doppler"], title: "Let the star fly away", unit: "nm", beyond: ["relativistic-doppler"], finds: { "relativistic-doppler": (v) => v.lambda_s * stretched(v.v) },
  guesses: [
    { ask: "The star sends green light and flies away at 0.6 of the speed of light. Can we see it?", from: { v: 0, lambda_s: 500 }, to: { v: 0.6, lambda_s: 500 }, tell: "Not with the eye: the wavelength has doubled to 1000 nm, which is infrared." },
    { ask: "Now it comes towards us just as fast. What happens to the wavelength?", from: { v: 0.6, lambda_s: 500 }, to: { v: -0.6, lambda_s: 500 }, tell: "It is halved, to 250 nm. Away means twice as long and towards means half as long: for light the two factors are exactly opposite. For sound from a moving source they are not." },
  ],
}, { s: "lambda_s", name: "wavelength sent", unit: "nm", min: 400, max: 700, step: 5, start: 500 }, (v) => v.lambda_s);
const lightFrequency = shiftingLight({
  id: "light-shift-frequency", entries: ["relativistic-doppler-frequency"], title: "Change the colour by moving", unit: "THz", beyond: ["relativistic-doppler-frequency"], finds: { "relativistic-doppler-frequency": (v) => v.f_s / stretched(v.v) },
  guesses: [
    { ask: "A red source comes towards us. What does its light look like at a quarter of the speed of light?", from: { v: 0, f_s: 460 }, to: { v: -0.25, f_s: 460 }, tell: "Its frequency rises from 460 to 594 THz. That is a wavelength of 505 nm, which looks green." },
    { ask: "Can a speed make the frequency twice as high?", from: { v: -0.25, f_s: 460 }, to: { v: -0.6, f_s: 460 }, tell: "Yes: at 0.6 of the speed of light towards us it is exactly twice as high, 920 THz, and beyond what the eye can see." },
  ],
}, { s: "f_s", name: "frequency sent", unit: "THz", min: 430, max: 750, step: 5, start: 600 }, (v) => C / v.f_s / 1000, true);

// ---------- clocks near a mass ----------
/** How fast a clock held at r (km) runs, compared with one far away, near a mass in Suns. */
export const pace = ({ M, r }: Values): number => Math.sqrt(1 - (2 * km(M)) / r);
const clockFace = (x: number, y: number, r: number, turns: number, cls: string): string => dot(x, y, r, "pp-wheel") + range(0, 11, 11).map((i) => line(x + 0.78 * r * Math.sin((i * TAU) / 12), y - 0.78 * r * Math.cos((i * TAU) / 12), x + 0.95 * r * Math.sin((i * TAU) / 12), y - 0.95 * r * Math.cos((i * TAU) / 12), "pp-line")).join("") + line(x, y, x + 0.7 * r * Math.sin(turns * TAU), y - 0.7 * r * Math.cos(turns * TAU), cls);
const deep: Live = {
  id: "deep-clocks", entries: ["gravitational-time-dilation"], title: "Lower a clock towards a black hole", w: 360, h: 240, unit: "min", moves: true, keeps: true, still: 2.6,
  caption: "Black: the inside of the event horizon of a black hole that does not turn. The brown clock is held still at the brown dot, at the radius r, on the scale shown. The navy clock is very far away, much further than drawn. The clocks are drawn far too large. Their hands start together and go round once an hour, played 900 times faster. The bars show what each clock counts.",
  controls: [
    { s: "r", name: "radius at which the clock is held", unit: "km", min: 35, max: 200, step: 1, start: 60 },
    { s: "M", name: "mass of the black hole", unit: "Msun", min: 1, max: 10, step: 0.1, start: 10 },
    { s: "Delta_t", name: "time on the clock far away", unit: "min", min: 10, max: 60, step: 1, start: 60, more: true },
  ],
  finds: { "gravitational-time-dilation": (v) => pace(v) * v.Delta_t },
  draw(v, t, kept) {
    const x = 40, y = 84, k = 1.08, X = x + v.r * k, f = pace(v), turns = t / 4;
    let s = dot(x, y, 2 * km(v.M) * k, "pp-dark") + dot(x, y, 1.5, "pp-line") + line(x, y + 58, X, y + 58, "pp-line") + line(X, y + 53, X, y + 63, "pp-line") + line(x, y + 53, x, y + 63, "pp-line") + text((x + X) / 2, y + 53, sym("r"), "middle", "pp-on") + line(X, 55, X, y + 53, "pp-thin pp-dots");
    if (kept) s += dot(x + kept.r * k, y, 8, "pp-kept");
    s += dot(X, y, 4, "pp-b pp-full") + clockFace(X, 39, 16, turns * f, "pp-b pp-thick") + clockFace(322, 39, 16, turns, "pp-a pp-thick") + small(322, 75, "far away", "middle") + small(X + 7, y + 27, "held here", "start", " pp-on");
    s += small(8, 14, "scale") + line(48, 10, 48 + 50 * k, 10, "pp-line") + line(48, 6, 48, 14, "pp-line") + line(48 + 50 * k, 6, 48 + 50 * k, 14, "pp-line") + small(54 + 50 * k, 14, "50 km") + line(286, 20, 294, 68, "pp-thin") + line(281, 20, 289, 68, "pp-thin");
    const K = 215 / 60, row = (Y: number, q: number, cls: string, name: string): string => small(8, Y + 12, name) + bar(74, Y, q * K, 14, `${cls} pp-full`, say(q, "min"));
    s += small(8, 176, "each clock counts") + row(186, v.Delta_t, "pp-a", "far away") + row(212, f * v.Delta_t, "pp-b", "held here");
    return s + (kept ? line(74 + pace(kept) * kept.Delta_t * K, 209, 74 + pace(kept) * kept.Delta_t * K, 229, "pp-kept") : "");
  },
  says(v) {
    const f = pace(v);
    return `The held clock falls ${say((1 - f) * v.Delta_t, "min", 2)} behind in ${say(v.Delta_t, "min")} of the far one. Beside it nothing seems slow: everything there runs at the same rate. The event horizon is at ${say(2 * km(v.M), "km")}.`;
  },
  guesses: [
    { ask: "Lower the clock from 60 to 35 km. Does it only slow down a little more?", from: { r: 60, M: 10, Delta_t: 60 }, to: { r: 35, M: 10, Delta_t: 60 }, tell: "No: it now counts 24 minutes instead of 43 while the far one counts 60. Near the event horizon, here at 29.5 km, the rate drops steeply towards zero." },
    { ask: "Double the radius and the mass together. What happens to the clock?", from: { r: 50, M: 5, Delta_t: 60 }, to: { r: 100, M: 10, Delta_t: 60 }, tell: "Nothing: only the mass divided by the radius counts. This is why a clock near a small, dense body can lag as much as one near a huge body." },
  ],
};
/** Gravitational redshift of a star of M Suns and radius R km. */
export const climb = ({ M, R }: Values): number => 1 / Math.sqrt(1 - (2 * km(M)) / R) - 1;
const squeeze: Live = {
  id: "squeeze-star", entries: ["gravitational-redshift-star"], title: "Squeeze a star and watch its light", w: 360, h: 236, unit: "", moves: true, keeps: true, still: 0.5,
  caption: "A star, to scale, and light that climbs away from it to the right. The wave grows longer on the way, as measured by observers at rest beside it. The length of the waves is not on the scale of the star, and they are slowed down enormously. Below: the wavelengths of light, here with green light of 500 nm at the surface, and what arrives very far away. The star does not turn and does not move towards us or away.",
  controls: [
    { s: "R", name: "radius of the star", unit: "km", min: 8, max: 20, step: 0.1, start: 12 },
    { s: "M", name: "mass of the star", unit: "Msun", min: 1, max: 2, step: 0.01, start: 1.4 },
  ],
  finds: { "gravitational-redshift-star": climb },
  draw(v, t, kept) {
    const x = 70, y = 74, k = 3, rs = 2 * km(v.M), z = climb(v), pts: P[] = [], far = (356 - x) / k;
    let ph = -t * 6;
    const d = 0.25;
    for (let q = v.R; q <= far; q += d) { pts.push([x + q * k, y - 13 * Math.sin(ph)]); ph += (TAU * d * k) / (13 * Math.sqrt((1 - rs / q) / (1 - rs / v.R))); }
    let s = dot(x, y, v.R * k, "pp-block") + (kept ? dot(x, y, kept.R * k, "pp-kept") : "") + dot(x, y, 2.5, "pp-line pp-full") + line(x, y, x, y - v.R * k, "pp-line") + text(x + 6, y - (v.R * k) / 2 + 5, sym("R"), "start") + path(pts, "pp-a");
    s += line(250, 128, 250 + 20 * k, 128, "pp-line") + line(250, 124, 250, 132, "pp-line") + line(250 + 20 * k, 124, 250 + 20 * k, 132, "pp-line") + small(244, 133, "20 km", "end");
    return s + spectrum(184, z < 0.18 ? [[500, "pp-line", "", false], [500 * (1 + z), "pp-a", "arrives", true]] : [[500, "pp-line", "at the star", true], [500 * (1 + z), "pp-a", "arrives", true]]);
  },
  says(v) {
    const z = climb(v), L = 500 * (1 + z);
    return `Every wavelength arrives ${say(1 + z, "", 3)} times as long. The green light of 500 nm arrives as ${say(L, "nm")}${band(L) === "visible" ? "" : ", which is infrared"}. An observer far away also sees everything at the surface happen that much more slowly.`;
  },
  guesses: [
    { ask: "Double the mass of the star at the same size. Does the redshift double?", from: { M: 1, R: 10 }, to: { M: 2, R: 10 }, tell: "It grows 2.9 times, from 0.19 to 0.56. Where gravity is weak it would almost exactly double. But this star is not even twice as large as a black hole of its mass." },
    { ask: "Give the star twice the mass and also twice the radius. What happens to its light?", from: { M: 1, R: 10 }, to: { M: 2, R: 20 }, tell: "No change. The light only tells the mass divided by the radius, not each of them." },
  ],
};
/** Time on the clock of a body that falls from rest far away, between two radii in astronomical units, near M Suns: in minutes. */
export const fallTime = ({ M, r_0, r }: Values): number => ((2 / 3) * ((r_0 * AU) ** 1.5 - (r * AU) ** 1.5)) / Math.sqrt(2 * G * M * SUN) / 60;
const AU = 149597870700, au = (M: number): number => (2 * km(M) * 1000) / AU;
const plunge: Live = {
  id: "fall-in", entries: ["infall-time-from-infinity"], title: "Fall into a giant black hole", w: 360, h: 226, unit: "min", moves: true, keeps: false, still: 1.4,
  caption: "A probe falls straight towards a black hole that does not turn. It was at rest very far away, and the engine is off. The dots mark every half minute on its own clock, from the first radius on; the bar below counts that time. Dashed circle: the event horizon. All lengths are to scale. Played 100 times faster than the probe's clock.",
  controls: [
    { s: "r_0", name: "radius where the count starts", unit: "au", min: 0.2, max: 0.6, step: 0.01, start: 0.5 },
    { s: "r", name: "radius where the count ends", unit: "au", min: 0, max: 0.2, step: 0.01, start: 0 },
    { s: "M", name: "mass of the black hole", unit: "Msun", min: 2e6, max: 8e6, step: 1e5, start: 4e6 },
  ],
  finds: { "infall-time-from-infinity": fallTime },
  draw(v, t) {
    const x = 82, y = 88, k = 440, T = fallTime(v), full = fallTime({ ...v, r: 0 }), at = (q: number): number => v.r_0 * Math.max(0, 1 - q / full) ** (2 / 3), now = Math.min(T, (t * 100) / 60 % (T + 1.5)), K = 20;
    let s = dot(x, y, au(v.M) * k, "pp-area") + dot(x, y, au(v.M) * k, "pp-c pp-dash") + line(x + v.r * k, y, x + v.r_0 * k, y, "pp-thin") + dot(x, y, 3, "pp-line pp-full");
    for (let q = 0; q <= T + 1e-9; q += 0.5) s += dot(x + at(q) * k, y, 3, "pp-a pp-full");
    s += line(x + v.r * k, y - 14, x + v.r * k, y + 14, "pp-line") + line(x + v.r_0 * k, y - 14, x + v.r_0 * k, y + 14, "pp-line") + text(x + v.r_0 * k, y - 20, sym("r", "0"), "middle", "pp-on") + text(x + v.r * k, y + 30, sym("r"), "middle", "pp-on") + dot(x + at(now) * k, y, 7, "pp-b pp-full") + small(8, 14, "event horizon (dashed)");
    s += line(270, 150, 270 + 0.1 * k, 150, "pp-line") + line(270, 146, 270, 154, "pp-line") + line(270 + 0.1 * k, 146, 270 + 0.1 * k, 154, "pp-line") + small(264, 155, "0.1 au", "end");
    return s + small(8, 184, "time on the probe's clock") + `<rect x="8" y="191" width="${n(now * K)}" height="12" class="pp-b pp-full"/><rect x="8" y="191" width="${n(T * K)}" height="12" class="pp-line"/>` + [0, 5, 10].map((q) => line(8 + q * K, 206, 8 + q * K, 211, "pp-line") + small(8 + q * K, 224, q ? (q === 10 ? "10 min" : "5") : "0", q ? "middle" : "start")).join("");
  },
  says(v) {
    const h = au(v.M), rest = fallTime({ M: v.M, r_0: h, r: 0 }) * 60;
    return `${v.r < h - 1e-9 ? "It crosses the event horizon on the way, and its own clock runs on there as usual." : "The count ends outside the event horizon."} From the horizon to the centre is only ${say(rest, "s", 2)} on that clock.`;
  },
  guesses: [
    { ask: "Start twice as far out. Does the fall to the centre take twice as long?", from: { r_0: 0.25, r: 0, M: 4e6 }, to: { r_0: 0.5, r: 0, M: 4e6 }, tell: "It takes 2.8 times as long. The way is twice as long, and further out the probe is also slower." },
    { ask: "Fall towards four times the mass. How much sooner is it at the centre?", from: { r_0: 0.5, r: 0, M: 2e6 }, to: { r_0: 0.5, r: 0, M: 8e6 }, tell: "In half the time. The time goes with one over the root of the mass, as it would in Newton's theory." },
  ],
};

// ---------- black holes seen from above ----------
/** The way of a ray of light past a black hole of m = GM/c², aimed b beside its centre from very far away on the left: exact, step by step in the angle. */
export function ray(m: number, b: number, far = 400): { pts: P[]; caught: boolean } {
  let u = 0, w = 1 / b;
  const pts: P[] = [], h = 0.01, f = (q: number): number => 3 * m * q * q - q;
  for (let a = h; a < 25; a += h) {
    const w1 = w + (h / 2) * f(u), u1 = u + (h / 2) * w, w2 = w + (h / 2) * f(u1), u2 = u + (h / 2) * w1, w3 = w + h * f(u2), u3 = u + h * w2;
    [u, w] = [u + (h / 6) * (w + 2 * w1 + 2 * w2 + w3), w + (h / 6) * (f(u) + 2 * f(u1) + 2 * f(u2) + f(u3))];
    if (u <= 0) break;
    if (1 / u < far) pts.push([-Math.cos(a) / u, Math.sin(a) / u]);
    if (u >= 1 / (2 * m)) return { pts, caught: true };
  }
  return { pts, caught: false };
}
export const lightCircle = (M: number): number => 3 * km(M);
export const aim = (M: number): number => 3 * Math.sqrt(3) * km(M);
const AIMS = [10, 30, 50, 70, 90];
const rays: Live = {
  id: "light-rays", entries: ["photon-sphere-radius", "critical-impact-parameter"], title: "Shine light at a black hole", w: 360, h: 240, unit: "km", moves: false, keeps: false,
  caption: "Parallel rays come from very far away on the left, aimed 10, 30, 50, 70 and 90 km beside the centre. Their paths are worked out step by step. Black: the inside of the event horizon. Navy rays get away, brown dashed ones fall in. Green circle, r_ph: here light could go round and round, but the least push would send it in or out. The marks on the left show the critical distance b_c: rays aimed closer than that are lost. The black hole does not turn.",
  controls: [{ s: "M", name: "mass of the black hole", unit: "Msun", min: 1, max: 11, step: 0.1, start: 6 }],
  finds: { "photon-sphere-radius": (v) => lightCircle(v.M), "critical-impact-parameter": (v) => aim(v.M) },
  draw(v) {
    const x = 200, y = 120, k = 1.1, m = km(v.M), b = aim(v.M) * k;
    let s = "";
    for (const q of AIMS) { const { pts, caught } = ray(m, q); for (const w of [1, -1]) s += path(pts.filter((_, i) => i % 3 === 0 || i === pts.length - 1).map(([p, r]): P => [x + p * k, y - w * r * k]), caught ? "pp-b pp-dash" : "pp-front"); }
    s = clip("rays", 0, 0, 360, 240, s) + dot(x, y, 2 * m * k, "pp-dark") + dot(x, y, lightCircle(v.M) * k, "pp-c") + text(x + lightCircle(v.M) * k * 0.72 + 8, y - lightCircle(v.M) * k * 0.72 - 4, sym("r", "ph"), "start", "pp-on");
    s += line(12, y - b, 12, y + b, "pp-line") + [-1, 1].map((q) => line(6, y + q * b, 40, y + q * b, "pp-line")).join("") + line(8, y, 16, y, "pp-line");
    s += b > 16 ? text(18, y - b / 2 + 5, sym("b", "c"), "start", "pp-on") : text(18, y - b - 6, sym("b", "c"), "start", "pp-on");
    return s + line(290, 228, 290 + 50 * k, 228, "pp-line") + line(290, 224, 290, 232, "pp-line") + line(290 + 50 * k, 224, 290 + 50 * k, 232, "pp-line") + small(284, 233, "50 km", "end", " pp-on");
  },
  says(v) {
    const lost = AIMS.filter((q) => q < aim(v.M)).length;
    return `${lost === AIMS.length ? "All the rays drawn" : lost ? `Of the ten rays, ${2 * lost}` : "None of the rays drawn"} fall${lost ? "" : "s"} in. The event horizon is at ${say(2 * km(v.M), "km")}, but light is lost up to ${say(aim(v.M), "km")} beside the centre, 2.6 times as far.`;
  },
  guesses: [
    { ask: "A ray is aimed 50 km beside the centre of a hole whose event horizon has a radius of 30 km. Does it get past?", from: { M: 3 }, to: { M: 10.2 }, tell: "No, it falls in. Gravity bends rays towards the hole, so it catches everything aimed closer than 78 km, far outside its own edge." },
    { ask: "Double the mass. The critical distance doubles. How much more light does the hole catch from an even beam?", from: { M: 5 }, to: { M: 10 }, tell: "Four times as much. The beam is as wide as it is high, so the area it loses grows with the square of the critical distance." },
  ],
};
/** Radius in kilometres and rounds a second of the innermost stable circular orbit, for a mass in Suns. */
export const innermost = (M: number): { r: number; f: number } => ({ r: 6 * km(M), f: C / (6 * Math.sqrt(6) * km(M) * 1000) / TAU });
const lastOrbit: Live = {
  id: "last-orbit", entries: ["innermost-stable-circular-orbit", "isco-angular-velocity"], title: "Go round on the last safe circle", w: 360, h: 236, moves: true, keeps: true, still: 0.35,
  caption: "Seen from above: the event horizon (black) and the innermost circle on which a small body can go round without falling in after a slight push. The thick green piece is the way it covers in a thousandth of a second of a clock far away. Played 500 times slower than such a clock. The black hole does not turn.",
  controls: [{ s: "M", name: "mass of the black hole", unit: "Msun", min: 5, max: 30, step: 0.5, start: 15 }],
  finds: { "innermost-stable-circular-orbit": (v) => innermost(v.M).r * 1000, "isco-angular-velocity": (v) => innermost(v.M).f * TAU },
  draw(v, t, kept) {
    const x = 118, y = 118, k = 0.4, { r, f } = innermost(v.M), a = (t / 500) * f * TAU, R = r * k, q = f * 0.001 * TAU;
    let s = dot(x, y, 2 * km(v.M) * k, "pp-dark") + dot(x, y, R, "pp-line");
    if (kept) s += dot(x, y, innermost(kept.M).r * k, "pp-kept");
    s += arc(x, y, R, a, a + q, "pp-c pp-thick") + dot(x + R * Math.cos(a), y - R * Math.sin(a), 6, "pp-b pp-full");
    s += small(238, 40, "rounds a second") + text(238, 62, say(f), "start") + small(238, 100, "way in 0.001 s") + text(238, 122, say(f * 0.001 * TAU * r, "km"), "start");
    return s + line(238, 190, 238 + 100 * k, 190, "pp-line") + line(238, 186, 238, 194, "pp-line") + line(278, 186, 278, 194, "pp-line") + small(286, 195, "100 km");
  },
  says(v) {
    const { r, f } = innermost(v.M);
    return `One round is ${say(TAU * r, "km")} long and takes ${say(1000 / f, "ms", 3)} on a clock far away. Closer in than this circle, a slight push can be enough to make the body spiral in.`;
  },
  guesses: [
    { ask: "Double the mass of the black hole. Does the body go round faster?", from: { M: 10 }, to: { M: 20 }, tell: "It makes half as many rounds a second, 110 instead of 220. The circle is twice as long, and the body goes along it just as fast as before, by a clock far away." },
    { ask: "Take a third of the mass. How does the body's speed along the circle change, by a clock far away?", from: { M: 15 }, to: { M: 5 }, tell: "It does not: 122 km in each thousandth of a second, 41% of the speed of light, for any mass. The circle is a third as long and is run through three times as often." },
  ],
};
/** Radii in units of GM/c² for a black hole with spin a: the horizon, and the circles of light and of the last bound orbit (a negative a: against the spin). */
export const kerr = { horizon: (a: number): number => 1 + Math.sqrt(1 - a * a), light: (a: number): number => 4 * Math.cos(Math.acos(-a) / 3) ** 2, bound: (a: number): number => 2 - a + 2 * Math.sqrt(1 - a) };
const spin: Live = {
  id: "spin-circles", entries: ["kerr-horizon-radius", "kerr-photon-orbit", "marginally-bound-orbit"], title: "Give the black hole a spin", w: 360, h: 240, unit: "km", moves: false, keeps: true,
  caption: "The plane of the equator, seen from above; the black hole turns anticlockwise. Upper half: circles for light and for bodies that go round with the spin. Lower half: against the spin. Navy: the circle of light, r_ph. Brown and dashed: r_mb, the smallest circle for a body that is still bound to the hole. Black: the inside of the event horizon. All lengths are the radii of the formulas, on one scale. In the formulas an orbit against the spin has a negative spin parameter.",
  controls: [
    { s: "a_star", name: "spin parameter", unit: "", min: 0, max: 1, step: 0.01, start: 0.6 },
    { s: "M", name: "mass of the black hole", unit: "Msun", min: 5, max: 15, step: 0.5, start: 14 },
  ],
  finds: { "kerr-horizon-radius": (v) => km(v.M) * kerr.horizon(v.a_star), "kerr-photon-orbit": (v) => km(v.M) * kerr.light(v.a_star), "marginally-bound-orbit": (v) => km(v.M) * kerr.bound(v.a_star) },
  draw(v, _t, kept) {
    const x = 180, y = 116, k = 0.82, m = km(v.M) * k, a = v.a_star, half = (r: number, up: boolean, cls: string): string => arc(x, y, r, up ? 0 : Math.PI, up ? Math.PI : TAU, cls);
    let s = line(20, y, 340, y, "pp-thin") + dot(x, y, m * kerr.horizon(a), "pp-dark");
    if (kept) { const q = km(kept.M) * k; s += half(q * kerr.light(kept.a_star), true, "pp-kept") + half(q * kerr.light(-kept.a_star), false, "pp-kept"); }
    for (const up of [true, false]) {
      const b = up ? a : -a, w = up ? -1 : 1, tag = (r: number, side: number, i: string): string => text(x + side * (r + 13) * 0.6, y + w * (r + 13) * 0.8 + 5, sym("r", i), "middle", "pp-on");
      s += half(m * kerr.light(b), up, "pp-a") + half(m * kerr.bound(b), up, "pp-b pp-dash") + tag(m * kerr.bound(b), 1, "mb") + tag(m * kerr.light(b), -1, "ph");
    }
    if (a > 0) s += arc(x, y, 15, 0.3, 0.3 + 4 * a, "pp-thin") + arrow(x + 15 * Math.cos(0.1 + 4 * a), y - 15 * Math.sin(0.1 + 4 * a), x + 15 * Math.cos(0.45 + 4 * a), y - 15 * Math.sin(0.45 + 4 * a), "pp-thin", 7);
    s += small(8, 16, "with the spin") + small(8, 232, "against the spin");
    return s + line(300, 226, 300 + 50 * k, 226, "pp-line") + line(300, 222, 300, 230, "pp-line") + line(300 + 50 * k, 222, 300 + 50 * k, 230, "pp-line") + small(294, 231, "50 km", "end", " pp-on");
  },
  says(v) {
    const m = km(v.M), a = v.a_star;
    if (!a) return "Without spin it makes no difference which way round the light goes: both halves are the same.";
    if (a < 0.01) return `With so little spin, light circles at almost the same radius both ways round, about ${say(m * 3, "km")}.`;
    return `With the spin, light can circle at ${say(m * kerr.light(a), "km")}; against it no closer than ${say(m * kerr.light(-a), "km")}. ${a === 1 ? "At this limit the horizon and both circles that run with the spin have the same radius in these formulas." : "The turning hole drags everything near it round with it."}`;
  },
  guesses: [
    { ask: "Let the hole spin almost at the limit, at 0.95. Do the circles shrink on both sides?", from: { a_star: 0, M: 14 }, to: { a_star: 0.95, M: 14 }, tell: "No. The circles that run with the spin shrink, that of light to less than half its size. Those that run against it grow, that of light by almost a third." },
    { ask: "Does the event horizon itself change much, from no spin to half the limit?", from: { a_star: 0, M: 14 }, to: { a_star: 0.5, M: 14 }, tell: "Only by 7%. The spin enters as its square under a root. At the limit itself the radius would be half that of a hole without spin." },
  ],
};
/** Share of the mass that the spin cannot give up, and area of the horizon in square kilometres. */
export const kept = (a: number): number => Math.sqrt((1 + Math.sqrt(1 - a * a)) / 2);
export const skin = ({ M, a_star }: Values): number => 16 * Math.PI * (km(M) * kept(a_star)) ** 2;
const spinning = (l: Pick<Live, "id" | "title" | "finds" | "unit" | "guesses">): Live => ({
  ...l, entries: Object.keys(l.finds), w: 360, h: 226, moves: false, keeps: false,
  caption: "Top: the mass of the black hole. The navy part is its irreducible mass. The brown part belongs to the spin, and at best this much could be taken out of the hole. Below: a flat disc with the same area as the event horizon, and dotted the disc for a hole of the same mass without spin. A square of 100 km by 100 km gives the scale. Hawking radiation is left out.",
  controls: [
    { s: "a_star", name: "spin parameter", unit: "", min: 0, max: 1, step: 0.01, start: 0.8 },
    { s: "M", name: "mass of the black hole", unit: "Msun", min: 5, max: 20, step: 0.5, start: 16 },
  ],
  draw(v) {
    const q = kept(v.a_star), x = 14, k = 15, R = (a: number): number => Math.sqrt(skin({ ...v, a_star: a }) / Math.PI) * 0.6, cx = 110, cy = 150;
    let s = small(x, 16, "mass, in Suns") + `<rect x="${x}" y="26" width="${n(v.M * q * k)}" height="22" class="pp-a pp-full"/><rect x="${n(x + v.M * q * k)}" y="26" width="${n(v.M * (1 - q) * k)}" height="22" class="pp-b pp-full"/>`;
    s += [0, 5, 10, 15, 20].map((i) => line(x + i * k, 52, x + i * k, 57, "pp-line") + small(x + i * k, 71, String(i), "middle")).join("");
    s += dot(cx, cy, R(v.a_star), "pp-area") + dot(cx, cy, R(v.a_star), "pp-a") + dot(cx, cy, R(0), "pp-kept");
    return s + small(210, 104, "irreducible mass:") + text(210, 122, say(v.M * q, "Msun"), "start") + small(210, 148, `held by the spin: ${say((1 - q) * 100, "", 2)}%`) + box(210, 162, 60, 60, "pp-line") + small(278, 197, "100 km");
  },
  says(v) {
    const q = kept(v.a_star), A = q * q;
    if (!v.a_star) return "Without spin nothing can be taken out: all of the mass is irreducible.";
    return `The spin holds ${say(v.M * (1 - q), "Msun", 2)} of the mass, and it makes the horizon ${say((1 - A) * 100, "", 2)}% smaller in area than that of a hole of the same mass without spin.`;
  },
});
const HALFWAY = { ask: "Spin the hole at half the limit. How much of its mass belongs to the spin?", from: { a_star: 0, M: 16 }, to: { a_star: 0.5, M: 16 }, tell: "Only 3.4%. Most of the gain comes close to the limit: at the limit itself it is 29%." };
const spinMass = spinning({ id: "spin-energy", title: "How much can be taken out of a black hole?", unit: "Msun", finds: { "irreducible-mass": (v) => v.M * kept(v.a_star) }, guesses: [
  HALFWAY, { ask: "Go to the limit of the spin. Could all the mass be taken out now?", from: { a_star: 0.5, M: 16 }, to: { a_star: 1, M: 16 }, tell: "No, at most 29% of it. The irreducible mass, 71% of the whole, can never shrink here, because it goes with the area of the horizon." },
] });
const spinArea = spinning({ id: "horizon-area", title: "How large is the horizon?", unit: "km^2", finds: { "black-hole-area": skin }, guesses: [
  { ask: "Double the mass at the same spin. How much larger is the area of the horizon?", from: { a_star: 0.8, M: 8 }, to: { a_star: 0.8, M: 16 }, tell: "Four times as large, because the mass counts as its square. Its radius has only doubled." },
  { ask: "Same mass, but at the limit of the spin instead of no spin. What happens to the area?", from: { a_star: 0, M: 16 }, to: { a_star: 1, M: 16 }, tell: "It is halved. The mass is the same, but 29% of it now belongs to the spin." },
] });

// ---------- light and orbits near a mass ----------
/** Bending in seconds of arc for a mass in Suns, passed at D solar radii. */
export const bend = ({ M, D }: Values): number => ((4 * km(M)) / (D * 695700) / DEG) * 3600;
const BIG = 15000;
const bent: Live = {
  id: "bent-light", entries: ["light-deflection"], title: "Move the Sun next to a star", w: 360, h: 220, unit: "arcsec", moves: false, keeps: true,
  caption: "Light from a star, very far away on the right, passes a heavy ball and reaches us on the left. We look back along the way the light arrives (dashed), so the star seems to stand further from the ball than it is. The angle is drawn 15 000 times too large, and as if the light turned at one point. The ball is as large as the Sun, on the same scale as the distance D.",
  controls: [
    { s: "D", name: "smallest distance of the ray from the centre", unit: "Rsun", min: 1, max: 5, step: 0.1, start: 1.5 },
    { s: "M", name: "mass of the ball", unit: "Msun", min: 0.5, max: 2, step: 0.1, start: 1 },
  ],
  finds: { "light-deflection": bend },
  draw(v, _t, kept) {
    const x = 170, y = 196, k = 20, way = (q: Values, cls: string, dash: string): string => { const Y = y - q.D * k, a = (bend(q) / 3600) * DEG * BIG, T = Math.tan(a); return line(x, Y, 0, Y + x * T, cls) + line(x, Y, 356, Y - 186 * T, dash); };
    const Y = y - v.D * k;
    let s = kept ? way(kept, "pp-kept", "pp-kept") : "";
    s += dot(x, y, k, "pp-block") + line(x, y, x, Y, "pp-line") + text(x + 7, Y + (v.D * k) / 2 - (v.D < 2.2 ? 4 : 0), sym("D"), "start", "pp-on");
    s += line(x, Y, 356, Y, "pp-a pp-thick") + arrow(300, Y, 288, Y, "pp-a", 11) + way(v, "pp-a pp-thick", "pp-b pp-dash");
    return clip("bent", 0, 0, 360, 220, s) + small(8, 16, "we are far to the left") + small(352, Y + 18, "true direction", "end", " pp-on") + small(352, Math.max(16, Y - 186 * Math.tan((bend(v) / 3600) * DEG * BIG) - 9), "where we see the star", "end", " pp-on");
  },
  says(v) {
    return `The star seems shifted by ${say(bend(v), "arcsec", 3)}, away from the ball. ${v.D <= 1.0001 ? "The ray grazes the edge of a ball as large as the Sun, so for such a ball this is as much as it gets." : "All colours of light are bent by the same angle."}`;
  },
  guesses: [
    { ask: "Let the light pass at twice the distance from the centre. Is it bent a quarter as much, as the pull of gravity would suggest?", from: { D: 1, M: 1 }, to: { D: 2, M: 1 }, tell: "It is bent half as much. The pull is a quarter as strong, but the light is near the ball for twice as long a way." },
    { ask: "Double the mass at the same distance. What happens to the angle?", from: { D: 2, M: 1 }, to: { D: 2, M: 2 }, tell: "It doubles. The angle goes with the mass, as long as it is small." },
  ],
};
/** Direction of the source, from the direction of one image and the radius of the ring; and the other image. */
export const behind = ({ theta, theta_E }: Values): number => theta - theta_E ** 2 / theta;
export const other = ({ theta, theta_E }: Values): number => -(theta_E ** 2) / theta;
const SOURCE = 0.3; // radius of the source in seconds of arc
const lensing: Live = {
  id: "lens-image", entries: ["point-lens-equation"], title: "One source, two images, or a ring", w: 360, h: 236, unit: "arcsec", moves: false, keeps: false,
  caption: "What we see on the sky: a dark, heavy body in the middle (dot) bends the light of a round source behind it. Dashed: where the source would be without the bending. Shaded: its two images. Dotted: the Einstein ring. Move the main image to find out where the source must be. The shapes follow from the same equation, used for every point of the edge of the source.",
  controls: [
    { s: "theta", name: "angle from the body to the main image", unit: "arcsec", min: 2, max: 4, step: 0.05, start: 2.6 },
    { s: "theta_E", name: "radius of the Einstein ring", unit: "arcsec", min: 0.5, max: 2, step: 0.05, start: 2 },
  ],
  finds: { "point-lens-equation": behind },
  draw(v) {
    const x = 160, y = 116, k = 40, b = behind(v), e = v.theta_E, size = SOURCE, edge = range(0, TAU, 180).map((w): P => [b + size * Math.cos(w), size * Math.sin(w)]);
    const image = (way: number): P[] => edge.map(([p, q]) => { const B = Math.hypot(p, q), r = (B + way * Math.sqrt(B * B + 4 * e * e)) / 2; return [x + (r * p) / Math.max(B, 1e-9) * k, y - (r * q) / Math.max(B, 1e-9) * k]; });
    const d = (pts: P[]): string => `M${pts.map(([p, q]) => `${n(p)} ${n(q)}`).join("L")}Z`, [A, B] = [image(1), image(-1)];
    // with the body inside the source, both images join to a ring
    let s = `<path d="${d(A)}${b < size ? d(B) : ""}" fill-rule="evenodd" class="pp-area-b"/>` + path(A, "pp-b") + path(B, "pp-b") + (b < size ? "" : area(B, "pp-area-b"));
    s += dot(x, y, e * k, "pp-a pp-dots") + dot(x, y, 5, "pp-line pp-full") + dot(x + b * k, y, size * k, "pp-line pp-dash");
    s += line(8, 224, 8 + k, 224, "pp-line") + line(8, 220, 8, 228, "pp-line") + line(8 + k, 220, 8 + k, 228, "pp-line") + small(14 + k, 229, "1″");
    return s + small(352, 16, b < size ? "one closed ring" : `main image at ${say(v.theta, "arcsec")}`, "end") + small(352, 229, `source at ${say(b, "arcsec")}`, "end");
  },
  says(v) {
    const b = behind(v), o = other(v);
    if (b < 1e-9) return "The source is exactly behind the body. No side is favoured, so its light is spread into a full ring.";
    if (b < SOURCE) return `The centre of the source is ${say(b, "arcsec", 3)} from the body, so the body stands in front of a part of the source's disc. Its two images join into one closed ring.`;
    return `The source is really ${say(b, "arcsec", 3)} from the body. A second image of it stands ${say(-o, "arcsec", 3)} from the body on the other side, always inside the ring.`;
  },
  handle: { at: (v) => [160 + v.theta * 40, 116], drag: (x, _y, v) => ({ ...v, theta: (x - 160) / 40 }) },
  guesses: [
    { ask: "Bring the main image right onto the dotted ring. Where is the source then?", from: { theta: 2.6, theta_E: 2 }, to: { theta: 2, theta_E: 2 }, tell: "Exactly behind the body. The image is no longer a spot: the light comes round on all sides, and we see a ring." },
    { ask: "The image stays at 4″. Make the lens weaker, with a ring a quarter as large. What happens to the second image?", from: { theta: 4, theta_E: 2 }, to: { theta: 4, theta_E: 0.5 }, tell: "It moves in from 1″ to 0.06″ and becomes tiny. The main image then stands almost where the source really is." },
  ],
};
/** Turning of the closest point in one round, in radians: a in astronomical units, M in Suns. */
export const advance = ({ M, a, e }: Values): number => (6 * Math.PI * km(M) * 1000) / (a * AU * (1 - e * e));
const ROUNDS = 200000;
const rosette: Live = {
  id: "slow-turn", entries: ["perihelion-advance"], title: "An orbit that slowly turns", w: 360, h: 240, unit: "arcsec", moves: false, keeps: false,
  caption: "The orbit of a small planet, to scale: now (thick), and after 200 000, 400 000 and 600 000 rounds (thin). The lines from the star point to the place of closest approach. Only the effect of curved space-time is shown. The pull of other planets, which turns real orbits much more, is left out. The start is close to the orbit of Mercury.",
  controls: [
    { s: "a", name: "half the long axis of the orbit", unit: "au", min: 0.3, max: 0.6, step: 0.001, start: 0.387 },
    { s: "e", name: "eccentricity (0 is a circle)", unit: "", min: 0, max: 0.7, step: 0.01, start: 0.21, marks: [["Orbit of Mercury", 0.21]] },
    { s: "M", name: "mass of the star", unit: "Msun", min: 0.5, max: 2, step: 0.1, start: 1 },
  ],
  finds: { "perihelion-advance": (v) => (advance(v) / DEG) * 3600 },
  draw(v) {
    const x = 180, y = 120, k = 108, turn = (i: number): number => i * ROUNDS * advance(v), loop = (i: number, cls: string): string => path(range(0, TAU, 90).map((w): P => { const r = (v.a * (1 - v.e ** 2)) / (1 + v.e * Math.cos(w)); return [x + r * k * Math.cos(w + turn(i)), y - r * k * Math.sin(w + turn(i))]; }), cls);
    let s = "";
    for (const i of [3, 2, 1, 0]) s += loop(i, i ? "pp-line pp-faint" : "pp-a pp-thick") + line(x, y, x + 112 * Math.cos(turn(i)), y - 112 * Math.sin(turn(i)), i ? "pp-line pp-dots" : "pp-a pp-dash");
    s += arc(x, y, 104, 0, turn(3), "pp-b") + dot(x, y, 6, "pp-b pp-full") + small(x + 118, y + 18, "now", "start", " pp-on");
    return s + line(296, 228, 296 + 0.5 * k, 228, "pp-line") + line(296, 224, 296, 232, "pp-line") + line(296 + 0.5 * k, 224, 296 + 0.5 * k, 232, "pp-line") + small(290, 233, "0.5 au", "end") + small(8, 16, `turned by ${say(turn(3) / DEG, "deg")}`) + small(8, 32, "after 600 000 rounds");
  },
  says(v) {
    const year = Math.sqrt(v.a ** 3 / v.M), full = TAU / advance(v);
    return `It takes ${say(full, "", 2)} rounds, about ${say(full * year, "", 2)} years, until the orbit has turned once all the way. ${!v.e ? "On a circle no point is the closest, so there is nothing to see of it." : "In one round the change is far too small to draw."}`;
  },
  guesses: [
    { ask: "Stretch the orbit, from an eccentricity of 0.2 to 0.7, with the same long axis. Does it turn faster or slower?", from: { a: 0.387, e: 0.2, M: 1 }, to: { a: 0.387, e: 0.7, M: 1 }, tell: "Faster, almost twice as much in each round. A stretched orbit dips closer to the star, where Newton's law of gravity fails most." },
    { ask: "Halve the size of the orbit. How much faster does it turn, counted per year?", from: { a: 0.6, e: 0.21, M: 1 }, to: { a: 0.3, e: 0.21, M: 1 }, tell: "Twice as much in each round, but there are also 2.8 times as many rounds in a year. Together that makes 5.7 times." },
  ],
};

// ---------- gravitational waves ----------
const armsOf = ({ L, h }: Values): number => (L * 1000 * h) / 2;
const HUGE = 4e20;
const arms: Live = {
  id: "stretch-ring", entries: ["gravitational-wave-length-change"], title: "Let a gravitational wave pass", w: 360, h: 220, unit: "m", moves: true, keeps: false, still: 0,
  caption: "Left: a ring of free bodies, seen from the side the wave comes from. While the wave passes they are pushed apart in one direction and together in the other, by turns. The distance L is much shorter than the wavelength of the wave. The changes are drawn 400 million million million times too large. Right: how much the level distance L (navy) and the upright one of the same length (brown, dashed) change with time. The rhythm is only an example.",
  controls: [
    { s: "L", name: "distance without the wave", unit: "km", min: 1, max: 4, step: 0.1, start: 4 },
    { s: "h", name: "amplitude of the wave", unit: "", min: 1e-22, max: 1e-21, step: 1e-23, start: 5e-22 },
  ],
  finds: { "gravitational-wave-length-change": armsOf },
  draw(v, t) {
    const x = 104, y = 112, k = 19, now = Math.cos(t * 3), f = (v.h * HUGE) / 2, R = v.L * k, X = R * (1 + f * now), Y = R * (1 - f * now), gx = 222, gw = 128, u = 14e18, d = armsOf(v) * u;
    let s = dot(x, y, R, "pp-thin pp-dots");
    for (const w of range(0, TAU, 16).slice(1)) s += dot(x + X * Math.cos(w), y - Y * Math.sin(w), Math.min(4, R * 0.13), "pp-line pp-full");
    s += line(x, y, x + X, y, "pp-a") + line(x, y, x, y - Y, "pp-b pp-dash") + text(x + X / 2, y + (R < 45 ? R * 1.2 + 20 : 18), sym("L"), "middle", "pp-on");
    const wave = (q: number, cls: string): string => path(range(0, gw, 80).map((p): P => [gx + p, y - q * d * Math.cos((t - ((gw - p) / gw) * 4) * 3)]), cls);
    s += line(gx, y, gx + gw, y, "pp-thin") + wave(1, "pp-a") + wave(-1, "pp-b pp-dash") + dot(gx + gw, y - d * now, 5, "pp-a pp-full") + dot(gx + gw, y + d * now, 5, "pp-b pp-full") + small(gx, 36, "change of length");
    return s + line(gx - 8, y - 2 * 14, gx - 8, y, "pp-line") + line(gx - 12, y - 28, gx - 4, y - 28, "pp-line") + line(gx - 12, y, gx - 4, y, "pp-line") + small(gx - 14, y - 28 - 6, "2 × 10⁻¹⁸ m", "start", " pp-on") + small(gx, 206, "now is at the right end");
  },
  says(v) {
    return `L grows and shrinks by one part in ${say(2 / v.h, "", 2)}. When the level distance is longest, the upright one is shortest, so comparing the two shows the wave.`;
  },
  guesses: [
    { ask: "Take a distance four times as long. Is the change larger?", from: { L: 1, h: 5e-22 }, to: { L: 4, h: 5e-22 }, tell: "Yes, four times. The wave changes every length by the same share. Long distances are therefore better for finding such waves." },
    { ask: "A wave of half the amplitude arrives. How long must L be to change by as much as before?", from: { L: 2, h: 8e-22 }, to: { L: 4, h: 4e-22 }, tell: "Twice as long. Only the product of the two counts." },
  ],
};
export const chirpMass = ({ m_1, m_2 }: Values): number => (m_1 * m_2) ** 0.6 / (m_1 + m_2) ** 0.2;
const tick = (Mc: number): number => (km(Mc) * 1000) / C; // GM_c/c³ in seconds
/** Frequency of the wave, in hertz, tau seconds before the merger. */
export const pitch = (Mc: number, tau: number): number => (5 / (256 * tau)) ** 0.375 * tick(Mc) ** -0.625 / Math.PI;
const phase = (Mc: number, tau: number): number => 2 * (tau / (5 * tick(Mc))) ** 0.625;
const CH = { from: 0.2, to: 0.02 };
const chirp: Live = {
  id: "chirp-pairs", entries: ["chirp-mass"], title: "Two black holes and one chirp", w: 360, h: 240, unit: "Msun", moves: false, keeps: true,
  caption: "Top: two black holes that will merge, each with its event horizon to scale, as if it had no spin; the distance between them is not to scale. Below: the gravitational wave that arrives in the last fifth of a second, drawn until a fiftieth of a second before the merger. It is worked out for slow motion on circles, which is only roughly right so close to the end and wrong for the rest. All pairs are equally far away and seen from the same side.",
  controls: [
    { s: "m_1", name: "mass of the first black hole", unit: "Msun", min: 5, max: 20, step: 0.1, start: 10 },
    { s: "m_2", name: "mass of the second black hole", unit: "Msun", min: 5, max: 20, step: 0.1, start: 10 },
  ],
  finds: { "chirp-mass": chirpMass },
  draw(v, _t, kept) {
    const Mc = chirpMass(v), x = 14, w = 318, y = 172, k = 0.7, wave = (q: number, cls: string): string => { const a = phase(q, CH.from), b = phase(q, CH.to); return path(range(a, b, Math.ceil((a - b) * 2.5)).map((p): P => { const tau = 5 * tick(q) * (p / 2) ** 1.6; return [x + w * (1 - tau / CH.from), y - 15 * (q / 17.4) ** 1.25 * tau ** -0.25 * Math.sin(p)]; }), cls); };
    const hole = (X: number, m: number, i: string): string => dot(X, 56, 2 * km(m) * k, "pp-dark") + small(X + (i === "1" ? -56 : 56), 60, say(m, "Msun"), i === "1" ? "end" : "start");
    return hole(125, v.m_1, "1") + hole(235, v.m_2, "2") + line(x, y, x + w, y, "pp-thin") + (kept ? wave(chirpMass(kept), "pp-kept") : "") + wave(Mc, "pp-a") + line(x + w, y - 48, x + w, y + 48, "pp-c pp-dash") + line(300, 108, 300 + 50 * k, 108, "pp-line") + line(300, 104, 300, 112, "pp-line") + line(300 + 50 * k, 104, 300 + 50 * k, 112, "pp-line") + small(294, 113, "50 km", "end", " pp-on") + small(x, 122, "the wave") + small(352, 234, "merger", "end") + line(x, 222, x + 0.5 * w, 222, "pp-line") + line(x, 218, x, 226, "pp-line") + line(x + 0.5 * w, 218, x + 0.5 * w, 226, "pp-line") + small(x + 0.5 * w + 7, 227, "0.1 s");
  },
  says(v) {
    const Mc = chirpMass(v);
    return `In this stretch the wave rises from ${say(pitch(Mc, CH.from), "Hz", 2)} to ${say(pitch(Mc, CH.to), "Hz", 2)}. In this simple theory its shape and strength depend on the chirp mass alone, not on each mass by itself.`;
  },
  guesses: [
    { ask: "Replace two holes of 10 Suns by one of 20 and one of 5.4 Suns. Can you tell from this part of the wave?", from: { m_1: 10, m_2: 10 }, to: { m_1: 20, m_2: 5.4 }, tell: "No, the wave stays the same, because the chirp mass is 8.7 Suns both times. The whole mass went from 20 to 25.4 Suns, but only the end of the wave, left out here, would show that clearly." },
    { ask: "Take holes of half the mass. Does the wave get faster or slower?", from: { m_1: 16, m_2: 16 }, to: { m_1: 8, m_2: 8 }, tell: "Faster: at the same time before the merger the frequency is 1.5 times as high. It is also weaker, less than half as strong." },
  ],
};
const LOSS = ((256 / 5) * (G * SUN) ** 3) / C ** 5 / 1e12; // km⁴ a second, for a reduced mass and a total mass of one Sun
/** Distance in km after t seconds; NaN after the merger. */
export const nearer = ({ a_0, mu, M, t }: Values): number => (a_0 ** 4 - LOSS * mu * M * M * t) ** 0.25;
export const lasts = ({ a_0, mu, M }: Values): number => a_0 ** 4 / (LOSS * mu * M * M);
const pairOf = (v: Values): Values => (v.m_1 ? { a_0: v.a_0, mu: (v.m_1 * v.m_2) / (v.m_1 + v.m_2), M: v.m_1 + v.m_2 } : v);
const inspiral = (l: Pick<Live, "id" | "title" | "finds" | "controls" | "guesses" | "unit" | "says" | "runs" | "still">, last: string): Live => ({
  ...l, entries: Object.keys(l.finds), w: 360, h: 230, moves: true, keeps: true,
  caption: `Left: two bodies on their circles round the common centre, with the distance between them to scale. They are drawn as points. Right: that distance against time, always on the same axes. Gravitational waves are the only loss of energy, and the bodies move much more slowly than light, which is no longer true in the last moment. ${last}`,
  draw(v, t, kept) {
    const q = pairOf(v), T = lasts(q), now = l.runs ? v.t : Math.min(T, t % (T + 2)), a = now < T ? nearer({ ...q, t: now }) : 0, x = 88, y = 104, k = 0.4, half = Math.sqrt(Math.max(0, q.M * q.M / 4 - q.mu * q.M)), big = q.M / 2 + half, Mc = q.mu ** 0.6 * q.M ** 0.4, w = -((Math.max(0, T - now) / (5 * tick(Mc))) ** 0.625) / 60;
    const r1 = a * (1 - big / q.M) * k, r2 = a * (big / q.M) * k, gx = 212, gy = 186, px = 8.4, py = 0.7, X = (c: number): number => gx + c * px, Y = (c: number): number => gy - c * py;
    const fall = (p: Values, cls: string): string => { const E = lasts(p); return path(range(0, 1, 60).map((u): P => { const c = p.a_0 * (1 - u ** 3); return [X(E * (1 - (c / p.a_0) ** 4)), Y(c)]; }), cls); };
    let s = a ? dot(x, y, r1, "pp-thin") + dot(x, y, r2, "pp-thin") + line(x + r1 * Math.cos(w), y - r1 * Math.sin(w), x - r2 * Math.cos(w), y + r2 * Math.sin(w), "pp-line pp-dots") + dot(x + r1 * Math.cos(w), y - r1 * Math.sin(w), 6, "pp-a pp-full") + dot(x - r2 * Math.cos(w), y + r2 * Math.sin(w), 5, "pp-b pp-full") : dot(x, y, 8, "pp-line pp-full") + small(x, y + 28, "merged", "middle");
    s += small(8, 14, a ? `distance ${say(a, "km")}` : "distance 0") + line(8, 214, 8 + 100 * k, 214, "pp-line") + line(8, 210, 8, 218, "pp-line") + line(8 + 100 * k, 210, 8 + 100 * k, 218, "pp-line") + small(14 + 100 * k, 219, "100 km");
    s += line(gx, gy, 354, gy, "pp-line") + line(gx, gy, gx, 34, "pp-line") + [0, 5, 10, 15].map((c) => line(X(c), gy, X(c), gy + 5, "pp-line") + small(X(c), gy + 19, c === 15 ? "15 s" : String(c), "middle")).join("") + [100, 200].map((c) => line(gx - 4, Y(c), gx, Y(c), "pp-line") + small(gx - 7, Y(c) + 5, String(c), "end")).join("") + small(gx + 6, 30, "distance in km");
    return s + (kept ? fall(pairOf(kept), "pp-kept") : "") + fall(q, "pp-a") + dot(X(Math.min(now, T)), Y(a), 6, "pp-b pp-full");
  },
});
const shrink = inspiral({
  id: "spiral-in", title: "Watch two bodies spiral together", unit: "km", runs: "t", finds: { "binary-orbit-size-time": nearer },
  controls: [
    { s: "t", name: "time since the start", unit: "s", min: 0, max: 15, step: 0.1, start: 6 },
    { s: "a_0", name: "distance at the start", unit: "km", min: 100, max: 200, step: 1, start: 200 },
    { s: "M", name: "total mass of the pair", unit: "Msun", min: 2.4, max: 3.2, step: 0.1, start: 2.4, more: true },
    { s: "mu", name: "reduced mass (a quarter of the total if both are equal)", unit: "Msun", min: 0.4, max: 0.6, step: 0.01, start: 0.6, more: true },
  ],
  says(v) {
    const T = lasts(v), a = nearer(v);
    return v.t >= T ? `They merged ${say(T, "s")} after the start, so there is no distance any more.` : v.t ? `${partly(v.t / T)} of the time to the merger has passed, and ${partly(a / v.a_0)} of the distance is left.`.replace(/^m/, "M") : `The two have ${say(T, "s")} left until they merge. At first they draw together only slowly.`;
  },
  guesses: [
    { ask: "Half of the time to the merger is over. How much of the distance is left?", from: { t: 0, a_0: 200, M: 2.4, mu: 0.6 }, to: { t: 4.7, a_0: 200, M: 2.4, mu: 0.6 }, tell: "Still 84%. The closer the two are, the stronger their waves and the faster they lose the rest." },
    { ask: "Wait until the distance has halved. How long is it then until the merger?", from: { t: 0, a_0: 200, M: 2.4, mu: 0.6 }, to: { t: 8.8, a_0: 200, M: 2.4, mu: 0.6 }, tell: "Only a sixteenth of the whole time, about 0.6 s. What is left of the time goes with the fourth power of the distance." },
  ],
}, "Press Play to let the time run, at true speed; the turning is drawn 60 times slower.");
const merge = inspiral({
  id: "time-to-merger", title: "How long until they merge?", unit: "s", still: 0, finds: { "merger-time-circular": (v) => lasts(pairOf(v)) },
  controls: [
    { s: "a_0", name: "distance between the bodies now", unit: "km", min: 100, max: 200, step: 1, start: 200 },
    { s: "m_1", name: "mass of the first body", unit: "Msun", min: 1, max: 3, step: 0.1, start: 1.4 },
    { s: "m_2", name: "mass of the second body", unit: "Msun", min: 1, max: 3, step: 0.1, start: 1.4 },
  ],
  says(v) {
    const q = pairOf(v), T = lasts(q);
    return `The first half of the distance takes ${say((T * 15) / 16, "s")}, the second half only ${say(T / 16, "s", 2)}.`;
  },
  guesses: [
    { ask: "Start them at half the distance. Is the time halved too?", from: { a_0: 200, m_1: 1.4, m_2: 1.4 }, to: { a_0: 100, m_1: 1.4, m_2: 1.4 }, tell: "Far more than that: it takes only a sixteenth of the time. The time goes with the fourth power of the distance." },
    { ask: "Double both masses at the same distance. How much sooner do they merge?", from: { a_0: 200, m_1: 1.2, m_2: 1.2 }, to: { a_0: 200, m_1: 2.4, m_2: 2.4 }, tell: "In an eighth of the time. The two masses and their sum are multiplied in the bottom line, so doubling both counts three times." },
  ],
}, "Press Play to start from the distance that you set, at true speed; the turning is drawn 60 times slower.");
export const boost = (e: number): number => (1 + (73 / 24) * e * e + (37 / 96) * e ** 4) / (1 - e * e) ** 3.5;
/** Power sent out at one moment, compared with the circle of the same half axis, at the angle w from the closest point. */
export const moment = (e: number, w: number): number => { const c = 1 + e * Math.cos(w); return (c ** 4 * (12 * c * c + (e * Math.sin(w)) ** 2)) / (12 * (1 - e * e) ** 5); };
/** Place on an orbit with half axis 1 after a share f of a round, from the orbited body: distance along, distance up, angle. */
export function onOrbit(f: number, e: number): [number, number, number] {
  const m = TAU * (f % 1);
  let E = m;
  for (let i = 0; i < 30; i++) E -= (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E));
  const x = Math.cos(E) - e, y = Math.sqrt(1 - e * e) * Math.sin(E);
  return [x, y, Math.atan2(y, x)];
}
const STEPS = 24;
/** What is sent out in one of 24 equal pieces of the time of a round, on average. */
export const portion = (i: number, e: number): number => range(0, 1, 40).slice(1).reduce((q, u) => q + moment(e, onOrbit((i + u - 0.5 / 40) / STEPS, e)[2]), 0) / 40;
const squashed: Live = {
  id: "stretched-orbit", entries: ["gravitational-wave-enhancement"], title: "Stretch the orbit of a pair", w: 360, h: 230, moves: true, keeps: false, still: 0.4,
  caption: "The orbit of one body as seen from the other (dot). The long axis always has the same length. The round is cut into 24 equal pieces of time. The area of each brown disc is the energy sent out as gravitational waves in that piece, all on one scale. One round is played in 6 seconds, whatever its real time. The orbit follows Newton's law of gravity, for bodies much slower than light.",
  controls: [{ s: "e", name: "eccentricity (0 is a circle)", unit: "", min: 0, max: 0.6, step: 0.01, start: 0.5 }],
  finds: { "gravitational-wave-enhancement": (v) => boost(v.e) },
  draw(v, t) {
    const a = 88, x = 162 + a * v.e, y = 122, e = v.e, [px, py] = onOrbit(t / 6, e);
    let s = "";
    for (let i = 0; i < STEPS; i++) { const [p, q] = onOrbit((i + 0.5) / STEPS, e), R = 2.8 * Math.sqrt(portion(i, e)); s += dot(x + a * p, y - a * q, R, "pp-area-b") + dot(x + a * p, y - a * q, R, "pp-b pp-faint"); }
    s += path(range(0, TAU, 90).map((E): P => [x + a * (Math.cos(E) - e), y - a * Math.sqrt(1 - e * e) * Math.sin(E)]), "pp-line");
    return s + dot(x, y, 5, "pp-line pp-full") + dot(x + a * px, y - a * py, 5, "pp-a pp-full") + small(8, 16, !e ? "the circle to compare with" : boost(e) < 1.005 ? "on average hardly more power than on the circle" : `on average ${say(boost(e), "", 3)} times the power of the circle`);
  },
  says(v) {
    if (!v.e) return "On a circle the pair sends out equally much all the time.";
    const part = range(0, STEPS, STEPS).slice(0, STEPS).filter((i) => i < 3 || i >= STEPS - 3).reduce((q, i) => q + portion(i, v.e), 0) / (STEPS * boost(v.e));
    return `In the quarter of the time round the closest point the pair sends out ${say(part * 100, "", 2)}% of the energy. There the bodies are closest together and fastest.`;
  },
  guesses: [
    { ask: "Stretch the orbit a little, to an eccentricity of 0.2. Does it send out much more?", from: { e: 0 }, to: { e: 0.2 }, tell: "Only 30% more. A small eccentricity enters as its square." },
    { ask: "Now go from 0.30 to 0.60. Is the power doubled?", from: { e: 0.3 }, to: { e: 0.6 }, tell: "It is more than 5 times as large. The bodies now pass very close to each other, and near the closest point the waves are far stronger." },
  ],
};

// ---------- the expanding universe ----------
const MPC = (648000 / Math.PI) * AU * 1e6, GY = 365.25 * 86400 * 1e9; // metres, seconds
const ROW = [-50, 0, 50, 100, 150, 200];
const galaxies: Live = {
  id: "galaxy-row", entries: ["hubble-law"], title: "Who is in the middle?", w: 360, h: 220, unit: "km/s", moves: false, keeps: true,
  caption: "Some galaxies in a row, all moving apart with the universe. The brown one is the galaxy whose distance you set. Top: distances and velocities as measured from our galaxy (ring). Below: the same galaxies as measured from the brown one. Each arrow shows how far a galaxy gets in 1.5 billion years at its speed, on the scale of the distances. Own motions of single galaxies are left out.",
  controls: [
    { s: "d", name: "distance of the brown galaxy", unit: "Mpc", min: 20, max: 200, step: 5, start: 100 },
    { s: "H_0", name: "Hubble's constant", unit: "km/s/Mpc", min: 60, max: 80, step: 0.1, start: 70, marks: [["From the background radiation", 67.4], ["From stars and supernovae", 73]] },
  ],
  finds: { "hubble-law": (v) => v.H_0 * v.d },
  draw(v, _t, kept) {
    const x = 96, k = 1.15, go = ((v.H_0 * 1000) / MPC) * 1.5 * GY, row = (y: number, home: number): string => line(4, y, 356, y, "pp-thin") + [...ROW.filter((q) => Math.abs(q - v.d) > 7), v.d].map((q) => {
      const X = x + q * k, w = (q - home) * go * k, cls = q === v.d ? "pp-b" : "pp-line", r = 5;
      return `<ellipse cx="${n(X)}" cy="${y}" rx="${r + 1}" ry="3.6" class="${q === 0 ? "pp-wheel" : `${cls} pp-full`}"/>` + (Math.abs(w) > 1 ? arrow(X, y - 13, X + w, y - 13, q === v.d ? "pp-b" : "pp-a", Math.min(7, Math.abs(w) * 0.7)) : "");
    }).join("");
    let s = small(8, 18, "measured from our galaxy") + row(60, 0) + small(x, 82, "we", "middle") + small(8, 118, "measured from the brown galaxy") + row(160, v.d) + small(x, 182, "we", "middle", " pp-on");
    if (kept) s += dot(x + kept.d * k, 60, 9, "pp-kept");
    s += line(300 - 50 * k, 206, 300, 206, "pp-line") + line(300 - 50 * k, 202, 300 - 50 * k, 210, "pp-line") + line(300, 202, 300, 210, "pp-line");
    return s + small(306, 211, "50 Mpc") + small(x + v.d * k, 82, say(v.d, "Mpc"), v.d > 160 ? "end" : "start", " pp-on");
  },
  says(v) {
    return `At its present speed it would have needed ${say(MPC / v.H_0 / 1000 / GY, "", 3)} billion years for this distance. This is the same for every galaxy in the row, near or far.`;
  },
  guesses: [
    { ask: "Look at a galaxy twice as far away. How fast does it move away from us?", from: { d: 100, H_0: 70 }, to: { d: 200, H_0: 70 }, tell: "Twice as fast. The space in between is twice as long, and each part of it grows at the same rate." },
    { ask: "All galaxies move away from us. Does that put us in the middle? Look at the lower row, and move the brown galaxy.", from: { d: 50, H_0: 70 }, to: { d: 150, H_0: 70 }, tell: "No. Seen from the brown galaxy, all the others move away from it, we too. Everyone finds the same law, wherever they are." },
  ],
};
/** Looks random, but is the same each time. */
const chance = (i: number): number => { const q = Math.sin(i * 127.1) * 43758.5453; return q - Math.floor(q); };
const PROTON = 1.67262192595e-27;
/** Critical density in kg/m³ for Hubble's constant in km/s for each megaparsec. */
export const critical = (H: number): number => (3 * ((H * 1000) / MPC) ** 2) / (8 * Math.PI * G);
const vacuum: Live = {
  id: "almost-empty", entries: ["critical-density-universe"], title: "How empty is the critical density?", w: 360, h: 226, moves: false, keeps: false,
  caption: "A cube of space, 2 metres wide each way, so 8 cubic metres. Each dot stands for the mass of one proton, the nucleus of the lightest atom, and is drawn far too large. There are as many as the critical density allows. At this density space is flat; here no cosmological constant is counted. Hubble's constant was larger when the universe was young.",
  controls: [{ s: "H", name: "Hubble's constant", unit: "km/s/Mpc", min: 40, max: 120, step: 1, start: 70 }],
  finds: { "critical-density-universe": (v) => critical(v.H) },
  draw(v) {
    const x = 30, y = 206, w = 130, d = 56, at = (a: number, b: number, c: number): P => [x + a * w + c * d, y - b * w - c * d], N = Math.round((8 * critical(v.H)) / PROTON);
    let s = path([at(0, 0, 1), at(1, 0, 1)], "pp-thin") + path([at(0, 0, 0), at(0, 0, 1), at(0, 1, 1)], "pp-thin");
    for (let i = 1; i <= N; i++) s += dot(...at(chance(i), chance(i + 0.31), chance(i + 0.67)), 2.4, "pp-a pp-full");
    s += path([at(0, 0, 0), at(1, 0, 0), at(1, 1, 0), at(0, 1, 0), at(0, 0, 0)], "pp-line") + path([at(0, 1, 0), at(0, 1, 1), at(1, 1, 1), at(1, 1, 0)], "pp-line") + path([at(1, 0, 0), at(1, 0, 1), at(1, 1, 1)], "pp-line");
    return s + small(x + w / 2, 221, "2 m", "middle") + text(236, 80, `${N} protons`, "start") + small(236, 98, "in 8 cubic metres") + text(236, 140, say(critical(v.H) / PROTON, "", 2), "start") + small(236, 158, "in each cubic metre");
  },
  says(v) {
    const H = v.H, many = critical(H) / PROTON;
    return `A cubic metre would hold the mass of only ${say(many, "", 2)} protons. With less than this density space would be curved one way, with more the other way.`;
  },
  guesses: [
    { ask: "The universe expands twice as fast. How much denser must it be to keep space flat?", from: { H: 50 }, to: { H: 100 }, tell: "Four times as dense. The expansion counts as its square." },
    { ask: "Take today's value, 70 km/s for each megaparsec. How many protons in a cubic metre: a few, thousands or millions?", from: { H: 120 }, to: { H: 70 }, tell: "Between five and six. That is all the mass it takes to make space flat at this rate of expansion." },
  ],
};
const swell: Live = {
  id: "stretch-light", entries: ["redshift-scale-factor"], title: "Stretch space and the light in it", w: 360, h: 226, unit: "", moves: true, keeps: false, still: 1.6,
  caption: "The same two galaxies at three times, with six waves of light marked out between them. Top: when the light set out. Bottom: when it arrives. Middle: in between; press Play to let space grow in a few seconds. The galaxies themselves do not grow. Lengths go with the scale factor, on one scale. The waves are drawn far too long, and the way of the light from one galaxy to the other is not shown.",
  controls: [
    { s: "R_1", name: "scale factor when the light set out", unit: "", min: 0.2, max: 1, step: 0.01, start: 0.5 },
    { s: "R_2", name: "scale factor when the light arrives", unit: "", min: 1, max: 2, step: 0.01, start: 1.6 },
  ],
  finds: { "redshift-scale-factor": (v) => v.R_2 / v.R_1 - 1 },
  draw(v, t) {
    const x = 26, k = 155, u = Math.min(1, (t % 4.5) / 3.2), row = (y: number, R: number, name: string, cls: string): string => small(8, y - 20, name) + line(x, y, x + R * k, y, "pp-thin") + path(range(0, 1, 160).map((q): P => [x + q * R * k, y - 10 * Math.sin(q * 6 * TAU)]), cls) + [0, 1].map((q) => `<ellipse cx="${n(x + q * R * k)}" cy="${y}" rx="7" ry="4" class="pp-b pp-full"/>`).join("") + line(x, y + 18, x + (R * k) / 6, y + 18, "pp-c pp-thick") + small(x + (R * k) / 6 + 6, y + 23, "one wave");
    return row(42, v.R_1, `light sets out: scale factor ${say(v.R_1)}`, "pp-a") + row(116, v.R_1 + (v.R_2 - v.R_1) * u, `on the way: ${say(v.R_1 + (v.R_2 - v.R_1) * u, "", 3)}`, "pp-a") + row(190, v.R_2, `light arrives: ${say(v.R_2)}`, "pp-a");
  },
  says(v) {
    const f = v.R_2 / v.R_1;
    if (f > 1 && f < 1.005) return "Space has grown by less than half a per cent, and so has each wave.";
    return f === 1 ? "Space has not grown, so the light arrives as it set out." : `Each wave arrives ${say(f, "", 3)} times as long as it set out, exactly as much as the distance between far-off galaxies has grown. The redshift is this number less 1.`;
  },
  guesses: [
    { ask: "The light set out when all distances were half as long as now. And if they were a quarter: is the redshift doubled?", from: { R_1: 0.5, R_2: 1 }, to: { R_1: 0.25, R_2: 1 }, tell: "It is tripled, from 1 to 3. The waves are now stretched four times instead of twice, but the redshift counts from zero, not from one." },
    { ask: "Both scale factors are twice as large. What happens to the redshift?", from: { R_1: 0.5, R_2: 1 }, to: { R_1: 1, R_2: 2 }, tell: "Nothing. Only the ratio of the two counts. The redshift tells how much the universe has grown, not how large it is." },
  ],
};
/** Density compared with the start, and the whole content of a box that grows along. */
export const thinned = ({ R, R_0, w }: Values): { density: number; all: number } => ({ density: (R / R_0) ** (-3 * (1 + w)), all: (R / R_0) ** (-3 * w) });
const times = (q: number): string => (Math.abs(q - 1) < 1e-9 ? "unchanged" : q > 0.9995 && q < 1.005 ? "almost unchanged" : `${say(q, "", 3)} times`);
const thinning: Live = {
  id: "thin-out", entries: ["density-scale-factor"], title: "Let a box of universe grow", w: 360, h: 226, moves: false, keeps: false,
  caption: "A box that grows with the universe, before (left) and after (right). It is a cube, seen from the front, so its volume grows more than the square that you see. Each dot is an equal portion of energy, mass included; there are 20 at the start. The parameter w says what fills the box. Radiation loses energy because its waves are stretched. A cosmological constant belongs to space itself, so more space holds more of it.",
  controls: [
    { s: "R", name: "scale factor after the growth", unit: "", min: 1, max: 2, step: 0.01, start: 1.6 },
    { s: "w", name: "kind of content", unit: "", min: -1, max: 0.34, step: 0.01, start: 0, marks: [["Slow matter", 0], ["Radiation", 0.3333333333333333], ["Cosmological constant", -1]] },
    { s: "rho_0", name: "density before the growth", unit: "kg/m^3", min: 1e-27, max: 1e-26, step: 1e-28, start: 3e-27, more: true },
    { s: "R_0", name: "scale factor before", unit: "", min: 1, max: 1, step: 1, start: 1 },
  ],
  finds: { "density-scale-factor": (v) => v.rho_0 * thinned(v).density },
  draw(v) {
    const f = v.R / v.R_0, { density, all } = thinned(v), a = 78, y = 180, fill = (x: number, W: number, N: number): string => box(x, y - W, W, W, "pp-line") + range(1, Math.max(N, 2), Math.max(N, 2) - 1).slice(0, N).map((i) => dot(x + 4 + ((i * 0.7548777) % 1) * (W - 8), y - 4 - ((i * 0.5698403) % 1) * (W - 8), 2.6, "pp-a pp-full")).join("");
    return small(16, 90, "before") + fill(16, a, 20) + arrow(104, 140, 134, 140, "pp-line") + small(150, 16, "after") + fill(150, a * f, Math.round(20 * all)) + small(150, 200, `volume: ${times(f ** 3)}`) + small(150, 218, `density: ${times(density)}`);
  },
  says(v) {
    const { density, all } = thinned(v), f = v.R / v.R_0;
    if (f === 1) return "Nothing has grown yet, so before and after are the same.";
    const gain = all - 1;
    const what = !v.w ? "Matter keeps its amount and spreads over the larger volume." : v.w === -1 ? "Its density never changes, however much space grows." : Math.abs(gain) < 0.005 ? "The box holds almost exactly the energy it had." : gain < 0 ? `The box has lost ${say(-gain * 100, "", 2)}% of the energy it had.` : gain < 0.5 ? `The box now holds ${say(gain * 100, "", 2)}% more energy than it had.` : `The box now holds ${say(all, "", 2)} times the energy it had.`;
    return `${what}${density < 0.995 ? ` The density has fallen to ${say(density * 100, "", 3)}%.` : ""}`;
  },
  guesses: [
    { ask: "All distances double. What is left of the density of matter: a half, a quarter or an eighth?", from: { R: 1, w: 0, rho_0: 3e-27, R_0: 1 }, to: { R: 2, w: 0, rho_0: 3e-27, R_0: 1 }, tell: "An eighth. The box is twice as wide, twice as high and twice as deep, and holds the same amount as before." },
    { ask: "Fill the box with radiation instead. Does it thin out in the same way?", from: { R: 2, w: 0, rho_0: 3e-27, R_0: 1 }, to: { R: 2, w: 0.3333333333333333, rho_0: 3e-27, R_0: 1 }, tell: "Faster, to a sixteenth. Its waves have also been stretched to twice their length, and so each portion of light has only half its energy left." },
    { ask: "And a cosmological constant?", from: { R: 2, w: 0, rho_0: 3e-27, R_0: 1 }, to: { R: 2, w: -1, rho_0: 3e-27, R_0: 1 }, tell: "It does not thin out at all. If space keeps growing, it wins in the end, however little of it there was at first." },
  ],
};
/** Age of a flat universe in billions of years, and its size compared with today T billion years after the start. */
export const ageOf = ({ H_0, Omega_v }: Values): number => ((2 / (3 * Math.sqrt(Omega_v))) * Math.log((1 + Math.sqrt(Omega_v)) / Math.sqrt(1 - Omega_v)) * MPC) / (H_0 * 1000) / GY;
export const sizeAt = ({ H_0, Omega_v }: Values, T: number): number => (Math.sqrt((1 - Omega_v) / Omega_v) * Math.sinh((1.5 * Math.sqrt(Omega_v) * H_0 * 1000 * T * GY) / MPC)) ** (2 / 3);
const history: Live = {
  id: "age", entries: ["age-flat-universe"], title: "Run the universe back to its start", w: 360, h: 236, unit: "y", moves: false, keeps: true,
  caption: "The size of the universe against time: the distance between two far-off galaxies, compared with today. All universes shown expand at the same rate today, if Hubble's constant is the same. Brown and dashed: an expansion that was always as fast as today. Navy: with matter, which slows the expansion, and dark energy, which speeds it up. Space is flat, the dark energy is a cosmological constant, and radiation is left out.",
  controls: [
    { s: "Omega_v", name: "share of dark energy today; the rest is matter", unit: "", min: 0.01, max: 0.9, step: 0.005, start: 0.685, marks: [["Dark energy today", 0.685]] },
    { s: "H_0", name: "Hubble's constant today", unit: "km/s/Mpc", min: 60, max: 80, step: 0.1, start: 67.4, marks: [["From the background radiation", 67.4], ["From stars and supernovae", 73]] },
  ],
  finds: { "age-flat-universe": (v) => ageOf(v) * 1e9 },
  draw(v, _t, kept) {
    const x = 222, y = 192, k = 9.6, h = 78, X = (T: number): number => x + T * k, Y = (a: number): number => y - a * h, A = ageOf(v), flat = MPC / v.H_0 / 1000 / GY;
    const run = (q: Values, cls: string): string => { const B = ageOf(q); return path(range(0, 1, 120).map((u) => u * u * (B + 13.5)).map((T): P => [X(T - B), Y(sizeAt(q, T))]).filter((p) => p[1] > 12), cls); };
    let s = line(6, y, 354, y, "pp-line") + [-20, -10, 0, 10].map((q) => line(X(q), y, X(q), y + 5, "pp-line") + small(X(q), y + 19, q ? say(q) : "today", "middle")).join("") + small(354, 230, "billions of years", "end");
    s += line(X(0), y, X(0), 20, "pp-thin") + line(X(0) - 4, Y(1), X(0) + 4, Y(1), "pp-line") + small(X(0) + 8, Y(1) + 18, "size today", "start", " pp-on");
    if (kept) s += run(kept, "pp-kept");
    s += line(X(-flat), y, X(0.9 * flat > 13 ? 13 : 0.9 * flat), Y(1 + (0.9 * flat > 13 ? 13 : 0.9 * flat) / flat), "pp-b pp-dash") + run(v, "pp-a") + dot(X(0), Y(1), 5, "pp-a pp-full") + dot(X(-A), y, 5, "pp-a pp-full");
    return s + small(8, 18, `start: ${say(A, "", 3)} billion`) + small(8, 34, "years ago");
  },
  says(v) {
    const r = ageOf(v) / (MPC / v.H_0 / 1000 / GY);
    return `${r > 0.9995 && r < 1.005 ? "The age is almost exactly the time that a steady expansion would have needed: the early slowing and the later speeding up cancel." : `The age is ${say(r, "", 3)} times the time that a steady expansion would have needed.`} ${v.Omega_v > 0.335 ? "Today the speeding up by dark energy wins: the curve bends upwards." : v.Omega_v < 0.33 ? "Today the slowing by matter still wins: the curve bends downwards." : "Today the slowing and the speeding up nearly balance."}`;
  },
  guesses: [
    { ask: "Two universes expand equally fast today. One is almost all matter, the other mostly dark energy. Which is older?", from: { Omega_v: 0.01, H_0: 67.4 }, to: { Omega_v: 0.685, H_0: 67.4 }, tell: "The one with dark energy: 13.8 instead of 9.7 billion years. With matter alone the expansion was much faster in the past, so it needed less time to get this far." },
    { ask: "Measurements of Hubble's constant differ. If it is 73 instead of 67.4, is the universe older or younger?", from: { Omega_v: 0.685, H_0: 67.4 }, to: { Omega_v: 0.685, H_0: 73 }, tell: "Younger, by about a billion years, if the share of dark energy is the same. The faster it expands, the shorter ago it all began." },
  ],
};
const lookOf = ({ z, D_M }: Values): { A: number; L: number } => ({ A: D_M / (1 + z), L: D_M * (1 + z) });
const farAway: Live = {
  id: "three-distances", entries: ["luminosity-distance", "angular-diameter-distance"], title: "One galaxy, three distances", w: 360, h: 236, unit: "Mpc", moves: false, keeps: false,
  caption: "Top: a galaxy as we see it (full line), and as it would look at D_M in a space that does not grow (dotted). The share of the light is compared with that one too. Below, on one scale: D_A fits its apparent size, D_M is the distance today in flat space, and D_L fits its faintness. Nothing on the way takes up light. In a real universe a larger distance goes with a larger redshift. Here the two are set separately, to show what each does.",
  controls: [
    { s: "z", name: "redshift of the galaxy", unit: "", min: 0, max: 2, step: 0.05, start: 1 },
    { s: "D_M", name: "distance as it is today", unit: "Mpc", min: 2000, max: 4000, step: 50, start: 3000 },
  ],
  finds: { "luminosity-distance": (v) => lookOf(v).L, "angular-diameter-distance": (v) => lookOf(v).A },
  draw(v) {
    const { A, L } = lookOf(v), x = 12, k = 0.028, oval = (R: number, cls: string): string => path(range(0, TAU, 60).map((w): P => [92 + R * Math.cos(w), 56 + 0.6 * R * Math.sin(w)]), cls);
    const row = (y: number, D: number, cls: string, i: string, what: string): string => text(x, y, `${sym("D", i)} = ${say(D, "Mpc")}`, "start") + small(348, y, what, "end") + bar(x, y + 6, D * k, 9, `${cls} pp-full`);
    const s = oval(40000 / A, "pp-area") + oval(40000 / A, "pp-a") + oval(40000 / v.D_M, "pp-kept") + small(352, 32, !v.z ? "looks as wide as the dotted one" : v.z < 0.006 ? "looks hardly wider than dotted" : `looks ${say(1 + v.z, "", 3)} times as wide`, "end") + small(352, 54, "sends us this share", "end") + small(352, 71, `of the light: ${say(1 / (1 + v.z) ** 2, "", 2)}`, "end");
    return s + row(122, A, "pp-c", "A", "from its apparent size") + row(156, v.D_M, "pp-a", "M", "as it is today") + row(190, L, "pp-b", "L", "from its brightness") + line(236, 224, 236 + 2000 * k, 224, "pp-line") + line(236, 220, 236, 228, "pp-line") + line(236 + 2000 * k, 220, 236 + 2000 * k, 228, "pp-line") + small(228, 229, "2000 Mpc", "end");
  },
  says(v) {
    if (!v.z) return "Without a redshift all three distances are the same.";
    if (v.z < 0.006) return "With so small a redshift the three distances differ by about one per cent at most.";
    return `For its size the galaxy seems ${say(1 + v.z, "", 3)} times nearer than it is today, but for its brightness ${say(1 + v.z, "", 3)} times further. Its light set out when it was closer, and was then thinned and stretched.`;
  },
  guesses: [
    { ask: "One galaxy is 3000 Mpc away today, with redshift 1. Another is 4000 Mpc away, with redshift 2. Both are equally large. Which one looks larger?", from: { z: 1, D_M: 3000 }, to: { z: 2, D_M: 4000 }, tell: "The more distant one, by an eighth. We see it as it was when its light set out, and at that time it was nearer to us than the other one was." },
    { ask: "Keep the distance and compare a space that has not grown (redshift 0) with redshift 1. How much fainter is the galaxy?", from: { z: 0, D_M: 3000 }, to: { z: 1, D_M: 3000 }, tell: "Four times fainter. The luminosity distance has doubled, and the light we get falls with its square." },
  ],
};

export const SPACETIME: Live[] = [
  trip, passing, fire, sideways, energies, triangle, pushes, eventPlace, eventTime, interval, lightWave, lightFrequency, deep, squeeze, plunge, rays, lastOrbit, spin, spinMass, spinArea, bent, lensing, rosette,
  arms, chirp, shrink, merge, squashed, galaxies, vacuum, swell, thinning, history, farAway,
];
