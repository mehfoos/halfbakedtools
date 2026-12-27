// Reaction rates, equilibrium, acids and electrochemistry.
import { area, arrow, axes, box, dot, line, path, range, span, sym, text, type Picture } from "./draw.ts";

type Pt = [number, number];
const plain = (s: string, x: string): string => `${s}<tspan dy="3" font-size="0.75em">${x}</tspan><tspan dy="-3">&#8203;</tspan>`; // an upright symbol of several letters, as pK
const At = sym("A", "t"), CA = sym("C", "A"), Kc = sym("K", "c");
/** The numbers 0 to n - 1 in an order that looks random, but is the same every time. */
const mixed = (n: number, seed: number): number[] => { const h = (i: number): number => { const v = Math.sin((i + 1) * 12.9898 + seed) * 43758.5453; return v - Math.floor(v); }; return range(0, n - 1, n - 1).sort((a, b) => h(a) - h(b)); };

// ---------- reaction rates ----------
/** Share of A left at the time u, counted in first half-lives, for a reaction of order 0, 1 or 2. */
export const LEFT = [(u: number): number => Math.max(0, 1 - u / 2), (u: number): number => 2 ** -u, (u: number): number => 1 / (1 + u)];
export const HALVINGS = [[1, 1.5, 1.75], [1, 2, 3], [1, 3, 7]]; // times at which a half, a quarter and an eighth are left
const ORDERS = ["zero order", "first order", "second order"];
const crowd: Picture = {
  entries: ["zero-order-integrated-rate-law", "first-order-integrated-rate-law", "second-order-integrated-rate-law"], title: "Three ways to run out", w: 360, h: 228, still: 1.8, loop: 5,
  alt: "Three boxes start with 64 full dots each. The full dots turn into empty ones. In the zero-order box they are all gone after twice the time of the first half. In the first-order box a quarter is left then, and in the second-order box a third.",
  caption: "Full dots are molecules of A, and empty ones have reacted. All three reactions start with the same amount and take the same time for the first half. In zero order the rate stays the same until A is gone. In first order it goes with what is left, and in second order with the square of it, so the last molecules last longest.",
  draw(t) {
    const u = Math.min(4, t * 0.9), laws = [`rate = ${sym("k")}`, `rate = ${sym("k")}${At}`, `rate = ${sym("k")}${At}²`];
    return LEFT.map((f, i) => {
      const x = 12 + i * 118, gone = 64 - Math.round(64 * f(u)), order = mixed(64, i);
      return text(x + 50, 17, ORDERS[i]) + box(x, 26, 100, 100, "pp-frame") + order.map((c, j) => dot(x + 8 + 12 * (c % 8), 34 + 12 * Math.floor(c / 8), j < gone ? 3 : 4, j < gone ? "pp-thin" : "pp-a pp-full")).join("") + text(x + 50, 146, laws[i]) + text(x + 50, 167, `${64 - gone} left`);
    }).join("") + line(40, 198, 320, 198, "pp-thin") + line(40, 198, 40 + 70 * u, 198, "pp-b pp-thick") + range(0, 4, 4).map((k) => line(40 + 70 * k, 193, 40 + 70 * k, 203, "pp-line") + text(40 + 70 * k, 219, String(k), "middle", "pp-small")).join("") + text(75, 189, "time, in first half-lives", "start", "pp-small");
  },
};
const halves: Picture = {
  entries: ["zero-order-half-life", "first-order-half-life", "second-order-half-life"], title: "Is the next half-life shorter or longer?", w: 360, h: 236, still: 0,
  alt: "Three graphs of what is left against time, one above the other. Lines mark where a half, a quarter and an eighth are left. The gaps between the lines shrink in zero order, stay the same in first order and grow in second order.",
  caption: "The upright lines mark where a half, a quarter and an eighth of A are left. The numbers count the time from one line to the next, in units of the first half-life. Each half-life starts with half as much A as the one before. That halves the next half-life in zero order, leaves it the same in first order and doubles it in second order.",
  draw() {
    const x0 = 66, U = 40, H = 42, note = ["each is half as long", "all are the same", "each is twice as long"], len = [["1", "½", "¼"], ["1", "1", "1"], ["1", "2", "4"]];
    return LEFT.map((f, i) => {
      const y = 54 + i * 76, X = (u: number): number => x0 + U * u;
      return area([[x0, y], ...range(0, i ? 7 : 2, 70).map((u): Pt => [X(u), y - H * f(u)]), [X(i ? 7 : 2), y]]) + line(x0, y, 352, y, "pp-thin") + line(x0, y - H - 4, x0, y, "pp-thin") + path(range(0, i ? 7 : 2, 70).map((u): Pt => [X(u), y - H * f(u)]), "pp-a")
        + HALVINGS[i].map((u, j) => line(X(u), y - H * f(u), X(u), y + 5, "pp-b") + text((X(u) + X(j ? HALVINGS[i][j - 1] : 0)) / 2, y + 17, len[i][j])).join("") + text(6, y - 25, ORDERS[i].split(" ")[0], "start") + text(6, y - 8, "order", "start") + text(350, y - 29, note[i], "end", "pp-small");
    }).join("");
  },
};
/** 2 A turn into 1 B. A falls as a first-order reaction; the interval runs from t1 to t2. */
export const TWO = { t1: 0.2, t2: 0.9, A: (t: number): number => Math.exp(-t), B: (t: number): number => (1 - Math.exp(-t)) / 2 };
const oneRate: Picture = {
  entries: ["reaction-rate-definition"], title: "One reaction, two slopes, one rate", w: 360, h: 218, still: 0,
  alt: "A graph of concentration against time. The curve of the reactant A falls, and the curve of the product B rises. Over the same time, the step down of A is twice as high as the step up of B.",
  caption: "Here two molecules of A turn into one of B. In the time Δt the concentration of A falls by twice as much as that of B rises. Divide each change by Δt and by its number in the equation, 2 for A and 1 for B, and both give the same rate r. The dashed lines join the ends of the step, so this is the average rate over Δt.",
  draw() {
    const gx = 40, gy = 176, k = 132, H = 146, { t1, t2, A, B } = TWO, X = (t: number): number => gx + k * t, Y = (c: number): number => gy - H * c, xa = X(t1), xb = X(t2), D = `Δ${sym("A")}`;
    return axes(gx, gy, 312, 164, sym("t"), "") + path(range(0, 2.2, 60).map((t) => [X(t), Y(A(t))]), "pp-a") + path(range(0, 2.2, 60).map((t) => [X(t), Y(B(t))]), "pp-c") + line(xa, Y(A(t1)), xb, Y(A(t2)), "pp-a pp-dash") + line(xa, Y(B(t1)), xb, Y(B(t2)), "pp-c pp-dash")
      + line(xa, Y(A(t1)), xb, Y(A(t1)), "pp-thin") + arrow(xb, Y(A(t1)), xb, Y(A(t2)) - 2, "pp-b") + line(xa, Y(B(t1)), xb, Y(B(t1)), "pp-thin") + arrow(xb, Y(B(t1)), xb, Y(B(t2)) + 2, "pp-b") + text(xb + 8, (Y(A(t1)) + Y(A(t2))) / 2 - 8, D, "start") + text(xb + 8, (Y(B(t1)) + Y(B(t2))) / 2 + 9, "half as much", "start", "pp-small")
      + [xa, xb].map((x) => line(x, gy - 4, x, gy + 12, "pp-line")).join("") + span(xa, gy + 14, xb, gy + 14, "") + text((xa + xb) / 2, gy + 34, `Δ${sym("t")}`) + [t1, t2].map((t) => dot(X(t), Y(A(t)), 4, "pp-a pp-full") + dot(X(t), Y(B(t)), 4, "pp-c pp-full")).join("") + text(gx + 12, Y(1) - 2, sym("A"), "start") + text(X(2.1), Y(B(2.1)) - 9, sym("B"));
  },
};
const pairs: Picture = {
  entries: ["bimolecular-rate-law"], title: "Counting who can meet whom", w: 360, h: 190, still: 0,
  alt: "Two boxes of equal size. In the first, lines join each of 2 molecules of A to each of 3 molecules of B, which makes 6 lines. In the second there are 4 molecules of A and again 3 of B, which makes 12 lines.",
  caption: "Each line joins an A to a B that it could meet. Twice as many A in the same space make twice as many pairs, so meetings happen twice as often, and the rate r doubles. The number of pairs is one count multiplied by the other, and the rate law multiplies the two concentrations in the same way. This holds for a reaction in one step, at a steady temperature.",
  draw() {
    return [2, 4].map((a, i) => {
      const x = 12 + i * 176, As = range(0, a - 1, a - 1).map((j): Pt => [x + 38, 90 + (j - (a - 1) / 2) * 26]), Bs = range(0, 2, 2).map((j): Pt => [x + 122, 90 + (j - 1) * 34]);
      return box(x, 34, 160, 112, "pp-frame") + As.flatMap((p) => Bs.map((q) => line(...p, ...q, "pp-line"))).join("") + As.map((p) => dot(...p, 8, "pp-a pp-full")).join("") + Bs.map((p) => dot(...p, 10, "pp-wheel")).join("") + text(x + 38, 24, `${a} A`) + text(x + 122, 24, "3 B") + text(x + 80, 170, `${3 * a} pairs, rate ${i ? "2" : ""}${sym("r")}`);
    }).join("");
  },
};
const order: Picture = {
  entries: ["rate-law"], title: "What doubling one reactant does", w: 360, h: 214, still: 0,
  alt: "A table drawn with squares for the rate. With the concentration of A as it was, there is one square for each order. With twice the concentration there is one square for order 0, two for order 1 and four for order 2.",
  caption: "Each square stands for the same rate r. The concentration of A is doubled, and that of B and the temperature stay as they were. The order m says what happens: for m = 0 nothing, for m = 1 the rate doubles, and for m = 2 it becomes four times as large. Only a measurement can tell which it is.",
  draw() {
    const u = 27, cols = [138, 218, 306], sq = (x: number, y: number, nx: number, ny: number): string => Array.from({ length: nx * ny }, (_, i) => box(x - (nx * u) / 2 + (i % nx) * u, y - (Math.floor(i / nx) + 1) * u, u - 2, u - 2)).join("");
    return line(8, 28, 352, 28, "pp-thin") + line(8, 90, 352, 90, "pp-thin") + text(10, 67, CA, "start") + text(10, 150, `2${CA}`, "start")
      + [0, 1, 2].map((m, i) => text(cols[i], 19, `${sym("m")} = ${m}`) + sq(cols[i], 78, 1, 1) + sq(cols[i], 172, m ? 2 : 1, m === 2 ? 2 : 1) + text(cols[i], 194, `${["", "2", "4"][m]}${sym("r")}`)).join("");
  },
};
/** Activation energy in units of RT₁, and the second temperature in units of the first. */
export const HILL = { Ea: 3, T2: 1.5, share: (T: number): number => Math.exp(-HILL.Ea / T) };
const hill: Picture = {
  entries: ["arrhenius-equation", "arrhenius-two-temperatures"], title: "Which collisions get over the hill?", w: 360, h: 236, still: 0,
  alt: "Left, a hill of energy that must be crossed to get from the reactants to the products. Its height is the activation energy. Beside it, two sideways curves show how the energy of collisions is shared out at two temperatures. The part above the top of the hill is shaded. It is 5 per cent at the lower temperature and 14 per cent at the higher one.",
  caption: "Only collisions with at least the energy Eₐ get over the hill. The two curves show how many collisions have each energy, in a simple model. The shaded parts lie above the top. T₂ is 1.5 times T₁, counted in kelvin, yet the shaded share is 2.7 times as large, and so is the rate constant if the frequency factor A stays the same. The hill is drawn low here: in most reactions the shares are far smaller.",
  draw() {
    const y0 = 186, u = 30, Y = (E: number): number => y0 - u * E, { Ea, T2, share } = HILL, top = Y(Ea), k = 74;
    const bell = (x: number): number => (x < 0.5 ? Ea * Math.sin(Math.PI * x) ** 2 : -0.35 + (Ea + 0.35) * Math.sin(Math.PI * x) ** 2);
    const part = (x: number, T: number, a: number, b: number, cls: string): string => area([[x, Y(a)], ...range(a, b, 50).map((E): Pt => [x + (k / T) * Math.exp(-E / T), Y(E)]), [x, Y(b)]], cls);
    const curve = (x: number, T: number, label: string): string => part(x, T, 0, Ea, "pp-area") + part(x, T, Ea, 5.8, "pp-area-b") + path(range(0, 5.8, 60).map((E): Pt => [x + (k / T) * Math.exp(-E / T), Y(E)]), "pp-line") + path(range(Ea, 5.8, 20).map((E): Pt => [x + (k / T) * Math.exp(-E / T), Y(E)]), "pp-b") + arrow(x, y0, x, 8, "pp-thin", 7) + line(x, y0, x + k + 6, y0, "pp-thin")
      + text(x + 40, Y(Ea) - 18, `${Math.round(100 * share(T))}%`) + text(x + 36, 207, label);
    return line(8, top, 352, top, "pp-thin pp-dash") + path(range(0, 1, 60).map((x): Pt => [34 + 116 * x, Y(bell(x))]), "pp-a") + line(10, y0, 34, y0, "pp-a") + line(150, Y(-0.35), 168, Y(-0.35), "pp-a") + line(34, y0, 100, y0, "pp-thin pp-dash") + arrow(92, y0, 92, top + 3, "pp-line", 8) + text(98, y0 - 40, sym("E", "a"), "start", "pp-on")
      + text(8, 207, "reactants", "start", "pp-small") + text(170, 219, "products", "end", "pp-small") + curve(184, 1, sym("T", "1")) + curve(276, T2, `${sym("T", "2")} = 1.5${sym("T", "1")}`) + text(270, 228, "how many collisions", "middle", "pp-small") + text(178, 16, "energy", "end", "pp-small");
  },
};
/** A turns into B and B into C. The rate constant of the second step in units of the first, and the time in units of 1/k₁. */
export const CHAIN = [0.25, 4].map((k) => ({ k, A: (t: number): number => Math.exp(-t), B: (t: number): number => (Math.exp(-t) - Math.exp(-k * t)) / (k - 1), top: k ** (k / (1 - k)) }));
const chain: Picture = {
  entries: ["consecutive-reactions-intermediate"], title: "A stop on the way", w: 360, h: 236, still: 1.6, loop: 7,
  alt: "Two rows of three tanks, A, B and C. A empties into B and B empties into C. In the upper row the second step is slow, and B fills to over half before it falls. In the lower row the second step is fast, and B never holds much.",
  caption: "The level in each tank is a concentration, and all of it starts as A. If the second step is slow, B piles up before it drains into C. If the second step is fast, B is used up almost as soon as it forms. The dashed line marks the highest level that B reaches. Both steps are of first order, and neither runs backwards.",
  draw(t) {
    return CHAIN.map(({ A, B, top }, i) => {
      const y = 88 + i * 116, H = 62, xs = [30, 158, 286], a = A(t), b = B(t), lv = [a, b, 1 - a - b], k2 = sym("k", "2"), k1 = sym("k", "1");
      return text(180, y - 73, i ? "fast second step" : "slow second step") + lv.map((v, j) => box(xs[j], y - H * v, 44, H * v, "pp-water") + line(xs[j], y - H * v, xs[j] + 44, y - H * v, "pp-a") + path([[xs[j], y - H - 3], [xs[j], y], [xs[j] + 44, y], [xs[j] + 44, y - H - 3]], "pp-line") + text(xs[j] + 22, y + 17, "ABC"[j])).join("")
        + arrow(84, y - 24, 148, y - 24, "pp-c") + arrow(212, y - 24, 276, y - 24, "pp-c") + text(115, y - 33, k1) + text(243, y - 33, `${k2} = ${i ? "4" : "¼"}${k1}`) + line(152, y - H * top, 208, y - H * top, "pp-b pp-dash");
    }).join("");
  },
};

