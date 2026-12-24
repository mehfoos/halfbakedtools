// Recognises a file from its first bytes and sends it to the right cleaner. No page code, so it is tested in Node.
import { latin1, starts } from "./bytes.ts";
import { cleanGif, cleanJpeg, cleanPng, cleanWebp } from "./images.ts";
import { cleanTiff } from "./tiff.ts";
import { cleanSvg } from "./svg.ts";
import { cleanFlac, cleanMp3, cleanWav } from "./audio.ts";
import { cleanBmff, pieces, type Source } from "./bmff.ts";
import { cleanOffice } from "./office.ts";
import { cleanOdf } from "./odf.ts";
import { cleanPdf } from "./pdf.ts";
import { DEFAULTS, Refused, keyOf, type Cleaned, type Found, type Options } from "./types.ts";

export type Id = "jpeg" | "png" | "webp" | "gif" | "tiff" | "svg" | "heic" | "video" | "mp3" | "flac" | "wav" | "pdf" | "office" | "odf";
/** Every kind of file this tool cleans, as listed on the page and the methods page. */
export const FORMATS: { id: Id; label: string; exts: string[]; group: "Pictures" | "Documents" | "Video and sound" }[] = [
  { id: "jpeg", label: "JPEG", exts: ["jpg", "jpeg", "jfif"], group: "Pictures" },
  { id: "png", label: "PNG", exts: ["png", "apng"], group: "Pictures" },
  { id: "heic", label: "HEIC, HEIF and AVIF", exts: ["heic", "heif", "hif", "avif"], group: "Pictures" },
  { id: "webp", label: "WebP", exts: ["webp"], group: "Pictures" },
  { id: "gif", label: "GIF", exts: ["gif"], group: "Pictures" },
  { id: "tiff", label: "TIFF", exts: ["tif", "tiff"], group: "Pictures" },
  { id: "svg", label: "SVG", exts: ["svg"], group: "Pictures" },
  { id: "pdf", label: "PDF", exts: ["pdf"], group: "Documents" },
  { id: "office", label: "Word, Excel and PowerPoint", exts: ["docx", "docm", "dotx", "dotm", "xlsx", "xlsm", "xltx", "xltm", "pptx", "pptm", "potx", "potm", "ppsx", "ppsm"], group: "Documents" },
  { id: "odf", label: "OpenDocument (LibreOffice)", exts: ["odt", "ods", "odp", "odg", "ott", "ots", "otp", "otg"], group: "Documents" },
  { id: "video", label: "MP4, MOV, M4V, M4A and 3GP", exts: ["mp4", "mov", "m4v", "m4a", "3gp", "3g2", "qt"], group: "Video and sound" },
  { id: "mp3", label: "MP3", exts: ["mp3"], group: "Video and sound" },
  { id: "wav", label: "WAV", exts: ["wav"], group: "Video and sound" },
  { id: "flac", label: "FLAC", exts: ["flac"], group: "Video and sound" },
];
const extOf = (name: string) => /\.([^./\\]+)$/.exec(name)?.[1].toLowerCase() ?? "";

/** The kind of file, from its first bytes (up to 4 kB); throws a plain-words reason for kinds not handled. */
export function detect(h: Uint8Array, name: string): Id {
  const ext = extOf(name), brand = latin1(h.subarray(8, 12)), box = latin1(h.subarray(4, 8));
  if (!h.length) throw new Refused("This file is empty.");
  if (starts(h, "\xff\xd8\xff")) return "jpeg";
  if (starts(h, "\x89PNG\r\n\x1a\n")) return "png";
  if (starts(h, "GIF8")) return "gif";
  if (starts(h, "RIFF") && brand === "WEBP") return "webp";
  if ((starts(h, "RIFF") || starts(h, "RF64")) && brand === "WAVE") return "wav";
  if (starts(h, "II*\0") || starts(h, "MM\0*")) {
    if (/^(dng|cr2|nef|nrw|arw|sr2|srf|pef|srw|3fr|erf|kdc|dcr|iiq|mos|rwl|gpr)$/.test(ext) || latin1(h.subarray(8, 10)) === "CR") throw new Refused("Camera RAW files aren't supported: they need their camera details to open. Export a JPEG or TIFF and clean that.");
    return "tiff";
  }
  if (latin1(h.subarray(0, 1024)).includes("%PDF-")) return "pdf";
  if (starts(h, "PK\x03\x04")) {
    const s = latin1(h);
    if (s.includes("mimetypeapplication/vnd.oasis.opendocument")) return "odf";
    if (/epub/.test(s.slice(0, 100))) throw new Refused("E-books (EPUB) aren't supported.");
    if (s.includes("[Content_Types].xml") || FORMATS[8].exts.includes(ext)) return "office";
    if (FORMATS[9].exts.includes(ext)) return "odf";
    throw new Refused("Zip files aren't opened. Unzip it and add the files inside.");
  }
  if (starts(h, "\xd0\xcf\x11\xe0")) throw new Refused("This is an old-style Office file (.doc, .xls, .ppt), or one locked with a password. Save it as .docx, .xlsx or .pptx without a password, then clean that.");
  if (box === "ftyp") {
    if (brand === "crx ") throw new Refused("Camera RAW files aren't supported: they need their camera details to open. Export a JPEG or TIFF and clean that.");
    const brands = latin1(h.subarray(8, Math.min(h.length, 8 + ((h[2] << 8) | h[3]))));
    return /^(heic|heix|heim|heis|hevc|hevx|mif1|mif2|msf1|avif|avis)/.test(brands) ? "heic" : "video";
  }
  if (/^(moov|mdat|wide|free|skip|pnot)$/.test(box)) return "video";
  if (starts(h, "fLaC")) return "flac";
  if (starts(h, "ID3")) return ext === "flac" ? "flac" : "mp3";
  if (h[0] === 0xff && (h[1] & 0xe6) === 0xe2) return "mp3";
  if (/<(?:\w+:)?svg[\s>]/.test(latin1(h).replace(/\0/g, "")) || (ext === "svg" && /<\?xml|<!DOCTYPE|<!--|<svg/.test(latin1(h).replace(/\0/g, "")))) return "svg";
  if (starts(h, "{\\rtf")) throw new Refused("RTF files aren't supported. Save it as .docx, then clean that.");
  throw new Refused("This kind of file isn't supported, so it hasn't been checked.");
}

