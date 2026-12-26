import { test } from "node:test";
import assert from "node:assert/strict";
import { plot, niceTicks, logTicks, sampleSeries, tickLabel } from "./plot.ts";
import type { PlotSpec } from "./plot.ts";

/** Checks that every opened tag is closed in order; returns the counts of each tag name. */
function wellFormed(svg: string): Record<string, number> {
  const stack: string[] = [];
  const counts: Record<string, number> = {};
  const re = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+="[^"<>]*")*)\s*(\/?)>/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(svg))) {
    assert.ok(!svg.slice(last, m.index).includes("<"), `stray < before ${m[0]}`);
    assert.ok(!svg.slice(last, m.index).includes(">"), `stray > before ${m[0]}`);
    last = re.lastIndex;
    const [, closing, name, , selfClose] = m;
    if (closing) assert.equal(stack.pop(), name, `unbalanced </${name}>`);
    else {
      counts[name] = (counts[name] ?? 0) + 1;
      if (!selfClose) stack.push(name);
    }
  }
  assert.equal(svg.slice(last), "");
  assert.deepEqual(stack, []);
  return counts;
}

const isMultipleOf125 = (ticks: number[]) => {
  const step = ticks[1] - ticks[0];
  const mag = Math.pow(10, Math.floor(Math.log10(step)));
  const norm = Math.round((step / mag) * 1e6) / 1e6;
  return [1, 2, 5, 10].includes(norm) && ticks.every((t) => Math.abs(t / step - Math.round(t / step)) < 1e-6 * Math.max(1, Math.abs(t / step)));
};

const base = (over: Partial<PlotSpec> = {}): PlotSpec => ({
  width: 640,
  height: 360,
  x: { label: "x (m)", min: 0, max: 10 },
  y: { label: "y (m²)" },
  series: [{ label: "Square", f: (x) => x * x }],
  ariaLabel: "A test graph.",
  ...over,
});

test("niceTicks", () => {
  assert.deepEqual(niceTicks(0, 10), [0, 2, 4, 6, 8, 10]);
  for (const [a, b] of [[0, 1], [-3.2, 7.9], [0, 1e-9], [1, 1 + 1e-9], [0, 3e8], [-5e-7, 2e-7]]) {
    const t = niceTicks(a, b);
    assert.ok(t.length >= 3 && t.length <= 8, `${a}..${b}: ${t}`);
    assert.ok(t.every((v) => v >= a && v <= b), `${a}..${b} inside: ${t}`);
    assert.ok(isMultipleOf125(t), `${a}..${b} steps: ${t}`);
  }
  assert.deepEqual(niceTicks(0, 1), [0, 0.2, 0.4, 0.6, 0.8, 1]);
  assert.deepEqual(niceTicks(0, 3e8), [0, 5e7, 1e8, 1.5e8, 2e8, 2.5e8, 3e8]);
});

test("logTicks", () => {
  assert.deepEqual(logTicks(1, 1e6), [1, 10, 100, 1000, 1e4, 1e5, 1e6]);
  assert.deepEqual(logTicks(1, 50), [1, 2, 5, 10, 20, 50]);
  assert.deepEqual(logTicks(-1, 10), []);
  assert.deepEqual(logTicks(1e-2, 1e14), [1, 1e3, 1e6, 1e9, 1e12]);
});

test("tickLabel", () => {
  assert.equal(tickLabel(0, 0.5), "0");
  assert.equal(tickLabel(0.5, 0.5), "0.5");
  assert.equal(tickLabel(1500, 500), "1500");
  assert.equal(tickLabel(2e5, 1e5), "2 × 10⁵");
  assert.equal(tickLabel(5e-3, 1e-3), "5 × 10⁻³");
  assert.equal(tickLabel(-2, 1), "\u22122");
  assert.equal(tickLabel(-1.5e8, 5e7), "\u22121.5 × 10⁸");
  assert.equal(tickLabel(0.30000000000000004, 0.1), "0.3");
});

