// "Remove photo details": takes out camera, place and date information without re-saving the picture (no quality
// lost) for JPEG, PNG and WebP. Pure byte handling; tested in Node. Other formats are saved again by the page.

/** The cleaned file, and what to tell the visitor beyond "details removed" ("" if nothing). */
export type Stripped = { out: Uint8Array; note: string };
const ascii = (b: Uint8Array, from: number, to: number) => String.fromCharCode(...b.subarray(from, to));

/** JPEG: works from a list of what to keep, so hidden data nobody thought of goes too. Kept: the JFIF header (without its
 *  small preview picture), the colour profile (APP2 "ICC_PROFILE"), Adobe's colour block (APP14), and everything that
 *  draws the picture, up to the end marker (EOI). Dropped: every other APPn block and comment, and anything after the
 *  end marker, such as a motion photo's video or a second picture with a place and names of its own. If the photo had a
 *  rotation note other than "upright", a minimal Exif block with only that note is written back. */
export function stripJpeg(b: Uint8Array): Stripped {
  if (b[0] !== 0xff || b[1] !== 0xd8) throw new Error("Not a JPEG file.");
  const parts: Uint8Array[] = [b.subarray(0, 2)];
  let i = 2, orientation = 1, insertAt = 1, hdr = false;
  while (i + 2 <= b.length) {
    if (b[i] !== 0xff) throw new Error("This JPEG file is damaged.");
    const m = b[i + 1];
    if (m === 0xff) { i++; continue; }
    if (m === 0xd9) { parts.push(b.subarray(i, i + 2)); i += 2; break; }     // end of the picture: nothing after it is kept
    if (m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { parts.push(b.subarray(i, i + 2)); i += 2; continue; }   // no length
    if (i + 4 > b.length) break;
    const len = (b[i + 2] << 8) | b[i + 3], seg = b.subarray(i, i + 2 + len), id = ascii(seg, 4, 16);
    if (len < 2) throw new Error("This JPEG file is damaged.");
    i += 2 + len;
    if (m === 0xda) {                                                       // picture data runs until the next real marker
      const from = i;
      while (i + 1 < b.length && !(b[i] === 0xff && b[i + 1] !== 0 && b[i + 1] !== 0xff && !(b[i + 1] >= 0xd0 && b[i + 1] <= 0xd7))) i++;
      if (i + 1 >= b.length) i = b.length;                                  // the file stops early: keep what is there
      parts.push(seg, b.subarray(from, i));
    } else if (m === 0xe0 && id.startsWith("JFIF\0") && seg.length >= 18) {
      const head = seg.slice(0, 18);
      head[2] = 0; head[3] = 16; head[16] = head[17] = 0;                   // the header, saying it has no preview
      parts.push(head); insertAt = parts.length;
    } else if ((m < 0xe0 || m > 0xef) && m !== 0xfe || m === 0xe2 && id === "ICC_PROFILE\0" || m === 0xee && id.startsWith("Adobe")) parts.push(seg);
    else {
      if (m === 0xe1) orientation = exifOrientation(seg.subarray(4)) ?? orientation;
      hdr ||= GAIN_MAP.test(latin1(seg));
    }
  }
  const rest = b.subarray(i);
  hdr = rest.length > 0 && (hdr || GAIN_MAP.test(latin1(rest)));
  if (orientation !== 1) parts.splice(insertAt, 0, orientationApp1(orientation));
  const notes = [rest.length ? "extra data after the picture (such as a video or second picture) removed" : "", hdr ? "its HDR layer went too, so it looks as it does on an ordinary screen" : ""];
  return { out: concat(parts), note: notes.filter(Boolean).join("; ") };
}
/** Names used by HDR photos whose extra brightness is stored as a second picture (Adobe and Google; Apple; ISO 21496-1). */
const GAIN_MAP = /hdrgm|HDRGainMap|iso:ts:21496/i;
const latin1 = (b: Uint8Array) => new TextDecoder("latin1").decode(b);

/** The orientation value (1-8) in an APP1 Exif payload ("Exif\0\0" + TIFF), or null. */
export function exifOrientation(p: Uint8Array): number | null {
  if (String.fromCharCode(...p.subarray(0, 4)) !== "Exif") return null;
  const t = p.subarray(6), le = t[0] === 0x49;
  const u16 = (o: number) => (le ? t[o] | (t[o + 1] << 8) : (t[o] << 8) | t[o + 1]);
  const u32 = (o: number) => (le ? (t[o] | (t[o + 1] << 8) | (t[o + 2] << 16)) + t[o + 3] * 2 ** 24 : t[o] * 2 ** 24 + ((t[o + 1] << 16) | (t[o + 2] << 8) | t[o + 3]));
  const ifd = u32(4);
  if (ifd + 2 > t.length) return null;
  const n = u16(ifd);
  for (let k = 0; k < n; k++) {
    const e = ifd + 2 + k * 12;
    if (e + 12 > t.length) return null;
    if (u16(e) === 0x0112) { const v = u16(e + 8); return v >= 1 && v <= 8 ? v : null; }
  }
  return null;
}

/** An APP1 segment holding only the orientation tag (TIFF 6.0 layout, big-endian, one entry). */
export function orientationApp1(v: number): Uint8Array {
  const tiff = [0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, v, 0, 0, 0, 0, 0, 0];
  const payload = [0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff];
  const len = payload.length + 2;
  return Uint8Array.from([0xff, 0xe1, len >> 8, len & 0xff, ...payload]);
}

// PNG chunks that draw the picture or change how it looks (PNG specification, third edition).
const PNG_KEEP = ["IHDR", "PLTE", "IDAT", "IEND", "tRNS", "cHRM", "gAMA", "iCCP", "sBIT", "sRGB", "cICP", "mDCV", "cLLI", "bKGD", "hIST", "pHYs", "sPLT", "acTL", "fcTL", "fdAT"];
/** PNG: keeps only those chunks, unchanged. Text, Exif, time and unknown chunks, and data after the end, are left out. */
export function stripPng(b: Uint8Array): Stripped {
  const parts: Uint8Array[] = [b.subarray(0, 8)];
  let i = 8;
  while (i + 12 <= b.length) {
    const len = ((b[i] << 24) >>> 0) + ((b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]);
    const type = ascii(b, i + 4, i + 8), end = i + 12 + len;
    if (PNG_KEEP.includes(type)) parts.push(b.subarray(i, end));
    i = end;
    if (type === "IEND") break;
  }
  return { out: concat(parts), note: i < b.length ? "extra data after the picture removed" : "" };
}

// WebP chunks that draw the picture (RFC 9649).
const WEBP_KEEP = ["VP8 ", "VP8L", "ALPH", "ANIM", "ANMF", "ICCP"];
/** WebP: keeps only those chunks, unchanged, and clears the Exif and XMP flags in the VP8X header. Unknown chunks and
 *  data after the end the file's header gives are left out. */
export function stripWebp(b: Uint8Array): Stripped {
  const parts: Uint8Array[] = [], u32 = (o: number) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
  const total = Math.min(b.length, 8 + u32(4));
  let i = 12, picture = false;
  while (i + 8 <= total) {
    const type = ascii(b, i, i + 4), len = u32(i + 4), end = i + 8 + len + (len & 1);
    if (type === "VP8X") { const c = b.slice(i, end); c[8] &= ~(0x08 | 0x04); parts.push(c); }   // Exif and XMP flags
    else if (WEBP_KEEP.includes(type)) { parts.push(b.subarray(i, end)); picture ||= type !== "ICCP" && type !== "ANIM"; }
    i = end;
  }
  if (!picture) throw new Error("This WebP file is damaged.");
  const body = concat(parts), out = new Uint8Array(12 + body.length);
  out.set(b.subarray(0, 12)); out.set(body, 12);
  const riff = out.length - 8;
  out[4] = riff & 0xff; out[5] = (riff >> 8) & 0xff; out[6] = (riff >> 16) & 0xff; out[7] = (riff >>> 24) & 0xff;
  return { out, note: total < b.length ? "extra data after the picture removed" : "" };
}

function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
