// Nerves, cells and muscles.
import { DEG, area, arrow, axes, box, dot, line, path, range, span, sym, text, vector, type Picture } from "./draw.ts";

type Pt = [number, number];
const upright = (s: string, sub = ""): string => `<tspan class="pp-g">${s}</tspan>${sub ? `<tspan dy="3" font-size="0.75em">${sub}</tspan><tspan dy="-3">&#8203;</tspan>` : ""}`; // capital Greek
const mg = `${sym("m")}${sym("g")}`, Vm = sym("V", "m"), Cm = sym("C", "m"), gL = sym("g", "L"), Ko = "K⁺", Nao = "Na⁺";
/** A number from 0 to 1 that looks random, but is the same every time. */
const chance = (i: number, seed: number): number => { const v = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); };
/** A small charge: a plus or a minus sign about (x, y). */
const charge = (x: number, y: number, plus: boolean, r = 3.5): string => line(x - r, y, x + r, y, plus ? "pp-b" : "pp-a") + (plus ? line(x, y - r, x, y + r, "pp-b") : "");
/** Dots spread over a box in uneven rows, never on top of each other. */
const spread = (k: number, x: number, y: number, w: number, h: number, seed: number): Pt[] => {
  const cols = Math.ceil(Math.sqrt((k * w) / h)), rows = Math.ceil(k / cols);
  return range(0, k - 1, k - 1).map((i): Pt => [x + (w / cols) * ((i % cols) + 0.5 + 0.4 * (chance(i, seed) - 0.5)), y + (h / rows) * (Math.floor(i / cols) + 0.5 + 0.4 * (chance(i, seed + 1) - 0.5))]);
};
/** A person of the given height drawn with lines, with the feet at (x, y). The knees bend by a share from 0 to 1. */
const person = (x: number, y: number, H: number, bend = 0): string => {
  const leg = 0.48 * H * (1 - 0.3 * bend), knee = 0.13 * H * Math.sqrt(bend), hip: Pt = [x - knee * 0.6, y - leg], neck: Pt = [x - knee * 0.1, y - leg - 0.33 * H];
  return path([[x + 5, y], [x, y], [x + knee, y - leg / 2], hip, neck], "pp-ground") + dot(neck[0], neck[1] - 0.09 * H, 0.09 * H, "pp-wheel") + path([[neck[0], neck[1] + 5], [neck[0] + 0.1 * H, neck[1] + 0.17 * H], [neck[0] + 0.13 * H, neck[1] + 0.32 * H]], "pp-line");
};

// ---------- the voltage of a membrane ----------
/** RT/F in millivolts at 37 °C. */
export const THERMAL = (8.314462618 * 310.15 * 1000) / 96485.33212;
/** One kind of positive ion, ten times as concentrated inside. */
export const TENFOLD = { in: 20, out: 2, E: THERMAL * Math.log(2 / 20), reached: (t: number): number => 1 - Math.exp(-t / 1.1) };
const twoPushes: Picture = {
  entries: ["nernst-potential"], title: "Two pushes that come to balance", w: 360, h: 236, still: 5.4, loop: 6,
  alt: "Left, a membrane with an open channel. There are twenty positive ions inside the cell and two outside. An arrow for the spreading of the ions points out and keeps its length. An arrow for the voltage points in and grows until it is as long. Right, a marker slides down a scale from zero to E, minus 61.5 millivolts.",
  caption: "The positive ions have one charge each and are ten times as concentrated inside the cell, at 37 °C. They spread out through the channel; each one that leaves makes the inside more negative, and that voltage pulls the ions back. At the Nernst potential E the two effects cancel. Very few ions need to cross, so the concentrations hardly change.",
  draw(t) {
    const v = TENFOLD.reached(t), top = 28, low = 140, Y = (m: number): number => 40 + (150 * m) / TENFOLD.E, far = 78;
    const ion = (set: Pt[], s: number): string => set.map(([x, y], i) => dot(x + 2.5 * Math.sin(2 * Math.PI * (t / 2 + chance(i, s))), y + 2.5 * Math.cos(2 * Math.PI * (t / 3 + chance(i, s + 1))), 4, "pp-b pp-full")).join("");
    let s = box(8, top, 232, low - top, "pp-water") + box(118, top, 12, 46) + box(118, low - 46, 12, 46) + text(62, 20, "inside the cell") + text(186, 20, "outside") + ion(spread(TENFOLD.in, 12, top + 4, 88, low - top - 8, 3), 5) + ion(spread(TENFOLD.out, 160, top + 10, 74, low - top - 20, 8), 9);
    range(0, 7, 7).forEach((i) => { if (v > (i + 0.5) / 8) { const y = i % 2 ? low - 8 - 10 * (i >> 1) : top + 8 + 10 * (i >> 1); s += charge(110, y, false) + charge(138, y, true); } });
    s += line(124, 156, 124, 226, "pp-thin pp-dash") + arrow(124, 172, 124 + far, 172, "pp-b") + text(116, 177, "spreading", "end") + vector(124, 208, -far * v, 0, "pp-a") + text(132, 213, "pull of the voltage", "start");
    return s + line(300, 40, 300, Y(TENFOLD.E) + 14, "pp-thin") + line(292, 40, 308, 40, "pp-line") + line(292, Y(TENFOLD.E), 308, Y(TENFOLD.E), "pp-line") + text(314, 45, "0", "start") + text(314, Y(TENFOLD.E) + 5, sym("E"), "start") + text(306, Y(TENFOLD.E) + 32, `${TENFOLD.E.toFixed(1)} mV`.replace("-", "−")) + line(300, 40, 300, Y(v * TENFOLD.E), "pp-a pp-thick") + dot(300, Y(v * TENFOLD.E), 6, "pp-a pp-full") + text(302, 20, "inside − outside", "middle", "pp-small");
  },
};
/** Outside minus inside, in millivolts, for a ratio C_out/C_in. */
export const outMinusIn = (ratio: number): number => -61 * Math.log10(ratio);
const decades: Picture = {
  entries: ["nernst-potential-body-temperature"], title: "One step of 61 mV for each factor of ten", w: 360, h: 222, still: 0,
  alt: "A ruler with two scales. Above, the concentration outside divided by the one inside goes from one hundredth to one hundred in equal steps of ten. Below, the voltage outside minus inside goes from plus 122 to minus 122 millivolts. A mark for potassium stands at plus 88 millivolts. Drawings of a cell show the signs of the charge at the two ends.",
  caption: "This is for ions with one positive charge, at 310 K. Each time the ratio of the concentrations grows by a factor of ten, the voltage falls by the same 61 mV. Here the voltage is counted as outside minus inside, the other way round from the usual one. For potassium, with 5 mmol/L outside and 140 mmol/L inside, the outside is 88 mV above the inside.",
  draw() {
    const X = (l: number): number => 180 + 70 * l, y = 136, k = X(Math.log10(5 / 140));
    const cell = (x: number, out: boolean): string => dot(x, 40, 23, "pp-block") + range(0, 5, 5).map((i) => { const a = (i * 60 + 30) * DEG; return charge(x + 32 * Math.cos(a), 40 + 32 * Math.sin(a), out) + charge(x + 14 * Math.cos(a), 40 + 14 * Math.sin(a), !out); }).join("");
    let s = cell(56, true) + cell(304, false) + text(98, 36, "outside is", "start") + text(98, 54, "positive", "start") + text(262, 36, "outside is", "end") + text(262, 54, "negative", "end") + line(X(-2), y, X(2), y, "pp-ground");
    ["1/100", "1/10", "1", "10", "100"].forEach((r, i) => { const x = X(i - 2), v = outMinusIn(10 ** (i - 2)); s += line(x, y - 8, x, y + 8, "pp-line") + text(x, y - 15, r) + text(x, y + 25, `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v)}`); });
    return s + text(356, y - 34, `${sym("C", "out")}/${sym("C", "in")}`, "end") + text(356, y + 44, `${upright("Δ")}${sym("V")} in mV`, "end") + dot(k, y, 5.5, "pp-b pp-full") + line(k, y, k, y + 50, "pp-b pp-dash") + text(k, y + 66, "potassium: +88 mV", "middle", "pp-on");
  },
};
/** Example concentrations in mmol/L, and the potential for a ratio of the permeabilities P_Na/P_K, without chloride. */
export const TWO_IONS = { Ko: 5, Ki: 150, Nao: 145, Nai: 15, E: (r: number): number => THERMAL * Math.log((TWO_IONS.Ko + r * TWO_IONS.Nao) / (TWO_IONS.Ki + r * TWO_IONS.Nai)) };
const ghk: Picture = {
  entries: ["goldman-hodgkin-katz"], title: "Between potassium and sodium", w: 360, h: 230, still: 1.5, loop: 6,
  alt: "A membrane with a potassium channel of constant width and a sodium channel that opens and closes. On a scale of millivolts below, a marker slides towards the sodium value when the sodium channel is wide and back towards the potassium value when it is narrow.",
  caption: "The two marks show where potassium alone and sodium alone would bring the membrane; with both, the potential E lies in between. The width of each gap stands for the permeability: the more easily sodium passes compared with potassium, the closer E comes to the sodium value. The concentrations are those of a typical nerve cell in mmol/L, at 37 °C, and chloride is left out here. The drawing with sliders has other example values.",
  sources: [{ ref: "hoang-trong-cell", where: "chapter on the electrophysiology of neurons, table of the ions in a typical nerve cell" }],
  draw(t) {
    const r = Math.exp((Math.log(4) + Math.log(0.05)) / 2 - ((Math.log(4) - Math.log(0.05)) / 2) * Math.cos((Math.PI * t) / 3)), wK = 24, wN = wK * r, y = 58, X = (v: number): number => 196 + 1.6 * v, k = X(THERMAL * Math.log(TWO_IONS.Ko / TWO_IONS.Ki)), na = X(THERMAL * Math.log(TWO_IONS.Nao / TWO_IONS.Nai)), a = 100, b = 256, e = X(TWO_IONS.E(r));
    return box(8, 6, 344, 112, "pp-water") + box(8, y, a - wK / 2 - 8, 13) + box(a + wK / 2, y, b - wN / 2 - a - wK / 2, 13) + box(b + wN / 2, y, 352 - b - wN / 2, 13)
      + text(14, 24, "outside", "start", "pp-small") + text(14, 110, "inside", "start", "pp-small") + text(a, 42, `${Ko} ${TWO_IONS.Ko}`) + text(a, 94, `${Ko} ${TWO_IONS.Ki}`) + text(b, 42, `${Nao} ${TWO_IONS.Nao}`) + text(b, 94, `${Nao} ${TWO_IONS.Nai}`)
      + text(180, 138, `${sym("P", "Na")} = ${r < 0.1 ? r.toFixed(2) : r.toFixed(1)} × ${sym("P", "K")}`) + line(X(-100), 184, X(80), 184, "pp-line") + [-100, -50, 0, 50].map((v) => line(X(v), 180, X(v), 188, "pp-line") + text(X(v), 204, String(v).replace("-", "−"), "middle", "pp-small")).join("") + text(352, 222, `${sym("E")} in mV, inside − outside`, "end", "pp-small")
      + line(k, 172, k, 192, "pp-c") + line(na, 172, na, 192, "pp-b") + text(k, 164, `${Ko} only`, "middle", "pp-small") + text(na, 164, `${Nao} only`, "middle", "pp-small") + dot(e, 184, 6.5, "pp-a pp-full") + text(e, 172, sym("E"), "middle", "pp-on");
  },
};
/** Places of the three driving potentials along a beam, with the inhibitory and leak conductances. */
export const BEAM = { Ei: 40, El: 98, Ee: 320, gi: 2, gl: 1, V: (ge: number): number => (ge * BEAM.Ee + BEAM.gi * BEAM.Ei + BEAM.gl * BEAM.El) / (ge + BEAM.gi + BEAM.gl) };
const beam: Picture = {
  entries: ["equilibrium-membrane-potential"], title: "The membrane potential as a point of balance", w: 360, h: 214, still: 0, loop: 6,
  alt: "Three blocks stand on a beam at the places of the three driving potentials. The block of excitation, on the right, grows and shrinks. The point under the beam where it balances moves towards that block as it grows, and back again.",
  caption: "The places along the beam are potentials, higher to the right. Each block stands at a driving potential, and its size is the conductance of those channels. The cell settles where a weightless beam with these blocks would balance. When more excitatory channels open, g_e grows and the balance moves towards E_e.",
  draw(t) {
    const ge = 2.5 - 1.5 * Math.cos((Math.PI * t) / 3), V = BEAM.V(ge), y = 124, u = 22;
    const load = (x: number, g: number, sub: string): string => box(x - 17, y - 3 - u * g, 34, u * g) + text(x, y - 9 - u * g, sym("g", sub)) + text(x, y + 21, sym("E", sub));
    return load(BEAM.Ei, BEAM.gi, "i") + load(BEAM.El, BEAM.gl, "l") + load(BEAM.Ee, ge, "e") + line(14, y, 346, y, "pp-ground") + area([[V, y + 2], [V + 13, y + 26], [V - 13, y + 26]], "pp-a pp-full") + text(V, y + 45, Vm) + arrow(216, 200, 346, 200, "pp-thin", 8) + text(208, 205, "higher membrane potential", "end", "pp-small");
  },
};
/** A cell that starts at rest and gets steady inputs. Potentials are counted from the resting value, and each conductance is 1. */
export const PULLS = { Ei: -10, El: 0, Ee: 60, Veq: 50 / 3, tau: 1.2, V: (t: number): number => PULLS.Veq * (1 - Math.exp(-t / PULLS.tau)) };
const pulls: Picture = {
  entries: ["net-membrane-current", "membrane-equation", "ion-channel-current"], title: "Three currents and their sum", w: 360, h: 236, still: 0.7, loop: 5,
  alt: "On a scale of potential a dot moves from the leak value towards the excitatory value and comes to rest in between. Below it are arrows for the three currents. Excitation points right and shrinks, inhibition and leak point left and grow. The arrow of the sum shrinks to nothing.",
  caption: "Each current is a conductance times the distance from the membrane potential to the driving potential of its channels. The three conductances are equal and constant here. Currents to the right raise the potential, and those to the left lower it. The dot moves at a speed in step with the net current, and when the three cancel it stays put, although each current still flows.",
  draw(t) {
    const V = PULLS.V(t), X = (v: number): number => 70 + 3.9 * (v - PULLS.Ei), x0 = 186, k = 2.5, all = [PULLS.Ee - V, PULLS.Ei - V, PULLS.El - V], net = all[0]! + all[1]! + all[2]!, y = 44;
    let s = line(56, y, 352, y, "pp-line") + ([[PULLS.Ei, "i"], [PULLS.El, "l"], [PULLS.Ee, "e"]] as const).map(([v, sub]) => line(X(v), y - 6, X(v), y + 6, "pp-line") + text(X(v), y + 23, sym("E", sub))).join("") + dot(X(V), y, 6.5, "pp-a pp-full") + text(X(V), y - 14, Vm, "middle", "pp-on") + line(x0, 84, x0, 226, "pp-thin pp-dash");
    ["excitation", "inhibition", "leak"].forEach((name, i) => { s += text(8, 105 + 32 * i, name, "start") + vector(x0, 100 + 32 * i, k * all[i]!, 0, i ? "pp-b" : "pp-c"); });
    return s + line(8, 182, 352, 182, "pp-thin") + text(8, 212, "net current", "start") + vector(x0, 207, k * net, 0, "pp-a") + (net < 1.2 ? text(x0 + 8, 212, "nearly zero", "start", "pp-small") : "");
  },
};

