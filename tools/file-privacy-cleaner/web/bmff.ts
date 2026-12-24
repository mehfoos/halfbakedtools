// Videos (MP4, MOV, M4V, M4A, 3GP) and HEIC, HEIF and AVIF pictures. All are made of nested boxes: size, type, content.
// Positions inside the file refer to each other, so nothing is moved: hidden boxes are renamed "free" (empty space, which
// players skip) and filled with zeros, and dates are set to zero. The result is a list of small changes to the original,
// so a large video never has to be held in memory. Details the visitor chose to keep are simply not changed.
import { be16, be32, bytesOf, fit, latin1, starts, text } from "./bytes.ts";
import { readExif, readXmp } from "./exif.ts";
import { DEFAULTS, Finds, Refused, type Found, type Kind, type Options } from "./types.ts";

export type Source = { size: number; read(at: number, len: number): Promise<Uint8Array> };
/** Bytes to write over the original at a position, or a length to fill with zeros. */
export type Patch = { at: number; bytes?: Uint8Array; zeros?: number };
export type Patched = { found: Found[]; notes: string[]; patches: Patch[] };
type Box = { type: string; at: number; head: number; size: number };

const TOP = ["ftyp", "styp", "moov", "mdat", "meta", "idat", "moof", "mfra", "sidx", "wide", "pdin", "ssix", "prft"];
const APPLE_EPOCH = Date.UTC(1904, 0, 1);
const LIMIT = 200e6;                                                        // largest index (not picture data) to read

/** The boxes directly inside b[from..to). */
function boxes(b: Uint8Array, from: number, to: number): Box[] {
  const out: Box[] = [];
  for (let i = from; i + 8 <= to;) {
    let size = be32(b, i), head = 8;
    if (size === 1 && i + 16 <= to) { size = be32(b, i + 8) * 2 ** 32 + be32(b, i + 12); head = 16; }
    if (size === 0) size = to - i;
    if (size < head || i + size > to) break;
    out.push({ type: latin1(b.subarray(i + 4, i + 8)), at: i, head, size });
    i += size;
  }
  return out;
}

const COPY: Record<string, [Kind, string]> = {                               // user data written as "©xyz" and iTunes-style tags
  xyz: ["place", "GPS position"], mak: ["device", "Camera or phone maker"], mod: ["device", "Camera or phone model"], swr: ["device", "Software"], too: ["device", "Software"], enc: ["device", "Software"], day: ["date", "Recorded"],
  nam: ["text", "Title"], cmt: ["text", "Comment"], des: ["text", "Description"], inf: ["text", "Information"], alb: ["text", "Album"], gen: ["text", "Genre"], lyr: ["text", "Lyrics"],
  ART: ["person", "Artist"], aut: ["person", "Author"], wrt: ["person", "Composer"], cpy: ["person", "Copyright"], dir: ["person", "Director"], prd: ["person", "Producer"],
};
const KEYS: [RegExp, Kind, string][] = [
  [/location\.accuracy/, "place", "GPS accuracy (metres)"], [/location/, "place", "GPS position"], [/make$/, "device", "Camera or phone maker"], [/model$/, "device", "Camera or phone model"], [/software|encoder/, "device", "Software"],
  [/creation|date/, "date", "Recorded"], [/author|artist|copyright|director|producer|publisher/, "person", "Author or rights"], [/title|description|comment|keywords|displayname/, "text", "Title or description"], [/content\.identifier/, "hidden", "Number linking it to a Live Photo"],
];

/** What to blank of a box of details: all of it, or only some boxes inside. `tail`: loose bytes after the last one. */
type Drops = { all: boolean; boxes: Box[]; tail?: [at: number, len: number] };
const OTHER_DATA = ["hidden", "Other recorder or program data"] as const, OTHER_TAGS = ["hidden", "Other tag entries"] as const;

