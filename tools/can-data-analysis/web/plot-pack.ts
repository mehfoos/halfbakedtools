// The plotted signals' samples packed into bytes for the interactive page (plot export): exact, so that the page
// that receives them shows the same samples. Pure (no page access); used by the tool page and by the viewer bundled
// into the exported file (viewer-main.ts).
//
// Layout before packing (all numbers little-endian):
//   8 bytes   "HBTPLOT1"
//   4 bytes   length of the header, bytes (unsigned)
//   header    JSON, UTF-8: one entry per series with its name, unit, value table and scaling, and its sample count
//   then, for each series in order, its times and then its values: each a Float64Array (ns on the time line;
//   physical values, NaN = NA) written byte plane by byte plane (all first bytes, then all second bytes, …), which
//   changes nothing but lets the packer find the repeats in slowly changing numbers.
// The whole is then packed with zlib (fflate). Unpacking reverses each step; the bits of every number come back as
// they were, NaN (NA) included.

import { zlibSync, unzlibSync, strToU8, strFromU8 } from "fflate";
import type { Series } from "./series.ts";

const MAGIC = "HBTPLOT1";

/** What is kept of a series besides its samples. */
type SeriesMeta = Omit<Series, "t" | "v"> & { n: number };

function littleEndian(): boolean { return new Uint8Array(new Float64Array([1]).buffer)[7] === 0x3f; }

/** Writes a Float64Array byte plane by byte plane into out at pos. */
function shuffleInto(a: Float64Array, out: Uint8Array, pos: number): void {
  const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), n = a.length;
  for (let k = 0; k < 8; k++) { const base = pos + k * n; for (let i = 0; i < n; i++) out[base + i] = b[i * 8 + k]; }
}
function unshuffle(src: Uint8Array, pos: number, n: number): Float64Array {
  const a = new Float64Array(n), b = new Uint8Array(a.buffer);
  for (let k = 0; k < 8; k++) { const base = pos + k * n; for (let i = 0; i < n; i++) b[i * 8 + k] = src[base + i]; }
  return a;
}

/** Size in bytes of the samples before packing (16 bytes a sample: time and value). */
export function rawSize(list: Series[]): number { return list.reduce((s, x) => s + x.t.length * 16, 0); }

/** Packs the series (samples exact; NA kept as NaN). level: zlib level 0 to 9. */
export function packSeries(list: Series[], level: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 = 6): Uint8Array {
  if (!littleEndian()) throw new Error("This browser stores numbers big-endian; packing is not supported.");
  const meta: SeriesMeta[] = list.map((s) => {
    if (s.t.length !== s.v.length) throw new Error(`${s.key}: ${s.t.length} times but ${s.v.length} values`);
    const { t: _t, v: _v, ...rest } = s;
    return { ...rest, n: s.t.length };
  });
  const head = strToU8(JSON.stringify(meta));
  const total = 12 + head.length + rawSize(list);
  const raw = new Uint8Array(total);
  for (let i = 0; i < 8; i++) raw[i] = MAGIC.charCodeAt(i);
  new DataView(raw.buffer).setUint32(8, head.length, true);
  raw.set(head, 12);
  let pos = 12 + head.length;
  for (const s of list) { shuffleInto(s.t, raw, pos); pos += s.t.byteLength; shuffleInto(s.v, raw, pos); pos += s.v.byteLength; }
  return zlibSync(raw, { level });
}

/** Reverses packSeries. Throws on anything that is not a complete pack. */
export function unpackSeries(packed: Uint8Array): Series[] {
  if (!littleEndian()) throw new Error("This browser stores numbers big-endian; unpacking is not supported.");
  const raw = unzlibSync(packed);
  if (raw.length < 12 || strFromU8(raw.subarray(0, 8)) !== MAGIC) throw new Error("Not a packed plot data block.");
  const hl = new DataView(raw.buffer, raw.byteOffset, raw.byteLength).getUint32(8, true);
  if (12 + hl > raw.length) throw new Error("The packed plot data is cut short (header).");
  const meta = JSON.parse(strFromU8(raw.subarray(12, 12 + hl))) as SeriesMeta[];
  let pos = 12 + hl;
  const out: Series[] = [];
  for (const m of meta) {
    const { n, ...rest } = m;
    if (!Number.isInteger(n) || n < 0 || pos + n * 16 > raw.length) throw new Error("The packed plot data is cut short (samples).");
    const t = unshuffle(raw, pos, n); pos += n * 8;
    const v = unshuffle(raw, pos, n); pos += n * 8;
    out.push({ ...rest, t, v });
  }
  if (pos !== raw.length) throw new Error("The packed plot data has bytes left over.");
  return out;
}

// ---------------------------------------------------------------- base64, for putting the bytes into a page

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/** Base64 text of the bytes, in pieces (each a whole number of 3-byte groups), so that no single string is huge. */
export function toBase64Parts(b: Uint8Array, piece = 3 * 1024 * 1024): string[] {
  const parts: string[] = [];
  const step = Math.max(3, piece - (piece % 3));
  const code = new Uint8Array(64);
  for (let i = 0; i < 64; i++) code[i] = B64.charCodeAt(i);
  const dec = new TextDecoder();
  let p = 0;
  do {
    const end = Math.min(b.length, p + step);
    const out = new Uint8Array(Math.ceil((end - p) / 3) * 4);
    let o = 0, i = p;
    for (; i + 2 < end; i += 3) {
      const x = (b[i] << 16) | (b[i + 1] << 8) | b[i + 2];
      out[o++] = code[x >> 18]; out[o++] = code[(x >> 12) & 63]; out[o++] = code[(x >> 6) & 63]; out[o++] = code[x & 63];
    }
    if (end - i === 1) { const x = b[i] << 16; out[o++] = code[x >> 18]; out[o++] = code[(x >> 12) & 63]; out[o++] = 61; out[o++] = 61; }
    else if (end - i === 2) { const x = (b[i] << 16) | (b[i + 1] << 8); out[o++] = code[x >> 18]; out[o++] = code[(x >> 12) & 63]; out[o++] = code[(x >> 6) & 63]; out[o++] = 61; }
    parts.push(dec.decode(out));
    p = end;
  } while (p < b.length);
  return parts;
}

/** Bytes from base64 text (white space ignored). */
export function fromBase64(s: string): Uint8Array {
  const clean = s.replace(/[\s]/g, "");
  if (clean.length % 4) throw new Error("Base64 text of the wrong length.");
  const pad = clean.endsWith("==") ? 2 : clean.endsWith("=") ? 1 : 0;
  const out = new Uint8Array((clean.length / 4) * 3 - pad);
  const val = new Int16Array(128).fill(-1);
  for (let i = 0; i < 64; i++) val[B64.charCodeAt(i)] = i;
  let o = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const a = val[clean.charCodeAt(i)], b = val[clean.charCodeAt(i + 1)];
    const c = clean[i + 2] === "=" ? 0 : val[clean.charCodeAt(i + 2)], d = clean[i + 3] === "=" ? 0 : val[clean.charCodeAt(i + 3)];
    if ((a | b | c | d) < 0 || a === undefined || b === undefined || c === undefined || d === undefined) throw new Error("Not base64 text.");
    const x = (a << 18) | (b << 12) | (c << 6) | d;
    if (o < out.length) out[o++] = x >> 16;
    if (o < out.length) out[o++] = (x >> 8) & 255;
    if (o < out.length) out[o++] = x & 255;
  }
  return out;
}
