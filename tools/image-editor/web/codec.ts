// Opening a file into a canvas and saving a canvas as a file, in the browser. The browser's own decoders and
// encoders are used where they work; ImageMagick (web/engine.ts) otherwise.
import { detect, formatById, magickReadName, type FormatId } from "./formats.ts";
import { decode, encode } from "./magick.ts";
import { engine } from "./engine.ts";

/** Largest picture handled, in pixels: 16,777,216 (4096 x 4096), the canvas limit of Safari on iPhone and iPad.
 *  Bigger pictures are reduced to it when opened, and the page says so. */
export const MAX_PIXELS = 16_777_216;

export type Opened = { canvas: HTMLCanvasElement; format: FormatId; reduced: { from: [number, number] } | null; engine: boolean };

export class Unsupported extends Error {}

export async function open(file: File, onEngine?: () => void): Promise<Opened> {
  const head = new Uint8Array(await file.slice(0, 64).arrayBuffer());
  const id = detect(head, file.name);
  if (!id) throw new Unsupported(`${file.name}: this file type isn't one this tool can open.`);
  const f = formatById(id);
  if (f.browserRead || id === "heic") {
    const viaBrowser = await browserDecode(file, id).catch(() => null);
    if (viaBrowser) return { ...fit(viaBrowser.source, viaBrowser.w, viaBrowser.h), format: id, engine: false };
  }
  if (!f.engineRead) throw new Unsupported(`${file.name}: your browser couldn't open this ${f.label} file.`);
  onEngine?.();
  const m = await engine();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const rgba = (() => {
    try { return decode(m, bytes, magickReadName(id, file.name), MAX_PIXELS); }
    catch (e) { throw new Unsupported(`${file.name}: couldn't be read as ${f.label} (${(e as Error).message}).`); }
  })();
  const canvas = document.createElement("canvas");
  canvas.width = rgba.width; canvas.height = rgba.height;
  canvas.getContext("2d")!.putImageData(new ImageData(rgba.data as Uint8ClampedArray<ArrayBuffer>, rgba.width, rgba.height), 0, 0);
  return { canvas, format: id, reduced: rgba.reducedFrom ? { from: rgba.reducedFrom } : null, engine: true };
}

async function browserDecode(file: File, id: FormatId): Promise<{ source: CanvasImageSource; w: number; h: number }> {
  if (id === "svg") {
    // SVG: drawn by the browser at its own size (or 2000 pixels across if it has none). Loaded as an image, so its
    // scripts and links don't run.
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const w = img.naturalWidth || 2000, h = img.naturalHeight || Math.round(w * 0.75);
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      c.getContext("2d")!.drawImage(img, 0, 0, w, h);
      return { source: c, w, h };
    } finally { URL.revokeObjectURL(url); }
  }
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  return { source: bmp, w: bmp.width, h: bmp.height };
}

function fit(source: CanvasImageSource, w: number, h: number): { canvas: HTMLCanvasElement; reduced: Opened["reduced"] } {
  const k = w * h > MAX_PIXELS ? Math.sqrt(MAX_PIXELS / (w * h)) : 1;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(w * k)); canvas.height = Math.max(1, Math.floor(h * k));
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  if ("close" in source && typeof source.close === "function") source.close();
  return { canvas, reduced: k < 1 ? { from: [w, h] } : null };
}

/** Saves a canvas in a format. Formats without transparency are put on white first. */
export async function save(c: HTMLCanvasElement, id: FormatId, quality = 0.9, onEngine?: () => void): Promise<Blob> {
  const f = formatById(id);
  let src = c;
  if (!f.alpha) {
    src = document.createElement("canvas");
    src.width = c.width; src.height = c.height;
    const ctx = src.getContext("2d")!;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(c, 0, 0);
  }
  if (f.browserWrite) {
    const blob = await new Promise<Blob | null>((ok) => src.toBlob(ok, f.mime, quality));
    if (blob && blob.type === f.mime) return blob;
  }
  if (!f.engineWrite) throw new Error(`${f.label} can't be saved by this tool.`);
  onEngine?.();
  const m = await engine();
  const d = src.getContext("2d")!.getImageData(0, 0, src.width, src.height);
  const bytes = encode(m, { width: d.width, height: d.height, data: d.data }, id, quality);
  return new Blob([bytes as BlobPart], { type: f.mime });
}

/** A canvas scaled by `k` (0-1], with the browser's high-quality smoothing. */
export function scaled(c: HTMLCanvasElement, k: number): HTMLCanvasElement {
  if (k >= 1) return c;
  const out = document.createElement("canvas");
  out.width = Math.max(1, Math.round(c.width * k)); out.height = Math.max(1, Math.round(c.height * k));
  const ctx = out.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(c, 0, 0, out.width, out.height);
  return out;
}

export function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}