// ---------- equilibrium ----------
export const BALANCE = { A: 8, B: 16, moved: 2 }; // in a short time 2 of 8 go one way and 2 of 16 the other
const balance: Picture = {
  entries: ["equilibrium-constant-rate-constants", "opposed-reactions"], title: "Still busy when nothing seems to change", w: 360, h: 186, still: 1.5, loop: 4,
  alt: "Two boxes, one with 8 molecules of A and one with 16 of B. Two molecules of A move across and turn into B, while two of B move the other way and turn into A. The numbers in the boxes stay the same.",
  caption: "A and B share one space, but are drawn apart, and the reaction takes one step each way. In the same short time 2 of the 8 A turn into B, one in four, and 2 of the 16 B turn back, one in eight. So the forward rate constant is twice the backward one. The two flows are equal, the amounts stay as they are, and B/A = 16/8 = 2 is the equilibrium constant.",
  draw(t) {
    const s = Math.min(1, Math.max(0, (t - 0.4) / 3.2)), e = s * s * (3 - 2 * s), place = (x: number): Pt[] => range(0, 15, 15).map((i) => [x + 16 + 26 * (i % 4), 44 + 28 * Math.floor(i / 4)]);
    const a = place(10).filter((_, i) => (i + Math.floor(i / 4)) % 2 === 0), b = place(240), goA = [1, 7], goB = [4, 8], mol = (x: number, y: number, isA: boolean): string => (isA ? dot(x, y, 7, "pp-a pp-full") : dot(x, y, 8, "pp-wheel"));
    const move = (p: Pt, q: Pt, lane: number, isA: boolean): string => { const h = Math.sin(Math.PI * e), y = p[1] + (q[1] - p[1]) * e; return mol(p[0] + (q[0] - p[0]) * e, y + (lane - y) * h ** 0.5, isA === e < 0.5); };
    return box(10, 28, 110, 116, "pp-frame") + box(240, 28, 110, 116, "pp-frame") + a.map((p, i) => (goA.includes(i) ? "" : mol(...p, true))).join("") + b.map((p, i) => (goB.includes(i) ? "" : mol(...p, false))).join("") + arrow(132, 40, 228, 40, "pp-c") + arrow(228, 134, 132, 134, "pp-b") + text(180, 30, "2 of 8 A") + text(180, 155, "2 of 16 B")
      + goA.map((i, j) => move(a[i], b[goB[j]], 56 + 16 * j, true)).join("") + goB.map((i, j) => move(b[i], a[goA[j]], 102 + 16 * j, false)).join("") + text(65, 168, "8 A") + text(295, 168, "16 B");
  },
};
/** A turns into B and back, with K = 3. Two mixtures of 24 molecules; number of A at the time t. */
export const SETTLE = { K: 3, n: 24, starts: [23, 1], A: (a0: number, t: number): number => 6 + (a0 - 6) * Math.exp(-1.2 * t), Q: (a0: number, t: number): number => SETTLE.n / SETTLE.A(a0, t) - 1 };
const settle: Picture = {
  entries: ["reaction-quotient", "equilibrium-constant-concentrations"], title: "Two starts, one end", w: 360, h: 212, still: 0.6, loop: 5,
  alt: "Two boxes of 24 molecules. One starts almost all A and the other almost all B. Both end with 6 of A and 18 of B. Below, on a scale of the reaction quotient, two markers move towards the equilibrium constant, one from each side.",
  caption: "This is the reaction A ⇌ B, with full dots for A and open ones for B. The first box starts almost all A, so the reaction quotient is below K and the reaction goes forwards. The second starts almost all B, so the quotient is above K and it goes backwards. At the same temperature both end at the same ratio of B to A, here 3. On the scale, each step to the next mark is ten times as much.",
  draw(t) {
    const X = (q: number): number => 160 + 84 * Math.log10(q), y = 168;
    return SETTLE.starts.map((a0, i) => {
      const x = 14 + i * 176, a = Math.round(SETTLE.A(a0, t)), order = mixed(24, 5 + i), q = X(SETTLE.Q(a0, t)), d = i ? 1 : -1;
      return box(x, 24, 156, 74, "pp-frame") + order.map((c, j) => { const isA = j < a; return dot(x + 15 + 18 * (c % 8), 39 + 22 * Math.floor(c / 8), isA ? 5.5 : 6, isA ? "pp-a pp-full" : "pp-wheel"); }).join("") + text(x + 78, 17, `${i + 1}: ${a} A and ${24 - a} B`)
        + area([[q, y + 3 * d], [q - 7, y + 15 * d], [q + 7, y + 15 * d]], "pp-block") + text(q + 14 * d, y + (i ? 16 : -6), String(i + 1), "middle", "pp-on");
    }).join("") + line(28, y, 342, y, "pp-line") + [0.1, 1, 10].map((q) => line(X(q), y - 5, X(q), y + 5, "pp-line") + text(X(q), y + 34, String(q), "middle", "pp-small")).join("") + line(X(3), y - 40, X(3), y + 26, "pp-b") + text(X(3), y - 46, `${Kc} = 3`) + arrow(30, y - 40, 120, y - 40, "pp-thin") + text(30, y - 47, "forwards", "start", "pp-small") + arrow(342, y - 40, 262, y - 40, "pp-thin") + text(342, y - 47, "backwards", "end", "pp-small") + text(348, y + 20, sym("Q", "c"), "end");
  },
};
/** Concentrations of the two ions in two saturated solutions, in units of the molar solubility s. */
export const SALT = [{ X: 1, M: 1 }, { X: 3, M: 1 / 3 }];
const salt: Picture = {
  entries: ["solubility-product", "molar-solubility-one-to-one"], title: "Two rectangles of the same area", w: 360, h: 236, still: 0,
  alt: "A graph of the concentration of one ion against that of the other. A curve divides it. A square with the side s and a long flat rectangle both have a corner on the curve and have the same area.",
  caption: "This is for a salt with one ion of each kind. On the curve the solution is saturated, and the rectangle below any of its points has the same area, the solubility product. In pure water both ions reach the solubility s, which gives the square. If the water ends up with three times as many ions X, only a third as many ions M can stay. Above the curve solid salt forms until the solution is back on it.",
  draw() {
    const gx = 44, gy = 196, u = 72, X = (c: number): number => gx + u * c, Y = (c: number): number => gy - u * c, Ksp = sym("K", "sp"), s = sym("s");
    return area([[gx, gy], [gx, Y(1)], [X(1), Y(1)], [X(1), gy]]) + area([[gx, gy], [gx, Y(1 / 3)], [X(3), Y(1 / 3)], [X(3), gy]], "pp-area-b") + axes(gx, gy, 306, 186, sym("C", "X"), sym("C", "M")) + path(range(0.41, 4.05, 80).map((c) => [X(c), Y(1 / c)]), "pp-a") + path([[gx, Y(1)], [X(1), Y(1)], [X(1), gy]], "pp-line") + path([[gx, Y(1 / 3)], [X(3), Y(1 / 3)], [X(3), gy]], "pp-b pp-dash")
      + SALT.map(({ X: x, M }, i) => dot(X(x), Y(M), 5, i ? "pp-b pp-full" : "pp-a pp-full")).join("") + text(gx - 8, Y(1) + 5, s, "end") + text(gx - 8, Y(1 / 3) + 5, `⅓${s}`, "end") + text(X(1), gy + 18, s) + text(X(3), gy + 18, `3${s}`) + text(X(0.5), Y(0.62), Ksp) + text(X(2), Y(0.12), Ksp) + text(X(2.3), Y(1.6), "solid forms") + text(X(1) + 10, Y(1) - 6, "saturated", "start", "pp-small pp-on");
  },
};

