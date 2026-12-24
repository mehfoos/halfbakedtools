// Reads the details photos carry: Exif (camera, place, time), XMP and IPTC. Each reader lists what it finds and returns
// the block rebuilt with only the details the visitor chose to keep, or null when nothing in it is kept.
import { be16, be32, bytesOf, concat, latin1, put32, text } from "./bytes.ts";
import { edit, mapAttrs, unescape } from "./xml.ts";
import { Finds, type Kind } from "./types.ts";

type Entry = { tag: number; type: number; count: number; at: number; bytes: Uint8Array };
export const TYPE_SIZE = [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8, 4, 8, 4];

/** A TIFF structure (the layout Exif uses): its byte order and a way to list each directory's entries. */
export function tiffReader(t: Uint8Array) {
  const le = t[0] === 0x49;
  const u16 = (o: number) => (le ? t[o] | (t[o + 1] << 8) : (t[o] << 8) | t[o + 1]);
  const u32 = (o: number) => (le ? t[o + 3] * 2 ** 24 + ((t[o + 2] << 16) | (t[o + 1] << 8) | t[o]) : be32(t, o));
  const dir = (at: number): { entries: Entry[]; next: number; count: number } | null => {
    if (!at || at + 2 > t.length) return null;
    const count = u16(at), entries: Entry[] = [];
    if (at + 2 + count * 12 > t.length) return null;
    for (let k = 0; k < count; k++) {
      const e = at + 2 + k * 12, type = u16(e + 2), n = u32(e + 4), len = (TYPE_SIZE[type] ?? 1) * n;
      const v = len <= 4 ? e + 8 : u32(e + 8);
      entries.push({ tag: u16(e), type, count: n, at: v, bytes: v + len <= t.length ? t.subarray(v, v + len) : new Uint8Array() });
    }
    const n = at + 2 + count * 12;
    return { entries, next: n + 4 <= t.length ? u32(n) : 0, count };
  };
  const nums = (e: Entry): number[] => {
    const w = TYPE_SIZE[e.type], out: number[] = [];
    for (let o = e.at; o + w <= e.at + e.bytes.length && out.length < 64; o += w) {
      if (e.type === 3 || e.type === 8) out.push(u16(o));
      else if (e.type === 4 || e.type === 9 || e.type === 13) out.push(u32(o));
      else if (e.type === 5 || e.type === 10) out.push(u32(o + 4) ? u32(o) / u32(o + 4) : NaN);
      else out.push(t[o]);
    }
    return out;
  };
  return { le, u16, u32, dir, nums };
}

/** The tags named on the page, by number. Any other tag is counted, not named. */
export const EXIF_TAGS: Record<number, [Kind, string]> = {
  0x010d: ["text", "Document name"], 0x010e: ["text", "Description"], 0x010f: ["device", "Camera or phone maker"], 0x0110: ["device", "Camera or phone model"],
  0x0131: ["device", "Software"], 0x0132: ["date", "Last changed"], 0x013b: ["person", "Photographer or author"], 0x013c: ["device", "Computer"],
  0x8298: ["person", "Copyright"], 0x9003: ["date", "Taken"], 0x9004: ["date", "Digitised"], 0x9010: ["date", "Time zone"], 0x9011: ["date", "Time zone"],
  0x927c: ["hidden", "Camera maker's own notes"], 0x9286: ["text", "Comment"], 0x9c9b: ["text", "Title"], 0x9c9c: ["text", "Comment"], 0x9c9d: ["person", "Author"],
  0x9c9e: ["text", "Keywords"], 0x9c9f: ["text", "Subject"], 0xa420: ["device", "Unique picture number"], 0xa430: ["person", "Camera owner"],
  0xa431: ["device", "Camera serial number"], 0xa433: ["device", "Lens maker"], 0xa434: ["device", "Lens"], 0xa435: ["device", "Lens serial number"],
  0xa436: ["text", "Title"], 0xa437: ["person", "Photographer"], 0xa438: ["person", "Picture editor"], 0xa439: ["device", "Camera firmware"], 0xa43a: ["device", "Software"],
  0xa43b: ["device", "Software"], 0xa43c: ["device", "Software"],
};
const EXIF_IFD = 0x8769, GPS_IFD = 0x8825;