// ---------- spikes ----------
/** The integrate-and-fire model: potential above rest in units of the threshold, time in units of the membrane time constant. */
export const FIRE = { strong: 1.6, weak: 0.8, rest: 0.3, T: Math.log(1.6 / 0.6) };
const firing: Picture = {
  entries: ["leaky-integrate-and-fire", "firing-rate-refractory"], title: "Climb, fire, start again", w: 360, h: 236, still: 6, loop: 6,
  alt: "Two courses of the membrane potential in time. With a strong current it climbs to the threshold, a stroke marks a spike, it drops back, waits a little and climbs again. This happens three times. With a weak current it levels off below the threshold and never fires.",
  caption: "A steady current is switched on at the start. If it is strong, the potential V climbs to the threshold, the model cell fires and is set back, here to its resting potential. After the short pause T_r the climb begins again and takes the time T. If the current is too weak, the leak catches up with it below the threshold and the cell never fires. The strokes only mark the spikes: the model does not describe their shape.",
  draw(t) {
    const gx = 60, gy = 190, u = 62, H = 104, now = Math.min(4.7, (t / 5.4) * 4.7), lap = FIRE.T + FIRE.rest, X = (q: number): number => gx + u * q, Y = (v: number): number => gy - H * v;
    let s = axes(gx, gy, 298, 172, "", "") + text(350, gy - 7, sym("t")) + text(gx - 7, 24, sym("V"), "end") + line(gx, Y(1), 352, Y(1), "pp-line pp-dash") + text(352, Y(1) - 7, "threshold", "end", "pp-small") + text(gx - 6, gy + 5, sym("E", "L"), "end");
    const strong: Pt[] = [];
    for (let i = 0; i * lap < now; i++) {
      const a = i * lap, end = Math.min(now, a + FIRE.T);
      strong.push(...range(a, end, 24).map((q): Pt => [X(q), Y(FIRE.strong * (1 - Math.exp(a - q)))]));
      if (now >= a + FIRE.T) { s += line(X(end), Y(1), X(end), Y(1.38), "pp-a pp-thick"); strong.push([X(end), gy], [X(Math.min(now, a + lap)), gy]); }
    }
    if (now > 0.02) s += path(range(0, now, 60).map((q) => [X(q), Y(FIRE.weak * (1 - Math.exp(-q)))]), "pp-b pp-dash") + path(strong, "pp-a");
    if (now > 2 * lap) s += span(X(lap), gy + 14, X(lap + FIRE.T), gy + 14, "") + text(X(lap + FIRE.T / 2), gy + 35, sym("T")) + span(X(lap + FIRE.T), gy + 14, X(2 * lap), gy + 14, "") + text(X(2 * lap - FIRE.rest / 2), gy + 35, sym("T", "r"));
    return s + line(252, 206, 276, 206, "pp-a") + text(282, 211, "strong", "start") + line(252, 224, 276, 224, "pp-b pp-dash") + text(282, 229, "weak", "start");
  },
};
/** Three cells with the same current. C and g are multiples of those of the first cell. */
export const CELLS_3 = [{ C: 1, g: 1, cls: "pp-a" }, { C: 2, g: 1, cls: "pp-b pp-dash" }, { C: 1, g: 2, cls: "pp-c pp-dots" }].map((c) => ({ ...c, tau: c.C / c.g, V: (t: number): number => (1 - Math.exp((-t * c.g) / c.C)) / c.g }));
const slowFast: Picture = {
  entries: ["membrane-time-constant", "leaky-integrate-and-fire"], title: "Quick cells and slow cells", w: 360, h: 226, still: 0,
  alt: "Three curves of the potential of a cell against time, all starting at rest. A cell with twice the capacitance reaches the same level in twice the time. A cell with twice the leak levels off at half the height in half the time. A dot on each curve marks 63 per cent of its final rise.",
  caption: "The same steady current goes into three cells that are at rest and stay below their threshold. The dots mark where each has made 63% of its way, after one time constant. Twice the capacitance makes the cell twice as slow. Twice the leak makes it twice as quick, but it then rises only half as far.",
  draw() {
    const gx = 40, gy = 176, X = (t: number): number => gx + 70 * t, Y = (v: number): number => gy - 134 * v, names = [`${Cm}, ${gL}`, `2${Cm}, ${gL}`, `${Cm}, 2${gL}`], at = ["τ", "2τ", "½τ"];
    return axes(gx, gy, 312, 160, "", "") + text(348, gy + 17, sym("t")) + text(gx - 6, 28, sym("V"), "end") + text(gx - 6, gy + 5, sym("E", "L"), "end") + line(gx, Y(1), X(4.3), Y(1), "pp-thin pp-dash") + line(gx, Y(0.5), X(4.3), Y(0.5), "pp-thin pp-dash") + CELLS_3.map(({ cls, tau, V }, i) => line(X(tau), Y(V(tau)), X(tau), gy, "pp-thin") + path(range(0, 4.3, 90).map((t) => [X(t), Y(V(t))]), cls) + dot(X(tau), Y(V(tau)), 5, `${cls.split(" ")[0]} pp-full`) + text(X(tau), gy + 18, `${at[i]!.slice(0, -1)}${sym("τ", "m")}`)).join("")
      + text(X(1.55), Y(0.79) - 14, names[0]!, "end") + text(X(2.35), Y(0.6), names[1]!, "start") + text(X(2.9), Y(0.35), names[2]!, "start") + text(X(2.2), 217, "times at which 63% of the way is done", "middle", "pp-small");
  },
};
/** Three strengths of excitation g_e, with a leak of 1 back to the reset potential 0. E_e is 1 and the capacitance 1. */
export const CLIMBS = { threshold: 0.3, runs: [0.28, 0.6, 1.5].map((g) => ({ g, A: 1 + g, Veq: g / (1 + g) })), V: (r: { A: number; Veq: number }, t: number): number => (0 - r.Veq) * Math.exp(-r.A * t) + r.Veq, T: (r: { A: number; Veq: number }): number => Math.log((0 - r.Veq) / (0.3 - r.Veq)) / r.A };
const climbs: Picture = {
  entries: ["membrane-potential-over-time", "time-to-threshold"], title: "Too weak, enough, and strong", w: 360, h: 236, still: 0,
  alt: "Three curves climb from the reset potential, each towards its own equilibrium value. The lowest value lies under the threshold and is never enough. The middle one crosses the threshold late, and the highest one crosses it early.",
  caption: "All three cells start at the reset potential, and steady excitation of different strength pulls each towards its own equilibrium potential, V_eq. Only if this lies above the threshold Θ does the cell fire. The stronger the excitation, the sooner it gets there, after the time T. The dashed parts show where the potential would go if the cell did not fire.",
  draw() {
    const gx = 44, gy = 194, X = (t: number): number => gx + 160 * t, Y = (v: number): number => gy - 262 * v, end = 1.58;
    return axes(gx, gy, 306, 184, "", "") + text(346, gy + 18, sym("t")) + text(gx - 6, 22, Vm, "end") + text(gx - 6, gy + 5, sym("V", "r"), "end") + line(gx, Y(0.3), X(1.9), Y(0.3), "pp-line pp-dash") + text(gx - 6, Y(0.3) + 5, upright("Θ"), "end") + CLIMBS.runs.map((r, i) => {
      const cls = ["pp-b", "pp-c", "pp-a"][i]!, T = i ? CLIMBS.T(r) : end, curve = (a: number, b: number, c: string): string => path(range(a, b, 60).map((t) => [X(t), Y(CLIMBS.V(r, t))]), c);
      return curve(0, T, cls) + (i ? curve(T, end, `${cls} pp-dash`) + dot(X(T), Y(0.3), 5, `${cls} pp-full`) + line(X(T), Y(0.3) + 6, X(T), gy, "pp-thin") + text(X(T), gy + 18, sym("T")) + text(X(T), gy + 35, i > 1 ? "strong" : "enough", "middle", "pp-small") : "") + line(X(end) + 6, Y(r.Veq), X(end) + 14, Y(r.Veq), cls) + text(X(end) + 18, Y(r.Veq) + (i ? 5 : 9), sym("V", "eq"), "start");
    }).join("") + text(X(1.32), Y(0.09), "never fires", "middle", "pp-small");
  },
};
/** Arrival times of spikes at a synapse, and its conductance after them in units of one jump. */
export const ARRIVE = { at: [0.4, 2, 2.4, 4.1], tau: 0.75, g: (t: number, upTo = 9): number => ARRIVE.at.slice(0, upTo).reduce((s, a) => s + (t >= a ? Math.exp((a - t) / ARRIVE.tau) : 0), 0) };
const synapse: Picture = {
  entries: ["synaptic-conductance-decay"], title: "Each spike opens channels, and they close again", w: 360, h: 222, still: 6.5, loop: 6.5,
  alt: "Four spikes arrive at a synapse. At each one the conductance jumps up by the same amount and then dies away. Two of the spikes come close together, so the second jump starts from what is left of the first, and the peak is higher.",
  caption: "Between spikes the conductance falls at a rate in step with what is left, so it drops to 37% in each time constant. Every spike adds the same jump. The second and third spikes come close together, so the third adds to what is still left. The dashed lines show how things would have gone on without the next spike.",
  draw(t) {
    const gx = 48, gy = 184, X = (q: number): number => gx + 50 * q, Y = (g: number): number => gy - 72 * g, now = Math.min(5.8, t), stops = [0, ...ARRIVE.at.filter((a) => a < now), now], seen = stops.length - 2;
    let s = axes(gx, gy, 304, 128, "", "") + text(346, gy + 18, sym("t")) + text(gx - 6, 64, sym("g", "syn"), "end") + text(gx, 20, "spikes that arrive", "start", "pp-small");
    ARRIVE.at.forEach((a, i) => { if (i < seen) { s += line(X(a), 28, X(a), 42, "pp-b pp-thick") + line(X(a), 46, X(a), Y(ARRIVE.g(a)) - 3, "pp-thin pp-dots"); if (i) s += path(range(a, Math.min(now, a + 2.2, 5.8), 24).map((q) => [X(q), Y(ARRIVE.g(q, i))]), "pp-thin pp-dash"); } });
    const trace: Pt[] = [[X(0), gy]];
    for (let i = 0; i <= seen; i++) trace.push(...range(stops[i]!, stops[i + 1]!, 24).map((q): Pt => [X(q), Y(ARRIVE.g(q, i))]));
    s += path(trace, "pp-a") + dot(...trace[trace.length - 1]!, 5, "pp-a pp-full");
    return s + (now > ARRIVE.at[3]! + ARRIVE.tau ? span(X(ARRIVE.at[3]!), gy + 12, X(ARRIVE.at[3]! + ARRIVE.tau), gy + 12, "") + text(X(ARRIVE.at[3]! + ARRIVE.tau / 2), gy + 33, sym("τ", "syn")) : "");
  },
};

