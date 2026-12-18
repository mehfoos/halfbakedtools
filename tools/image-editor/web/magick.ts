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

/** An animation's frames, each the full picture (later frames drawn over earlier ones, as shown), with how long it
 *  shows. `loops`: 0 = forever. */
export type Frames = { width: number; height: number; frames: { data: Uint8ClampedArray; ms: number }[]; loops: number; reducedFrom?: [number, number] };

/** Reads every frame of an animated GIF or WebP (or any several-frame file). The frames together are kept within
 *  `maxPixels` (width × height × frames), reducing their size if needed. */
export function decodeFrames(m: typeof Magick, bytes: Uint8Array, name?: string, maxPixels = Infinity): Frames {
  const settings = name ? new m.MagickReadSettings({ format: name as Magick.MagickFormat }) : new m.MagickReadSettings();
  return m.ImageMagick.readCollection(bytes, settings, (list) => {
    list.coalesce();
    const w0 = list[0].width, h0 = list[0].height, total = w0 * h0 * list.length;
    const k = total > maxPixels ? Math.sqrt(maxPixels / total) : 1;
    const width = Math.max(1, Math.floor(w0 * k)), height = Math.max(1, Math.floor(h0 * k));
    const frames = [...list].map((img) => {
      const tps = img.animationTicksPerSecond || 100, ms = Math.round(img.animationDelay * 1000 / tps);
      if (k < 1 || img.width !== width || img.height !== height) img.resize(new m.MagickGeometry(`${width}x${height}!`));
      img.depth = 8;
      const px = img.getPixels((p) => p.toByteArray(0, 0, width, height, "RGBA"));
      if (!px) throw new Error("A frame has no pixels this tool can read.");
      return { data: new Uint8ClampedArray(px.buffer.slice(px.byteOffset, px.byteOffset + px.byteLength)), ms };
    });
    return { width, height, frames, loops: list[0].animationIterations, reducedFrom: k < 1 ? [w0, h0] : undefined };
  });
}

/** Writes frames as an animated GIF or WebP. Delays are kept to the nearest hundredth of a second (GIF's unit). */
export function encodeFrames(m: typeof Magick, a: Frames, id: "gif" | "webp", quality = 0.9): Uint8Array {
  const list = m.MagickImageCollection.create();
  const settings = new m.MagickReadSettings({ format: m.MagickFormat.Rgba, width: a.width, height: a.height, depth: 8 });
  try {
    for (const f of a.frames) {
      const img = m.MagickImage.create(new Uint8Array(f.data.buffer, f.data.byteOffset, f.data.byteLength), settings);
      img.animationTicksPerSecond = 100;
      img.animationDelay = Math.max(0, Math.round(f.ms / 10));
      img.animationIterations = a.loops;
      if (id === "webp") img.quality = Math.round(Math.min(1, Math.max(0.01, quality)) * 100);
      if (id === "gif") img.gifDisposeMethod = m.GifDisposeMethod.Background;
      list.push(img);
    }
    return list.write(id === "gif" ? m.MagickFormat.Gif : m.MagickFormat.WebP, (d) => d.slice());
  } finally { list.dispose(); }
}

/** Whether a GIF or WebP file holds more than one frame, from its bytes alone (no decoding). */
export function isAnimated(b: Uint8Array): boolean {
  const s = (o: number, n: number) => String.fromCharCode(...b.subarray(o, o + n));
  if (s(0, 4) === "RIFF" && s(8, 4) === "WEBP") {   // WebP: an ANIM chunk inside a VP8X file
    for (let o = 12; o + 8 <= b.length;) {
      if (s(o, 4) === "ANIM") return true;
      o += 8 + ((b[o + 4] | (b[o + 5] << 8) | (b[o + 6] << 16) | (b[o + 7] << 24)) >>> 0) + (b[o + 4] & 1);
    }
    return false;
  }
  if (s(0, 3) !== "GIF") return false;
  // GIF: count image descriptors (0x2C) by walking the blocks.
  let o = 13, frames = 0;
  if (b[10] & 0x80) o += 3 * (1 << ((b[10] & 7) + 1));   // global colour table
  const skipSub = () => { while (o < b.length && b[o] !== 0) o += b[o] + 1; o++; };
  while (o < b.length) {
    const t = b[o];
    if (t === 0x21) { o += 2; skipSub(); }
    else if (t === 0x2c) {
      if (++frames > 1) return true;
      const packed = b[o + 9]; o += 10;
      if (packed & 0x80) o += 3 * (1 << ((packed & 7) + 1));
      o++; skipSub();   // LZW minimum code size, then data
    } else break;
  }
  return false;
}
