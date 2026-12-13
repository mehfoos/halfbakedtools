// Reading and writing pictures with ImageMagick (WebAssembly), for the formats the browser can't handle itself.
// The module is passed in, so this file runs the same in the browser (web/engine.ts loads it) and in Node tests.
import type * as Magick from "@imagemagick/magick-wasm";
import { formatById, type FormatId } from "./formats.ts";

export type Rgba = { width: number; height: number; data: Uint8ClampedArray };
/** Decoded pixels, with the picture's own size where it was reduced to `maxPixels`. */
export type Decoded = Rgba & { reducedFrom?: [number, number] };

/** Reads a file into 8-bit RGBA pixels, turned upright from the camera's orientation note. `name` is ImageMagick's
 *  format name, for files whose contents don't say what they are (formats.ts, magickReadName). Animated or
 *  several-page files: the first frame only. */
export function decode(m: typeof Magick, bytes: Uint8Array, name?: string, maxPixels = Infinity): Decoded {
  const settings = new m.MagickReadSettings(name ? { format: name as Magick.MagickFormat, frameIndex: 0, frameCount: 1 } : { frameIndex: 0, frameCount: 1 });
  return m.ImageMagick.read(bytes, settings, (img) => {
    img.autoOrient();
    let reducedFrom: [number, number] | undefined;
    if (img.width * img.height > maxPixels) {
      reducedFrom = [img.width, img.height];
      const k = Math.sqrt(maxPixels / (img.width * img.height));
      img.resize(Math.max(1, Math.floor(img.width * k)), Math.max(1, Math.floor(img.height * k)));
    }
    img.depth = 8;
    const { width, height } = img;
    const px = img.getPixels((p) => p.toByteArray(0, 0, width, height, "RGBA"));
    if (!px) throw new Error("The picture has no pixels this tool can read.");
    return { width, height, data: new Uint8ClampedArray(px.buffer, px.byteOffset, px.byteLength), reducedFrom };
  });
}

/** Writes RGBA pixels in a format. `quality` 0-1 for formats with a quality setting (ignored otherwise). */
export function encode(m: typeof Magick, img: Rgba, id: FormatId, quality = 0.9): Uint8Array {
  const f = formatById(id);
  if (!f.magick || !f.engineWrite) throw new Error(`${f.label} can't be saved by this tool.`);
  const rgba = new Uint8Array(img.data.buffer, img.data.byteOffset, img.data.byteLength);
  const settings = new m.MagickReadSettings({ format: m.MagickFormat.Rgba, width: img.width, height: img.height, depth: 8 });
  return m.ImageMagick.read(rgba, settings, (pic) => {
    const opaque = !hasAlpha(img.data);
    if (opaque || !f.alpha) {
      if (!opaque) { pic.backgroundColor = new m.MagickColor(255, 255, 255, 255); pic.alpha(m.AlphaAction.Remove); }
      pic.alpha(m.AlphaAction.Off);
    }
    if (f.quality) pic.quality = Math.round(Math.min(1, Math.max(0.01, quality)) * 100);
    if (id === "ico" && (pic.width > 256 || pic.height > 256)) {
      const s = 256 / Math.max(pic.width, pic.height);
      pic.resize(Math.max(1, Math.round(pic.width * s)), Math.max(1, Math.round(pic.height * s)));
    }
    if (id === "png") pic.quality = 95;   // PNG: zlib level 9 with adaptive filtering (ImageMagick's meaning of 95)
    return pic.write(f.magick as Magick.MagickFormat, (d) => d.slice());
  });
}

export function hasAlpha(d: Uint8ClampedArray): boolean {
  for (let i = 3; i < d.length; i += 4) if (d[i] !== 255) return true;
  return false;
}