/** One tag's value as readable text. */
export function valueText(tag: number, type: number, b: Uint8Array): string {
  if (tag >= 0x9c9b && tag <= 0x9c9f) return new TextDecoder("utf-16le").decode(b).replace(/\0+$/, "");
  if (tag === 0x927c) return `${b.length} bytes`;
  if (tag === 0x9286) {                                                   // 8 bytes name the character code
    const code = latin1(b.subarray(0, 8)), rest = b.subarray(8);
    return code.startsWith("UNICODE") ? new TextDecoder(rest[0] === 0 ? "utf-16be" : "utf-16le").decode(rest) : text(rest);
  }
  return type === 2 || type === 7 || type === 129 ? text(b) : "";
}

type Reader = ReturnType<typeof tiffReader>;
/** Bytes to keep, and where they were. Everything else in the block becomes zeros, so nothing overlooked stays. */
export type Piece = [at: number, bytes: Uint8Array];
const valueSize = (e: Entry) => (TYPE_SIZE[e.type] ?? 1) * e.count;
/** A directory with only the chosen entries (and what they point to), at its old place. */
function dirPieces(r: Reader, t: Uint8Array, at: number, entries: Entry[], stay: Entry[], next = 0): Piece[] {
  const d = new Uint8Array(6 + stay.length * 12);
  d[r.le ? 0 : 1] = stay.length & 255; d[r.le ? 1 : 0] = stay.length >> 8;
  stay.forEach((e, k) => { const row = at + 2 + entries.indexOf(e) * 12; d.set(t.subarray(row, row + 12), 2 + k * 12); });
  for (let k = 0; k < 4; k++) d[d.length - 4 + (r.le ? k : 3 - k)] = (next / 2 ** (8 * k)) & 255;
  return [[at, d], ...stay.filter((e) => valueSize(e) > 4).map((e): Piece => [e.at, e.bytes])];
}
/** A directory whole: the small preview picture's, or one that is only listed as "other". */
function wholeDir(r: Reader, t: Uint8Array, at: number): Piece[] {
  const d = r.dir(at);
  if (!d) return [];
  const get = (tag: number) => { const e = d.entries.find((x) => x.tag === tag); return e ? r.nums(e) : []; }, out = dirPieces(r, t, at, d.entries, d.entries);
  for (const [from, len] of [[513, 514], [273, 279]]) get(from).forEach((o, k) => { const n = get(len)[k]; if (n && o + n <= t.length) out.push([o, t.subarray(o, o + n)]); });
  return out;
}
/** Lists what the photo details starting at directory `at` say, and returns the pieces to keep. */
export function details(t: Uint8Array, at: number, f: Finds): { orientation: number; pieces: Piece[] } {
  const r = tiffReader(t), OTHER = ["hidden", "Camera settings and other photo entries"] as const;
  let orientation = 1, other = 0;
  const walk = (at: number, depth: number): Piece[] => {
    const d = r.dir(at);
    if (!d || depth > 3) return [];
    const stay: Entry[] = [], inside: Piece[] = [];
    let turn: Entry | null = null, next = 0;
    for (const e of d.entries) {
      if (e.tag === 0x0112) { const v = r.nums(e)[0]; if (v >= 1 && v <= 8 && depth === 0) { orientation = v; turn = e; } continue; }
      if (e.tag === EXIF_IFD || e.tag === GPS_IFD) {
        const p = e.tag === EXIF_IFD ? walk(r.nums(e)[0], depth + 1) : gps(t, r, r.nums(e)[0], f);
        if (p.length) { stay.push(e); inside.push(...p); }
        continue;
      }
      const known = EXIF_TAGS[e.tag];
      if (!known) other++;
      if (known ? f.add(known[0], known[1], valueText(e.tag, e.type, e.bytes)) : f.wants(...OTHER)) { stay.push(e); if (e.tag === 0xa005) inside.push(...wholeDir(r, t, r.nums(e)[0])); }
    }
    if (depth === 0 && r.dir(d.next) && f.add("hidden", "Small preview picture", "may show the photo as it was before cropping")) { next = d.next; inside.push(...wholeDir(r, t, next)); }
    if (!stay.length && !next) return [];
    if (turn) stay.push(turn);
    return [...dirPieces(r, t, at, d.entries, d.entries.filter((e) => stay.includes(e)), next), ...inside];
  };
  const pieces = walk(at, 0);
  if (other) f.add(...OTHER, String(other));
  return { orientation, pieces };
}