// ---------- nerve fibres ----------
export const WALLS = [{ r: 9, l: 110 }, { r: 18, l: 110 }].map((f) => ({ ...f, round: 2 * Math.PI * f.r }));
const unrolled: Picture = {
  entries: ["axon-membrane-resistance"], title: "The wall of a fibre, unrolled", w: 360, h: 236, still: 0,
  alt: "Two short pieces of nerve fibre of the same length, the second twice as thick. Beside each is its wall, unrolled into a flat rectangle with the sides l and 2 pi r. The second rectangle has twice the area, with twice as many marks for the leaking current, and half the resistance.",
  caption: "Cut the wall of a fibre open and lay it flat: it is a rectangle with the sides l and 2πr. Current leaks out all over it, and each mark is an equal path through the wall. Twice the radius gives twice the area and twice as many paths, so the resistance to leaking is half as large. A fibre twice as long would do the same.",
  draw() {
    return WALLS.map(({ r, l, round }, i) => {
      const y = i ? 166 : 58, x = 16, X = 204, rows = i ? 6 : 3, cap = (cx: number, from: number, to: number): string => path(range(from, to, 30).map((a) => [cx + 0.35 * r * Math.cos(a * DEG), y - r * Math.sin(a * DEG)]), "pp-line"), rs = i ? `2${sym("r")}` : sym("r");
      return area([[x, y - r], [x + l, y - r], [x + l, y + r], [x, y + r]], "pp-glass") + cap(x, 0, 360) + cap(x + l, -90, 90) + line(x, y - r, x + l, y - r, "pp-line") + line(x, y + r, x + l, y + r, "pp-line") + range(0, 3, 3).map((j) => arrow(x + l * (0.17 + 0.22 * j), y - r - 2, x + l * (0.17 + 0.22 * j), y - r - 18, "pp-b", 7) + arrow(x + l * (0.17 + 0.22 * j), y + r + 2, x + l * (0.17 + 0.22 * j), y + r + 18, "pp-b", 7)).join("")
        + arrow(142, y, 170, y, "pp-line") + box(X, y - round / 2, l, round, "pp-glass") + box(X, y - round / 2, l, round, "pp-frame") + range(0, rows * 5 - 1, rows * 5 - 1).map((j) => dot(X + (l / 5) * ((j % 5) + 0.5), y - round / 2 + (round / rows) * (Math.floor(j / 5) + 0.5), 2.5, "pp-b pp-full")).join("") + span(X + l + 9, y + round / 2, X + l + 9, y - round / 2, "") + text(X + l + 17, y + 5, `${i ? "4π" : "2π"}${sym("r")}`, "start") + text(X - 8, y - round / 2 + 14, i ? `½${sym("R")}` : sym("R"), "end") + (i ? "" : span(X, y - round / 2 - 8, X + l, y - round / 2 - 8, sym("l"), -1))
        + text(x + l / 2, y + r + 36, `radius ${rs}`);
    }).join("");
  },
};
/** Distance in centimetres over which the voltage falls to 37%, for a fibre with a radius of 5 µm. */
export const LAMBDA = { bare: 0.05, myelin: 0.7 };
const fading: Picture = {
  entries: ["axon-signal-attenuation"], title: "How far a voltage gets without help", w: 360, h: 236, still: 0,
  alt: "Two nerve fibres one centimetre long, with the voltage along each drawn as a shaded height. Without myelin it has almost vanished after a fifth of a centimetre. With a myelin sheath about a quarter is left at the far end.",
  caption: "The shaded height is the voltage v at each place, for two fibres with a radius of 5 µm and a steady voltage v₀ at the left end. It falls to 37% over each distance λ. That is 0.05 cm without myelin and 0.7 cm with it, because the fatty myelin sheath lets much less current leak out. Neither signal is renewed here; in a living fibre, channels in the wall boost it again and again.",
  draw() {
    const x0 = 34, u = 300, H = 62;
    return ([["bare", 86, "without myelin"], ["myelin", 184, "with myelin"]] as const).map(([k, y, name]) => {
      const L = LAMBDA[k], f = (x: number): number => H * Math.exp(-x / L), top: Pt[] = range(0, 1, 120).map((x) => [x0 + u * x, y - f(x)]);
      return area([[x0, y], ...top, [x0 + u, y]]) + path(top, "pp-a") + line(x0 - 4, y, x0 - 4, y - H, "pp-thin") + text(x0 - 9, y - H + 8, sym("v", "0"), "end") + line(x0 + u * L, y, x0 + u * L, y - f(L) - 14, "pp-b pp-dash") + text(x0 + u * L + 5, y - f(L) - 8, `${sym("λ")} = ${L} cm`, "start", "pp-on") + text(352, y - H + 6, name, "end")
        + (k === "myelin" ? range(0, 9, 9).map((i) => box(x0 + 30 * i + 2, y + 4, 26, 18)).join("") + box(x0, y + 9, u, 8, "pp-nut") : box(x0, y + 9, u, 8, "pp-nut"));
    }).join("") + line(x0, 214, x0 + u, 214, "pp-line") + [[0, "0"], [0.5, "0.5"], [1, "1 cm"]].map(([x, s]) => line(x0 + u * Number(x), 210, x0 + u * Number(x), 218, "pp-line") + text(x0 + u * Number(x), 232, String(s), "middle", "pp-small")).join("") + text(x0 + 0.75 * u, 231, sym("x"));
  },
};

