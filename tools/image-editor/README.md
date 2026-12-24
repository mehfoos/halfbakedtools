# Image editor

Edit, compress, resize and convert pictures in the visitor's browser. **No picture ever leaves the device**, as with
PDF tools: the pages can't send data and set a policy blocking other sites (`web/privacy.test.ts`).

## Status and next (24 Dec 2026)

- **24 Dec 2026, live (owner approved):** "Remove photo details" also removes data after the
  end of the picture (motion photo video, second pictures) and unknown blocks; the page says when it did. Known gap:
  the rotation note of a sideways PNG or WebP is removed, so it can show sideways (JPEG keeps it).
- **22 Dec 2026, live (owner approved): no more freezing.** Heavy work (sliders, looks, retouching,
  perspective, blur boxes, and everything ImageMagick does) now runs in background workers, so the page keeps
  responding while a large picture is drawn, opened or saved, and you can go on editing during a save. Saved files are
  unchanged, byte for byte (VERIFICATION.md).
- **Step 1 live** (13 Dec 2026, 08:00 UTC, owner approved): home grid (Edit a photo, Compress, Convert, Resize,
  Remove photo details), the editor (crop with shapes, rotate, flip, straighten; 12 sliders; text; undo, redo, hold
  to compare; save in any format with quality and width) and the four many-file pages.
- **Step 2 live** (13 Dec 2026, 08:24 UTC, owner approved): seven modes (Crop & rotate with
  perspective, Adjust with a white-balance picker, Filters with 13 looks and .cube colour tables, Text, Draw with
  pen, highlighter, arrow, box, solid hide, blur and pixelate, More tools with curves, colour bands, black and
  white, structure, dehaze, glow, grain and frame, Save).
- **Plan agreed 13 Dec 2026** (owner): Google Photos and Snapseed's non-AI edits, with crop, rotate, brightness and
  text most prominent; compression like Compress PDF; many formats. Engine: ImageMagick in WebAssembly
  (`@imagemagick/magick-wasm` 0.0.47). HEIC opened, not saved (owner's choice, DECISIONS.md).
- **Step 3 live in part (18 Dec 2026):** Retouch (heal, brush, point, blur) live 3aa2503. **Part 2 built, not yet
  live:** motion blur (Retouch > Blur), double exposure (More tools), animated GIF/WebP kept through Edit (all
  frames edited, saved as GIF or WebP). Waiting for the owner's OK of a preview. Not offered: RAW sliders (the engine
  turns RAW files into ordinary pictures on opening).
- **18 Dec 2026 (later), live:** text can be dragged again (the outline being dragged was rebuilt on every move, which
  ended the drag); text options added: italic, underline, shadow, outline, box colour, opacity, turn. Live (59fd2e0).
- **18 Dec 2026:** .cube reading checked against Adobe's Cube LUT Specification 1.0 (owner's copy filed): input
  domain now scales the input (it wrongly scaled the output before), lookup is tetrahedral as the specification
  recommends. Curve method now cited from Wikipedia's account of Fritsch and Carlson (owner's choice: the 1980 paper is paywalled). **Step 3 (if
  wanted):** healing, brush and selective adjustments, lens and motion blur, double exposure, RAW sliders, animated
  GIF/WebP.
- **Known gaps:** checked in headless Chrome only; not tried on real phones, Safari or Firefox; camera RAW not tried
  with real files; saving a 16-megapixel picture that was straightened can still hold the page up for about half a
  second (the turning itself is done on the page); colour profiles other than sRGB are
  not kept.

## How it works

- `web/formats.ts`: every format, how it is opened and saved, recognising a file from its first bytes.
- `web/codec.ts`: open a file into a canvas (browser first, then the engine), save a canvas in a format.
- `web/engine.ts`, `web/magick.worker.ts`, `web/magick.ts`: ImageMagick loading, its background worker, and
  reading/writing RGBA pixels with it.
- `web/pixels.ts`, `web/pixels.worker.ts`: the heavy pixel work as jobs, and the worker that runs them; one worker for
  the screen, one for saving. `web/offpage.ts` starts workers (from memory, never a web address) and falls back to the
  page itself where one can't start; `web/serve.ts` is the worker's side.
- `web/geometry.ts`, `web/adjust.ts`, `web/render.ts`: the edits, kept as settings and drawn from the original.
- `web/look.ts` (curves, colour bands, black and white, .cube tables, details), `web/filters.ts`, `web/warp.ts`
  (perspective), `web/marks.ts` (drawing), `web/frame.ts`, `web/local.ts` (retouch).
- `web/target.ts`: compression presets and the search for a file size. `web/strip.ts`: removing photo details
  without re-saving JPEG, PNG and WebP.
- `web/editor.ts` (Edit a photo) and `web/batch.ts` (the many-file pages).

## Files

- `tool.json`: name, pages, the engine file (`vendor`, `vendorGzip`)
- `pages/`, `web/` (tests beside the code: `core.test.ts`, `magick.test.ts` runs the engine in Node, `privacy.test.ts`, `look.test.ts`, `step2.test.ts`)
- `references.json`, `DECISIONS.md`, `VERIFICATION.md`, `THIRD-PARTY.md`