// ---------- acids and bases ----------
/** pH and pOH of three solutions at 25 °C: 1.2 × 10⁻³ mol/L of hydronium ions, pure water, and 0.0125 mol/L of hydroxide ions. */
export const MIXES = [-Math.log10(1.2e-3), 7, 14 + Math.log10(0.0125)].map((pH) => ({ pH, pOH: 14 - pH }));
const fourteen: Picture = {
  entries: ["ph-poh-sum", "ph-definition", "poh-definition", "water-ion-product"], title: "A bar of fourteen units", w: 360, h: 228, still: 0,
  alt: "Three bars of the same length, each split into pH on the left and pOH on the right. The acid has a short pH part and a long pOH part. In pure water the two are equal. In the base the pH part is long. A scale below gives the concentration of hydronium ions.",
  caption: "At 25 °C the pH and the pOH of a dilute solution in water add up to 14, so the bar always has the same length. The black mark on a bar shows, on the scale below, the concentration of hydronium ions, H₃O⁺: one unit of pH to the right means ten times fewer of them. The pOH part, counted from the right-hand end, does the same for the hydroxide ions, OH⁻. So more of one kind means fewer of the other.",
  draw() {
    const x0 = 40, u = 20, X = (p: number): number => x0 + u * p;
    return MIXES.map(({ pH, pOH }, i) => {
      const y = 28 + i * 50;
      return box(x0, y, u * pH, 18, "pp-area") + box(X(pH), y, u * pOH, 18, "pp-area-b") + box(x0, y, 14 * u, 18, "pp-frame") + line(X(pH), y - 4, X(pH), y + 22, "pp-ground") + text(x0, y - 7, `pH ${pH.toFixed(2)}`, "start") + text(X(14), y - 7, `pOH ${pOH.toFixed(2)}`, "end") + text(180, y - 7, ["an acid", "pure water", "a base"][i]);
    }).join("") + line(x0, 172, X(14), 172, "pp-line") + range(0, 14, 14).map((p) => line(X(p), 172, X(p), p % 7 ? 177 : 181, "pp-line")).join("") + [["1", 0], ["10⁻⁷", 7], ["10⁻¹⁴", 14]].map(([s, p]) => text(X(Number(p)), 197, String(s))).join("") + text(180, 218, `${sym("C", "H3O")} in mol/L`);
  },
};
/** 100 molecules of a weak acid, of which 4 are split. In four times the volume the same constant asks for a larger share. */
export const DILUTE = { first: 0.04, K: 0.04 ** 2 / 0.96, second: 0 };
DILUTE.second = (-DILUTE.K * 4 + Math.sqrt((DILUTE.K * 4) ** 2 + 16 * DILUTE.K)) / 2; // K = x²c/(1 - x) with c = 1/4
const dilute: Picture = {
  entries: ["percent-ionization", "weak-acid-hydronium", "acid-ionization-constant"], title: "More room, more of the acid splits", w: 360, h: 226, still: 0,
  alt: "Two square boxes with 100 molecules of a weak acid each. The second box has four times the area. In the small one 4 molecules are split, and in the large one 8.",
  caption: "Both boxes hold 100 molecules of the same weak acid, and the area stands for the volume of water. In four times the volume 8 of them are split instead of 4: twice the share. But these 8 have four times the room, so the concentration of hydronium ions is only half as high. The ionization constant is the same in both, and the numbers are rounded.",
  draw() {
    return [{ x: 14, a: 84, n: 4 }, { x: 182, a: 168, n: 8 }].map(({ x, a, n }, i) => {
      const split = mixed(100, 3 + i).slice(0, n), d = a / 10;
      return box(x, 180 - a, a, a, "pp-water") + box(x, 180 - a, a, a, "pp-frame") + range(0, 99, 99).map((c) => { const px = x + d * ((c % 10) + 0.5), py = 180 - a + d * (Math.floor(c / 10) + 0.5); return split.includes(c) ? dot(px, py, 4, "pp-b pp-full") : dot(px, py, 2, "pp-a pp-full"); }).join("") + text(x + a / 2, 198, `${n} of 100 split`) + text(x + a / 2, 217, `${i ? "½" : ""}${sym("C", "H3O")}`);
    }).join("") + dot(20, 32, 2, "pp-a pp-full") + text(32, 37, "whole acid, HA", "start") + dot(20, 56, 4, "pp-b pp-full") + text(32, 61, "split into", "start") + text(32, 79, "H₃O⁺ and A⁻", "start");
  },
};
/** Acetic acid and its partner base, 0.05 mol/L of each. A strong acid is added up to 0.025 mol/L. */
export const BUFFER = { pKa: -Math.log10(1.77e-5), each: 0.05, most: 0.025, pH: (x: number): number => BUFFER.pKa + Math.log10((BUFFER.each - x) / (BUFFER.each + x)), water: (x: number): number => -Math.log10((x + Math.sqrt(x * x + 4e-14)) / 2) };
const buffer: Picture = {
  entries: ["henderson-hasselbalch", "pka-definition"], title: "Acid added to a buffer and to plain water", w: 360, h: 226, still: 6, loop: 6,
  alt: "A bar is split into the base A minus and the acid HA. As a strong acid is added, the part of A minus shrinks from half of the bar to a quarter of it. On a pH scale below, the buffer moves only from 4.75 to 4.27, while plain water goes from 7 to 1.6.",
  caption: "The same amount of a strong acid is added to a litre of buffer and to a litre of plain water, at 25 °C. In the buffer, the base A⁻ takes up the added hydrogen ions and becomes HA. Its pH starts at the pK of the acid, because there is as much A⁻ as HA. It falls by half a unit, and that of plain water by more than five. The added acid takes up almost no room.",
  draw(t) {
    const x = BUFFER.most * Math.min(1, t / 4) ** 3, w = 300 * ((BUFFER.each - x) / (2 * BUFFER.each)), X = (p: number): number => 84 + 34 * (p - 1), pointer = (y: number, a: number, b: number, cls: string): string => line(X(1), y, X(8), y, "pp-thin") + (a - b > 0.03 ? line(X(a), y, X(b), y, `${cls} pp-thick`) : "") + dot(X(a), y, 4, "pp-wheel") + dot(X(b), y, 6, `${cls} pp-full`);
    return box(30, 32, w, 26, "pp-area") + box(30 + w, 32, 300 - w, 26, "pp-area-b") + box(30, 32, 300, 26, "pp-frame") + line(30 + w, 28, 30 + w, 62, "pp-ground") + text(30 + w / 2, 50, "A⁻") + text(180 + w / 2, 50, "HA") + text(30, 20, "in the buffer", "start", "pp-small") + text(330, 20, `acid added: ${x.toFixed(3)} mol/L`, "end", "pp-small")
      + pointer(108, BUFFER.pKa, BUFFER.pH(x), "pp-a") + pointer(148, 7, BUFFER.water(x), "pp-b") + text(8, 113, "buffer", "start") + text(8, 153, "water", "start") + line(X(BUFFER.pKa), 86, X(BUFFER.pKa), 182, "pp-thin pp-dash") + text(X(BUFFER.pKa), 81, plain("pK", "a")) + line(X(1), 182, X(8), 182, "pp-line") + range(1, 8, 7).map((p) => line(X(p), 182, X(p), 188, "pp-line") + text(X(p), 203, String(p), "middle", "pp-small")).join("") + text(8, 203, "pH", "start");
  },
};

