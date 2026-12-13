// The picture formats this tool opens and saves, and how each is handled. Pure data and functions; tested in Node.
// "browser": the browser's own decoder or encoder. "engine": ImageMagick in WebAssembly (web/magick.ts), loaded on
// first use. Every engine format below is opened and saved in this tool's tests (web/magick.test.ts), except those
// marked `untried`.

export type FormatId =
  | "jpeg" | "png" | "webp" | "avif" | "jxl" | "heic" | "gif" | "tiff" | "bmp" | "ico" | "svg" | "jp2" | "psd"
  | "qoi" | "tga" | "ppm" | "pcx" | "raw";

export type Format = {
  id: FormatId; label: string; exts: string[]; mime: string;
  /** The browser can usually open it (tried first; the engine is the fallback where engineRead is set). */
  browserRead: boolean;
  /** The browser saves it with canvas.toBlob (checked at run time: a browser that can't returns PNG instead,
   *  and the engine is used). */
  browserWrite: boolean;
  engineRead: boolean;
  engineWrite: boolean;
  /** ImageMagick's name for the format. */
  magick?: string;
  /** Has a quality setting (lossy). */
  quality: boolean;
  /** Can store transparency. */
  alpha: boolean;
  /** Listed by the engine but not yet tried with real files. */
  untried?: boolean;
  /** Shown beside the format where it matters. */
  note?: string;
};

const f = (x: Format) => x;

export const FORMATS: Format[] = [
  f({ id: "jpeg", label: "JPEG", exts: ["jpg", "jpeg", "jfif", "jpe"], mime: "image/jpeg", browserRead: true, browserWrite: true, engineRead: true, engineWrite: true, magick: "JPEG", quality: true, alpha: false }),
  f({ id: "png", label: "PNG", exts: ["png"], mime: "image/png", browserRead: true, browserWrite: true, engineRead: true, engineWrite: true, magick: "PNG", quality: false, alpha: true }),
  f({ id: "webp", label: "WebP", exts: ["webp"], mime: "image/webp", browserRead: true, browserWrite: true, engineRead: true, engineWrite: true, magick: "WEBP", quality: true, alpha: true }),
  f({ id: "avif", label: "AVIF", exts: ["avif"], mime: "image/avif", browserRead: true, browserWrite: false, engineRead: true, engineWrite: true, magick: "AVIF", quality: true, alpha: true }),
  f({ id: "jxl", label: "JPEG XL", exts: ["jxl"], mime: "image/jxl", browserRead: false, browserWrite: false, engineRead: true, engineWrite: true, magick: "JXL", quality: true, alpha: true }),
  f({ id: "heic", label: "HEIC / HEIF", exts: ["heic", "heif", "hif"], mime: "image/heic", browserRead: false, browserWrite: false, engineRead: true, engineWrite: false, magick: "HEIC", quality: false, alpha: true, note: "Opened only: this tool can't save HEIC." }),
  f({ id: "gif", label: "GIF", exts: ["gif"], mime: "image/gif", browserRead: true, browserWrite: false, engineRead: true, engineWrite: true, magick: "GIF", quality: false, alpha: true, note: "256 colours at most; an animation opens as its first frame." }),
  f({ id: "tiff", label: "TIFF", exts: ["tif", "tiff"], mime: "image/tiff", browserRead: false, browserWrite: false, engineRead: true, engineWrite: true, magick: "TIFF", quality: false, alpha: true, note: "A file with several pages opens as its first page." }),
  f({ id: "bmp", label: "BMP", exts: ["bmp", "dib"], mime: "image/bmp", browserRead: true, browserWrite: false, engineRead: true, engineWrite: true, magick: "BMP", quality: false, alpha: true }),
  f({ id: "ico", label: "ICO (icon)", exts: ["ico"], mime: "image/x-icon", browserRead: true, browserWrite: false, engineRead: true, engineWrite: true, magick: "ICO", quality: false, alpha: true, note: "Saved at most 256 pixels across." }),
  f({ id: "jp2", label: "JPEG 2000", exts: ["jp2", "j2k", "jpf", "jpx"], mime: "image/jp2", browserRead: false, browserWrite: false, engineRead: true, engineWrite: true, magick: "JP2", quality: true, alpha: true }),
  f({ id: "psd", label: "Photoshop (PSD)", exts: ["psd"], mime: "image/vnd.adobe.photoshop", browserRead: false, browserWrite: false, engineRead: true, engineWrite: true, magick: "PSD", quality: false, alpha: true, note: "Opened as one flat picture; saved as one layer." }),
  f({ id: "qoi", label: "QOI", exts: ["qoi"], mime: "image/qoi", browserRead: false, browserWrite: false, engineRead: true, engineWrite: true, magick: "QOI", quality: false, alpha: true }),
  f({ id: "tga", label: "TGA (Targa)", exts: ["tga", "icb", "vda", "vst"], mime: "image/x-tga", browserRead: false, browserWrite: false, engineRead: true, engineWrite: true, magick: "TGA", quality: false, alpha: true }),
  f({ id: "ppm", label: "PPM / PNM", exts: ["ppm", "pnm", "pgm", "pbm"], mime: "image/x-portable-anymap", browserRead: false, browserWrite: false, engineRead: true, engineWrite: true, magick: "PPM", quality: false, alpha: false }),
  f({ id: "pcx", label: "PCX", exts: ["pcx"], mime: "image/x-pcx", browserRead: false, browserWrite: false, engineRead: true, engineWrite: true, magick: "PCX", quality: false, alpha: true }),
  f({ id: "svg", label: "SVG", exts: ["svg"], mime: "image/svg+xml", browserRead: true, browserWrite: false, engineRead: false, engineWrite: false, quality: false, alpha: true, note: "Opened as a picture (drawn by your browser); not saved as SVG." }),
  f({ id: "raw", label: "Camera RAW", exts: ["dng", "cr2", "cr3", "nef", "nrw", "arw", "raf", "orf", "rw2", "pef", "srw"], mime: "image/x-raw", browserRead: false, browserWrite: false, engineRead: true, engineWrite: false, quality: false, alpha: false, untried: true, note: "Opened with the engine's default development; not yet tried with real camera files." }),
];

