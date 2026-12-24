// MP3, FLAC and WAV: the sound is copied unchanged; tags (title, artist, dates, cover pictures, recorder details)
// go, or are written again with only the ones the visitor chose to keep.
import { be32, concat, latin1, le32, putLe32, starts, bytesOf, text } from "./bytes.ts";
import { namedValue, readXmp } from "./exif.ts";
import { DEFAULTS, Finds, Refused, type Cleaned, type Kind, type Options } from "./types.ts";

const ID3: Record<string, [Kind, string]> = {
  TIT2: ["text", "Title"], TT2: ["text", "Title"], TPE1: ["person", "Artist"], TP1: ["person", "Artist"], TPE2: ["person", "Album artist"], TCOM: ["person", "Composer"], TALB: ["text", "Album"], TAL: ["text", "Album"],
  TENC: ["person", "Encoded by"], TEN: ["person", "Encoded by"], TOWN: ["person", "File owner"], TCOP: ["person", "Copyright"], TPUB: ["person", "Publisher"], TSSE: ["device", "Software"], TSS: ["device", "Software"],
  TDRC: ["date", "Recorded"], TYER: ["date", "Year"], TYE: ["date", "Year"], TDEN: ["date", "Encoded"], TDTG: ["date", "Tagged"], TDAT: ["date", "Date"], TIME: ["date", "Time"], TOFN: ["hidden", "Original file name"],
  COMM: ["text", "Comment"], COM: ["text", "Comment"], USLT: ["text", "Lyrics"], TXXX: ["text", "Note"], WXXX: ["text", "Link"], PRIV: ["hidden", "Program's own data"], UFID: ["hidden", "Unique number"], GEOB: ["hidden", "Attached file"], APIC: ["hidden", "Cover picture"], PIC: ["hidden", "Cover picture"],
};
const id3Text = (b: Uint8Array, gap = " ") => { const e = b[0], d = b.subarray(1); return (e === 1 ? new TextDecoder(d[0] === 0xfe ? "utf-16be" : "utf-16le").decode(d) : e === 2 ? new TextDecoder("utf-16be").decode(d) : e === 3 ? text(d) : latin1(d)).replace(/\ufeff/g, "").replace(/\0+$/, "").replace(/\0+/g, gap).trim(); };
const syncsafe = (b: Uint8Array, o: number) => (b[o] << 21) | (b[o + 1] << 14) | (b[o + 2] << 7) | b[o + 3];

/** Reads an ID3v2 tag at `at`. Returns its whole length, and the tag with only the entries to keep (empty if none). */
function id3v2(b: Uint8Array, at: number, f: Finds): { len: number; out: Uint8Array } {
  const OTHER = ["hidden", "Other tag entries"] as const, stay: Uint8Array[] = [], before = f.found.length;
  const v = b[at + 3], len = 10 + syncsafe(b, at + 6) + (b[at + 5] & 0x10 ? 10 : 0), end = Math.min(b.length, at + 10 + syncsafe(b, at + 6)), idLen = v === 2 ? 3 : 4, head = v === 2 ? 6 : 10;
  let i = at + 10, other = 0;
  if (b[at + 5] & 0x40 && v > 2) i += v === 3 ? 4 + be32(b, i) : syncsafe(b, i);
  while (i + head <= end && b[i]) {
    const id = latin1(b.subarray(i, i + idLen)), n = v === 2 ? (b[i + 3] << 16) | (b[i + 4] << 8) | b[i + 5] : v === 3 ? be32(b, i + 4) : syncsafe(b, i + 4), d = b.subarray(i + head, i + head + n), k = ID3[id];
    if (!/^[A-Z0-9]+$/.test(id)) break;
    let keep: boolean;
    if (!k) { other++; keep = f.wants(...OTHER); }
    else if (/^(PRIV|UFID|GEOB|APIC|PIC)$/.test(id)) keep = f.add(k[0], k[1], `${n} bytes`);
    else if (id === "TXXX") { const t = id3Text(d, "\n"), c = t.indexOf("\n"); keep = namedValue(c < 0 ? "Note" : t.slice(0, c), t.slice(c + 1), f); }
    else keep = f.add(k[0], k[1], id3Text(/^(COMM|COM|USLT)$/.test(id) ? concat([d.subarray(0, 1), d.subarray(4)]) : d));
    if (keep) stay.push(b.subarray(i, Math.min(end, i + head + n)));
    i += head + n;
  }
  if (other) f.add(...OTHER, String(other));
  if (f.found.length === before) f.gone("hidden", "Tag block", `${len} bytes`);
  const n = stay.reduce((s, x) => s + x.length, 0);
  // The one header flag carried over says how the entries' bytes are written ("unsynchronisation").
  return { len, out: n ? concat([b.subarray(at, at + 5), Uint8Array.of(b[at + 5] & 0x80, (n >> 21) & 127, (n >> 14) & 127, (n >> 7) & 127, n & 127), ...stay]) : new Uint8Array() };
}

