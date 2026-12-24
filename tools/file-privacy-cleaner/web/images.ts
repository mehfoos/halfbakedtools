// JPEG, PNG, WebP and GIF: copies the picture itself unchanged and leaves out everything else. Each works from a list
// of what to KEEP (what a program needs to draw the picture), so a kind of hidden data nobody thought of is left out too.
// Details the visitor chose to keep are written back: whole blocks as they were, Exif and XMP with the rest taken out.
import { unzlibSync } from "fflate";
import { be16, be32, bytesOf, concat, latin1, le32, put32, putLe32, starts, text } from "./bytes.ts";
import { namedValue, readExif, readPhotoshop, readXmp } from "./exif.ts";
import { DEFAULTS, Finds, Refused, type Cleaned, type Options } from "./types.ts";

/** A TIFF block holding only a rotation note, so a photo taken sideways still shows the right way up. */
export const orientationTiff = (v: number) => Uint8Array.from([0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, v, 0, 0, 0, 0, 0, 0]);
/** True if an Exif block holds nothing but that rotation note. */
const onlyOrientation = (t: Uint8Array) => t.length === 26 && orientationTiff(t[19]).every((x, i) => x === t[i]);
const CREDENTIALS = "Content Credentials (record of how the picture was made)", TAIL = "Data after the end of the picture";
const TAIL_KEPT = "The data after the end of the picture is kept as it is. It can hold details of its own, such as the place and date, which aren't removed.";
const EXIF = "Exif\0\0", XMP = "http://ns.adobe.com/xap/1.0/\0", XMP_MORE = "http://ns.adobe.com/xmp/extension/\0";