/** Lists what an Exif block says (starting at its TIFF header). Returns the picture's rotation note (1 to 8), and the
 *  block with only the details to keep, or null if there are none. */
export function readExif(t: Uint8Array, f: Finds): { orientation: number; out: Uint8Array | null } {
  if (!(t[0] === 0x49 && t[1] === 0x49) && !(t[0] === 0x4d && t[1] === 0x4d)) { if (t.length) f.gone("hidden", "Photo details that can't be read", `${t.length} bytes`); return { orientation: 1, out: null }; }
  const { orientation, pieces } = details(t, tiffReader(t).u32(4), f);
  if (!pieces.length) return { orientation, out: null };
  const out = new Uint8Array(Math.max(...pieces.map(([at, b]) => at + b.length)));
  out.set(t.subarray(0, 8));
  for (const [at, b] of pieces) out.set(b, at);
  return { orientation, out };
}

/** The GPS directory: position, height, date and time. Returns the pieces to keep. */
export function gps(t: Uint8Array, r: Reader, at: number, f: Finds): Piece[] {
  const d = r.dir(at);
  if (!d) return [];
  const get = (tag: number) => d.entries.find((e) => e.tag === tag), stay = new Set<number>(), named = new Set<number>([0]);
  const say = (tags: number[], kind: Kind, label: string, value: string) => { for (const x of tags) named.add(x); if (f.add(kind, label, value)) for (const x of tags) stay.add(x); };
  const deg = (v: number, ref: number) => {
    const e = get(v), n = e ? r.nums(e) : [], s = get(ref);
    if (n.length < 3 || !Number.isFinite(n[0])) return null;
    const x = n[0] + (n[1] || 0) / 60 + (n[2] || 0) / 3600;
    return /[SW]/.test(s ? latin1(s.bytes) : "") ? -x : x;
  };
  const lat = deg(2, 1), lon = deg(4, 3);
  if (lat !== null && lon !== null) say([1, 2, 3, 4], "place", "GPS position", `${lat.toFixed(5)}, ${lon.toFixed(5)}`);
  const alt = get(6);
  if (alt) say([5, 6], "place", "GPS height", `${r.nums(alt)[0]?.toFixed(0)} m`);
  for (const [tag, label] of [[0x1b, "How the position was found"], [0x1c, "Name of the area"]] as const) { const e = get(tag); if (e) say([tag], "place", label, text(e.bytes.subarray(8))); }
  const day = get(0x1d), time = get(7);
  if (day || time) say([7, 0x1d], "date", "GPS date and time (UTC)", `${day ? latin1(day.bytes) : ""} ${time ? r.nums(time).map((n) => String(Math.floor(n)).padStart(2, "0")).join(":") : ""}`);
  const rest = d.entries.filter((e) => !named.has(e.tag));
  if (rest.length && f.add("place", "Other GPS entries (such as direction or speed)", String(rest.length))) for (const e of rest) stay.add(e.tag);
  return stay.size ? dirPieces(r, t, at, d.entries, d.entries.filter((e) => e.tag === 0 || stay.has(e.tag))) : [];
}