export function cleanMp3(b: Uint8Array, opts: Options = DEFAULTS): Cleaned {
  const f = new Finds(opts), front: Uint8Array[] = [], tail: Uint8Array[] = [];
  let i = 0, end = b.length;
  while (starts(b, "ID3", i) && i + 10 < end) { const t = id3v2(b, i, f); i += t.len; front.push(t.out); }
  while (i < end && b[i] === 0) i++;                                       // padding between the tag and the sound
  for (let again = true; again;) {
    again = false;
    if (end - i >= 128 && starts(b, "TAG", end - 128)) {
      const t = b.slice(end - 128, end), before = f.found.length;
      let any = false;
      const s = (kind: Kind, label: string, a: number, z: number) => { const v = latin1(t.subarray(a, z)).replace(/\0.*$/s, "").trim(); if (v && f.add(kind, label, v)) any = true; else t.fill(0, a, z); };
      s("text", "Title", 3, 33); s("person", "Artist", 33, 63); s("text", "Album", 63, 93); s("date", "Year", 93, 97); s("text", "Comment", 97, 127);
      if (f.found.length === before && !any) f.gone("hidden", "Old-style tag", "present");
      t[127] = 255;                                                        // the genre: none
      if (any) tail.unshift(t);
      end -= 128; again = true;
    }
    if (end - i >= 227 && starts(b, "TAG+", end - 227)) { f.gone("hidden", "Extended tag", "present"); end -= 227; again = true; }
    if (end - i >= 32 && starts(b, "APETAGEX", end - 32)) {
      const len = le32(b, end - 20), head = b[end - 9] & 0x80 ? 32 : 0;
      if (len < 32 || len + head > end - i) break;
      const items = apeItems(b.subarray(end - len, end - 32), f);
      if (items.length) { const foot = b.slice(end - 32, end), d = concat(items); foot.set(putLe32(d.length + 32), 12); foot.set(putLe32(items.length), 16); foot.fill(0, 20, 24); tail.unshift(d, foot); }
      end -= len + head; again = true;
    }
    if (end - i >= 15 && starts(b, "LYRICS200", end - 9)) { const len = Number(latin1(b.subarray(end - 15, end - 9))) + 15; if (!(len > 15 && len < end - i)) break; f.gone("text", "Lyrics block", "present"); end -= len; again = true; }
  }
  if (!(b[i] === 0xff && (b[i + 1] & 0xe0) === 0xe0)) throw new Refused("No MP3 sound was found where it should start, so this file can't be cleaned safely.");
  return { found: f.found, notes: f.notes, out: concat([...front, b.subarray(i, end), ...tail]) };
}
/** Lists the items of an APE tag and returns the ones to keep. */
function apeItems(b: Uint8Array, f: Finds): Uint8Array[] {
  const stay: Uint8Array[] = [];
  for (let i = 0; i + 9 < b.length;) {
    const len = le32(b, i), z = b.indexOf(0, i + 8), key = latin1(b.subarray(i + 8, z)), v = b.subarray(z + 1, z + 1 + len);
    if (z < 0) break;
    if (namedValue(key, b[i + 4] & 6 ? `${len} bytes` : text(v), f)) stay.push(b.subarray(i, z + 1 + len));
    i = z + 1 + len;
  }
  return stay;
}
export function cleanFlac(b: Uint8Array, opts: Options = DEFAULTS): Cleaned {
  const f = new Finds(opts), front: Uint8Array[] = [];
  let i = 0;
  while (starts(b, "ID3", i)) { const t = id3v2(b, i, f); i += t.len; front.push(t.out); }
  if (!starts(b, "fLaC", i)) throw new Refused("This isn't a readable FLAC file.");
  i += 4;
  const keep: Uint8Array[] = [];
  for (let last = false; !last;) {
    if (i + 4 > b.length) throw new Refused("This FLAC file is damaged.");
    last = !!(b[i] & 0x80);
    const type = b[i] & 0x7f, len = (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3], d = b.subarray(i + 4, i + 4 + len);
    if (type === 0 || type === 3) keep.push(b.slice(i, i + 4 + len));         // sound format, seek points
    else if (type === 4) {
      const tags: Uint8Array[] = [];
      let o = 4 + le32(d, 0);
      const vendor = f.add("device", "Software", text(d.subarray(4, o))) ? d.subarray(4, o) : new Uint8Array(), n = le32(d, o);
      o += 4;
      for (let k = 0; k < n && o + 4 <= d.length; k++) { const l = le32(d, o), s = text(d.subarray(o + 4, o + 4 + l)), e = s.indexOf("="); if (namedValue(s.slice(0, e), s.slice(e + 1), f)) tags.push(d.subarray(o, o + 4 + l)); o += 4 + l; }
      if (tags.length || vendor.length) { const x = concat([putLe32(vendor.length), vendor, putLe32(tags.length), ...tags]); keep.push(concat([Uint8Array.of(4, x.length >> 16, (x.length >> 8) & 255, x.length & 255), x])); }
    } else if (type === 1) { if (d.some((x) => x)) f.gone("hidden", "Data in the padding", `${len} bytes`); }
    else if (f.add("hidden", type === 6 ? "Cover picture" : type === 5 ? "Cue sheet" : "Program's own data", `${len} bytes`)) keep.push(b.slice(i, i + 4 + len));
    i += 4 + len;
  }
  keep.forEach((k, n) => { k[0] = (k[0] & 0x7f) | (n === keep.length - 1 ? 0x80 : 0); });
  let end = b.length;
  if (end - i >= 128 && starts(b, "TAG", end - 128)) { f.gone("hidden", "Old-style tag", "present"); end -= 128; }
  return { found: f.found, notes: f.notes, out: concat([...front, bytesOf("fLaC"), ...keep, b.subarray(i, end)]) };
}