function userData(b: Uint8Array, box: Box, f: Finds): Drops {
  const from = box.at + box.head, to = box.at + box.size, drops: Box[] = [];
  let other = 0, listed = 0, kept = 0, end = from;
  for (const c of boxes(b, from, to)) {
    const p = b.subarray(c.at + c.head, c.at + c.size);
    end = c.at + c.size;
    if (c.type === "free") { if (p.some((x) => x)) drops.push(c); continue; }
    let keep = false;
    listed++;
    if (c.type === "meta") { const m = metaBox(b, c, f); if (!m.all) { kept++; drops.push(...m.boxes); continue; } }
    else if (c.type[0] === "\xa9") { const k = COPY[c.type.slice(1)]; keep = f.add(k?.[0] ?? "text", k?.[1] ?? c.type.slice(1), text(p.subarray(4, 4 + be16(p, 0)))); }
    else if (c.type === "loci") {                                             // 3GPP: a name, a role, then longitude and latitude as 16.16 numbers
      const z = p.indexOf(0, 6), deg = (o: number) => ((be32(p, o) | 0) / 65536).toFixed(5);
      keep = f.add("place", "Place recorded", `${text(p.subarray(6, z))} ${z > 0 && z + 10 <= p.length ? `${deg(z + 6)}, ${deg(z + 2)}` : "present"}`);
    }
    else if (/^(auth|perf|cprt)$/.test(c.type)) keep = f.add("person", "Author or rights", text(p.subarray(6)));
    else if (/^(titl|dscp|name)$/.test(c.type)) keep = f.add("text", "Title or description", text(c.type === "name" ? p : p.subarray(6)));
    else if (c.type === "XMP_") readXmp(text(p), f, true);
    else if (c.type === "chpl") keep = f.add("text", "Chapter list", "present");
    else { other++; keep = f.wants(...OTHER_DATA); }
    if (keep) kept++; else drops.push(c);
  }
  if (other || (!listed && end < to && b.subarray(end, to).some((x) => x))) f.add(...OTHER_DATA, `${other || "unnamed"} ${other === 1 ? "entry" : "entries"}`);
  return kept ? { all: false, boxes: drops, tail: [end, to - end] } : { all: true, boxes: [] };
}
/** Apple-style metadata: a list of keys ("mdta") or short codes, and their values in "ilst". */
function metaBox(b: Uint8Array, box: Box, f: Finds): Drops {
  let from = box.at + box.head;
  if (!starts(b, "hdlr", from + 4)) from += 4;                               // MP4 has a version field here, QuickTime doesn't
  const kids = boxes(b, from, box.at + box.size), names: string[] = [];
  const keys = kids.find((k) => k.type === "keys"), list = kids.find((k) => k.type === "ilst");
  if (keys) for (const k of boxes(b, keys.at + keys.head + 8, keys.at + keys.size)) names.push(latin1(b.subarray(k.at + 8, k.at + k.size)));
  const drops = kids.filter((k) => !/^(hdlr|keys|ilst|free)$/.test(k.type));
  let other = drops.length, kept = 0;
  if (list) for (const item of boxes(b, list.at + list.head, list.at + list.size)) {
    if (item.type === "free" && !b.subarray(item.at + item.head, item.at + item.size).some((x) => x)) continue;
    const d = boxes(b, item.at + item.head, item.at + item.size).find((x) => x.type === "data");
    if (!d) { other++; if (f.wants(...OTHER_TAGS)) kept++; else drops.push(item); continue; }
    const kind = be32(b, d.at + 8), v = b.subarray(d.at + 16, d.at + d.size), n = be32(b, item.at + 4);
    const key = n <= names.length ? names[n - 1] : "", known = key ? KEYS.find(([re]) => re.test(key)) : null, code = COPY[item.type.slice(1)];
    let keep: boolean;
    if (kind !== 1) { if (item.type === "covr") keep = f.add("hidden", "Cover picture", `${v.length} bytes`); else { other++; keep = f.wants(...OTHER_TAGS); } }
    else if (known) keep = f.add(known[1], known[2], text(v));
    else if (key) keep = f.add("hidden", key, text(v));
    else if (code) keep = f.add(code[0], code[1], text(v));
    else if (item.type === "aART") keep = f.add("person", "Album artist", text(v));
    else if (item.type === "apID") keep = f.add("person", "Store account", text(v));
    else keep = f.add("hidden", `Tag ${item.type}`, text(v));
    if (keep) kept++; else drops.push(item);
  }
  if (other) f.add(...OTHER_TAGS, String(other));
  return kept ? { all: false, boxes: drops } : { all: true, boxes: [] };
}