test("sampleSeries", () => {
  const s = sampleSeries(Math.sqrt, -1, 1, 101, false);
  assert.equal(s.length, 1);
  assert.ok(s[0][0].x >= 0);
  const r = sampleSeries((x) => 1 / x, -1, 1, 400, false);
  assert.ok(r.flat().every((p) => Number.isFinite(p.y)));
  const g = sampleSeries((x) => (Math.abs(x) < 0.3 ? NaN : x), -1, 1, 50, false);
  assert.equal(g.length, 2);
  const l = sampleSeries((x) => x, 1, 1000, 4, true);
  assert.deepEqual(l[0].map((p) => Math.round(p.x)), [1, 10, 100, 1000]);
});

test("plot of x² is clean", () => {
  const r = plot(base());
  assert.ok(r.svg.startsWith("<svg"));
  const c = wellFormed(r.svg);
  assert.equal(c.path, 1);
  assert.deepEqual(r.notes, []);
  assert.ok(r.scale.yMin <= 0 && r.scale.yMax >= 100);
  assert.ok(!r.svg.includes("NaN") && !r.svg.includes("Infinity"));
  assert.ok(!r.svg.includes("<script") && !r.svg.includes("<style"));
});

test("plot of 1/x is robust and broken at the pole", () => {
  const r = plot(base({ x: { label: "x", min: -1, max: 1 }, series: [{ label: "Inverse", f: (x) => 1 / x }] }));
  wellFormed(r.svg);
  assert.ok(r.notes.some((n) => /'Inverse' leaves the top of the graph near x = /.test(n)), r.notes.join("|"));
  assert.ok(r.notes.some((n) => /leaves the bottom/.test(n)));
  assert.ok(Number.isFinite(r.scale.yMin) && Number.isFinite(r.scale.yMax));
  assert.ok(Math.abs(r.scale.yMin) < 1e4 && Math.abs(r.scale.yMax) < 1e4);
  const d = /<path d="([^"]+)"/.exec(r.svg)![1];
  assert.equal(d.match(/M/g)!.length, 2, "two separate pieces");
  assert.ok(r.svg.includes("<polygon"), "edge markers drawn");
});

test("pole of tan with sign change is not joined", () => {
  const r = plot(base({ x: { label: "x", min: 0, max: 3 }, series: [{ label: "Tan", f: Math.tan }] }));
  wellFormed(r.svg);
  const d = /<path d="([^"]+)"/.exec(r.svg)![1];
  assert.ok(d.match(/M/g)!.length >= 2);
});

test("steep but continuous curve is joined", () => {
  const r = plot(base({ x: { label: "x", min: -1, max: 1 }, y: { label: "y", min: -0.5, max: 0.5 }, series: [{ label: "Step", f: (x) => Math.tanh(x * 2000) }], samples: 50 }));
  const d = /<path d="([^"]+)"/.exec(r.svg)![1];
  assert.equal(d.match(/M/g)!.length, 1);
});

test("plot of sqrt(1 − x²) notes the gap", () => {
  const r = plot(base({ x: { label: "x", min: 0, max: 2 }, series: [{ label: "Circle", f: (x) => Math.sqrt(1 - x * x) }] }));
  assert.ok(r.notes.includes("The curve 'Circle' has no value for x above 1."), r.notes.join("|"));
  assert.equal(r.notes.length, 1);
});

test("interior gap and custom symbol", () => {
  const r = plot(base({ x: { label: "Speed v (m/s)", min: -2, max: 2, symbol: "v" }, series: [{ label: "G", f: (x) => Math.sqrt(x * x - 1) }] }));
  assert.ok(r.notes.includes("The curve 'G' has no value for v between −1 and 1."), r.notes.join("|"));
});

test("given y range: curve leaving it is marked and noted", () => {
  const r = plot(base({ x: { label: "v", min: 0, max: 3e8 }, y: { label: "p", min: 0, max: 100 }, series: [{ label: "Newtonian", f: (x) => x / 1e6 }] }));
  assert.equal(r.scale.yMax, 100);
  assert.ok(r.notes.includes("The curve 'Newtonian' leaves the top of the graph near x = 1 × 10⁸."), r.notes.join("|"));
  assert.ok(r.svg.includes("<polygon"));
});