export const formatById = (id: FormatId): Format => FORMATS.find((x) => x.id === id)!;
export const canRead = (x: Format) => x.browserRead || x.engineRead;
export const canWrite = (x: Format) => x.browserWrite || x.engineWrite;
export const WRITABLE = FORMATS.filter(canWrite);
export const ACCEPT = FORMATS.flatMap((x) => x.exts.map((e) => `.${e}`)).join(",") + ",image/*";

const RAW_MAGICK: Record<string, string> = { dng: "DNG", cr2: "CR2", cr3: "CR3", nef: "NEF", nrw: "NRW", arw: "ARW", raf: "RAF", orf: "ORF", rw2: "RW2", pef: "PEF", srw: "SRW" };

/** ImageMagick's format name to read a file with: needed for RAW (by extension) and formats with no signature. */
export function magickReadName(id: FormatId, name: string): string | undefined {
  if (id === "raw") return RAW_MAGICK[extOf(name)];
  return id === "ico" || id === "tga" ? formatById(id).magick : undefined;
}

export const extOf = (name: string) => (/\.([^./\\]+)$/.exec(name)?.[1] ?? "").toLowerCase();

const startsWith = (b: Uint8Array, sig: number[], at = 0) => sig.every((v, i) => b[at + i] === v);
const ascii = (b: Uint8Array, at: number, n: number) => String.fromCharCode(...b.subarray(at, at + n));

/** The format of a file, from its first bytes; the file name's extension where the bytes don't say. */
export function detect(head: Uint8Array, name: string): FormatId | null {
  const b = head;
  if (startsWith(b, [0xff, 0xd8, 0xff])) return "jpeg";
  if (startsWith(b, [0x89, 0x50, 0x4e, 0x47])) return "png";
  if (ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP") return "webp";
  if (ascii(b, 4, 4) === "ftyp") {
    const brands = ascii(b, 8, Math.min(32, Math.max(0, b.length - 8)));
    if (/avif|avis/.test(brands)) return "avif";
    if (/heic|heix|hevc|heim|heis|hevm|hevs|mif1|msf1/.test(brands)) return "heic";
    if (/crx /.test(brands)) return "raw";
  }
  if (startsWith(b, [0xff, 0x0a]) || (ascii(b, 4, 4) === "JXL ")) return "jxl";
  if (ascii(b, 0, 4) === "GIF8") return "gif";
  if (ascii(b, 0, 2) === "BM") return "bmp";
  if (ascii(b, 0, 4) === "8BPS") return "psd";
  if (ascii(b, 0, 4) === "qoif") return "qoi";
  if (startsWith(b, [0x00, 0x00, 0x00, 0x0c, 0x6a, 0x50]) || startsWith(b, [0xff, 0x4f, 0xff, 0x51])) return "jp2";
  if (startsWith(b, [0x49, 0x49, 0x2a, 0x00]) || startsWith(b, [0x4d, 0x4d, 0x00, 0x2a])) {
    // Many camera RAW files are TIFF inside; the extension tells them apart.
    return RAW_MAGICK[extOf(name)] ? "raw" : "tiff";
  }
  if (/^P[1-6]\s/.test(ascii(b, 0, 3))) return "ppm";
  if (b[0] === 0x0a && b[2] === 0x01) return extOf(name) === "pcx" ? "pcx" : byExt(name);
  if (startsWith(b, [0x00, 0x00, 0x01, 0x00])) return "ico";
  const text = ascii(b, 0, Math.min(b.length, 256)).trimStart();
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(text)) return "svg";
  return byExt(name);
}

function byExt(name: string): FormatId | null {
  const e = extOf(name);
  return FORMATS.find((x) => x.exts.includes(e))?.id ?? null;
}

/** A file name with a new extension: "holiday.heic" -> "holiday-edited.jpg". */
export function outName(name: string, id: FormatId, suffix: string): string {
  const stem = name.replace(/\.[^./\\]+$/, "") || "image";
  return `${stem}${suffix ? `-${suffix}` : ""}.${formatById(id).exts[0]}`;
}