// XMP: property names (without their namespace) sorted into the page's groups.
const XMP: [RegExp, Kind][] = [
  [/^(creator|author|authors|artist|by-?line.*|ownername|cameraownername|lastmodifiedby|credit|source|rights|copyright.*|usageterms|webstatement|marked|company|manager|ci(email|tel|url|adr).*|personinimage.*|contributor|publisher|name|personname|authorsposition|captionwriter|organi[sz]ation.*)$/i, "person"],
  [/^(gps.*|city|state|country.*|provincestate|location.*|sublocation|worldregion)$/i, "place"],
  [/(date|when|^time|timestamp)/i, "date"],
  [/^(creatortool|producer|make|model|lens.*|.*serialnumber|softwareagent|software|firmware|hostcomputer|creatorsubtool|imageuniqueid)$/i, "device"],
  [/^(title|description|subject|headline|keywords|caption.*|label|instructions|usercomment|imagedescription|category|supplementalcategories|nickname|transmissionreference|hierarchicalsubject)$/i, "text"],
  [/^(documentid|instanceid|originaldocumentid|filepath|.*filename|versionid)$/i, "hidden"],
];
const LABEL: Record<string, string> = { creator: "Author", CreatorTool: "Software", softwareAgent: "Software (editing history)", when: "Edited (editing history)", Producer: "Software", DocumentID: "Document number", InstanceID: "Version number", OriginalDocumentID: "Original document number", rights: "Copyright" };
const spaced = (s: string) => LABEL[s] ?? (/^[a-z]+$/.test(s) ? s[0].toUpperCase() + s.slice(1) : s.replace(/([a-z\d])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase()));

/** Lists what an XMP block says, and returns it with only the details to keep, or null if there are none.
 *  With `fixed`, everything in it is always removed. */
export function readXmp(xml: string, f: Finds, fixed = false): string | null {
  const OTHER = ["hidden", "Other XMP entries"] as const;
  let other = 0, any = false, kept = 0;
  const put = (name: string, value: string): boolean => {
    const v = unescape(value).trim();
    if (!v) return false;
    any = true;
    const local = name.slice(name.indexOf(":") + 1), kind = XMP.find(([re]) => re.test(local))?.[1];
    if (local === "HasExtendedXMP") return false;                            // points to a second block, which is always removed
    if (!kind) other++;
    else if (fixed) f.gone(kind, spaced(local), v);
    const keep = !fixed && (kind ? f.add(kind, spaced(local), v) : f.wants(...OTHER));
    if (keep) kept++;
    return keep;
  };
  // Text belongs to the nearest element that isn't one of RDF's own containers (rdf:Seq, rdf:li...).
  const walk = (s: string, owner: string): string => edit(s, { comment: () => "drop", pi: (p) => (p.startsWith("<?xpacket ") ? undefined : "drop"), open: (t, inner) => {
    const own = t.prefix === "rdf" || t.prefix === "x" ? owner : t.name, before = kept;
    const tag = mapAttrs(t, (n, v) => {
      if (/^(xmlns|xml:)/.test(n)) return v;
      if (n === "x:xmptk") return null;
      if (n === "rdf:about") return "";
      if (n === "rdf:resource") return own && put(own, v) ? v : null;
      return n.startsWith("rdf:") ? v : put(n, v) ? v : null;
    });
    if (t.selfClosing) return kept > before ? { tag } : { drop: true };
    const body = inner(), content = body.includes("<") ? walk(body, own) : own && put(own, body) ? body : "";
    return kept > before ? { tag, content } : { drop: true };
  } });
  const out = walk(xml.slice(Math.max(0, xml.indexOf("<")), xml.lastIndexOf(">") + 1), "");
  if (!any) f.gone("hidden", "Empty XMP block", "present");
  if (other) { if (fixed) f.gone(...OTHER, other); else f.add(...OTHER, other); }
  return kept ? out : null;
}

