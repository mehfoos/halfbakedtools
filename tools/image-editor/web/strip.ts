// "Remove photo details": takes out camera, place and date information without re-saving the picture (no quality
// lost) for JPEG, PNG and WebP. Pure byte handling; tested in Node. Other formats are saved again by the page.

/** JPEG: drops APP1 (Exif, XMP), APP13 (Photoshop/IPTC), other APPn and comments; keeps APP0 (JFIF), APP2 (colour
 *  profile) and APP14 (Adobe colour transform), which change how the picture looks. If the photo had a rotation note
 *  other than "upright", a minimal Exif block with only that note is written back, so it still shows the right way up. */
export function stripJpeg(b: Uint8Array): Uint8Array {
  if (b[0] !== 0xff || b[1] !== 0xd8) throw new Error("Not a JPEG file.");
  const parts: Uint8Array[] = [b.subarray(0, 2)];
  let i = 2, orientation = 1, insertAt = 1;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) throw new Error("This JPEG file is damaged.");
    const m = b[i + 1];
    if (m === 0xff) { i++; continue; }
    if (m === 0xda) { parts.push(b.subarray(i)); break; }           // start of picture data: copy the rest unchanged
    const len = (b[i + 2] << 8) | b[i + 3], seg = b.subarray(i, i + 2 + len);
    const keep = m === 0xe0 || m === 0xe2 || m === 0xee || !(m >= 0xe0 && m <= 0xef || m === 0xfe);
    if (m === 0xe1) orientation = exifOrientation(seg.subarray(4)) ?? orientation;
    if (keep) { parts.push(seg); if (m === 0xe0) insertAt = parts.length; }
    i += 2 + len;
  }
  if (orientation !== 1) parts.splice(insertAt, 0, orientationApp1(orientation));
  return concat(parts);
}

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

/** PNG: drops text (tEXt, zTXt, iTXt), Exif (eXIf) and time (tIME) chunks; everything else is copied unchanged. */
export function stripPng(b: Uint8Array): Uint8Array {
  const parts: Uint8Array[] = [b.subarray(0, 8)];
  let i = 8;
  while (i + 12 <= b.length) {
    const len = ((b[i] << 24) >>> 0) + ((b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]);
    const type = String.fromCharCode(...b.subarray(i + 4, i + 8)), end = i + 12 + len;
    if (!["tEXt", "zTXt", "iTXt", "eXIf", "tIME"].includes(type)) parts.push(b.subarray(i, end));
    i = end;
    if (type === "IEND") break;
  }
  return concat(parts);
}

/** WebP: drops the EXIF and XMP chunks and clears their flags in the VP8X header; the picture data is unchanged. */
export function stripWebp(b: Uint8Array): Uint8Array {
  const parts: Uint8Array[] = [];
  let i = 12;
  while (i + 8 <= b.length) {
    const type = String.fromCharCode(...b.subarray(i, i + 4));
    const len = b[i + 4] | (b[i + 5] << 8) | (b[i + 6] << 16) | (b[i + 7] << 24);
    const end = i + 8 + len + (len & 1);
    if (type === "VP8X") { const c = b.slice(i, end); c[8] &= ~(0x08 | 0x04); parts.push(c); }   // EXIF and XMP flags
    else if (type !== "EXIF" && type !== "XMP ") parts.push(b.subarray(i, end));
    i = end;
  }
  const body = concat(parts), out = new Uint8Array(12 + body.length);
  out.set(b.subarray(0, 12)); out.set(body, 12);
  const riff = out.length - 8;
  out[4] = riff & 0xff; out[5] = (riff >> 8) & 0xff; out[6] = (riff >> 16) & 0xff; out[7] = (riff >>> 24) & 0xff;
  return out;
}

function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