export function cleanJpeg(b: Uint8Array, opts: Options & { keepRotation?: boolean } = DEFAULTS): Cleaned {
  if (b[0] !== 0xff || b[1] !== 0xd8) throw new Refused("This isn't a readable JPEG file.");
  const f = new Finds(opts), parts: Uint8Array[] = [b.subarray(0, 2)];
  let i = 2, orientation = 1, insertAt = 1, ended = false, exif: Uint8Array | null = null;
  const segment = (m: number, ...d: Uint8Array[]) => { const p = concat(d), len = p.length + 2; return concat([Uint8Array.of(0xff, m, len >> 8, len & 255), p]); };
  const more: Uint8Array[] = [];
  while (i + 2 <= b.length) {
    if (b[i] !== 0xff) throw new Refused("This JPEG file is damaged.");
    const m = b[i + 1];
    if (m === 0xff) { i++; continue; }
    if (m === 0xd9) { parts.push(b.subarray(i, i + 2)); i += 2; ended = true; break; }
    if (m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { parts.push(b.subarray(i, i + 2)); i += 2; continue; }
    if (i + 4 > b.length) break;
    const len = be16(b, i + 2), seg = b.subarray(i, i + 2 + len), p = seg.subarray(4);
    if (len < 2) throw new Refused("This JPEG file is damaged.");
    i += 2 + len;
    if (m === 0xda) {                                     // picture data runs until the next real marker
      const from = i;
      while (i + 1 < b.length && !(b[i] === 0xff && b[i + 1] !== 0 && !(b[i + 1] >= 0xd0 && b[i + 1] <= 0xd7) && b[i + 1] !== 0xff)) i++;
      if (i + 1 >= b.length) i = b.length;
      parts.push(seg, b.subarray(from, i));
      continue;
    }
    if (m === 0xe0 && starts(p, "JFIF\0") && p.length >= 14) {
      const preview = p.length > 14 && f.add("hidden", "Small preview picture", "in the file's header");
      const j = seg.slice(0, 18); j[2] = 0; j[3] = 16; j[16] = j[17] = 0;   // the header, without its preview
      parts.push(preview ? seg : p.length > 14 || p[12] || p[13] ? j : seg); insertAt = parts.length;
    } else if (m === 0xe2 && starts(p, "ICC_PROFILE\0")) parts.push(seg);
    else if (m === 0xee && starts(p, "Adobe")) parts.push(seg);
    else if (m < 0xe0 || (m > 0xef && m !== 0xfe)) parts.push(seg);
    else if (m === 0xe1 && starts(p, EXIF)) {
      const t = p.subarray(6);
      if (onlyOrientation(t)) orientation = t[19]; else ({ orientation, out: exif } = readExif(t, f));
    } else if (m === 0xe1 && starts(p, XMP)) { const x = readXmp(text(p.subarray(XMP.length)), f); if (x) parts.push(segment(0xe1, bytesOf(XMP), new TextEncoder().encode(x))); }
    else if (m === 0xe1 && starts(p, XMP_MORE)) more.push(p.subarray(XMP_MORE.length + 40));
    else if (m === 0xed && starts(p, "Photoshop 3.0\0")) { const x = readPhotoshop(p.subarray(14), f); if (x) parts.push(segment(0xed, p.subarray(0, 14), x)); }
    else if (m === 0xfe) { if (f.add("text", "Comment", text(p))) parts.push(seg); }
    else if (m === 0xeb && latin1(p.subarray(0, 64)).includes("jumb")) { if (f.add("hidden", CREDENTIALS, "present")) parts.push(seg); }
    else if (m === 0xe2 && starts(p, "MPF\0")) f.gone("hidden", "List of extra pictures in the file", "present");
    else if (f.add("hidden", "Application data", `${latin1(p.subarray(0, 24)).split("\0")[0].replace(/[^\x20-\x7e]/g, "") || "unnamed"}, ${p.length} bytes`)) parts.push(seg);
  }
  if (more.length) readXmp(text(concat(more)), f, true);
  if (!ended) f.note("This JPEG file stops early (it may be damaged). What is there was cleaned.");
  const rest = b.subarray(i);
  if (rest.length) {
    const s = latin1(rest.subarray(0, 4e6));
    const what = s.includes("ftyp") ? "a video (motion photo)" : s.startsWith("\xff\xd8") || s.includes("\xff\xd8\xff") ? "another picture (such as a preview, depth or HDR layer)" : "unknown data";
    if (f.add("hidden", TAIL, `${what}, ${rest.length} bytes`)) { parts.push(rest); f.note(TAIL_KEPT); }
    else if (/hdrgm|HDRGainMap/i.test(latin1(b.subarray(0, Math.min(b.length, 3e5))) + s)) f.note("The HDR layer is removed too, so the photo looks as it does on an ordinary (non-HDR) screen.");
  }
  if (exif || (orientation !== 1 && opts.keepRotation !== false)) parts.splice(insertAt, 0, segment(0xe1, bytesOf(EXIF), exif ?? orientationTiff(orientation)));
  return { found: f.found, notes: f.notes, out: concat(parts) };
}

// PNG chunks that change how the picture looks, from the PNG specification and its animation chunks.
export const PNG_KEEP = ["IHDR", "PLTE", "IDAT", "IEND", "tRNS", "cHRM", "gAMA", "iCCP", "sBIT", "sRGB", "cICP", "mDCV", "cLLI", "bKGD", "hIST", "pHYs", "sPLT", "acTL", "fcTL", "fdAT"];
export function cleanPng(b: Uint8Array, opts: Options = DEFAULTS): Cleaned {
  const f = new Finds(opts), parts: Uint8Array[] = [b.subarray(0, 8)];
  let i = 8, ended = false;
  while (i + 12 <= b.length) {
    const len = be32(b, i), type = latin1(b.subarray(i + 4, i + 8)), end = i + 12 + len, d = b.subarray(i + 8, i + 8 + len);
    if (end > b.length) break;
    if (PNG_KEEP.includes(type)) parts.push(b.subarray(i, end));
    else if (type === "eXIf") {
      if (onlyOrientation(d)) parts.push(b.subarray(i, end));
      else { const { orientation: o, out } = readExif(d, f); if (out || o !== 1) parts.push(pngChunk("eXIf", out ?? orientationTiff(o))); }
    } else if (type === "tIME" && len === 7) { if (f.add("date", "Last changed", `${be16(d, 0)}-${[d[2], d[3]].map(two).join("-")} ${[d[4], d[5], d[6]].map(two).join(":")}`)) parts.push(b.subarray(i, end)); }
    else if (type === "tEXt" || type === "zTXt" || type === "iTXt") {
      const z = d.indexOf(0), key = latin1(d.subarray(0, z));
      let v: Uint8Array = d.subarray(z + 1), packed = type === "zTXt";
      if (type === "zTXt") v = v.subarray(1);
      if (type === "iTXt") { packed = v[0] === 1; v = v.subarray(2); for (let k = 0; k < 2; k++) v = v.subarray(v.indexOf(0) + 1); }
      let s: string | null = null;
      try { s = type === "iTXt" ? text(packed ? unzlibSync(v) : v) : latin1(packed ? unzlibSync(v) : v); } catch { f.gone("text", key || "Text", "present, can't be read"); }
      if (s === null) { /* listed above */ }
      else if (/^raw profile/i.test(key)) f.gone("hidden", "Photo details stored as text", `${key}, ${s.length} characters`);
      else if (/xmp|XML:com\.adobe/i.test(key)) { const x = readXmp(s, f); if (x) parts.push(pngChunk("iTXt", concat([bytesOf("XML:com.adobe.xmp\0\0\0\0\0"), new TextEncoder().encode(x)]))); }
      else if (namedValue(key, s, f)) parts.push(b.subarray(i, end));
    } else if (type === "caBX" ? f.add("hidden", CREDENTIALS, "present") : f.add("hidden", "Extra block", `${type}, ${len} bytes`)) parts.push(b.subarray(i, end));
    i = end;
    if (type === "IEND") { ended = true; break; }
  }
  if (!ended) throw new Refused("This PNG file is damaged or incomplete.");
  if (i < b.length && f.add("hidden", TAIL, `${b.length - i} bytes (some screenshot tools left the cropped-off part here)`)) { parts.push(b.subarray(i)); f.note(TAIL_KEPT); }
  return { found: f.found, notes: f.notes, out: concat(parts) };
}
const two = (n: number) => String(n).padStart(2, "0");
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const body = concat([bytesOf(type), data]);
  let c = 0xffffffff;
  for (const x of body) c = CRC[(c ^ x) & 255] ^ (c >>> 8);
  return concat([put32(data.length), body, put32((c ^ 0xffffffff) >>> 0)]);
}