// ---------- wandering, sinking, balancing ----------
/** Walkers that take a random step eight times a second. The spread after t seconds is k times the root of t. */
export const WANDER = { k: 27, rate: 8, walkers: 90, seed: 13 };
const normal = (i: number, s: number): number => Math.sqrt(-2 * Math.log(1 - chance(i, s))) * Math.cos(2 * Math.PI * chance(i, s + 0.37));
const WALKS = range(0, WANDER.walkers - 1, WANDER.walkers - 1).map((w) => { const p = [0]; for (let i = 0; i < 40; i++) p.push(p[i]! + (normal(w * 41 + i, WANDER.seed) * WANDER.k) / Math.sqrt(WANDER.rate)); return p; });
export const wandered = (w: number, t: number): number => { const s = t * WANDER.rate, i = Math.floor(s), p = WALKS[w]!; return p[i]! + (s - i) * ((p[i + 1] ?? p[i]!) - p[i]!); };
const wander: Picture = {
  entries: ["diffusion-rms-distance"], title: "Four times as long, twice as far", w: 360, h: 236, still: 4, loop: 4.4,
  alt: "Ninety dots start on one line and wander off to both sides, spreading into a cloud. Below, time runs downwards. Two curves show the typical distance to each side, and three wandering tracks are drawn. After four times the time, the two curves are twice as far apart.",
  caption: "Ninety molecules start on the middle line, and each is knocked about at random in a liquid that does not flow. Below, time runs downwards and three of their tracks are drawn. The curves mark the root-mean-square distance x_rms to each side, and about two in three molecules are between them at any moment. After four times the time, this distance is only twice as large.",
  draw(t) {
    const c = 180, y0 = 92, u = 29, r = (q: number): number => WANDER.k * Math.sqrt(q), Y = (q: number): number => y0 + u * q;
    let s = box(4, 6, 352, 74, "pp-water") + line(c, 6, c, 80, "pp-thin") + line(c, y0, c, Y(4.5), "pp-thin pp-dash") + range(0, WANDER.walkers - 1, WANDER.walkers - 1).map((w) => dot(c + wandered(w, t), 10 + 66 * chance(w, 5), 3, "pp-a pp-full")).join("") + line(c - r(t), 6, c - r(t), 80, "pp-b pp-dash") + line(c + r(t), 6, c + r(t), 80, "pp-b pp-dash");
    for (const w of [4, 21, 33]) s += path(range(0, t, Math.max(1, Math.ceil(t * WANDER.rate))).map((q) => [c + wandered(w, q), Y(q)]), "pp-ring");
    s += path(range(0, 2.121, 60).map((q) => [c + r(q * q), Y(q * q)]), "pp-b") + path(range(0, 2.121, 60).map((q) => [c - r(q * q), Y(q * q)]), "pp-b");
    for (const [q, a, b] of [[1, sym("t"), sym("x", "rms")], [4, `4${sym("t")}`, `2${sym("x", "rms")}`]] as const) s += line(28, Y(q), 256, Y(q), "pp-thin pp-dots") + text(22, Y(q) + 5, a, "end") + arrow(c, Y(q), c + r(q), Y(q), "pp-line", 8) + text(262, Y(q) + 5, b, "start");
    return s + arrow(334, y0 + 4, 334, y0 + 64, "pp-thin", 8) + text(334, y0 + 82, "time", "middle", "pp-small");
  },
};
/** One random track of 140 steps. A ball with four times the radius has a quarter of the diffusion constant, so its track is drawn at half the size. */
export const TRACK = { small: 4, big: 16, steps: 140, step: 13 };
const track = (scale: number): Pt[] => { const p: Pt[] = [[0, 0]]; for (let i = 0; i < TRACK.steps; i++) p.push([p[i]![0] + scale * TRACK.step * normal(i, 45.5), p[i]![1] + scale * TRACK.step * normal(i, 70.1)]); return p; };
const balls: Picture = {
  entries: ["stokes-einstein"], title: "A small ball wanders further than a large one", w: 360, h: 226, still: 0,
  alt: "Two zigzag tracks of balls in the same liquid during the same time. The large ball has four times the radius of the small one, and its track covers half the distance.",
  caption: "Both balls are in the same still liquid at the same temperature, for the same time. The right one has four times the radius, so its diffusion constant D is a quarter. How far a ball typically gets goes with the square root of D, so this one gets half as far. The same random track is used for both, to make the comparison fair; real tracks would all differ.",
  draw() {
    const one = (scale: number, x: number, y: number, r: number): string => { const p = track(scale), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, q = p.map(([a, b]): Pt => [x + a - cx, y + b - cy]), e = q[q.length - 1]!; return path(q, "pp-ring") + line(...q[0]!, ...e, "pp-b pp-dash") + dot(...q[0]!, 3.5, "pp-b pp-full") + dot(...e, r, "pp-block"); };
    return box(4, 4, 352, 190, "pp-water") + one(1, 106, 99, TRACK.small) + one(0.5, 282, 99, TRACK.big) + text(106, 214, `radius ${sym("r")}: ${sym("D")}`) + text(282, 214, `radius 4${sym("r")}: ¼${sym("D")}`);
  },
};
/** Radii of three spheres of the same material, and how far they have sunk, in pixels. */
export const SINK = { radii: [1, 2, 3], unit: 6, v: 3.8, start: 58, floor: 206, y: (R: number, t: number): number => Math.min(SINK.start + SINK.v * R * R * t, SINK.floor - R * SINK.unit) };
const sink: Picture = {
  entries: ["sedimentation-speed"], title: "Three times as wide, nine times as fast", w: 360, h: 236, still: 3, loop: 4.6,
  alt: "Three balls with radii R, 2R and 3R sink through a liquid from the same level. In the time in which the smallest sinks one step, the middle one sinks four steps and the largest nine.",
  caption: "The three balls are of the same material, denser than the liquid, and already sink at their steady speeds. Twice the radius means four times the speed, and three times means nine times. The liquid is at rest, and the formula holds only for balls so small or so slow that it flows smoothly round them, without swirls. The balls are drawn hugely enlarged.",
  draw(t) {
    return box(16, 10, 328, SINK.floor - 10, "pp-water") + path([[16, 6], [16, SINK.floor], [344, SINK.floor], [344, 6]], "pp-ground") + SINK.radii.map((R, i) => {
      const x = [70, 170, 276][i]!, y = SINK.y(R, t), free = y < SINK.floor - R * SINK.unit - 0.01;
      return line(x - R * SINK.unit - 14, SINK.start, x, SINK.start, "pp-line") + line(x, SINK.start, x, y, "pp-thin") + dot(x, y, R * SINK.unit, "pp-block") + (free ? vector(x + R * SINK.unit + 8, y + R * SINK.unit - 2 - 7 * R * R, 0, 7 * R * R, "pp-a") + text(x + R * SINK.unit + 17, y + 6, i ? `${R * R}${sym("v")}` : sym("v"), "start") : "") + text(x, 226, i ? `${R}${sym("R")}` : sym("R"));
    }).join("");
  },
};
/** Ions on the two sides of a membrane. The proteins on side A carry the rest of the negative charge. */
export const DONNAN = { A: { Na: 9, Cl: 4 }, B: { Na: 6, Cl: 6 }, protein: 5 };
const donnan: Picture = {
  entries: ["donnan-equilibrium"], title: "Unequal sides, equal products", w: 360, h: 236, still: 0,
  alt: "Two equal boxes with a membrane between them. Side A holds a large protein with five negative charges, nine sodium ions and four chloride ions. Side B holds six of each ion. Nine times four and six times six are both 36.",
  caption: "The two sides are equally large, so the numbers of ions stand for the concentrations. Sodium and chloride can pass the membrane, but the protein cannot, and on each side the charges add up to nothing. At equilibrium the sides are not alike, yet sodium times chloride gives the same number on both. A living cell does not reach this state, because its pumps keep working.",
  draw() {
    const ion = ([x, y]: Pt, plus: boolean): string => dot(x, y, 8, "pp-nut") + charge(x, y, plus), W = 164, y = 26, H = 126;
    const mix = (na: number, cl: number, x: number, w: number, seed: number): string => { const p = spread(na + cl, x, y + 2, w, H - 4, seed), minus = p.map((_, i) => i).sort((a, b) => chance(a, seed + 2) - chance(b, seed + 2)).slice(0, cl); return p.map((q, i) => ion(q, !minus.includes(i))).join(""); };
    const blob = path(range(0, 360, 60).map((a) => { const r = 25 + 2 * Math.sin(3 * a * DEG) + Math.cos(5 * a * DEG); return [46 + r * Math.cos(a * DEG), y + 63 + 1.35 * r * Math.sin(a * DEG)]; }), "pp-block");
    const sum = (x: number, s: "A" | "B"): string => text(x, 202, `${sym("Na", s)} × ${sym("Cl", s)}`) + text(x, 222, `${DONNAN[s].Na} × ${DONNAN[s].Cl} = ${DONNAN[s].Na * DONNAN[s].Cl}`);
    return box(12, y, W, H, "pp-water") + box(184, y, W, H, "pp-water") + line(180, y - 6, 180, y + H + 6, "pp-ground pp-dash") + text(94, 18, "side A") + text(266, 18, "side B") + blob + range(0, 4, 4).map((i) => charge(46 + (i === 2 ? 0 : i % 2 ? 9 : -9), y + [45, 49, 63, 77, 81][i]!, false)).join("") + mix(9, 4, 78, 96, 3) + mix(6, 6, 188, 156, 6)
      + ion([64, 172], true) + text(78, 177, "sodium", "start") + ion([148, 172], false) + text(162, 177, "chloride", "start") + text(238, 177, "blob: protein, 5−", "start", "pp-small") + sum(94, "A") + sum(266, "B");
  },
};

