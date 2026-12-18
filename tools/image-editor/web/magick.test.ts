// Every format the engine is said to open and save (formats.ts) is saved and opened again here, with ImageMagick in
// WebAssembly running in Node, and the pixels compared. Camera RAW is "untried" and has no test file.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import * as M from "@imagemagick/magick-wasm";
import { FORMATS, detect, magickReadName } from "./formats.ts";
import { decode, encode, decodeFrames, encodeFrames, isAnimated, type Rgba, type Frames } from "./magick.ts";

const require = createRequire(import.meta.url);
const ready = M.initializeImageMagick(readFileSync(require.resolve("@imagemagick/magick-wasm/magick.wasm")));

// A 40 x 30 picture: four flat colour blocks, so lossy formats keep them close and lossless ones exactly.
function sample(alpha = false): Rgba {
  const width = 40, height = 30, data = new Uint8ClampedArray(width * height * 4);
  const cols = [[220, 40, 40], [40, 180, 60], [30, 60, 200], [240, 240, 240]];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const c = cols[(x < 20 ? 0 : 1) + (y < 15 ? 0 : 2)], i = (y * width + x) * 4;
    data.set([c[0], c[1], c[2], alpha && x < 10 ? 0 : 255], i);
  }
  return { width, height, data };
}
const maxDiff = (a: Uint8ClampedArray, b: Uint8ClampedArray, opaqueOnly = false) => {
  let m = 0;
  for (let i = 0; i < a.length; i++) { if (opaqueOnly && i % 4 === 3) continue; m = Math.max(m, Math.abs(a[i] - b[i])); }
  return m;
};

for (const f of FORMATS.filter((x) => x.engineWrite)) {
  test(`engine saves and reopens ${f.label}`, async () => {
    await ready;
    const src = sample();
    const bytes = encode(M, src, f.id, 0.9);
    assert.equal(detect(bytes.subarray(0, 64), `x.${f.exts[0]}`), f.id, "the saved file is recognised as the same format");
    const back = decode(M, bytes, magickReadName(f.id, `x.${f.exts[0]}`));
    assert.equal(back.width, f.id === "ico" ? 40 : src.width);
    assert.equal(back.height, src.height);
    // Lossless: identical. Lossy: each block's centre within 12 levels (edges blur with colour subsampling).
    if (!f.quality) assert.equal(maxDiff(src.data, back.data), 0, `${f.label} changed pixels`);
    else for (const [x, y] of [[10, 7], [30, 7], [10, 22], [30, 22]]) {
      const i = (y * 40 + x) * 4, d = maxDiff(src.data.slice(i, i + 4), back.data.slice(i, i + 4));
      assert.ok(d <= 12, `${f.label}: block at ${x},${y} differs by ${d}`);
    }
  });
}

for (const f of FORMATS.filter((x) => x.engineWrite && x.alpha && x.id !== "gif")) {
  test(`engine keeps transparency in ${f.label}`, async () => {
    await ready;
    const back = decode(M, encode(M, sample(true), f.id, 0.95), magickReadName(f.id, `x.${f.exts[0]}`));
    assert.ok(back.data[3] < 20, `${f.label}: a transparent pixel came back with alpha ${back.data[3]}`);
    assert.equal(back.data[(15 * 40 + 30) * 4 + 3], 255);
  });
}

test("engine puts a transparent picture on white for formats without transparency", async () => {
  await ready;
  const back = decode(M, encode(M, sample(true), "jpeg", 0.95));
  assert.ok(back.data[0] > 235 && back.data[1] > 235 && back.data[2] > 235, `got ${back.data.slice(0, 3)}`);
});

test("engine shrinks an icon to 256 pixels across", async () => {
  await ready;
  const big: Rgba = { width: 600, height: 300, data: new Uint8ClampedArray(600 * 300 * 4).fill(200) };
  const back = decode(M, encode(M, big, "ico"), "ICO");
  assert.deepEqual([back.width, back.height], [256, 128]);
});