const WAV_KEEP = ["fmt ", "data", "fact", "cue ", "smpl", "slnt", "wavl"];
const INFO: Record<string, [Kind, string]> = { IART: ["person", "Artist"], ICOP: ["person", "Copyright"], IENG: ["person", "Engineer"], ITCH: ["person", "Technician"], ICMS: ["person", "Commissioned by"], ICRD: ["date", "Created"], ISFT: ["device", "Software"], INAM: ["text", "Title"], ICMT: ["text", "Comment"], ISBJ: ["text", "Subject"], IKEY: ["text", "Keywords"], IPRD: ["text", "Album"], IARL: ["place", "Archive location"] };
export function cleanWav(b: Uint8Array, opts: Options = DEFAULTS): Cleaned {
  if (!starts(b, "RIFF")) throw new Refused("This kind of WAV file (over 4 GB) isn't supported.");
  const f = new Finds(opts), parts: Uint8Array[] = [];
  const chunk = (id: string, d: Uint8Array) => { if (d.length) parts.push(concat([bytesOf(id), putLe32(d.length), d, new Uint8Array(d.length & 1)])); };
  let i = 12;
  const s = (d: Uint8Array) => text(d).replace(/\0.*$/s, "");
  while (i + 8 <= b.length) {
    const id = latin1(b.subarray(i, i + 4)), len = le32(b, i + 4), end = Math.min(b.length, i + 8 + len + (len & 1)), d = b.subarray(i + 8, i + 8 + len);
    if (WAV_KEEP.includes(id)) parts.push(b.subarray(i, end));
    else if (id === "LIST" && starts(d, "INFO")) {
      const stay: Uint8Array[] = [];
      for (let o = 4; o + 8 <= d.length;) { const k = latin1(d.subarray(o, o + 4)), l = le32(d, o + 4), n = INFO[k], to = o + 8 + l + (l & 1); if (f.add(n?.[0] ?? "hidden", n?.[1] ?? `Note (${k})`, s(d.subarray(o + 8, o + 8 + l)))) stay.push(d.subarray(o, to)); o = to; }
      if (stay.length) chunk("LIST", concat([bytesOf("INFO"), ...stay]));
    } else if (id === "bext") {
      const x = d.slice();
      let any = false;
      const field = (kind: Kind, label: string, v: string, from: number, to: number) => { if (f.add(kind, label, v) && v.trim()) any = true; else x.fill(0, from, to); };
      field("text", "Description", s(d.subarray(0, 256)), 0, 256); field("person", "Made by", s(d.subarray(256, 288)), 256, 288); field("device", "Recorder's reference", s(d.subarray(288, 320)), 288, 320);
      field("date", "Recorded", `${s(d.subarray(320, 330))} ${s(d.subarray(330, 338))}`, 320, 338); field("hidden", "Broadcast details", d.subarray(338).some((c) => c) ? `${len} bytes` : "", 338, x.length);
      if (any) chunk("bext", x);
    } else if (id === "_PMX") { const x = readXmp(s(d), f); if (x) chunk("_PMX", new TextEncoder().encode(x)); }
    else if (id.toLowerCase() === "id3 ") chunk(id, id3v2(d, 0, f).out);
    else if (/^(JUNK|PAD |FLLR|junk)$/.test(id)) { if (d.some((x) => x)) f.gone("hidden", "Data in the padding", `${len} bytes`); }
    else if (id === "iXML" ? f.add("hidden", "Recorder's own details (iXML)", `${len} bytes`) : f.add("hidden", "Extra block", `${id.trim()}, ${len} bytes`)) parts.push(b.subarray(i, end));
    i = end;
  }
  const body = concat(parts);
  return { found: f.found, notes: f.notes, out: concat([bytesOf("RIFF"), putLe32(body.length + 4), bytesOf("WAVE"), body]) };
}