// ---------- enzymes, genes and pigments ----------
/** Share of the largest rate at a concentration given in units of the Michaelis constant. */
export const busy = (s: number): number => 1 / (1 + 1 / s);
const enzymes: Picture = {
  entries: ["michaelis-menten"], title: "How many enzymes are at work?", w: 360, h: 236, still: 0,
  alt: "Three rows with eight enzyme molecules each. With the concentration of the substance at a third of the Michaelis constant, two of the eight are busy. At the Michaelis constant it is four, and at three times the constant six. A bar beside each row shows the rate, at a quarter, a half and three quarters of the largest.",
  caption: "Each notched disc is an enzyme molecule, which gives product only while one of the small dots, the substance it works on, sits in its notch. In every row there is three times as much of the substance as in the one above, but the number of busy enzymes, and with it the rate r, does not triple: it doubles, then grows by only half. The numbers of busy enzymes are averages. Really there is far more of the substance than of the enzyme, so only the ratios between the rows are to scale.",
  draw() {
    return [1 / 3, 1, 3].map((s, i) => {
      const y = 34 + i * 74, k = busy(s) * 8, x0 = 90;
      return text(8, y + 16, `${sym("S", "0")} = ${i === 0 ? "⅓" : i === 2 ? "3" : ""}${sym("k", "M")}`, "start") + spread(3 ** (i + 1), x0 - 8, y - 27, 176, 24, 4 + i).map(([x, q]) => dot(x, q, 2, "pp-b pp-full")).join("") + range(0, 7, 7).map((j) => { const x = x0 + 4 + 22 * j, cy = y + 14, on = (j * 5 + 2 * i) % 8 < k; return area([[x, cy], ...range(-45, 225, 30).map((a): Pt => [x + 9 * Math.cos(a * DEG - Math.PI), cy - 9 * Math.sin(a * DEG - Math.PI)]).map(([a, b]): Pt => [a, 2 * cy - b])], "pp-block") + (on ? dot(x, cy - 7, 3.5, "pp-b pp-full") : ""); }).join("")
        + box(276, y + 5, 72 * busy(s), 18, "pp-area") + box(276, y + 5, 72, 18, "pp-frame") + line(276 + 72 * busy(s), y + 1, 276 + 72 * busy(s), y + 27, "pp-ground") + text(180, y + 41, `${k} of 8 busy`, "middle", "pp-small") + text(312, y + 41, `${sym("r")} = ${["¼", "½", "¾"][i]} ${sym("v", "max")}`);
    }).join("");
  },
};
export const SWITCH = { n: [1, 2, 4], f: (x: number, n: number): number => x ** n / (1 + x ** n), at: (f: number, n: number): number => (f / (1 - f)) ** (1 / n) };
const hillSwitch: Picture = {
  entries: ["hill-function"], title: "From a slow dimmer to a sudden switch", w: 360, h: 240, still: 0,
  alt: "Three rising curves of the response against the concentration, on a scale in powers of ten, for Hill coefficients 1, 2 and 4. All cross at half response where x is 1. Marked lengths below show how much the concentration must grow to take the response from 10 to 90 per cent: 81 times, 9 times and 3 times.",
  caption: "All three curves pass through one half at x = 1, and n sets how suddenly they rise. For n = 1 the concentration must grow 81 times to take the response from 10% to 90%. For n = 2 it is 9 times, and for n = 4 only 3 times. Each step along the scale multiplies x by ten.",
  draw() {
    const X = (l: number): number => 184 + 112 * l, gy = 138, Y = (f: number): number => gy - 118 * f, cls = ["pp-a", "pp-b pp-dash", "pp-c pp-dots"];
    let s = line(X(-1.2), gy, X(1.35), gy, "pp-thin") + arrow(X(-1.2), gy, X(-1.2), 8, "pp-thin", 7) + text(X(-1.2) - 6, 22, sym("f"), "end") + text(352, gy + 18, sym("x")) + [[0.1, "10%"], [0.5, "½"], [0.9, "90%"]].map(([f, l]) => line(X(-1.2), Y(Number(f)), X(1.35), Y(Number(f)), "pp-thin pp-dash") + text(X(-1.2) - 6, Y(Number(f)) + 5, String(l), "end", "pp-small")).join("") + [["0.1", -1], ["1", 0], ["10", 1]].map(([l, p]) => line(X(Number(p)), gy, X(Number(p)), gy + 5, "pp-line") + text(X(Number(p)), gy + 19, String(l), "middle", "pp-small")).join("");
    SWITCH.n.forEach((n, i) => { const a = X(Math.log10(SWITCH.at(0.1, n))), b = X(Math.log10(SWITCH.at(0.9, n))), y = 178 + 23 * i; s += path(range(-1.2, 1.35, 80).map((l) => [X(l), Y(SWITCH.f(10 ** l, n))]), cls[i]!) + line(a, y, b, y, cls[i]!) + line(a, y - 5, a, y + 5, "pp-line") + line(b, y - 5, b, y + 5, "pp-line") + text(8, y + 5, `${sym("n")} = ${n}`, "start") + text(352, y + 5, `${Math.round(SWITCH.at(0.9, n) / SWITCH.at(0.1, n))} times`, "end"); });
    return s + dot(X(0), Y(0.5), 4.5, "pp-line pp-full");
  },
};
/** Of 100 excited molecules, how many hand their energy over before they send out light, at a distance in Förster radii. */
export const handed = (R: number): number => 100 / (1 + R ** 6);
const forster: Picture = {
  entries: ["forster-transfer-time"], title: "Hand it over, or send out light", w: 360, h: 240, still: 0,
  alt: "Three rows with two molecules at half the Förster radius, at the Förster radius and at twice it. The transfer time is a sixty-fourth of the fluorescence lifetime, equal to it, and sixty-four times as long. Beside each row, 98, 50 and 2 of 100 dots are full.",
  caption: "The molecule on the left has absorbed light. It can pass the energy to its neighbour, which takes the time τ on average, or send out light itself, which takes τ_fluor on average. The full dots show how many of 100 such molecules pass it on, if these are the only two ways. At half the Förster radius R₀ nearly all do, and at twice R₀ hardly any. The change is so sharp because of the sixth power.",
  draw() {
    const fl = sym("τ", "fluor"), R0 = 62;
    return text(286, 16, "pass it on", "middle", "pp-small") + [0.5, 1, 2].map((R, i) => {
      const y = 54 + i * 74, x = 28, k = Math.round(handed(R)), x2 = x + R * R0;
      return span(x, y - 20, x2, y - 20, "") + text((x + x2) / 2, y - 26, `${["½", "", "2"][i]}${sym("R", "0")}`) + line(x, y, x2, y, "pp-thin pp-dash") + dot(x, y, 9, "pp-b pp-full") + dot(x2, y, 9, "pp-wheel") + text(20, y + 28, `${sym("τ")} = ${[`${fl}/64`, fl, `64 ${fl}`][i]}`, "start") + text(278, y + 5, `${k} of`, "end") + text(278, y + 21, "100", "end")
        + range(0, 99, 99).map((j) => dot(290 + 6.4 * (j % 10), y - 27 + 6.4 * Math.floor(j / 10), 2.3, j < k ? "pp-b pp-full" : "pp-thin")).join("");
    }).join("");
  },
};
/** Two chains with p atoms. The levels are n²/(p − 1)² in one common unit, and the light lifts an electron from level p/2 to the next. */
export const CHAINS = [6, 10].map((p) => ({ p, E: (k: number): number => (k / (p - 1)) ** 2, gap: (p + 1) / (p - 1) ** 2 }));
const pigment: Picture = {
  entries: ["conjugated-chain-absorption"], title: "A longer chain takes in longer waves", w: 360, h: 240, still: 0,
  alt: "A chain of 6 atoms and a chain of 10 atoms, each above its ladder of energy levels. The lowest 3 levels of the short chain and the lowest 5 of the long chain hold two electrons each. An arrow lifts one electron to the next level. The step is about half as large in the long chain, and the wave of light drawn beside it is about twice as long.",
  caption: "Each atom gives one electron that can run along the whole chain, and each level holds two. Light is absorbed when it lifts an electron from the highest filled level to the next. In the longer chain the levels lie closer together: the step is about half as large, so the wavelength is about twice as long. This simple model leaves out the forces between the electrons.",
  draw() {
    const l = 13, y0 = 226, H = 208;
    return CHAINS.map(({ p, E, gap }, i) => {
      const x = i ? 198 : 20, top = p / 2, Y = (k: number): number => y0 - H * E(k), m = (Y(top) + Y(top + 1)) / 2, wave = 9 / gap, atoms = range(0, p - 1, p - 1).map((k): Pt => [x + l * k, 34 + (k % 2 ? 9 : 0)]);
      return text(x, 18, `${p} atoms`, "start") + path(atoms, "pp-line") + atoms.map((a) => dot(...a, 3.6, "pp-a pp-full")).join("") + range(1, top + 1, top).map((k) => line(x, Y(k), x + 76, Y(k), "pp-line") + (k <= top ? dot(x + 22, Y(k), i ? 2.6 : 3.4, "pp-a pp-full") + dot(x + 36, Y(k), i ? 2.6 : 3.4, "pp-a pp-full") : "")).join("")
        + arrow(x + 58, Y(top), x + 58, Y(top + 1) + 2, "pp-b", 8) + path(range(0, 1, 70).map((q) => [x + 86 + wave * q, m - 9 * Math.sin(2 * Math.PI * q)]), "pp-b") + span(x + 86, m + 20, x + 86 + wave, m + 20, "") + text(x + 86 + wave / 2, m + 40, i ? `2.1${sym("λ")}` : sym("λ"));
    }).join("") + arrow(8, y0, 8, 60, "pp-thin", 7) + text(16, 70, "energy", "start", "pp-small");
  },
};

