// TIFF: hidden entries are taken out of each page's list and the bytes they pointed to are overwritten with zeros.
// The picture data is not moved, so every position in the file stays right. Works from a list of tags to KEEP, plus the
// details the visitor chose to keep, which are written back at their old positions.
import { EXIF_TAGS, TYPE_SIZE, details, gps, readIptc, readPhotoshop, readXmp, tiffReader, valueText, type Piece } from "./exif.ts";
import { fit, text } from "./bytes.ts";
import { DEFAULTS, Finds, Refused, type Cleaned, type Options } from "./types.ts";

/** Tags that describe how the picture is stored or its colours (TIFF 6.0 and its supplements), and the colour profile. */
const KEEP = new Set([254, 255, 256, 257, 258, 259, 262, 263, 264, 265, 266, 273, 274, 277, 278, 279, 280, 281, 282, 283, 284, 286, 287, 290, 291, 292, 293, 296, 297, 301,
  317, 318, 319, 320, 321, 322, 323, 324, 325, 326, 327, 328, 330, 332, 334, 336, 338, 339, 340, 341, 342, 347, 512, 513, 514, 515, 517, 518, 519, 520, 521, 529, 530, 531, 532, 34675]);
const GEO = new Set([33550, 33922, 34264, 34735, 34736, 34737, 42112, 42113]);

export function cleanTiff(b: Uint8Array, opts: Options = DEFAULTS): Cleaned {
  const f = new Finds(opts), r = tiffReader(b), out = b.slice();
  if (r.u16(2) !== 42) throw new Refused("This kind of TIFF file (BigTIFF or a camera's own format) isn't supported.");
  const zero: [number, number][] = [], keep: [number, number][] = [[0, 8]];
  const seen = new Set<number>(), back: Piece[] = [];
  const lenOf = (e: { type: number; count: number }) => (TYPE_SIZE[e.type] ?? 1) * e.count;
  let other = 0;
  /** Marks a whole hidden directory (Exif, GPS) and everything it points to for zeroing. */
  const wipe = (at: number, depth = 0) => {
    const d = r.dir(at);
    if (!d || depth > 3) return;
    zero.push([at, at + 2 + d.count * 12 + 4]);
    for (const e of d.entries) {
      if (lenOf(e) > 4) zero.push([e.at, e.at + lenOf(e)]);
      if ([0x8769, 0x8825, 0xa005].includes(e.tag)) wipe(r.nums(e)[0], depth + 1);
    }
  };
  const page = (at: number, depth: number) => {
    if (!at || seen.has(at) || depth > 4) return 0;
    seen.add(at);
    const d = r.dir(at);
    if (!d) throw new Refused("This TIFF file is damaged.");
    if (d.entries.some((e) => e.tag === 50706 || e.tag === 33421 || e.tag === 37393)) throw new Refused("Camera RAW files aren't supported: they need their camera details to open. Export a JPEG or TIFF and clean that.");
    const stay: number[] = [];
    d.entries.forEach((e, k) => {
      const len = lenOf(e), row = at + 2 + k * 12;
      if (KEEP.has(e.tag)) {
        stay.push(row);
        if (len > 4) keep.push([e.at, e.at + len]);
        if (e.tag === 330) for (let j = 0; j < e.count; j++) page(e.count === 1 ? r.nums(e)[0] : r.u32(e.at + j * 4), depth + 1);
        if (e.tag === 273 || e.tag === 324) {                           // where the picture data is, for the overlap check
          const sizes = d.entries.find((x) => x.tag === (e.tag === 273 ? 279 : 325)), w = (x: typeof e, j: number) => (x.type === 3 ? r.u16(x.at + j * 2) : r.u32(x.at + j * 4));
          if (sizes) for (let j = 0; j < e.count; j++) keep.push([w(e, j), w(e, j) + w(sizes, j)]);
        }
        return;
      }
      if (len > 4) zero.push([e.at, e.at + len]);
      /** Keeps the entry, with its value as it was or shortened to `v` (null: not kept). */
      const hold = (v: Uint8Array | null, fill = 0) => { const x = v && fit(v, len, fill); if (!x) return; stay.push(row); if (len > 4) back.push([e.at, x]); };
      if (e.tag === 0x8769 || e.tag === 0x8825) {
        const to = r.nums(e)[0], p = e.tag === 0x8769 ? details(b, to, f).pieces : gps(b, r, to, f);
        wipe(to);
        if (p.length) { stay.push(row); back.push(...p); }
      } else if (e.tag === 700) { const x = readXmp(text(e.bytes), f); hold(x === null ? null : new TextEncoder().encode(x), 0x20); }
      else if (e.tag === 33723) hold(readIptc(e.bytes, f));
      else if (e.tag === 34377) hold(readPhotoshop(e.bytes, f));
      else if (e.tag === 37724) { if (f.add("hidden", "Photoshop layers", `${len} bytes`)) hold(e.bytes); else f.note("Photoshop's own copy of the layers is removed; the flattened picture stays."); }
      else if (GEO.has(e.tag)) { if (f.add("place", "Map position of the picture (GeoTIFF)", "present")) hold(e.bytes); else f.note("The map position is removed, so mapping programs can no longer place this picture."); }
      else if (EXIF_TAGS[e.tag]) { if (f.add(...EXIF_TAGS[e.tag], valueText(e.tag, e.type, e.bytes))) hold(e.bytes); }
      else { other++; if (f.wants("hidden", "Other entries")) hold(e.bytes); }
    });
    keep.push([at, at + 2 + d.count * 12 + 4]);
    // Write the shorter list: count, the entries that stay, the pointer to the next page, zeros in the space left.
    const dir = new Uint8Array(2 + d.count * 12 + 4);
    dir[r.le ? 0 : 1] = stay.length & 255; dir[r.le ? 1 : 0] = stay.length >> 8;
    stay.forEach((row, k) => dir.set(b.subarray(row, row + 12), 2 + k * 12));
    dir.set(b.subarray(at + 2 + d.count * 12, at + 6 + d.count * 12), 2 + stay.length * 12);
    out.set(dir.subarray(0, Math.min(dir.length, out.length - at)), at);
    return d.next;
  };
  for (let at = r.u32(4); at;) at = page(at, 0);
  if (other) f.add("hidden", "Other entries", String(other));
  keep.sort((x, y) => x[0] - y[0]);
  for (const [s, e] of zero) {
    if (keep.some(([x, y]) => s < y && e > x)) throw new Refused("This TIFF file is laid out in an unusual way, so it can't be cleaned safely.");
    out.fill(0, s, Math.min(e, out.length));
  }
  for (const [at, x] of back) out.set(x.subarray(0, out.length - at), at);
  return { found: f.found, notes: f.notes, out };
}