export async function cleanBmff(src: Source, opts: Options = DEFAULTS): Promise<Patched> {
  const f = new Finds(opts), patches: Patch[] = [], top: Box[] = [];
  let i = 0;
  while (i + 8 <= src.size) {
    const h = await src.read(i, Math.min(16, src.size - i));
    let size = be32(h, 0), head = 8;
    const type = latin1(h.subarray(4, 8));
    if (size === 1) { size = be32(h, 8) * 2 ** 32 + be32(h, 12); head = 16; }
    if (size === 0) size = src.size - i;
    if (size < head || i + size > src.size) {
      if (type === "mdat" || !top.length) throw new Refused("This file is damaged or incomplete.");
      break;
    }
    top.push({ type, at: i, head, size });
    i += size;
  }
  if (!top.some((b) => b.type === "moov" || b.type === "meta")) throw new Refused("This file is damaged or incomplete: it has no index.");
  // Empty space that is only zeros is fine; it is listed only when it holds something.
  const blank = async (at: number, len: number) => { for (let o = 0; o < len; o += 1 << 20) if ((await src.read(at + o, Math.min(1 << 20, len - o))).some((x) => x)) return false; return true; };
  if (i < src.size && !(await blank(i, src.size - i))) { f.gone("hidden", "Data after the end of the file", `${src.size - i} bytes`); patches.push({ at: i, zeros: src.size - i }); }

  for (const b of top) {
    if (b.type === "moov" || b.type === "meta") {
      if (b.size > LIMIT) throw new Refused("This file's index is too large to read in a browser.");
      const bytes = await src.read(b.at, b.size), local = { ...b, at: 0 };
      if (b.type === "moov") await movie(src, bytes, local, b.at, f, patches);
      else await picture(src, bytes, local, b.at, f, patches);
    } else if (b.type === "free" || b.type === "skip") {
      if (!(await blank(b.at + b.head, b.size - b.head))) { f.gone("hidden", "Data in the file's empty space", `${b.size - b.head} bytes`); patches.push({ at: b.at + b.head, zeros: b.size - b.head }); }
    } else if (!TOP.includes(b.type)) {
      const p = await src.read(b.at + b.head, Math.min(b.size - b.head, 4e6));
      const s = latin1(p), a = s.indexOf("<x:xmpmeta"), z = s.indexOf("</x:xmpmeta>") + 12;
      if (b.type === "uuid" && s.slice(0, 1000).includes("c2pa")) { if (f.add("hidden", "Content Credentials (record of how it was made)", "present")) continue; }
      else if (a >= 0 && z > a) {
        const x = readXmp(text(p.subarray(a, z)), f), room = x === null ? null : fit(new TextEncoder().encode(x), p.length - a, 0x20);
        if (room && b.size - b.head === p.length) { patches.push({ at: b.at + b.head + a, bytes: room }); continue; }
      }
      else if (b.type === "mpvd") { if (f.add("hidden", "A video inside the picture (motion photo)", `${b.size} bytes`)) { f.note("The video inside the picture is kept as it is. It can hold details of its own, such as the place and date, which aren't removed."); continue; } }
      else if (f.add("hidden", "Extra block", `${b.type}, ${b.size} bytes`)) continue;
      patches.push({ at: b.at + 4, bytes: bytesOf("free") }, { at: b.at + b.head, zeros: b.size - b.head });
    }
  }
  return { found: f.found, notes: f.notes, patches };
}

