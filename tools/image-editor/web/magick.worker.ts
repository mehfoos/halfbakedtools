// Background worker for ImageMagick (web/magick.ts). Started from memory by web/engine.ts, so the page's security
// policy binds it. It makes no requests: the page reads the engine file and hands it over in the first message.
import * as magick from "@imagemagick/magick-wasm";
import { decode, decodeFrames, encode, encodeFrames, type Frames, type Rgba } from "./magick.ts";
import type { FormatId } from "./formats.ts";
import { serve } from "./serve.ts";

/** Pixels in a buffer of their own, which can be handed over without copying. */
const own = (d: Uint8ClampedArray) => (d.byteLength === d.buffer.byteLength ? d : d.slice());

self.addEventListener("message", async (e: MessageEvent) => {
  try { await magick.initializeImageMagick(e.data as Uint8Array); self.postMessage("ready"); }
  catch (err) { self.postMessage({ failed: (err as Error).message }); return; }
  serve({
    decode: ([bytes, name, max]: [Uint8Array, string | undefined, number]) => {
      const d = decode(magick, bytes, name, max), data = own(d.data);
      return [{ ...d, data }, [data.buffer]];
    },
    encode: ([img, id, quality]: [Rgba, FormatId, number]) => { const b = encode(magick, img, id, quality); return [b, [b.buffer]]; },
    decodeFrames: ([bytes, max]: [Uint8Array, number]) => { const a = decodeFrames(magick, bytes, undefined, max); return [a, a.frames.map((f) => f.data.buffer)]; },
    encodeFrames: ([a, id, quality]: [Frames, "gif" | "webp", number]) => { const b = encodeFrames(magick, a, id, quality); return [b, [b.buffer]]; },
  });
}, { once: true });