const WEBP_KEEP = ["VP8 ", "VP8L", "VP8X", "ALPH", "ANIM", "ANMF", "ICCP"];
export function cleanWebp(b: Uint8Array, opts: Options = DEFAULTS): Cleaned {
  const f = new Finds(opts), parts: Uint8Array[] = [], total = Math.min(b.length, 8 + le32(b, 4));
  let i = 12, orientation = 1, head = -1, exif: Uint8Array | null = null, xmp: string | null = null;
  while (i + 8 <= total) {
    const type = latin1(b.subarray(i, i + 4)), len = le32(b, i + 4), end = Math.min(i + 8 + len + (len & 1), b.length), d = b.subarray(i + 8, i + 8 + len);
    if (type === "VP8X") { const c = b.slice(i, end); c[8] &= ~0x0c; head = parts.length; parts.push(c); }   // clear the "has Exif" and "has XMP" flags
    else if (WEBP_KEEP.includes(type)) parts.push(b.subarray(i, end));
    else if (type === "EXIF") { const t = starts(d, EXIF) ? d.subarray(6) : d; if (onlyOrientation(t)) orientation = t[19]; else ({ orientation, out: exif } = readExif(t, f)); }
    else if (type === "XMP ") xmp = readXmp(text(d), f);
    else if (f.add("hidden", "Extra block", `${type}, ${len} bytes`)) parts.push(b.subarray(i, end));
    i = end;
  }
  const tail = total < b.length && f.add("hidden", TAIL, `${b.length - total} bytes`) ? b.subarray(total) : new Uint8Array();
  if (tail.length) f.note(TAIL_KEPT);
  const chunk = (type: string, d: Uint8Array, flag: number) => { parts[head][8] |= flag; parts.push(concat([bytesOf(type), putLe32(d.length), d, new Uint8Array(d.length & 1)])); };
  if (head >= 0 && (exif || orientation !== 1)) chunk("EXIF", exif ?? orientationTiff(orientation), 0x08);
  if (head >= 0 && xmp) chunk("XMP ", new TextEncoder().encode(xmp), 0x04);
  const body = concat(parts);
  return { found: f.found, notes: f.notes, out: concat([bytesOf("RIFF"), putLe32(body.length + 4), bytesOf("WEBP"), body, tail]) };
}