const IPTC: Record<number, [Kind, string]> = {
  5: ["text", "Title"], 25: ["text", "Keyword"], 40: ["text", "Instructions"], 55: ["date", "Created"], 60: ["date", "Created (time)"], 62: ["date", "Digitised"], 80: ["person", "Photographer or author"],
  85: ["person", "Author's position"], 90: ["place", "City"], 92: ["place", "Place in the city"], 95: ["place", "State or province"], 100: ["place", "Country code"], 101: ["place", "Country"],
  105: ["text", "Headline"], 110: ["person", "Credit"], 115: ["person", "Source"], 116: ["person", "Copyright"], 118: ["person", "Contact"], 120: ["text", "Caption"], 122: ["person", "Caption writer"], 65: ["device", "Software"],
};
/** IPTC records (0x1C, record, dataset, length, value). */
export function readIptc(b: Uint8Array, f: Finds): Uint8Array | null {
  const OTHER = ["hidden", "Other IPTC entries"] as const, stay: Uint8Array[] = [];
  let other = 0;
  for (let i = 0; i + 5 <= b.length && b[i] === 0x1c;) {
    const len = be16(b, i + 3);
    if (len & 0x8000) break;
    const known = b[i + 1] === 2 ? IPTC[b[i + 2]] : undefined;
    if (!known) other++;
    if (known ? f.add(known[0], known[1], text(b.subarray(i + 5, i + 5 + len))) : f.wants(...OTHER)) stay.push(b.subarray(i, i + 5 + len));
    i += 5 + len;
  }
  if (other) f.add(...OTHER, String(other));
  return stay.length ? concat(stay) : null;
}
/** Photoshop's resource blocks ("8BIM", number, name, length, data); number 0x0404 holds IPTC. */
export function readPhotoshop(b: Uint8Array, f: Finds): Uint8Array | null {
  const OTHER = ["hidden", "Photoshop entries"] as const, stay: Uint8Array[] = [];
  let other = 0;
  for (let i = 0; i + 12 <= b.length && latin1(b.subarray(i, i + 4)) === "8BIM";) {
    const id = be16(b, i + 4), name = b[i + 6], at = i + 6 + ((name + 2) & ~1), len = be32(b, at), data = b.subarray(at + 4, at + 4 + len);
    const end = at + 4 + ((len + 1) & ~1);
    if (id === 0x0404) { const k = readIptc(data, f); if (k) stay.push(bytesOf("8BIM\x04\x04\0\0"), put32(k.length), k, new Uint8Array(k.length & 1)); }
    else if (id === 0x0409 || id === 0x040c) { if (f.add("hidden", "Small preview picture", "stored by Photoshop")) stay.push(b.subarray(i, end)); }
    // Number 0x0425 is a checksum of the IPTC block, which no longer fits once that changes.
    else { other++; if (f.wants(...OTHER) && id !== 0x0425) stay.push(b.subarray(i, end)); }
    i = end;
  }
  if (other) f.add(...OTHER, String(other));
  return stay.length ? concat(stay) : null;
}

/** A detail that comes as a name and a value (PNG text, Vorbis comments, ID3 user text), sorted by its name. */
export function namedValue(key: string, v: string, f: Finds): boolean {
  const kind: Kind = /artist|composer|performer|author|creator$|copyright|organi[sz]ation|contact|encoded.?by|publisher|conductor/i.test(key) ? "person" : /location|gps|venue|city|country/i.test(key) ? "place"
    : /date|year|time|created/i.test(key) ? "date" : /encoder|software|source|^make$|^model$|lens|serial/i.test(key) ? "device" : /title|album|comment|description|genre|lyrics|^note$|^text$/i.test(key) ? "text" : "hidden";
  return f.add(kind, key ? key[0].toUpperCase() + key.slice(1).replace(/_/g, " ") : "Text", v);
}