/** Cleans a file held in memory. */
export async function cleanBytes(b: Uint8Array, name: string, opts: Options = DEFAULTS): Promise<Cleaned> {
  const id = detect(b.subarray(0, 4096), name);
  if (id === "jpeg") return cleanJpeg(b, opts);
  if (id === "png") return cleanPng(b, opts);
  if (id === "webp") return cleanWebp(b, opts);
  if (id === "gif") return cleanGif(b, opts);
  if (id === "tiff") return cleanTiff(b, opts);
  if (id === "mp3") return cleanMp3(b, opts);
  if (id === "flac") return cleanFlac(b, opts);
  if (id === "wav") return cleanWav(b, opts);
  if (id === "pdf") return cleanPdf(b, opts);
  // A file inside another: null means it can't be cleaned, and the caller says so.
  const inner = (n: string, x: Uint8Array) => cleanBytes(x, n, opts).catch((e) => { if (e instanceof Refused) return null; throw e; });
  if (id === "svg") return cleanSvg(b, opts, (x) => inner("", x));
  if (id === "office") return cleanOffice(b, opts, inner);
  if (id === "odf") return cleanOdf(b, opts, inner);
  const r = await cleanBmff({ size: b.length, read: async (at, len) => b.subarray(at, at + len) }, opts), out = b.slice();
  for (const p of r.patches) out.set(p.bytes ?? new Uint8Array(p.zeros!), p.at);
  return { found: r.found, notes: r.notes, out };
}

/** `left`: details still in the copy that shouldn't be; `lost`: details that should have been kept and weren't. */
export type Result = { id: Id; found: Found[]; notes: string[]; left: Found[]; lost: Found[]; blob: Blob };
const source = (b: Blob): Source => ({ size: b.size, read: async (at, len) => new Uint8Array(await b.slice(at, at + len).arrayBuffer()) });

/** Compares what was found in the original with what a second reading finds in the copy. Counts and sizes may change. */
export function compare(found: Found[], again: Found[]): Pick<Result, "left" | "lost"> {
  const id = (f: Found) => `${keyOf(f)}|${/^\d+( |$)/.test(f.value) ? "" : f.value}|${f.where ?? ""}`, has = new Set(again.map(id));
  return { left: again.filter((f) => !f.kept), lost: found.filter((f) => f.kept && !has.has(id(f))) };
}
/** Cleans a file, then reads the copy the same way to check it. */
export async function cleanFile(file: Blob, name: string, opts: Options): Promise<Result> {
  const id = detect(new Uint8Array(await file.slice(0, 4096).arrayBuffer()), name);
  if (id === "video" || id === "heic") {
    // Built from pieces of the original, so a long video isn't read into memory.
    const r = await cleanBmff(source(file), opts), blob = new Blob(pieces<BlobPart>(file.size, r.patches, (a, z) => file.slice(a, z)) as BlobPart[], { type: file.type });
    return { id, found: r.found, notes: r.notes, ...compare(r.found, (await cleanBmff(source(blob), opts)).found), blob };
  }
  const r = await cleanBytes(new Uint8Array(await file.arrayBuffer()), name, opts), again = await cleanBytes(r.out, name, opts);
  return { id, found: r.found, notes: r.notes, ...compare(r.found, again.found), blob: new Blob([r.out as BlobPart], { type: file.type }) };
}
