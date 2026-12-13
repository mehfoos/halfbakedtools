# Image editor

Edit, compress, resize and convert pictures in the visitor's browser. **No picture ever leaves the device**, as with
PDF tools: the pages can't send data and set a policy blocking other sites (`web/privacy.test.ts`).

**Status: alpha.**

## Status and next (13 Dec 2026)

- **Step 1 built, not yet live:** waiting for the owner's OK of a preview. Home grid (Edit a photo, Compress, Convert,
  Resize, Remove photo details), the editor (crop with shapes, rotate, flip, straighten; 12 sliders; text; undo,
  redo, hold to compare; save in any format with quality and width) and the four many-file pages.
- **Plan agreed 13 Dec 2026** (owner): Google Photos and Snapseed's non-AI edits, with crop, rotate, brightness and
  text most prominent; compression like Compress PDF; many formats. Engine: ImageMagick in WebAssembly
  (`@imagemagick/magick-wasm` 0.0.47). HEIC opened, not saved (owner's choice, DECISIONS.md).
- **Next, step 2:** curves, colour (HSL), white balance picker, details (structure), dehaze, glow, perspective;
  filters (black and white, film grain, presets, .cube LUT); draw (pen, highlighter, arrows, shapes, redact and
  blur boxes); frames; expand canvas. **Step 3 (if wanted):** healing, brush and selective adjustments, lens and
  motion blur, double exposure, RAW sliders, animated GIF/WebP.
- **Known gaps:** checked in headless Chrome only; not tried on real phones, Safari or Firefox; camera RAW not tried
  with real files; the page doesn't respond while the engine works (no worker); colour profiles other than sRGB are
  not kept.

## How it works

- `web/formats.ts`: every format, how it is opened and saved, recognising a file from its first bytes.
- `web/codec.ts`: open a file into a canvas (browser first, then the engine), save a canvas in a format.
- `web/engine.ts`, `web/magick.ts`: ImageMagick loading, and reading/writing RGBA pixels with it.
- `web/geometry.ts`, `web/adjust.ts`, `web/render.ts`: the edits, kept as settings and drawn from the original.
- `web/target.ts`: compression presets and the search for a file size. `web/strip.ts`: removing photo details
  without re-saving JPEG, PNG and WebP.
- `web/editor.ts` (Edit a photo) and `web/batch.ts` (the many-file pages).

## Files

- `tool.json`: name, pages, the engine file (`vendor`, `vendorGzip`)
- `pages/`, `web/` (tests beside the code: `core.test.ts`, `magick.test.ts` runs the engine in Node, `privacy.test.ts`)
- `references.json`, `DECISIONS.md`, `VERIFICATION.md`, `THIRD-PARTY.md`