// ---------- muscles and jumps ----------
/** Holding a 4.00 kg book: distances from the elbow in centimetres, forces in newtons. */
export const ARM = { r1: 4, r2: 16, r3: 38, wa: 24.5, wb: 39.2, F: (16 * 24.5 + 38 * 39.2) / 4 };
const forearm: Picture = {
  entries: ["biceps-force"], title: "A strong pull close to the elbow", w: 360, h: 240, still: 0,
  alt: "A forearm held level, with the elbow at the left and a book in the hand at the right. A very long arrow up, close to the elbow, is the pull of the biceps. Two short arrows down are the weights of the forearm and of the book. The three distances from the elbow are marked below.",
  caption: "The arrows and the distances are to scale, for a 4 kg book and a 2.5 kg forearm that are held still. The book is more than nine times as far from the elbow as the biceps, so the biceps must pull with 470 N, twelve times the weight of the book. The upper arm pushes down on the elbow joint with the difference. That force turns nothing about the elbow, so it is left out here.",
  draw() {
    const x0 = 40, y = 154, u = 7, k = 0.28, X = (r: number): number => x0 + u * r;
    let s = box(x0 - 14, 8, 26, y + 4) + box(x0 - 10, y - 10, u * 38 + 14, 22) + box(X(38) - 15, y - 36, 30, 26, "pp-nut") + dot(x0, y, 8, "pp-wheel") + arrow(X(4), y - 10, X(4), y - 10 - k * ARM.F, "pp-b") + text(X(4) + 9, 34, sym("F", "B"), "start") + text(X(4) + 9, 53, "470 N", "start") + arrow(X(16), y + 12, X(16), y + 12 + k * ARM.wa, "pp-a", 6) + arrow(X(38), y + 12, X(38), y + 12 + k * ARM.wb, "pp-a", 7);
    s += text(X(16), y - 17, `${sym("w", "a")}, 24.5 N`) + text(X(38), y - 43, `${sym("w", "b")}, 39.2 N`, "middle");
    ([[4, "1"], [16, "2"], [38, "3"]] as const).forEach(([r, i], j) => { const q = y + 28 + 20 * j; s += line(X(r), y + (j ? 26 : 14), X(r), q, "pp-thin pp-dots") + span(x0, q, X(r), q, "") + text(X(r) + 9, q + 5, sym("r", i), "start"); });
    return s;
  },
};
/** Two jumps in metres and seconds, with take-off speeds v and 2v. */
export const LEAPS = [1.715, 3.43].map((v) => ({ v, h: v ** 2 / 19.6, time: (2 * v) / 9.8, at: (s: number): number => (s < (2 * v) / 9.8 ? v * s - 4.9 * s * s : 0) }));
const leap: Picture = {
  entries: ["jump-height-takeoff-speed", "jump-height-flight-time"], title: "Twice the speed, twice the time, four times the height", w: 360, h: 236, still: 1.4, loop: 3.6,
  alt: "Two people jump straight up at the same moment. The second takes off at twice the speed, stays in the air twice as long and rises four times as high. A graph beside them shows the rise of their centres of gravity as two arches.",
  caption: "Both leave the ground at the same moment, shown four times slower than real. The right one takes off at twice the speed, so it stays in the air twice as long and rises four times as high, here 60 cm instead of 15 cm. The dot marks the centre of gravity, and the graph shows how far it has risen, drawn larger. Both land in the posture in which they took off, and there is no air resistance.",
  draw(t) {
    const s = t / 4, gx = 176, gy = 178, px = 220, py = 236, g0 = 178, m = 100 / 1.7, now = Math.min(s, 0.76);
    let q = line(6, g0, 142, g0, "pp-ground") + axes(gx, gy, 178, 172, "", "") + text(350, gy + 18, "time", "end", "pp-small") + text(gx - 4, 24, "height", "end", "pp-small");
    LEAPS.forEach(({ h, time, at }, i) => {
      const x = [36, 104][i]!, y = g0 - m * at(s), cls = i ? "pp-a" : "pp-b", X = (u: number): number => gx + px * u;
      q += person(x, y, 100) + dot(x, y - 54, 4.5, `${cls} pp-full`) + text(x, 198, i ? `2${sym("v", "0")}` : sym("v", "0")) + path(range(0, time, 50).map((u) => [X(u), gy - py * at(u)]), `${cls}${i ? "" : " pp-dash"}`) + dot(X(Math.min(now, time)), gy - py * at(now), 5, `${cls} pp-full`) + line(X(time / 2), gy - py * h, X(time / 2), gy, "pp-thin pp-dots") + text(X(time / 2) + (i ? 5 : -1), i ? gy - py * h * 0.55 : gy - py * h - 7, i ? `4${sym("h")}` : sym("h"), i ? "start" : "middle") + span(gx, gy + 11 + 20 * i, X(time), gy + 11 + 20 * i, "") + (i ? text(X(time / 2), gy + 50, `2${sym("t", "flight")}`) : text(X(time) + 7, gy + 16, sym("t", "flight"), "start"));
    });
    return q;
  },
};
/** Net upward force in three equal steps of time, in units of the weight. */
export const STEPS = [0.5, 1.2, 0.8];
const stepsOfPush: Picture = {
  entries: ["jump-takeoff-speed-impulse"], title: "Speed gathered step by step", w: 360, h: 240, still: 0,
  alt: "Above, the push of the ground on a jumper in three steps of time, drawn as three columns. The part of each column above the weight is shaded. Below, the upward speed starts at zero and rises along straight pieces, steeper where the shaded part is taller, up to the take-off speed.",
  caption: "The jumper starts from rest. Only the part of the push above the weight mg, the net force, builds up speed. Each shaded area is a net force times a step of time, and the speed grows by that area divided by the mass. The three together give the take-off speed v_f. After that the push is gone, and gravity slows the jumper down.",
  draw() {
    const gx = 58, gy = 122, w = 66, W = 49, by = 217, k = 26, X = (i: number): number => gx + w * i;
    let s = axes(gx, gy, 292, 114, "", "") + axes(gx, by, 292, 84, "", "") + text(gx - 6, 20, "push", "end", "pp-small") + text(gx - 6, gy - W + 5, mg, "end") + text(gx - 6, 150, "speed", "end", "pp-small") + text(gx - 6, by + 5, "0", "end", "pp-small"), sum = 0;
    const v: Pt[] = [[gx, by]];
    STEPS.forEach((F, i) => { s += box(X(i), gy - W * (1 + F), w, W * F, "pp-area-b") + path([[X(i), gy], [X(i), gy - W * (1 + F)], [X(i + 1), gy - W * (1 + F)], [X(i + 1), gy]], "pp-line") + text(X(i + 0.5), gy - W - (W * F) / 2 + 5, sym("F", String(i + 1))) + line(X(i + 1), gy, X(i + 1), by, "pp-thin pp-dots"); sum += F; v.push([X(i + 1), by - k * sum]); });
    const off = v[3]!;
    s += line(gx, gy - W, X(4.1), gy - W, "pp-line pp-dash") + text(X(0.5), gy - 14, `${upright("Δ")}${sym("t")}`) + arrow(X(0.5) + 14, gy - 19, X(1) - 1, gy - 19, "pp-thin", 7) + arrow(X(0.5) - 14, gy - 19, X(0) + 1, gy - 19, "pp-thin", 7) + path(v, "pp-a") + line(...off, X(4.1), off[1] + k * 1.1, "pp-a pp-dash") + dot(...off, 5, "pp-a pp-full") + text(off[0] + 4, off[1] - 11, sym("v", "f"), "start", "pp-on");
    return s + text(X(3.62), gy - 10, "in the air", "middle", "pp-small") + text(352, by + 16, "time", "end", "pp-small");
  },
};
/** Upward acceleration at four moments of a jump, in units of g. */
export const MOMENTS = [{ a: 0, name: "standing", bend: 0, up: 0 }, { a: -0.5, name: "sinking", bend: 0.45, up: 0 }, { a: 1, name: "pushing", bend: 0.8, up: 0 }, { a: -1, name: "in the air", bend: 0, up: 22 }];
const groundPush: Picture = {
  entries: ["ground-reaction-force"], title: "The push of the ground during a jump", w: 360, h: 230, still: 0,
  alt: "Four moments of a jump. In each the weight points down with the same length. The push of the ground is as long as the weight when the person stands still, half as long when the person starts to sink, twice as long when the person speeds up upwards, and absent in the air.",
  caption: "The arrow down is the weight mg, which never changes, and the arrow up is the push F of the ground. Standing still, the two are equal. When the body starts to sink, the push is smaller; to speed up upwards at the rate g it takes twice the weight; in the air there is none. The accelerations are examples.",
  draw() {
    const g0 = 166, w = 34;
    return line(4, g0, 356, g0, "pp-ground") + MOMENTS.map(({ a, name, bend, up }, i) => {
      const x = 34 + 90 * i, y = g0 - up, F = w * (1 + a), hip = y - 44 * (1 - 0.3 * bend) - 5;
      return person(x, y, 92, bend) + vector(x - 20, hip, 0, w, "pp-a") + text(x - 21, hip - 6, mg, "middle", "pp-on") + (F ? arrow(x + 32, g0, x + 32, g0 - F, "pp-b") + text(x + 32, g0 - F - 7, sym("F"), "middle", "pp-on") : text(x + 32, g0 - 8, `${sym("F")} = 0`, "middle", "pp-on")) + text(x + 8, 188, name) + text(x + 8, 210, `${sym("a")} = ${["0", `−½${sym("g")}`, sym("g"), `−${sym("g")}`][i]}`);
    }).join("");
  },
};
/** The same fall, stopped within d and within 2d. Lengths in units of d, forces in units of the weight. */
export const STOPS = [1, 2].map((d) => ({ d, h0: 6, N: 1 + 6 / d }));
const landing: Picture = {
  entries: ["landing-force"], title: "Bend your knees", w: 360, h: 236, still: 0,
  alt: "Two landings after the same fall. For each, a tall narrow strip shows the weight acting over the whole way down, and a short wide strip shows the push of the ground acting over the stopping distance. The strips of a landing have the same area. With twice the stopping distance the push is 4 instead of 7 times the weight.",
  caption: "Height runs up the page and force runs across. The weight acts over the whole way down, h₀ + d, and the push of the ground must undo this over the short distance d alone, so the two shaded areas of each landing are equal. If the person bends the knees twice as far, the average push falls from 7 to 4 times the weight. The body is taken to slow down evenly, without air resistance.",
  draw() {
    const u = 20, W = 20, touch = 162, top = touch - 6 * u;
    return line(8, touch, 356, touch, "pp-thin pp-dash") + STOPS.map(({ d, N }, i) => {
      const x = i ? 228 : 32, low = touch + d * u;
      return box(x, top, W, low - top, "pp-area") + box(x, top, W, low - top, "pp-frame") + box(x + W + 5, touch, N * W, d * u, "pp-area-b") + box(x + W + 5, touch, N * W, d * u, "pp-frame") + text(x + W / 2, top - 8, mg) + span(x - 9, touch, x - 9, top, "") + text(x - 14, (touch + top) / 2 + 5, sym("h", "0"), "end") + span(x - 9, low, x - 9, touch, "") + text(x - 14, touch + (d * u) / 2 + 6, sym("d"), "end")
        + text(x + W + 5 + (N * W) / 2, touch - 10, `${sym("N", "ave")} = ${N}${mg}`) + text(x + 62, 230, i ? "knees bent far" : "knees bent a little");
    }).join("") + text(142, 60, "area = area", "middle", "pp-small");
  },
};
/** Loads in units of F₀, the speeds they allow in units of b, and a constant a that is a quarter of F₀. */
export const HILL = { a: 0.25, V: (F: number): number => (1 + HILL.a) / (F + HILL.a) - 1, loads: [0.8, 0.4, 0.1] };
const lifting: Picture = {
  entries: ["hill-force-velocity"], title: "Heavy slowly, light quickly", w: 360, h: 236, still: 2.6, loop: 3.2,
  alt: "Three equal muscles pull up a heavy, a medium and a light load. The light load rises fastest and the heavy one slowest. On a graph of speed against force, three dots on a falling curve show the same three loads.",
  caption: "Three equal muscles, fully switched on, each lift a load at a steady speed. The loads are 0.8, 0.4 and 0.1 times F₀, the largest load that the muscle can hold still, and the area of each block shows its weight. The lighter the load, the faster the muscle shortens, and at F₀ it cannot shorten at all. The constant a is a quarter of F₀ here. In a real muscle the force also changes with the length.",
  draw(t) {
    const gx = 208, gy = 194, X = (F: number): number => gx + 120 * F, Y = (V: number): number => gy - 38 * V, names = ["pp-b", "pp-c", "pp-a"], y0 = 160;
    let s = line(8, 12, 172, 12, "pp-ground") + line(8, y0, 172, y0, "pp-thin pp-dash") + axes(gx, gy, 144, 176, "", "") + text(gx - 6, 24, sym("V"), "end") + text(352, gy + 18, sym("F")) + text(X(1), gy + 18, sym("F", "0")) + line(X(1), gy - 4, X(1), gy + 4, "pp-line") + path(range(0, 1, 60).map((F) => [X(F), Y(HILL.V(F))]), "pp-line");
    HILL.loads.forEach((F, i) => { const x = [36, 96, 148][i]!, up = 6 * HILL.V(F) * t, a = Math.sqrt(F * 2000), y = y0 - up, m = y - 34 - 12, bulge = 700 / m; // the muscle keeps its volume, so it gets thicker as it shortens
      s += path([...range(0, 1, 30).map((q): Pt => [x + bulge * Math.sin(Math.PI * q), 12 + m * q]), ...range(1, 0, 30).map((q): Pt => [x - bulge * Math.sin(Math.PI * q), 12 + m * q])], "pp-block") + line(x, 12 + m, x, y, "pp-line") + box(x - a / 2, y, a, a) + text(x, 228, `${F}${sym("F", "0")}`) + dot(X(F), Y(HILL.V(F)), 5.5, `${names[i]} pp-full`) + text(X(F) + 9, Y(HILL.V(F)) - 5, ["heavy", "medium", "light"][i]!, "start", "pp-small pp-on"); });
    return s;
  },
};
/** Activation of a muscle in milliseconds, with the signal on from 20 to 140 ms, for typical young adults. */
export const ACTIVE = (() => { const u = (t: number): number => (t >= 20 && t < 140 ? 1 : 0), a = [0], h = 0.05; for (let i = 0; i < 6000; i++) { const q = a[i]!, on = u(i * h); a.push(q + (h * (on - q)) / (on > q ? 15 * (0.5 + 1.5 * q) : 50 / (0.5 + 1.5 * q))); } return { on: 20, off: 140, u, a: (t: number): number => a[Math.round(t / h)]!, half: (from: number, up: boolean): number => { let i = Math.round(from / h); while (up ? a[i]! < 0.5 : a[i]! > a[Math.round(from / h)]! / 2) i++; return i * h - from; } }; })();
const activation: Picture = {
  entries: ["muscle-activation-dynamics"], title: "Quick on, slow off", w: 360, h: 226, still: 0,
  alt: "A signal u from the nerves switches on, stays on for a while and switches off, drawn as a dashed line with square corners. The activation a of the muscle follows as a rounded curve that rises steeply and falls more slowly.",
  caption: "The dashed line is the signal u from the nerves, and the solid one the activation a of the muscle. The activation always moves towards the signal. It gets halfway up after about 10 ms and halfway down after about 22 ms, because the time constant is different for switching on and off. The curve is computed from the model, with the typical values for young adults.",
  draw() {
    const gx = 40, gy = 170, X = (t: number): number => gx + 1.1 * t, Y = (a: number): number => gy - 126 * a, { on, off, a, half } = ACTIVE, h1 = half(on, true), h2 = half(off, false);
    return axes(gx, gy, 312, 156, "", "") + text(gx - 6, 24, sym("a"), "end") + text(gx - 6, gy + 5, "0", "end", "pp-small") + text(gx - 6, Y(1) + 5, "1", "end", "pp-small") + line(gx, Y(0.5), X(270), Y(0.5), "pp-thin pp-dots") + text(gx - 6, Y(0.5) + 5, "½", "end", "pp-small") + path([[gx, gy], [X(on), gy], [X(on), Y(1)], [X(off), Y(1)], [X(off), gy], [X(270), gy]], "pp-b pp-dash") + path(range(0, 270, 270).map((t) => [X(t), Y(a(t))]), "pp-a") + dot(X(on + h1), Y(0.5), 4.5, "pp-a pp-full") + dot(X(off + h2), Y(a(off + h2)), 4.5, "pp-a pp-full")
      + text(X(80), Y(1) - 9, "signal on") + text(X(on + h1) + 10, Y(0.5) + 18, `${Math.round(h1)} ms`, "start") + text(X(off + h2) + 10, Y(0.5) - 6, `${Math.round(h2)} ms`, "start", "pp-on") + text(X(205), Y(0.16) - 12, sym("a"), "start", "pp-on") + text(X(80), Y(0) - 10, sym("u"), "middle") + [0, 100, 200].map((t) => line(X(t), gy, X(t), gy + 5, "pp-line") + text(X(t), gy + 20, t ? `${t} ms` : "0", "middle", "pp-small")).join("") + text(346, gy + 20, sym("t"));
  },
};
/** Times of one step in seconds for a leg of 0.9 m, as a mass at the foot and as an even rod. */
export const STRIDE = { point: Math.PI * Math.sqrt(0.9 / 9.8), rod: Math.PI * Math.sqrt((2 * 0.9) / (3 * 9.8)), slow: 3 };
const stride: Picture = {
  entries: ["stepping-time-simple-pendulum", "stepping-time-rod"], title: "Two models of a swinging leg", w: 360, h: 240, still: 1.6, loop: 3.5,
  alt: "Two legs of the same length swing forward from the hip. The first has all its mass in a ball at the foot, and the second is an even rod. The rod finishes its step first. Bars below show the two times, 0.95 and 0.78 seconds, next to a band for measured steps, from 0.6 to 0.7 seconds.",
  caption: "Both legs are 0.9 m long and make one small swing forward under gravity alone, shown three times slower than real. On the left all the mass is at the foot. On the right it is spread evenly from hip to foot, and the step takes less time. Steps measured by students in the source are quicker still, 0.6 to 0.7 s. A real leg bends at the knee, and muscles help it swing.",
  draw(t) {
    const L = 122, A = 18 * DEG, y0 = 16, bx = 80, u = 230, s = t / STRIDE.slow;
    let q = box(bx + 0.6 * u, 164, 0.1 * u, 56, "pp-area-b") + text(bx + 0.65 * u, 236, "measured", "middle", "pp-small");
    ([[100, STRIDE.point, "point"], [262, STRIDE.rod, "rod"]] as const).forEach(([x, tau, k], i) => {
      const a = -A * Math.cos((Math.PI * Math.min(s, tau)) / tau), at = (r: number, w = 0, b = a): Pt => [x + r * Math.sin(b) + w * Math.cos(b), y0 + r * Math.cos(b) - w * Math.sin(b)], y = 170 + 26 * i;
      q += line(x - 30, y0 - 6, x + 30, y0 - 6, "pp-ground") + line(x, y0, ...at(L + 8, 0, -A), "pp-thin pp-dash") + line(x, y0, ...at(L + 8, 0, A), "pp-thin pp-dash") + (k === "rod" ? area([at(-3, 6), at(L, 6), at(L, -6), at(-3, -6)], "pp-block") : line(x, y0, ...at(L), "pp-line") + dot(...at(L), 9, "pp-a pp-full")) + dot(x, y0, 3.5, "pp-line pp-full") + text(bx - 8, y + 12, k === "rod" ? "even rod" : "all at foot", "end", "pp-small")
        + box(bx, y, Math.min(s, tau) * u, 16, "pp-area") + box(bx, y, tau * u, 16, "pp-frame") + text(bx + tau * u + 6, y + 13, `${tau.toFixed(2)} s`, "start", "pp-small");
    });
    return q + span(181, y0 + L, 181, y0, sym("l"));
  },
};

