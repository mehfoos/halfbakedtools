# Image editor: verification log

| Date | What | How | Result |
|---|---|---|---|
| 2026-12-13 | Formats the engine opens and saves | `web/magick.test.ts`: a 40 × 30 picture saved and reopened in each format with magick-wasm 0.0.47 in Node | All formats in `formats.ts` marked engineWrite pass: lossless formats identical, lossy ones within 12 levels at block centres; transparency kept where the format has it |
| 2026-12-13 | HEIC opening | An 8 × 8 HEIC made with pillow-heif 1.9.0, stored in the test | Opens, red as made |
| 2026-12-13 | Engine's format list | `Magick.supportedFormats` (278 entries) | HEIC/HEIF read only; RAW (DNG, CR2, CR3, NEF, ARW, RAF, ORF, RW2) read only, **not tried with real files** |
| 2026-12-13 | Source code links for LGPL parts | `git ls-remote` of each tag on github.com | Tags exist: magick-wasm 0.0.47, ImageMagick 7.1.2-37, libheif v1.23.7, libde265 v1.1.3, LibRaw 0.22.3, GLib 2.64.3, liblqr v0.4.2 |
| 2026-12-13 | Brightness weights (LUMA) | Copied from PDF tools' `web/icc.ts`, which took the matrix from CSS Color 4 (owner's copy filed) | **Not yet checked against the source for this tool** |