export function cleanGif(b: Uint8Array, opts: Options = DEFAULTS): Cleaned {
  const f = new Finds(opts), parts: Uint8Array[] = [];
  const table = (flags: number) => (flags & 0x80 ? 3 * 2 ** ((flags & 7) + 1) : 0);
  let i = 13 + table(b[10]), ended = false;
  parts.push(b.subarray(0, i));
  /** The end of a run of sub-blocks starting at `at`, and their data. */
  const blocks = (at: number) => { const d: Uint8Array[] = []; while (at < b.length && b[at]) { d.push(b.subarray(at + 1, at + 1 + b[at])); at += b[at] + 1; } return { end: at + 1, data: () => concat(d) }; };
  while (i < b.length) {
    if (b[i] === 0x3b) { parts.push(b.subarray(i, i + 1)); i++; ended = true; break; }
    if (b[i] === 0x2c) { const e = blocks(i + 11 + table(b[i + 9])).end; parts.push(b.subarray(i, e)); i = e; continue; }
    if (b[i] !== 0x21) throw new Refused("This GIF file is damaged.");
    const label = b[i + 1], r = blocks(i + 2), app = label === 0xff ? latin1(b.subarray(i + 3, i + 14)) : "";
    if (label === 0xf9 || label === 0x01 || ["NETSCAPE2.0", "ANIMEXTS1.0", "ICCRGBG1012"].includes(app)) parts.push(b.subarray(i, r.end));
    else if (label === 0xfe) { if (f.add("text", "Comment", text(r.data()))) parts.push(b.subarray(i, r.end)); }
    else if (app === "XMP DataXMP") { const s = latin1(b.subarray(i + 14, r.end)), e = s.lastIndexOf("<?xpacket end"); const x = readXmp(text(bytesOf(e < 0 ? s : s.slice(0, e))), f);
      // The text sits in the file without block lengths; Adobe's 258-byte ending brings any reader back in step.
      if (x) parts.push(b.subarray(i, i + 14), new TextEncoder().encode(`${x}<?xpacket end="w"?>`), Uint8Array.from({ length: 258 }, (_, k) => (k === 0 ? 1 : k > 256 ? 0 : 256 - k))); }
    else if (f.add("hidden", "Application data", `${app.replace(/[^\x20-\x7e]/g, "") || `block ${label}`}`)) parts.push(b.subarray(i, r.end));
    i = r.end;
  }
  if (!ended) throw new Refused("This GIF file is damaged or incomplete.");
  if (i < b.length && f.add("hidden", TAIL, `${b.length - i} bytes`)) { parts.push(b.subarray(i)); f.note(TAIL_KEPT); }
  return { found: f.found, notes: f.notes, out: concat(parts) };
}