// Added 26 December 2026.
export const COATS = [{ d: 1, pairs: 8 }, { d: 4, pairs: 2 }]; // thickness, and charges on each face for the same voltage and area
const coats: Picture = {
  entries: ["membrane-capacitance-per-area"], title: "A thicker layer holds less charge", w: 360, h: 228, still: 0,
  alt: "Two cuts through the wall of a nerve fibre. The bare membrane of thickness d has eight plus signs on one face and eight minus signs on the other. The layer with myelin is 4d thick and has only two of each.",
  caption: "A thin insulating layer between two liquids that conduct stores charge like a capacitor, with opposite charges facing each other across it. For the same voltage and the same permittivity ε, a layer 4 times as thick holds a quarter of the charge on each piece of its area, so c is a quarter. That is what a myelin sheath does for a nerve fibre. A real sheath can be far thicker than drawn here.",
  draw() {
    const u = 23, mid = 114, w = 158;
    return COATS.map(({ d, pairs }, i) => {
      const x = 12 + 178 * i, t = (d * u) / 2;
      return area([[x, 30], [x + w, 30], [x + w, 200], [x, 200]], "pp-water") + `<rect x="${x}" y="${mid - t}" width="${w}" height="${2 * t}" class="pp-block"/>` + range(0, pairs - 1, pairs - 1).map((k) => { const a = x + (w * (k + 0.5)) / pairs; return charge(a, mid - t - 8, true, 4) + charge(a, mid + t + 8, false, 4); }).join("")
        + text(x + w / 2, 20, i ? "with myelin" : "bare membrane") + text(x + w / 2, 47, "outside") + text(x + w / 2, 194, "inside the cell") + text(x + 46, mid + 5, sym("ε")) + span(x + w - 36, mid - t, x + w - 36, mid + t, "") + text(x + w - 28, mid + 5, i ? `4${sym("d")}` : sym("d"), "start");
    }).join("") + text(180, 219, "the same voltage across both");
  },
};
export const ROUND = { R: 30, a: 7, E: [1, 2, 3].map((k) => k * k), r: (k: number, f: number): number => ROUND.R + ROUND.a * Math.cos(k * f) };
const joining: Picture = {
  entries: ["ring-energy-levels"], title: "Only whole waves fit round the ring", w: 360, h: 226, still: 0,
  alt: "Three rings of radius R with one, two and three whole waves running round them. A fourth ring has two and a half waves, whose ends do not meet. Beside them three energy levels lie at the heights 1, 4 and 9.",
  caption: "In this rough model an electron runs freely round a ring, with only energy of motion, and its wave (the wavy line, not its path) must join up with itself. So only a whole number of waves n fits round the circumference. More waves round the same ring are shorter waves, which means more momentum, and the energy grows with the square of n: 1, 4 and 9 times E_1, the energy with one wave. The forces between electrons are left out.",
  draw() {
    const ring = (x: number, y: number, k: number, cls: string): string => dot(x, y, ROUND.R, "pp-dashed") + path(range(0, 2 * Math.PI, 120).map((f): Pt => [x + ROUND.r(k, f) * Math.cos(f), y - ROUND.r(k, f) * Math.sin(f)]), cls), xs = [46, 134, 222], g = 208, k = 19;
    let s = xs.map((x, i) => ring(x, 48, i + 1, "pp-a") + text(x, 108, `${sym("n")} = ${i + 1}`)).join("") + line(xs[0]!, 48, xs[0]! - ROUND.R * Math.cos(0.5), 48 - ROUND.R * Math.sin(0.5), "pp-line") + dot(xs[0]!, 48, 2.5, "pp-line pp-full") + text(xs[0]! - 7, 62, sym("R"));
    s += ring(46, 172, 2.5, "pp-b") + dot(46 + ROUND.R, 172, 11, "pp-line") + text(98, 160, "2½ waves: the ends", "start") + text(98, 179, "do not meet, so this", "start") + text(98, 198, "does not fit", "start");
    ROUND.E.forEach((e, i) => { s += line(290, g - k * e, 320, g - k * e, "pp-a") + text(326, g - k * e + 5, `${e > 1 ? e : ""}${sym("E", "1")}`, "start"); });
    return s + arrow(278, g + 8, 278, 14, "pp-thin", 7) + line(278, g, 350, g, "pp-thin") + text(290, 16, "energy", "start");
  },
};
export const LENGTH = { gamma: 0.45, f: (L: number): number => Math.exp(-((L - 1) ** 2) / LENGTH.gamma), at: [0.6, 1, 1.4] };
const filaments: Picture = {
  entries: ["muscle-force-length"], title: "Why a muscle has a best length", w: 360, h: 246, still: 0,
  alt: "Three sketches of a thick filament with grips between thin filaments that reach in from two walls. Too short, the thin ones run past each other. At the best length every grip has a thin filament beside it. Too long, only the two outer grips on each side have one. Below, a bell curve with dots at 0.70, 1 and 0.70.",
  caption: "A muscle fibre pulls with many small grips between two kinds of filaments, and at the best length the most of them can hold. When the fibre is shorter the thin filaments get in each other's way, and when it is longer fewer grips reach, so the force falls on both sides. The sketches are not to scale and do not explain the shape of the curve, which was chosen to fit measurements, here with γ = 0.45. It is the active force only, for a fully switched-on fibre held at a fixed length: the pull of a stretched muscle that is not switched on is left out.",
  draw() {
    const U = 82, thin = 41, thick = 24, y = 28, g = 212, H = 82, X = (L: number): number => 180 + 200 * (L - 1), xs = [60, 180, 298];
    let s = axes(X(0.3), g, 296, 104, sym("L", "rel"), sym("f", "l")) + path(range(0.3, 1.7, 80).map((L): Pt => [X(L), g - H * LENGTH.f(L)]), "pp-a");
    LENGTH.at.forEach((L, i) => {
      const x = xs[i]!, w = (U * L) / 2;
      s += line(x - w, y - 18, x - w, y + 18, "pp-ground") + line(x + w, y - 18, x + w, y + 18, "pp-ground") + line(x - thick, y, x + thick, y, "pp-a pp-thick");
      for (const q of [-1, 1]) { s += line(x - w, y + 13 * q, x - w + thin, y + 13 * q, "pp-b") + line(x + w, y + 9.5 * q, x + w - thin, y + 9.5 * q, "pp-c"); for (const d of [7, 12, 17, 21.5]) s += line(x + q * d, y - 6, x + q * d, y + 6, "pp-line"); }
      s += text(x, y + 36, ["too short", "best length", "too long"][i]!) + line(x, y + 42, X(L), g - H * LENGTH.f(L) - 7, "pp-thin pp-dash") + dot(X(L), g - H * LENGTH.f(L), 5, "pp-a pp-full") + line(X(L), g - 3, X(L), g + 3, "pp-line") + text(X(L), g + 19, String(L)) + text(X(L) + [-12, 0, 12][i]!, g - H * LENGTH.f(L) + (i === 1 ? 22 : 2), i === 1 ? "1" : "0.70", ["end", "middle", "start"][i]!);
    });
    return s;
  },
};

export const NERVES: Picture[] = [
  twoPushes, decades, ghk, beam, pulls, firing, slowFast, climbs, synapse, unrolled, fading,
  wander, balls, sink, donnan, enzymes, hillSwitch, forster, pigment,
  forearm, leap, stepsOfPush, groundPush, landing, lifting, activation, stride,
  coats, joining, filaments,
];
