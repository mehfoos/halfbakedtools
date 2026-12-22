import { test } from "node:test";
import assert from "node:assert/strict";
import { packSeries, unpackSeries, rawSize, toBase64Parts, fromBase64 } from "./plot-pack.ts";
import type { Series } from "./series.ts";

/** Same bits: NaN is NaN, -0 is -0. */
function sameNumbers(a: Float64Array, b: Float64Array): void {
  assert.equal(a.length, b.length);
  for (let i = 0; i < a.length; i++) assert.ok(Object.is(a[i], b[i]), `index ${i}: ${a[i]} vs ${b[i]}`);
}

test("packing and unpacking gives back every number exactly, NA (NaN) and -0 included, with the series' fields", () => {
  const a: Series = {
    key: "1/ENGINE/rpm", name: "rpm", unit: "rpm",
    t: Float64Array.from([0, 1, 2.5, 1e9 + 0.25, 1234567890123456]),
    v: Float64Array.from([800, NaN, -0, 0.1 + 0.2, Number.MAX_VALUE]),
  };
  const b: Series = {
    key: "1/GEAR/state", name: "state", unit: "", values: [["0", "Park"], ["1", "Drive"]], factor: 1, offset: 0, integer: true, bits: 2,
    t: Float64Array.from([10, 20]), v: Float64Array.from([0, 1]),
  };
  const c: Series = { key: "calc/x", name: "x", unit: "°C", formula: "[a] * 2 − 1", t: new Float64Array(0), v: new Float64Array(0) };
  const back = unpackSeries(packSeries([a, b, c]));
  assert.equal(back.length, 3);
  for (const [want, got] of [[a, back[0]], [b, back[1]], [c, back[2]]] as const) {
    sameNumbers(want.t, got.t);
    sameNumbers(want.v, got.v);
    const { t: _1, v: _2, ...wantRest } = want;
    const { t: _3, v: _4, ...gotRest } = got;
    assert.deepEqual(gotRest, wantRest);
  }
});

test("a long slowly changing signal packs smaller than its numbers, and comes back exact", () => {
  const n = 20000;
  const t = new Float64Array(n), v = new Float64Array(n);
  for (let i = 0; i < n; i++) { t[i] = i * 1e7; v[i] = i % 97 === 0 ? NaN : Math.round(Math.sin(i / 300) * 1000) / 8; }
  const s: Series = { key: "k", name: "n", unit: "", t, v };
  const p = packSeries([s]);
  assert.equal(rawSize([s]), n * 16);
  assert.ok(p.length < rawSize([s]) / 4, `packed ${p.length} bytes`);
  const [back] = unpackSeries(p);
  sameNumbers(back.t, t);
  sameNumbers(back.v, v);
});

test("a series with different numbers of times and values is refused", () => {
  assert.throws(() => packSeries([{ key: "k", name: "n", unit: "", t: new Float64Array(2), v: new Float64Array(1) }]));
});

test("unpacking refuses bytes that are not a whole pack", () => {
  const p = packSeries([{ key: "k", name: "n", unit: "", t: Float64Array.from([1, 2]), v: Float64Array.from([3, 4]) }]);
  assert.throws(() => unpackSeries(p.subarray(0, p.length - 3)));
  assert.throws(() => unpackSeries(new Uint8Array([1, 2, 3])));
});

test("base64 matches Node's, in pieces, and round-trips", () => {
  for (const len of [0, 1, 2, 3, 4, 5, 100, 1001]) {
    const b = new Uint8Array(len);
    for (let i = 0; i < len; i++) b[i] = (i * 37 + 11) & 255;
    const whole = toBase64Parts(b).join("");
    assert.equal(whole, Buffer.from(b).toString("base64"), `length ${len}`);
    assert.equal(toBase64Parts(b, 7).join(""), whole, `length ${len} in small pieces`);
    assert.deepEqual(fromBase64(whole), b);
  }
  assert.throws(() => fromBase64("abc"));
  assert.throws(() => fromBase64("ab!="));
});
