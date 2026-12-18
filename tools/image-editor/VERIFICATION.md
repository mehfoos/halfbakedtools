# Image editor: verification log

| Date | What | How | Result |
|---|---|---|---|
| 2026-12-13 | Formats the engine opens and saves | `web/magick.test.ts`: a 40 × 30 picture saved and reopened in each format with magick-wasm 0.0.47 in Node | All formats in `formats.ts` marked engineWrite pass: lossless formats identical, lossy ones within 12 levels at block centres; transparency kept where the format has it |
| 2026-12-13 | HEIC opening | An 8 × 8 HEIC made with pillow-heif 1.9.0, stored in the test | Opens, red as made |
| 2026-12-13 | Engine's format list | `Magick.supportedFormats` (278 entries) | HEIC/HEIF read only; RAW (DNG, CR2, CR3, NEF, ARW, RAF, ORF, RW2) read only, **not tried with real files** |
| 2026-12-13 | Source code links for LGPL parts | `git ls-remote` of each tag on github.com | Tags exist: magick-wasm 0.0.47, ImageMagick 7.1.2-37, libheif v1.23.7, libde265 v1.1.3, LibRaw 0.22.3, GLib 2.64.3, liblqr v0.4.2 |
| 2026-12-13 | Brightness weights (LUMA) | Copied from PDF tools' `web/icc.ts`, which took the matrix from CSS Color 4 (owner's copy filed) | **Not yet checked against the source for this tool** |
| 2026-12-13 | Step 2 arithmetic | `web/look.test.ts` (9 tests: curve table monotone and through its points, band weights, HSL round trip, .cube parsing and lookup, structure, dehaze, glow, grain repeatable) and `web/step2.test.ts` (7 tests: perspective map, pixelate and blur, mark boxes, frame padding, white-balance neutralise, filters and sepia) | All pass |
| 2026-12-13 | Step 2 in a browser | Playwright, headless Chrome, desktop 1280 × 900 and Pixel 7: perspective, all 13 filter thumbnails, Noir, pen stroke and solid hide box (pixel inside is 0, 0, 0), curve lift (mean 130 → 146), details, frame (1000 × 1600 → 1200 × 1800, undone by Undo), full-size JPEG save, white-balance pick | Works, no console errors. Not tried on real phones, Safari or Firefox |
| 2026-12-18 | .cube reading vs Adobe's Cube LUT Specification 1.0 (owner's copy, sha256 7be29255…) | Read sections 5–8; tests for domain scaling, values above 1 kept, tetrahedral result (0.5 where trilinear gives 0.25), DOMAIN_MIN ≥ MAX refused | Found and fixed: DOMAIN_MIN/MAX had been applied to output values instead of inputs; trilinear replaced by the recommended tetrahedral interpolation |
| 2026-12-18 | Tone curve vs Wikipedia "Monotone cubic interpolation" rev. 1318930684, steps 1–5 | Read the page's source; compared with `curveTable` | Same steps: average of secants, one-sided ends, 0 at sign changes and flat runs, radius-3 circle rescaling |
