// Tests of the pure parts: formats, sliders, geometry, size search and removing photo details.
import { test } from "node:test";
import { crc32 } from "node:zlib";
import assert from "node:assert/strict";
import { FORMATS, detect, outName, WRITABLE, formatById } from "./formats.ts";
import { tone, applyAdjust, NO_ADJUST, LUMA, type Adjust } from "./adjust.ts";
import { coverScale, cropPixels, clampRect, fitRatio, drag, resizeTo, limitLongSide, turnedSize } from "./geometry.ts";
import { findForSize, size } from "./target.ts";
import { stripJpeg, stripPng, stripWebp, exifOrientation, orientationApp1 } from "./strip.ts";

const near = (a: number, b: number, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} is not ${b}`);
const A = (p: Partial<Adjust>): Adjust => ({ ...NO_ADJUST, ...p });

test("formats: ids are unique, and HEIC and RAW can't be saved", () => {
  assert.equal(new Set(FORMATS.map((f) => f.id)).size, FORMATS.length);
  assert.ok(!WRITABLE.some((f) => f.id === "heic" || f.id === "raw" || f.id === "svg"));
  assert.ok(formatById("heic").engineRead);
});

test("formats: recognised from their first bytes, whatever the name says", () => {
  const b = (...x: (number | string)[]) => Uint8Array.from(x.flatMap((v) => (typeof v === "string" ? [...v].map((c) => c.charCodeAt(0)) : [v])));
  assert.equal(detect(b(0xff, 0xd8, 0xff, 0xe0), "x.png"), "jpeg");
  assert.equal(detect(b(0x89, "PNG"), "x"), "png");
  assert.equal(detect(b("RIFF", 0, 0, 0, 0, "WEBPVP8 "), "x"), "webp");
  assert.equal(detect(b(0, 0, 0, 0x1c, "ftypavif"), "x"), "avif");
  assert.equal(detect(b(0, 0, 0, 0x18, "ftypheic"), "photo.jpg"), "heic");
  assert.equal(detect(b(0, 0, 0, 0x18, "ftypmif1mif1heic"), "x"), "heic");
  assert.equal(detect(b(0x49, 0x49, 0x2a, 0), "a.tif"), "tiff");
  assert.equal(detect(b(0x49, 0x49, 0x2a, 0), "a.NEF"), "raw");
  assert.equal(detect(b("<?xml version='1.0'?>\n<svg xmlns='x'>"), "x"), "svg");
  assert.equal(detect(b(0, 0, 2, 0, 0), "logo.tga"), "tga");
  assert.equal(detect(b(1, 2, 3), "notes.txt"), null);
});

test("formats: output names", () => {
  assert.equal(outName("Holiday.HEIC", "jpeg", "edited"), "Holiday-edited.jpg");
  assert.equal(outName("a.b.png", "webp", ""), "a.b.webp");
});

test("adjust: all sliders at 0 change nothing", () => {
  const px = Uint8ClampedArray.from([0, 0, 0, 255, 12, 130, 250, 200, 255, 255, 255, 255, 90, 60, 30, 0]);
  assert.deepEqual(applyAdjust(px, 2, 2, NO_ADJUST), px);
});

test("adjust: brightness keeps black and white, lifts the middle", () => {
  assert.deepEqual(tone([0, 0, 0], A({ brightness: 100 })), [0, 0, 0]);
  assert.deepEqual(tone([1, 1, 1], A({ brightness: 100 })), [1, 1, 1]);
  near(tone([0.25, 0.25, 0.25], A({ brightness: 100 }))[0], 0.5);      // 0.25^0.5
  near(tone([0.25, 0.25, 0.25], A({ brightness: -100 }))[0], 0.0625);  // 0.25^2
});

test("adjust: contrast doubles the distance from grey at +100 and halves it at -100", () => {
  near(tone([0.6, 0.6, 0.6], A({ contrast: 100 }))[0], 0.7);
  near(tone([0.6, 0.6, 0.6], A({ contrast: -100 }))[0], 0.55);
  near(tone([0.5, 0.5, 0.5], A({ contrast: 70 }))[0], 0.5);
});

test("adjust: white and black points stretch the ends", () => {
  near(tone([0.75, 0.75, 0.75], A({ whites: 100 }))[0], 1);         // white now starts at 0.75
  near(tone([0.25, 0.25, 0.25], A({ blacks: -100 }))[0], 0);        // black now ends at 0.25
});

test("adjust: shadows move dark tones much more than light ones", () => {
  const dark = tone([0.1, 0.1, 0.1], A({ shadows: 100 }))[0] - 0.1, light = tone([0.9, 0.9, 0.9], A({ shadows: 100 }))[0] - 0.9;
  near(dark, 0.25 * 0.81); near(light, 0.25 * 0.01);
  near(tone([1, 1, 1], A({ highlights: -100 }))[0], 0.75);
});

test("adjust: saturation -100 gives grey of the same brightness; LUMA adds up to 1", () => {
  near(LUMA[0] + LUMA[1] + LUMA[2], 1, 1e-12);
  const [r, g, b] = tone([0.8, 0.2, 0.1], A({ saturation: -100 }));
  near(r, g); near(g, b); near(r, LUMA[0] * 0.8 + LUMA[1] * 0.2 + LUMA[2] * 0.1);
});

test("adjust: vibrance changes muted colours more than strong ones", () => {
  const m = tone([0.5, 0.45, 0.4], A({ vibrance: 100 })), s = tone([0.9, 0.1, 0.1], A({ vibrance: 100 }));
  const gain = (o: number[], n: number[]) => (Math.max(...n) - Math.min(...n)) / (Math.max(...o) - Math.min(...o));
  assert.ok(gain([0.5, 0.45, 0.4], m) > gain([0.9, 0.1, 0.1], s));
});

test("adjust: warmth makes red stronger and blue weaker", () => {
  const [r, , b] = tone([0.5, 0.5, 0.5], A({ warmth: 100 }));
  near(r, 0.6); near(b, 0.4);
});

test("adjust: vignette leaves the centre and darkens the corners", () => {
  const px = new Uint8ClampedArray(3 * 3 * 4).fill(200);
  const out = applyAdjust(px, 3, 3, A({ vignette: 50 }));
  assert.equal(out[(1 * 3 + 1) * 4], 200);
  assert.equal(out[0], 100);    // corner: 200 * (1 - 0.5 * 1)
});

test("adjust: sharpen leaves flat areas alone and steepens an edge", () => {
  const px = new Uint8ClampedArray(4 * 1 * 4);
  [50, 50, 150, 150].forEach((v, i) => px.set([v, v, v, 255], i * 4));
  const out = applyAdjust(px, 4, 1, A({ sharpen: 100 }));
  assert.ok(out[4] < 50 && out[8] > 150, `${out[4]} ${out[8]}`);
  const flat = new Uint8ClampedArray(16).fill(90);
  assert.deepEqual(applyAdjust(flat, 2, 2, A({ sharpen: 100 })), flat);
});

test("geometry: straightening zooms just enough", () => {
  near(coverScale(400, 300, 0), 1);
  const s = coverScale(400, 300, 10), t = 10 * Math.PI / 180;
  near(s, Math.max(Math.cos(t) + 0.75 * Math.sin(t), (4 / 3) * Math.sin(t) + Math.cos(t)));
  assert.deepEqual(turnedSize(400, 300, 1), { w: 300, h: 400 });
});

test("geometry: crops in pixels, kept inside", () => {
  assert.deepEqual(cropPixels(1000, 500, { x: 0.1, y: 0.2, w: 0.5, h: 0.5 }), { x: 100, y: 100, w: 500, h: 250 });
  assert.deepEqual(clampRect({ x: 0.9, y: -0.2, w: 0.5, h: 0.5 }), { x: 0.5, y: 0, w: 0.5, h: 0.5 });
});

test("geometry: a fixed shape fits the picture, in pixels", () => {
  const r = fitRatio(4000, 3000, 1);
  near(r.w * 4000, r.h * 3000); near(r.h, 1); near(r.x, 0.125);
  const wide = fitRatio(3000, 4000, 16 / 9);
  near((wide.w * 3000) / (wide.h * 4000), 16 / 9); near(wide.w, 1);
});

test("geometry: dragging a corner keeps the shape and stays inside", () => {
  const start = fitRatio(4000, 3000, 1, { x: 0.25, y: 0.25, w: 0.5, h: 0.5 });
  const r = drag({ ...start, w: start.w / 2, h: start.h / 2 }, "se", 0.05, 0.01, 4000, 3000, 1);
  near((r.w * 4000) / (r.h * 3000), 1);
  const big = drag(start, "se", 1, 1, 4000, 3000, 1);
  assert.ok(big.x + big.w <= 1 + 1e-9 && big.y + big.h <= 1 + 1e-9);
  near((big.w * 4000) / (big.h * 3000), 1);
  const free = drag({ x: 0.2, y: 0.2, w: 0.5, h: 0.5 }, "w", -0.1, 0, 100, 100);
  near(free.x, 0.1); near(free.w, 0.6);
  const moved = drag({ x: 0.2, y: 0.2, w: 0.5, h: 0.5 }, "move", 0.6, 0, 100, 100);
  near(moved.x, 0.5);
});

test("geometry: resizing keeps the shape", () => {
  assert.deepEqual(resizeTo(4000, 3000, { width: 1000 }), { w: 1000, h: 750 });
  assert.deepEqual(resizeTo(4000, 3000, { width: 1000, height: 500 }), { w: 667, h: 500 });
  assert.deepEqual(resizeTo(4000, 3000, { percent: 50 }), { w: 2000, h: 1500 });
  assert.deepEqual(limitLongSide(4000, 3000, 2560), { w: 2560, h: 1920 });
  assert.deepEqual(limitLongSide(800, 600, 2560), { w: 800, h: 600 });
});

// Pretend encoder: size grows with quality and with the number of pixels.
const fake = (full: number) => async (q: number, s: number) => Math.round(full * (0.2 + q) * s * s);

test("size search: keeps quality when the file already fits", async () => {
  const r = await findForSize(fake(100_000), 500_000, true);
  assert.equal(r.met, true); assert.equal(r.quality, 0.95); assert.equal(r.scale, 1); assert.equal(r.tries, 1);
});

test("size search: lowers quality first, then size; never above the limit", async () => {
  const q = await findForSize(fake(1_000_000), 800_000, true);
  assert.ok(q.met && q.bytes <= 800_000 && q.scale === 1 && q.quality >= 0.55, JSON.stringify(q));
  const s = await findForSize(fake(1_000_000), 200_000, true);
  assert.ok(s.met && s.bytes <= 200_000 && s.scale < 1, JSON.stringify(s));
  const png = await findForSize(fake(1_000_000), 300_000, false);
  assert.ok(png.met && png.quality === 1 && png.scale < 1);
});

test("size search: says so when the limit can't be met", async () => {
  const r = await findForSize(async () => 5000, 100, true);
  assert.equal(r.met, false); assert.equal(r.bytes, 5000);
});

test("sizes are written in kB and MB", () => {
  assert.equal(size(999), "999 bytes"); assert.equal(size(1500), "1.5 kB"); assert.equal(size(340_000), "340 kB"); assert.equal(size(2_345_000), "2.35 MB");
});

// A tiny JPEG-shaped file: SOI, APP0, an Exif APP1 (orientation 6 and nothing else of note), a comment, APP13, a
// colour profile APP2, then the start of picture data. Only the segment structure matters here.
const seg = (m: number, body: number[]) => [0xff, m, (body.length + 2) >> 8, (body.length + 2) & 0xff, ...body];
const jfif = seg(0xe0, [0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]);
const codes = (t: string) => [...t].map((c) => c.charCodeAt(0));
const icc = seg(0xe2, [...codes("ICC_PROFILE\0"), 1, 1, 7]);
const data = [0xff, 0xda, 0, 2, 9, 9, 9, 0xff, 0xd9];

test("remove details: JPEG keeps the picture, colour profile and rotation; drops the rest", () => {
  const exif = [...orientationApp1(6)];
  const file = Uint8Array.from([0xff, 0xd8, ...jfif, ...exif, ...seg(0xfe, [65, 66]), ...seg(0xed, [1, 2, 3]), ...icc, ...data]);
  const { out, note } = stripJpeg(file);
  assert.equal(note, "");
  assert.deepEqual([...out], [0xff, 0xd8, ...jfif, ...exif, ...icc, ...data]);
  assert.equal(exifOrientation(orientationApp1(6).subarray(4)), 6);
  const { out: upright } = stripJpeg(Uint8Array.from([0xff, 0xd8, ...jfif, ...orientationApp1(1), ...data]));
  assert.deepEqual([...upright], [0xff, 0xd8, ...jfif, ...data]);
});

test("remove details: PNG drops text, Exif and time chunks", () => {
  const chunk = (type: string, body: number[]) => [0, 0, 0, body.length, ...[...type].map((c) => c.charCodeAt(0)), ...body, 1, 2, 3, 4];
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const keep = [...chunk("IHDR", [1, 2]), ...chunk("IDAT", [5]), ...chunk("IEND", [])];
  const file = Uint8Array.from([...sig, ...chunk("IHDR", [1, 2]), ...chunk("tEXt", [7, 7]), ...chunk("eXIf", [8]), ...chunk("IDAT", [5]), ...chunk("tIME", [1]), ...chunk("IEND", [])]);
  assert.deepEqual([...stripPng(file).out], [...sig, ...keep]);
});

test("remove details: WebP drops EXIF and XMP chunks and their flags", () => {
  const ck = (type: string, body: number[]) => [...[...type].map((c) => c.charCodeAt(0)), body.length, 0, 0, 0, ...body, ...(body.length & 1 ? [0] : [])];
  const vp8x = ck("VP8X", [0x0c | 0x10, 0, 0, 0, 1, 0, 0, 1, 0, 0]);
  const body = [...vp8x, ...ck("VP8 ", [1, 2, 3, 4]), ...ck("EXIF", [9, 9, 9]), ...ck("XMP ", [8])];
  const head = (n: number) => [0x52, 0x49, 0x46, 0x46, (n + 4) & 0xff, 0, 0, 0, 0x57, 0x45, 0x42, 0x50];
  const { out } = stripWebp(Uint8Array.from([...head(body.length), ...body]));
  const wantBody = [...ck("VP8X", [0x10, 0, 0, 0, 1, 0, 0, 1, 0, 0]), ...ck("VP8 ", [1, 2, 3, 4])];
  assert.deepEqual([...out], [...head(wantBody.length), ...wantBody]);
});

test("remove details: JPEG leaves out everything after the end of the picture, and blocks that aren't needed to draw it", () => {
  const name = codes("Jane Secret"), scan = [...seg(0xda, [1, 1, 0, 0, 63, 0]), 1, 0xff, 0, 2, 0xff, 0xd3, 3], table = seg(0xdb, Array(65).fill(1));
  const pic = [...table, ...scan, ...seg(0xc4, [0, 1]), ...scan];           // two scans, as in a progressive photo
  const second = [0xff, 0xd8, ...seg(0xe1, name), ...data];
  const preview = seg(0xe0, [...jfif.slice(4, 16), 1, 1, 5, 5, 5]);
  const file = [0xff, 0xd8, ...preview, ...seg(0xe2, [...codes("MPF\0"), ...name]), ...icc, ...pic, ...seg(0xfe, name), 0xff, 0xd9];
  const want = [0xff, 0xd8, ...jfif, ...icc, ...pic, 0xff, 0xd9];
  for (const tail of [second, [0, 0, 0, 24, ...codes("ftypmp42"), ...name], name]) {
    const r = stripJpeg(Uint8Array.from([...file, ...tail]));
    assert.deepEqual([...r.out], want);
    assert.match(r.note, /after the picture/); assert.doesNotMatch(r.note, /HDR/);
  }
  assert.equal(stripJpeg(Uint8Array.from(file)).note, "");
  assert.match(stripJpeg(Uint8Array.from([...file, ...second, ...codes("hdrgm:Version")])).note, /HDR/);
  const early = [0xff, 0xd8, ...jfif, ...table, ...scan];                   // stops before the end marker: nothing lost
  assert.deepEqual([...stripJpeg(Uint8Array.from(early)).out], early);
});

test("remove details: PNG and WebP leave out unknown blocks and data after the end", () => {
  const name = codes("Jane Secret"), png = (t: string, d: number[]) => [0, 0, 0, d.length, ...codes(t), ...d, 1, 2, 3, 4];
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], pic = [...sig, ...png("IHDR", [1]), ...png("IDAT", [5])];
  const p = stripPng(Uint8Array.from([...pic, ...png("prVt", name), ...png("IEND", []), ...name]));
  assert.deepEqual([...p.out], [...pic, ...png("IEND", [])]); assert.match(p.note, /after the picture/);
  const ck = (t: string, d: number[]) => [...codes(t), d.length, 0, 0, 0, ...d, ...(d.length & 1 ? [0] : [])];
  const webp = (body: number[]) => [...codes("RIFF"), body.length + 4, 0, 0, 0, ...codes("WEBP"), ...body], vp8 = ck("VP8 ", [1, 2]);
  const w = stripWebp(Uint8Array.from([...webp([...vp8, ...ck("prVt", name)]), ...ck("VP8 ", name)]));
  assert.deepEqual([...w.out], webp(vp8)); assert.match(w.note, /after the picture/);
  assert.throws(() => stripWebp(Uint8Array.from(webp(ck("EXIF", [1])))), /damaged/);
});

test("remove details: a sideways PNG or WebP keeps its rotation, and nothing else from its Exif block", () => {
  const u32 = (n: number) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255], name = codes("Jane Secret");
  const only = (v: number) => [...orientationApp1(v).subarray(10)];
  // Little-endian Exif: rotation, then an author stored after the entries.
  const exif = (v: number) => [0x49, 0x49, 42, 0, 8, 0, 0, 0, 2, 0, 0x12, 1, 3, 0, 1, 0, 0, 0, v, 0, 0, 0, 0x3b, 1, 2, 0, 11, 0, 0, 0, 38, 0, 0, 0, 0, 0, 0, 0, ...name];
  const png = (t: string, d: number[], crc: number) => [...u32(d.length), ...codes(t), ...d, ...u32(crc)];
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], start = [...sig, ...png("IHDR", [1], 0)], end = [...png("IDAT", [5], 0), ...png("IEND", [], 0)];
  const ck = (t: string, d: number[]) => [...codes(t), d.length, 0, 0, 0, ...d, ...(d.length & 1 ? [0] : [])];
  const webp = (body: number[]) => [...codes("RIFF"), body.length + 4, 0, 0, 0, ...codes("WEBP"), ...body], vp8x = (f: number) => ck("VP8X", [f, 0, 0, 0, 1, 0, 0, 1, 0, 0]), vp8 = ck("VP8 ", [1, 2]);
  for (let v = 1; v <= 8; v++) {
    const p = stripPng(Uint8Array.from([...start, ...png("eXIf", exif(v), 0), ...end])).out;
    const body = [...codes("eXIf"), ...only(v)];
    assert.deepEqual([...p], v === 1 ? [...start, ...end] : [...start, ...u32(26), ...body, ...u32(crc32(Uint8Array.from(body))), ...end]);
    assert.deepEqual([...stripPng(p).out], [...p], "a second pass changes nothing");
    for (const before of [[], codes("Exif\0\0")]) {
      const w = stripWebp(Uint8Array.from(webp([...vp8x(0x08), ...vp8, ...ck("EXIF", [...before, ...exif(v)])]))).out;
      assert.deepEqual([...w], webp(v === 1 ? [...vp8x(0), ...vp8] : [...vp8x(0x08), ...vp8, ...ck("EXIF", only(v))]));
      assert.deepEqual([...stripWebp(w).out], [...w], "a second pass changes nothing");
    }
  }
});