test("engine opens a HEIC photo", async () => {
  await ready;
  // An 8 x 8 HEIC made with pillow-heif 1.9.0 (libheif + x265), red; stored here as bytes so no picture file is committed.
  const b = Uint8Array.from(Buffer.from(HEIC_RED, "base64"));
  assert.equal(detect(b.subarray(0, 64), "a.heic"), "heic");
  const back = decode(M, b);
  assert.ok(back.width > 0 && back.data[0] > 150 && back.data[1] < 90, `got ${back.width}x${back.height} ${back.data.slice(0, 4)}`);
});

const HEIC_RED = "AAAAHGZ0eXBoZWljAAAAAG1pZjFoZWljbWlhZgAAAXxtZXRhAAAAAAAAACFoZGxyAAAAAAAAAABwaWN0AAAAAAAAAAAAAAAAAAAAACJpbG9jAAAAAERAAAEAAQAAAAABoAABAAAAAAAAADMAAAAjaWluZgAAAAAAAQAAABVpbmZlAgAAAAABAABodmMxAAAAAA5waXRtAAAAAAABAAAA/GlwcnAAAADcaXBjbwAAAHVodmNDAQNwAAAAkAAAAAAAHvAA/P34+AAADwNgAAEAGEABDAH//wNwAAADAJAAAAMAAAMAHroCQGEAAQApQgEBA3AAAAMAkAAAAwAAAwAeoCCBBZbqrprm4CGgwIAAAAyAAAADAIRiAAEABkQBwXPBiQAAABNjb2xybmNseAABAA0ABoAAAAAUaXNwZQAAAAAAAABAAAAAQAAAAChjbGFwAAAACAAAAAEAAAAIAAAAAf///8gAAAAC////yAAAAAIAAAAQcGl4aQAAAAADCAgIAAAAGGlwbWEAAAAAAAAAAQABBYECAwWEAAAAO21kYXQAAAAvKAGvEyFkY0D1JyL//2q6n/rQWf9v9lhZ3K6AwVvy+sD2ZJvA86qRnoCHaacwFXg=";

test("engine reduces a picture bigger than the limit, keeping its shape", async () => {
  await ready;
  const big: Rgba = { width: 400, height: 200, data: new Uint8ClampedArray(400 * 200 * 4).fill(120) };
  const back = decode(M, encode(M, big, "png"), undefined, 20_000);
  assert.deepEqual([back.width, back.height, back.reducedFrom], [200, 100, [400, 200]]);
});

const anim = (): Frames => {
  const w = 12, h = 8, frames = [[255, 0, 0], [0, 255, 0], [0, 0, 255]].map((rgb, i) => {
    const d = new Uint8ClampedArray(w * h * 4);
    for (let p = 0; p < w * h; p++) d.set([...rgb, 255], p * 4);
    return { data: d, ms: 100 * (i + 1) };
  });
  return { width: w, height: h, frames, loops: 0 };
};
for (const id of ["gif", "webp"] as const) test(`engine keeps an animation as ${id}: frames, colours and delays`, async () => {
  await ready;
  const bytes = encodeFrames(M, anim(), id, 1);
  assert.equal(isAnimated(bytes), true);
  const back = decodeFrames(M, bytes);
  assert.equal(back.frames.length, 3);
  assert.deepEqual(back.frames.map((f) => f.ms), [100, 200, 300]);
  const px = (i: number) => [...back.frames[i].data.slice(0, 3)];
  assert.ok(px(0)[0] > 240 && px(1)[1] > 240 && px(2)[2] > 240, JSON.stringify([px(0), px(1), px(2)]));
  assert.equal(isAnimated(encode(M, { width: 12, height: 8, data: anim().frames[0].data }, id)), false);
});
test("animation frames are reduced to fit the pixel limit", async () => {
  await ready;
  const back = decodeFrames(M, encodeFrames(M, anim(), "gif"), undefined, 12 * 8 * 3 / 4);
  assert.deepEqual([back.width, back.height, back.reducedFrom], [6, 4, [12, 8]]);
});