// ---------- electrochemistry ----------
export const METALS = { Ag: 0.7996, Cu: 0.34, F: 96485, RT: 8.314462618 * 298.15 };
export const cellStd = METALS.Ag - METALS.Cu;
const cell: Picture = {
  entries: ["cell-potential-standard"], title: "The voltage is a difference in height", w: 360, h: 236, still: 1, loop: 4,
  alt: "Left, a copper and a silver electrode stand in two beakers joined by a salt bridge. Electrons go through a wire and a lamp from the copper to the silver. Right, a scale of electrode potentials with hydrogen at 0, copper at 0.34 and silver at 0.80 volts. The gap between copper and silver is 0.46 volts.",
  caption: "Copper gives off electrons, so it is the anode, and silver ions take them up at the cathode. On the right are the two electrode potentials, counted from hydrogen, all under standard conditions. The standard cell potential is the gap between them. While a current flows, the voltage at the lamp is somewhat lower.",
  draw(t) {
    const Y = (E: number): number => 196 - 190 * E, route: Pt[] = [[52, 100], [52, 34], [164, 34], [164, 100]], total = 66 + 112 + 66, at = (d: number): Pt => (d < 66 ? [52, 100 - d] : d < 178 ? [52 + d - 66, 34] : [164, 34 + d - 178]);
    const beaker = (x: number): string => box(x, 134, 80, 62, "pp-water") + path([[x, 118], [x, 196], [x + 80, 196], [x + 80, 118]], "pp-line");
    let s = beaker(12) + beaker(124) + path([[78, 170], [78, 110], [138, 110], [138, 170]], "pp-ground") + path(route, "pp-line") + box(44, 96, 16, 86) + box(156, 96, 16, 86);
    for (let i = 0; i < 6; i++) { const d = ((i + t / 2) * (total / 6)) % total, p = at(d); if (Math.hypot(p[0] - 108, p[1] - 34) > 17) s += dot(...p, 4.5, "pp-b pp-full"); }
    s += dot(108, 34, 13, "pp-wheel") + line(99, 25, 117, 43, "pp-line") + line(99, 43, 117, 25, "pp-line") + arrow(66, 14, 92, 14, "pp-b", 8) + text(98, 18, "electrons", "start", "pp-small") + text(108, 103, "salt bridge", "middle", "pp-small") + text(52, 214, "copper") + text(52, 230, "anode", "middle", "pp-small") + text(164, 214, "silver") + text(164, 230, "cathode", "middle", "pp-small");
    return s + line(232, 200, 232, 14, "pp-thin") + [["silver", METALS.Ag, "0.80 V"], ["copper", METALS.Cu, "0.34 V"], ["hydrogen", 0, "0 V"]].map(([a, E, v], i) => line(226, Y(Number(E)), 352, Y(Number(E)), i === 2 ? "pp-thin" : i ? "pp-c" : "pp-a") + text(236, Y(Number(E)) + (i ? 17 : -7), String(a), "start", "pp-small") + text(352, Y(Number(E)) + (i ? 17 : -7), String(v), "end", "pp-small")).join("") + span(252, Y(METALS.Cu), 252, Y(METALS.Ag), "") + text(262, Y(0.6) + 2, sym("E", "cell,std"), "start") + text(262, Y(0.6) + 20, "0.46 V", "start");
  },
};
/** Silver and copper cell: Cu + 2 Ag⁺ → Cu²⁺ + 2 Ag, from 1 mol/L of each ion in equal volumes. The share a of the silver ions is left. */
export const FLAT = { n: 2, logK: (FL: number): number => (2 * METALS.F * FL) / (METALS.RT * Math.LN10), Q: (a: number): number => (1.5 - a / 2) / (a * a), E: (Q: number): number => cellStd - (METALS.RT / (2 * METALS.F)) * Math.log(Q) };
export const lastShare = Math.sqrt(1.5 / 10 ** FLAT.logK(cellStd)); // the share left at equilibrium, very nearly
const flat: Picture = {
  entries: ["nernst-equation", "standard-cell-potential-equilibrium"], title: "How a battery goes flat", w: 360, h: 232, still: 3, loop: 6,
  alt: "Two graphs of the cell potential of a silver and copper cell. Against Q, on a scale in powers of ten, it falls along a straight line and reaches zero at Q equal to K. Against the share of silver ions used up, it stays almost level and then drops to zero at the very end.",
  caption: "The cell starts with 1 mol/L of silver ions and of copper ions, in equal volumes, at 25 °C. Left, its voltage falls along a straight line, because each step along the scale multiplies Q. It is the standard value where Q is 1, and zero at equilibrium, where Q is K, about 3 × 10¹⁵. Right is the same fall, drawn against the share of the silver ions used up: the voltage hardly drops until they are nearly gone. Concentrations are put in as they are, as the source does; in so strong a solution the real voltage differs a little.",
  draw(t) {
    const v = Math.min(1, t / 5.2), a = v < 0.7 ? 1 - (0.95 * v) / 0.7 : 0.05 * (lastShare / 0.05) ** ((v - 0.7) / 0.3), Q = FLAT.Q(a), E = Math.max(0, FLAT.E(Q)), lk = FLAT.logK(cellStd), x1 = 58, x2 = 228, gy = 168, Y = (e: number): number => gy - 270 * e, X = (l: number): number => x1 + 6.9 * l;
    const curve: Pt[] = [...range(1, 0.04, 40), ...range(-1.4, Math.log10(lastShare), 30).map((l) => 10 ** l)].map((s) => [x2 + 112 * (1 - s), Y(Math.max(0, FLAT.E(FLAT.Q(s))))]);
    return axes(x1, gy, 128, 150, "", "") + axes(x2, gy, 126, 150, "", "") + text(x1 - 7, 30, sym("E", "cell"), "end") + line(x1 - 4, Y(cellStd), x1, Y(cellStd), "pp-line") + text(x1 - 7, Y(cellStd) + 5, "0.46 V", "end", "pp-small") + text(x1 - 7, gy + 5, "0", "end", "pp-small") + line(X(0), Y(cellStd), X(lk), gy, "pp-a") + path(curve, "pp-a") + line(X(Math.log10(Q)), Y(E), x2 + 112 * (1 - a), Y(E), "pp-thin pp-dash")
      + dot(X(Math.log10(Q)), Y(E), 5.5, "pp-b pp-full") + dot(x2 + 112 * (1 - a), Y(E), 5.5, "pp-b pp-full") + [["1", 0], ['10<tspan dy="-5" font-size="0.75em">5</tspan>', 5], ['10<tspan dy="-5" font-size="0.75em">10</tspan>', 10]].map(([s, l]) => line(X(Number(l)), gy, X(Number(l)), gy + 5, "pp-line") + text(X(Number(l)), gy + 20, String(s), "middle", "pp-small")).join("") + line(X(lk), gy, X(lk), gy + 5, "pp-line") + text(X(lk) + 2, gy + 20, sym("K")) + text(x1 + 58, gy + 44, sym("Q")) + ["0", "50%", "100%"].map((s, i) => line(x2 + 56 * i, gy, x2 + 56 * i, gy + 5, "pp-line") + text(x2 + 56 * i, gy + 20, s, "middle", "pp-small")).join("") + text(x2 + 58, gy + 44, "silver ions used", "middle", "pp-small");
  },
};
export const PLATED = [{ name: "silver", n: 1, M: 107.9 }, { name: "copper", n: 2, M: 63.55 }, { name: "aluminium", n: 3, M: 26.98 }].map((m) => ({ ...m, atoms: 6 / m.n, mass: (6 / m.n) * m.M }));
const plated: Picture = {
  entries: ["electrolysis-mass", "electrolysis-charge"], title: "What six electrons can lay down", w: 360, h: 230, still: 0,
  alt: "Three rows with six electrons each. They make 6 atoms of silver, 3 of copper or 2 of aluminium. Bars beside them show the masses for six moles of electrons: 647, 191 and 54 grams.",
  caption: "The same current I for the same time t carries the same number of electrons through each cell. A silver ion needs one electron to become an atom, a copper ion here two and an aluminium ion three. So the same charge makes fewer atoms, and the masses differ even more, because the atoms do too. The bars show the masses for six moles of electrons.",
  draw() {
    return PLATED.map(({ name, n, atoms, mass }, i) => {
      const y = 22 + i * 72, d = 24, x0 = 20, w = (mass / PLATED[0].mass) * 170;
      return text(8, y - 4, name, "start") + text(150, y - 4, `${n} per atom`, "end") + range(0, 5, 5).map((j) => { const cx = x0 + d * j, c = x0 + d * (Math.floor(j / n) * n + (n - 1) / 2); return line(cx, y + 12, c, y + 38, "pp-thin") + dot(cx, y + 12, 6, "pp-nut") + line(cx - 3, y + 12, cx + 3, y + 12, "pp-b"); }).join("") + range(0, atoms - 1, atoms - 1).map((j) => dot(x0 + d * (j * n + (n - 1) / 2), y + 38, 9, "pp-block")).join("")
        + box(176, y + 14, w, 24) + text(w > 100 ? 176 + w / 2 : 182 + w, y + 31, `${Math.round(mass)} g`, w > 100 ? "middle" : "start");
    }).join("");
  },
};