const date = (v: number) => new Date(APPLE_EPOCH + v * 1000).toISOString().replace("T", " ").slice(0, 19) + " UTC";
async function movie(src: Source, b: Uint8Array, moov: Box, base: number, f: Finds, patches: Patch[]) {
  const inside = (x: Box) => boxes(b, x.at + x.head, x.at + x.size);
  const find = (x: Box | undefined, type: string) => (x ? inside(x).find((k) => k.type === type) : undefined);
  const drop = (x: Box) => patches.push({ at: base + x.at + 4, bytes: bytesOf("free") }, { at: base + x.at + x.head, zeros: x.size - x.head });
  /** Blanks the details in a box that aren't kept. */
  const some = (x: Box, d: Drops) => { if (d.all) return drop(x); d.boxes.forEach(drop); if (d.tail?.[1]) patches.push({ at: base + d.tail[0], zeros: d.tail[1] }); };
  /** Sets the created and changed dates at the start of a header box to zero. */
  const dates = (x: Box, label: string) => {
    const at = x.at + x.head, wide = b[at] === 1, n = wide ? 8 : 4, one = (o: number) => (wide ? be32(b, o) * 2 ** 32 + be32(b, o + 4) : be32(b, o));
    const made = one(at + 4), changed = one(at + 4 + n);
    if (made && !f.add("date", label, date(made))) patches.push({ at: base + at + 4, zeros: n });
    if (changed && !(changed === made ? f.wants("date", label) : f.add("date", "Last changed", date(changed)))) patches.push({ at: base + at + 4 + n, zeros: n });
  };
  if (find(moov, "cmov")) throw new Refused("This movie's index is compressed, which isn't supported.");
  for (const x of inside(moov)) {
    if (x.type === "mvhd") dates(x, "Recorded");
    else if (x.type === "trak") {
      const mdia = find(x, "mdia"), hdlr = find(mdia, "hdlr"), kind = hdlr ? latin1(b.subarray(hdlr.at + hdlr.head + 8, hdlr.at + hdlr.head + 12)) : "";
      const stbl = find(find(mdia, "minf"), "stbl"), stsd = find(stbl, "stsd"), format = stsd ? latin1(b.subarray(stsd.at + stsd.head + 12, stsd.at + stsd.head + 16)) : "";
      if (kind === "meta" || kind === "camm") {
        // A track of sensor readings (GPS, motion) beside the picture and sound: blank its samples, then the track.
        const ranges = stbl ? samples(b, stbl, find) : null;
        if (f.add(/gpmd|camm|djmd|fdsc|dbgi/.test(format) ? "place" : "hidden", /gpmd|camm|djmd/.test(format) ? "Sensor track (can hold GPS positions through the video)" : "Hidden data track", format || "present")) continue;
        if (!ranges) throw new Refused("This video has a hidden data track that can't be read, so it can't be cleaned safely.");
        for (const [at, len] of ranges) if (at + len <= src.size) patches.push({ at, zeros: len });
        drop(x);
        continue;
      }
      if (/^(text|sbtl|subt|clcp)$/.test(kind)) f.note("The video has a subtitle or caption track, which is kept. Some drones write positions there.");
      if (kind === "tmcd") f.note("The video has a timecode track, which is kept. Some cameras set it to the time of day.");
      for (const y of inside(x)) {
        if (y.type === "tkhd") dates(y, "Recorded");
        else if (y.type === "udta") { if (y.size > y.head) some(y, userData(b, y, f)); }
        else if (y.type === "meta") some(y, metaBox(b, y, f));
        else if (y.type === "uuid") { if (!f.add("hidden", "Extra block", `${y.size} bytes`)) drop(y); }
      }
      const minf = find(mdia, "minf");
      for (const y of [...(mdia ? inside(mdia) : []), ...(minf ? inside(minf).filter((k) => k.type === "hdlr") : [])]) {
        if (y.type === "mdhd") dates(y, "Recorded");
        if (y.type === "hdlr") {                                               // the track's name, written by the camera or program
          const at = y.at + y.head + 24, name = b.subarray(at, y.at + y.size);
          if (name.some((c) => c) && !f.add("device", "Track name", text(name[0] === name.length - 1 ? name.subarray(1) : name))) { patches.push({ at: base + at, zeros: name.length }); }
        }
      }
      if (kind === "vide" && stsd && stsd.size >= stsd.head + 8 + 86) {
        const at = stsd.at + stsd.head + 8 + 50, name = b.subarray(at, at + 32);
        if (name.some((c) => c) && !f.add("device", "Name of the video encoder", latin1(name.subarray(1, 1 + Math.min(31, name[0]))))) { patches.push({ at: base + at, zeros: 32 }); }
      }
    } else if (x.type === "udta") { if (x.size > x.head + 4) some(x, userData(b, x, f)); }
    else if (x.type === "meta") some(x, metaBox(b, x, f));
    else if (x.type === "free" || x.type === "skip") { if (b.subarray(x.at + x.head, x.at + x.size).some((c) => c)) { f.gone("hidden", "Data in the file's empty space", `${x.size} bytes`); drop(x); } }
    else if (!["mvex", "iods", "clip", "ctab"].includes(x.type)) { if (!f.add("hidden", "Extra block", `${x.type.trim()}, ${x.size} bytes`)) drop(x); }
  }
}
/** Where a track's samples are in the file: [position, length] for each chunk. */
function samples(b: Uint8Array, stbl: Box, find: (x: Box | undefined, t: string) => Box | undefined): [number, number][] | null {
  const stsc = find(stbl, "stsc"), stsz = find(stbl, "stsz"), co = find(stbl, "stco") ?? find(stbl, "co64");
  if (!stsc || !stsz || !co) return null;
  const a = (x: Box) => x.at + x.head + 4, chunks = be32(b, a(co)), wide = co.type === "co64";
  const fixed = be32(b, a(stsz)), total = be32(b, a(stsz) + 4), runs = be32(b, a(stsc)), out: [number, number][] = [];
  if (a(co) + 4 + chunks * (wide ? 8 : 4) > b.length || (!fixed && a(stsz) + 8 + total * 4 > b.length) || a(stsc) + 4 + runs * 12 > b.length) return null;
  let s = 0, run = 0;
  for (let c = 1; c <= chunks; c++) {
    while (run + 1 < runs && be32(b, a(stsc) + 4 + (run + 1) * 12) <= c) run++;
    const per = be32(b, a(stsc) + 4 + run * 12 + 4), o = a(co) + 4 + (c - 1) * (wide ? 8 : 4), at = wide ? be32(b, o) * 2 ** 32 + be32(b, o + 4) : be32(b, o);
    let len = 0;
    for (let k = 0; k < per && s < total; k++, s++) len += fixed || be32(b, a(stsz) + 8 + s * 4);
    if (len) out.push([at, len]);
  }
  return s === total ? out : null;
}

