// The single-file offline copy (pages/offline.astro) can't load the support files the site serves (PDF.js's
// character maps, fonts and decoders; the text-recognition engine and its language data), because a page opened from
// disk can't read other files. The copy packs them into itself as base64 and sets PDFTOOLS_OFFLINE before this
// tool's code runs; this module hands them to PDF.js and Tesseract from memory. On the site PDFTOOLS_OFFLINE is
// never set, and nothing here is used.

export type OfflinePack = {
  /** Packed files by path, as base64: "pdfjs/cmaps/<name>.bcmap", "pdfjs/standard_fonts/<name>",
   *  "pdfjs/wasm/<name>.wasm", "pdfjs/iccs/<name>.icc", "tesseract/lang/<code>.traineddata.gz". */
  files: Record<string, string>;
  /** Tesseract's background worker and its two engine builds (with and without SIMD), as script text. */
  tesseract: { worker: string; core: string; coreSimd: string };
};

export const offlinePack = (): OfflinePack | undefined => (globalThis as { PDFTOOLS_OFFLINE?: OfflinePack }).PDFTOOLS_OFFLINE;

export function base64Bytes(b64: string): Uint8Array {
  const bin = atob(b64), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Options for PDF.js's getDocument that serve its support files from the pack. PDF.js asks for them through
 *  `BinaryDataFactory` (character maps, standard fonts, WebAssembly decoders), and reads the one colour profile
 *  synchronously from `iccUrl` + a file name: a data: address ending in "#/" ignores what is added after it. */
export function pdfjsOfflineOptions(pack: OfflinePack) {
  const dirs: Record<string, string> = { cMapUrl: "cmaps/", standardFontDataUrl: "standard_fonts/", wasmUrl: "wasm/" };
  class PackedData {
    async fetch({ kind, filename }: { kind: string; filename: string }): Promise<Uint8Array> {
      const b64 = pack.files[`pdfjs/${dirs[kind] ?? "?"}${filename}`];
      if (b64 === undefined) throw new Error(`${filename} isn't packed in this offline copy.`);
      return base64Bytes(b64);
    }
  }
  const icc = pack.files["pdfjs/iccs/CGATS001Compat-v2-micro.icc"];
  return {
    BinaryDataFactory: PackedData, useWorkerFetch: false,
    // Fonts a PDF names but doesn't contain are drawn from PDF.js's own font files (from the pack), not swapped for
    // fonts on this device: the swap would load font files by address, which the copy's policy blocks.
    useSystemFonts: false,
    cMapUrl: "packed/cmaps/", standardFontDataUrl: "packed/standard_fonts/", wasmUrl: "packed/wasm/",
    iccUrl: icc ? `data:application/vnd.iccprofile;base64,${icc}#/` : undefined,
  };
}

/** Whether this browser runs WebAssembly SIMD (the faster engine build). A tiny module using one SIMD instruction. */
const SIMD_TEST = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);
export const hasSimd = () => { try { return WebAssembly.validate(SIMD_TEST); } catch { return false; } };

/** Paths for Tesseract's createWorker that serve everything from the pack. The engine is put in front of the worker's
 *  code in one blob, so the worker finds it already loaded and doesn't load it from corePath (a worker started by a
 *  page opened from disk can't load a blob that page made). corePath ends in ".js" only so Tesseract doesn't test the
 *  browser for a folder's worth of builds. The language data comes from a data: address whose "#" swallows the file
 *  name Tesseract adds. Only one language can be served this way, so the copy packs one. */
export function tesseractOfflinePaths(pack: OfflinePack, lang: string) {
  const blob = (text: string) => URL.createObjectURL(new Blob([text], { type: "text/javascript" }));
  const data = pack.files[`tesseract/lang/${lang}.traineddata.gz`];
  if (data === undefined) throw new Error(`The ${lang} language isn't packed in this offline copy.`);
  return {
    workerPath: blob(`${hasSimd() ? pack.tesseract.coreSimd : pack.tesseract.core}\n;\n${pack.tesseract.worker}`), workerBlobURL: false,
    corePath: "packed-engine.js",
    langPath: `data:application/gzip;base64,${data}#`,
  };
}