test("legend only with two or more series", () => {
  const two = plot(base({ series: [{ label: "Newtonian", f: (x) => x }, { label: "Relativistic", f: (x) => 2 * x }] }));
  wellFormed(two.svg);
  assert.ok(two.svg.includes(">Newtonian</text>") && two.svg.includes(">Relativistic</text>"));
  assert.ok(two.svg.includes('stroke-dasharray="6 4"'));
  const dashes = new Set([...two.svg.matchAll(/<path [^>]*?(stroke-dasharray="[^"]*")?\s*stroke-linejoin/g)].map((m) => m[1] ?? "solid"));
  assert.equal(dashes.size, 2);
  const one = plot(base());
  assert.ok(!one.svg.includes(">Square</text>"));
});

test("log y axis", () => {
  const ok = plot(base({ x: { label: "x", min: 0, max: 10 }, y: { label: "y", log: true }, series: [{ label: "E", f: (x) => Math.exp(x) }] }));
  assert.equal(ok.scale.logY, true);
  assert.deepEqual(ok.notes, []);
  wellFormed(ok.svg);
  const bad = plot(base({ x: { label: "x", min: -1, max: 1 }, y: { label: "y", log: true }, series: [{ label: "L", f: (x) => x }] }));
  assert.equal(bad.scale.logY, false);
  assert.ok(bad.notes.some((n) => n.includes("vertical axis uses an even scale")));
  const badX = plot(base({ x: { label: "x", min: 0, max: 1, log: true } }));
  assert.equal(badX.scale.logX, false);
  assert.ok(badX.notes.some((n) => n.includes("horizontal axis")));
});

test("marker", () => {
  const series = [{ label: "A", f: (x: number) => x }, { label: "B", f: (x: number) => 2 * x }];
  const inside = plot(base({ series, marker: { x: 3, label: "now" } }));
  assert.equal(wellFormed(inside.svg).circle, 2);
  assert.ok(inside.svg.includes("#9a5a1f") && inside.svg.includes(">now</text>"));
  const outside = plot(base({ series, marker: { x: 30, label: "now" } }));
  assert.equal(wellFormed(outside.svg).circle ?? 0, 0);
  assert.ok(!outside.svg.includes("#9a5a1f") && !outside.svg.includes(">now</text>"));
});

test("escaping, determinism and sizes", () => {
  const spec = base({ ariaLabel: 'a < b & "c"', x: { label: "x < 1 & y", min: 0, max: 10 }, series: [{ label: "A<B", f: (x) => x }, { label: "C&D", f: (x) => -x }] });
  const r = plot(spec);
  wellFormed(r.svg);
  assert.ok(r.svg.includes("A&lt;B") && r.svg.includes("C&amp;D") && r.svg.includes("x &lt; 1 &amp; y"));
  assert.ok(r.svg.includes('aria-label="a &lt; b &amp; &quot;c&quot;"'));
  assert.equal(plot(spec).svg, r.svg);
  for (const width of [320, 900]) {
    const p = plot(base({ width, x: { label: "Speed v (m/s)", min: 0, max: 3e8 }, series: [{ label: "K", f: (v) => 0.5 * v * v }] }));
    const c = wellFormed(p.svg);
    assert.ok(c.text >= 6, `width ${width}: ${c.text} texts`);
    assert.ok(p.area.right > p.area.left + 100 && p.area.bottom > p.area.top + 100);
    assert.ok(!p.svg.includes("NaN"));
  }
});

test("a line that is flat but for rounding is drawn as flat, and does not hang", () => {
  const dust = (x: number): number => 20 + 3.7e-33 * x - 60 * 6.1e-17 * (x > 0 ? 1 : 0);
  assert.deepEqual(niceTicks(20, 20 + 7e-15), [20]);
  const p = plot({ width: 600, height: 400, x: { min: -100, max: 100, label: "x" }, y: { label: "y" }, series: [{ label: "y", f: dust }], ariaLabel: "flat" });
  assert.ok(p.scale.yMin < 19.9 && p.scale.yMax > 20.1, JSON.stringify(p.scale));
});
