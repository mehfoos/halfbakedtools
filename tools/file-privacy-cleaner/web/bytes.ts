// Small helpers for reading and joining bytes. Pure.
export function concat(parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
/** Bytes as Latin-1 text: one character per byte. */
export function latin1(b: Uint8Array): string {
  let s = "";
  for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
  return s;
}
export const bytesOf = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));
export const utf8 = (b: Uint8Array) => new TextDecoder("utf-8").decode(b);
/** UTF-8 where the bytes are valid UTF-8, otherwise Latin-1. */
export function text(b: Uint8Array): string {
  try { return new TextDecoder("utf-8", { fatal: true }).decode(b); } catch { return latin1(b); }
}
export const be16 = (b: Uint8Array, o: number) => (b[o] << 8) | b[o + 1];
export const be32 = (b: Uint8Array, o: number) => b[o] * 2 ** 24 + ((b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]);
export const le32 = (b: Uint8Array, o: number) => b[o + 3] * 2 ** 24 + ((b[o + 2] << 16) | (b[o + 1] << 8) | b[o]);
export const put32 = (v: number) => Uint8Array.of((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255);
export const putLe32 = (v: number) => put32(v).reverse() as Uint8Array;
export const starts = (b: Uint8Array, s: string, at = 0) => {
  if (at + s.length > b.length) return false;
  for (let i = 0; i < s.length; i++) if (b[at + i] !== s.charCodeAt(i)) return false;
  return true;
};
/** The bytes filled up to `len`, or null if they don't fit. */
export function fit(b: Uint8Array, len: number, fill = 0): Uint8Array | null {
  return b.length > len ? null : concat([b, new Uint8Array(len - b.length).fill(fill)]);
}
/** Sizes in decimal units, as the site's other file tools show them. */
export const size = (n: number) => (n < 1000 ? `${n} bytes` : n < 1e6 ? `${(n / 1e3).toFixed(n < 1e4 ? 1 : 0)} kB` : `${(n / 1e6).toFixed(1)} MB`);