/** HEIC, HEIF and AVIF: Exif and XMP are "items" listed in the meta box; their bytes are overwritten where they lie. */
async function picture(src: Source, b: Uint8Array, meta: Box, base: number, f: Finds, patches: Patch[]) {
  const kids = boxes(b, meta.at + meta.head + 4, meta.at + meta.size), get = (t: string) => kids.find((k) => k.type === t);
  const iinf = get("iinf"), iloc = get("iloc"), idat = get("idat");
  if (!iinf || !iloc) return;
  const v = b[iinf.at + iinf.head], first = iinf.at + iinf.head + 4 + (v === 0 ? 2 : 4), hidden = new Map<number, "Exif" | "mime" | "uri ">();
  for (const e of boxes(b, first, iinf.at + iinf.size)) {
    if (e.type !== "infe") continue;
    const p = e.at + e.head, ver = b[p], id = ver === 3 ? be32(b, p + 4) : be16(b, p + 4), at = p + (ver === 3 ? 10 : 8), type = latin1(b.subarray(at, at + 4));
    if (ver >= 2 && (type === "Exif" || type === "mime" || type === "uri ")) hidden.set(id, type);
  }
  let p = iloc.at + iloc.head;
  const ver = b[p], sizes = be16(b, p + 4), w = [sizes >> 12, (sizes >> 8) & 15, (sizes >> 4) & 15, ver ? sizes & 15 : 0];
  p += 6;
  const num = (n: number) => { let x = 0; for (let k = 0; k < n; k++) x = x * 256 + b[p++]; return x; };
  const count = num(ver === 2 ? 4 : 2);
  for (let k = 0; k < count && p < iloc.at + iloc.size; k++) {
    const id = num(ver === 2 ? 4 : 2), method = ver ? num(2) & 15 : 0;
    p += 2;
    const from = num(w[2]), n = num(2), spans: [number, number][] = [];
    for (let j = 0; j < n; j++) { num(w[3]); const o = num(w[0]), l = num(w[1]); spans.push([from + o, l]); }
    const type = hidden.get(id);
    if (!type) continue;
    if (method > 1 || (method === 1 && !idat) || spans.some(([, l]) => !l)) throw new Refused("This picture stores its details in an unusual way, so it can't be cleaned safely.");
    const shift = method === 1 ? base + idat!.at + idat!.head : 0;
    const old: Uint8Array[] = [];
    for (const [o, l] of spans) old.push(await src.read(shift + o, l));
    const data = new Uint8Array(old.reduce((s, x) => s + x.length, 0));
    old.reduce((s, x) => (data.set(x, s), s + x.length), 0);
    let blank: Uint8Array;
    if (type === "Exif") {
      // Leaves a valid, empty Exif block: offset to the TIFF header, the header, a list with no entries, zeros.
      blank = new Uint8Array(data.length); blank.set([0, 0, 0, 0, 0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 0].slice(0, data.length));
      if (!same(data, blank)) { const { out } = readExif(data.subarray(4 + be32(data, 0)), f); if (out) { blank.fill(0); blank.set(out, 4); } }
    } else {
      blank = new Uint8Array(data.length).fill(0x20); const s = '<x:xmpmeta xmlns:x="adobe:ns:meta/"/>';
      if (s.length <= data.length) blank.set(bytesOf(s));
      if (!same(data, blank)) { const s2 = text(data); if (s2.includes("xmpmeta") || s2.includes("rdf:RDF")) { const x = readXmp(s2, f), b2 = x === null ? null : fit(new TextEncoder().encode(x), data.length, 0x20); if (b2) blank = b2; } else if (f.add("hidden", "Extra item", `${data.length} bytes`)) blank = data; }
    }
    if (same(data, blank)) continue;
    let o = 0;
    for (const [at, l] of spans) { patches.push({ at: shift + at, bytes: blank.slice(o, o + l) }); o += l; }
  }
}
const same = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((x, i) => x === b[i]);

/** The changed file as pieces of the original and the changes, in order: what a Blob is built from. */
export function pieces<T>(size: number, patches: Patch[], slice: (from: number, to: number) => T): (T | Uint8Array)[] {
  const out: (T | Uint8Array)[] = [];
  let at = 0;
  for (const p of [...patches].sort((a, b) => a.at - b.at)) {
    let bytes = p.bytes ?? new Uint8Array(p.zeros!), from = p.at;
    if (from < at) { bytes = bytes.subarray(at - from); from = at; }          // overlapping changes: the first wins
    if (!bytes.length) continue;
    if (from > at) out.push(slice(at, from));
    out.push(bytes); at = from + bytes.length;
  }
  if (at < size) out.push(slice(at, size));
  return out;
}