// Added 26 December 2026.
/** A and B react one to one, from 2 and 1 in any one unit. Time u in units of 1/((A₀ − B₀)k). */
export const SURPLUS = { A0: 2, B0: 1, B: (u: number): number => 1 / (2 * Math.exp(u) - 1), A: (u: number): number => 1 + 1 / (2 * Math.exp(u) - 1) };
const surplus: Picture = {
  entries: ["second-order-two-reactants"], title: "B runs out, and the surplus of A stays", w: 360, h: 236, still: 0,
  alt: "Two falling curves of concentration against time. A starts at twice the height of B and levels off, while B falls to nothing. Upright arrows of equal length show that the gap between them stays the same. The ratio of A to B grows from 2 to 40.",
  caption: "One A is used up for each B, so the gap between the curves never changes. B runs out, and A levels off at what is left over, A₀ − B₀. In each equal step of time the ratio A_t/B_t is multiplied by the same factor, about 2.7 for the steps marked here. The rate is k A_t B_t at a steady temperature, and the two starting amounts must differ.",
  draw() {
    const gx = 58, gy = 168, k = 78, H = 68, { A, B, A0, B0 } = SURPLUS, X = (u: number): number => gx + k * u, Y = (c: number): number => gy - H * c, gap = `${sym("A", "0")} − ${sym("B", "0")}`;
    return axes(gx, gy, 296, 156, sym("t"), "") + text(gx + 12, 19, "concentration", "start") + line(X(0.7), Y(1), X(3.7), Y(1), "pp-thin pp-dash") + path(range(0, 3.6, 80).map((u) => [X(u), Y(A(u))]), "pp-a") + path(range(0, 3.6, 80).map((u) => [X(u), Y(B(u))]), "pp-c")
      + range(0, 3, 3).map((u) => { const x = X(u), m = (Y(A(u)) + Y(B(u))) / 2; return arrow(x, m, x, Y(A(u)) + 1, "pp-b", 8) + arrow(x, m, x, Y(B(u)) - 1, "pp-b", 8) + line(x, gy, x, gy + 5, "pp-line") + text(x, gy + 52, String(Number((A(u) / B(u)).toPrecision(2)))); }).join("")
      + text(gx - 7, Y(A0) + 5, sym("A", "0"), "end") + text(gx - 7, Y(B0) + 5, sym("B", "0"), "end") + text(X(0.45), Y(A(0.45)) - 10, At, "start") + text(X(0.42), Y(B(0.42)) + 20, sym("B", "t"), "end") + text(X(2) + 8, Y(0.5), gap, "start") + text(X(2.5), Y(1) - 16, "left over", "middle", "pp-small") + text(X(1.5), gy + 22, "equal steps of time", "middle", "pp-small") + text(8, gy + 52, `${At}/${sym("B", "t")}`, "start");
  },
};
/** A turns into B and into C at once, with k₁ = 2 k₂. Levels as shares of a full tank; s = k₂t. */
export const FORK = { k1: 2, k2: 1, end: 1.5, levels: (s: number): [number, number, number] => { const a = Math.exp(-3 * s); return [a, (2 / 3) * (1 - a), (1 / 3) * (1 - a)]; } };
/** A flow drawn as a slanting arrow of width w. */
const band = (x1: number, y1: number, x2: number, y2: number, w: number, cls: string): string => { const L = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / L, v = (y2 - y1) / L, at = (p: number, q: number): Pt => [x1 + u * p - v * q, y1 + v * p + u * q]; return area([at(0, -w / 2), at(L - 14, -w / 2), at(L - 14, -w / 2 - 5), at(L, 0), at(L - 14, w / 2 + 5), at(L - 14, w / 2), at(0, w / 2)], cls); };
const fork: Picture = {
  entries: ["competitive-reactions-ratio"], title: "Two outlets, always two to one", w: 360, h: 230, still: 1.08, loop: 7,
  alt: "A tank A empties into two others at once. The arrow to tank B is twice as wide as the one to tank C. The level in B is at every moment twice as high as the level in C.",
  caption: "The level in each tank is a concentration. A drains through two outlets at once, and here k₁ is twice k₂, so B gets twice as much as C at every moment, early or late: the dashed lines in tank B mark once and twice the level in C. In the end two thirds of A have become B and one third C. This needs two first-order reactions that do not run backwards, only A at the start and a steady temperature.",
  draw(t) {
    const H = 118, w = 60, [a, b, c] = FORK.levels((FORK.end * t) / 7), Bt = sym("B", "t"), Ct = sym("C", "t");
    const tank = (x: number, y: number, full: number, v: number, name: string): string => box(x, y - H * v, w, H * v, "pp-water") + line(x, y - H * v, x + w, y - H * v, "pp-a") + path([[x, y - full], [x, y], [x + w, y], [x + w, y - full]], "pp-line") + text(x + w / 2, y + 18, name);
    return tank(24, 176, H + 4, a, "A") + tank(226, 98, 86, b, "B") + tank(226, 206, 58, c, "C") + band(94, 104, 216, 66, 12, "pp-c pp-full") + band(94, 144, 216, 182, 6, "pp-c pp-full") + text(140, 72, sym("k", "1")) + text(140, 190, `${sym("k", "2")} = ½${sym("k", "1")}`)
      + line(220, 98 - H * c, 292, 98 - H * c, "pp-b pp-dash") + line(220, 98 - 2 * H * c, 292, 98 - 2 * H * c, "pp-b pp-dash") + line(220, 206 - H * c, 292, 206 - H * c, "pp-b pp-dash") + text(298, 132, `${Bt} = 2${Ct}`, "start");
  },
};
/** Pairs of an acid and its base at 25 °C. K_a of formic and of acetic acid and K_b of ammonia are those of the records; the partner follows from K_w. */
export const PARTNERS = [["formic acid", "formate", 1.8e-4], ["acetic acid", "acetate", 1.8e-5], ["ammonium", "ammonia", 1e-14 / 1.8e-5]].map(([acid, base, Ka]) => ({ acid: String(acid), base: String(base), Ka: Number(Ka), Kb: 1e-14 / Number(Ka) }));
const tenTo = (e: number): string => `10<tspan dy="-5" font-size="0.75em">−${e}</tspan>`, power = (x: number): string => { const e = Math.floor(Math.log10(x)); return `${(x / 10 ** e).toFixed(1)} × ${tenTo(-e)}`; };
const partners: Picture = {
  entries: ["conjugate-pair-constants"], title: "The stronger the acid, the weaker its base", w: 360, h: 226, still: 0,
  alt: "Three bars of the same length, each split into a part for an acid and a part for its base. For formic acid the acid part is shortest and the base part longest. For ammonium it is the other way round.",
  caption: "Each bar is an acid and the base that is left when it has given away one hydrogen ion. The length of a part counts the powers of ten by which its constant lies below 1, so a short part means a large constant. Multiplying K_a by K_b adds the two lengths, and at 25 °C that always makes 14, for K_w = 10⁻¹⁴. So the stronger acid of two has the weaker base.",
  draw() {
    const x0 = 26, u = 22, X = (p: number): number => x0 + u * p;
    return PARTNERS.map(({ acid, base, Ka, Kb }, i) => {
      const y = 28 + i * 54, m = X(-Math.log10(Ka));
      return box(x0, y, m - x0, 24, "pp-area") + box(m, y, X(14) - m, 24, "pp-area-b") + box(x0, y, 14 * u, 24, "pp-frame") + line(m, y - 4, m, y + 28, "pp-ground") + text((x0 + m) / 2, y + 17, acid) + text((m + X(14)) / 2, y + 17, base) + text(x0, y - 8, `${sym("K", "a")} = ${power(Ka)}`, "start") + text(X(14), y - 8, `${sym("K", "b")} = ${power(Kb)}`, "end");
    }).join("") + line(x0, 184, X(14), 184, "pp-line") + range(0, 14, 14).map((p) => line(X(p), 184, X(p), p % 7 ? 189 : 193, "pp-line")).join("") + [0, 7, 14].map((p) => text(X(p), 210, p ? tenTo(p) : "1")).join("");
  },
};
/** Zinc and copper ions, Zn + Cu²⁺ → Zn²⁺ + Cu, with the electrode potentials of the quantity pages: the charge for one mole of zinc in coulombs, and the work in kJ. */
export const DANIELL = { n: 2, E: 0.34 + 0.7618, charge: 2 * METALS.F, work: 0 };
DANIELL.work = (DANIELL.charge * Number(DANIELL.E.toFixed(2))) / 1000;
const chargeTimesVolts: Picture = {
  entries: ["maximum-electrical-work", "cell-free-energy"], title: "Charge times voltage", w: 360, h: 206, still: 0,
  alt: "On the left a rectangle: its width is the charge that passes, 193 000 coulombs, its height the voltage, 1.10 volts, and its area the work, 212 kilojoules. On the right the Gibbs energy of the cell falls by the same 212 kilojoules, and an arrow leads from there to the rectangle.",
  caption: "For each mole of zinc that reacts, two moles of electrons go round the circuit, a charge nF of about 193 000 C. Charge times voltage is the most work they can do, here 212 kJ, and a real cell gives less. The Gibbs energy G of the cell falls by as much, so w_max and ΔG count as negative. This is at 25 °C with everything in its standard state, where E_cell is E_cell,std.",
  draw() {
    const x = 70, y = 50, w = 112, h = 88, q = 236, G = sym("G");
    return text(126, 18, "in the circuit") + text(284, 18, "in the cell") + box(x, y, w, h, "pp-area-b") + box(x, y, w, h, "pp-frame") + span(x - 10, y + h, x - 10, y, "") + text(x - 18, y + h / 2 - 3, sym("E", "cell"), "end") + text(x - 18, y + h / 2 + 17, "1.10 V", "end") + span(x, y + h + 12, x + w, y + h + 12, "") + text(x + w / 2, y + h + 35, `${sym("n")}${sym("F")} = 193 000 C`) + text(x + w / 2, y + h / 2 - 4, "work") + text(x + w / 2, y + h / 2 + 15, `${Math.round(DANIELL.work)} kJ`)
      + range(0, 3, 3).map((i) => dot(x + 8 + 17 * i, y - 12, 4.5, "pp-wheel") + line(x + 5.5 + 17 * i, y - 12, x + 10.5 + 17 * i, y - 12, "pp-b")).join("") + arrow(x + 70, y - 12, x + w, y - 12, "pp-line", 8)
      + line(q, y, 336, y, "pp-ground") + line(q, y + h, 336, y + h, "pp-ground") + text(286, y - 9, "Zn + Cu²⁺") + text(286, y + h + 20, "Zn²⁺ + Cu") + arrow(322, y, 322, y + h - 1, "pp-a") + arrow(313, y + h / 2, x + w + 8, y + h / 2, "pp-b") + text(256, y + h / 2 - 10, "work") + text(286, y + h + 48, `${"Δ"}${sym("G", "std")} = −${Math.round(DANIELL.work)} kJ`) + arrow(348, y + h + 6, 348, 34, "pp-thin", 7) + text(348, 26, G);
  },
};

export const REACTIONS: Picture[] = [crowd, halves, oneRate, pairs, order, hill, chain, balance, settle, salt, fourteen, dilute, buffer, cell, flat, plated, surplus, fork, partners, chargeTimesVolts];
