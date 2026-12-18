# Image editor: decisions

| Date | Decision | Why |
|---|---|---|
| 2026-12-13 | A separate tool in Documents, slug `image-editor`, `order` 2 (right after PDF tools) | Owner's request; the passport photo tool, planned separately, would take 3 |
| 2026-12-13 | Formats the browser can't handle go through ImageMagick 7 in WebAssembly (`@imagemagick/magick-wasm`, pinned at 0.0.47); the browser's own decoders and encoders are used first | One engine opens and saves almost every format with its licences in one NOTICE file. Ruled out: separate jSquash codecs (no HEIC, TIFF, RAW or PSD; AVIF and JPEG XL codecs ship no licence file), `libraw-wasm` (no licence file), `heic2any`/`elheif` (labelled MIT but bundle LGPL libheif) |
| 2026-12-13 | HEIC is opened (libheif + libde265, LGPL) but not saved | Owner's choice on 13 Dec 2026 (07:26 UTC), after being told HEVC is patent-covered and that whether serving the decoder needs a patent licence wasn't established. The engine has no HEVC encoder |
| 2026-12-13 | The engine file is published gzip-compressed (5.5 MB instead of 15.6 MB) and unpacked by the page; reading it is the tool's one network request, allowed by name in the privacy test | Whether GitHub Pages compresses .wasm files was not checked; this makes the download small either way |
| 2026-12-13 | AI features are left out (object removal, sky, automatic enhancement, portrait light) | Owner asked for the non-AI edits of Google Photos and Snapseed |
| 2026-12-13 | Pictures over 16,777,216 pixels are reduced to that when opened, with a message | Safari on iPhone and iPad can't hold a larger canvas; one limit everywhere keeps results the same on every device |
| 2026-12-13 | Slider formulas, compression presets and the size search are this tool's own choices, printed on the methods page | No standard defines them |
| 2026-12-13 | Saving always leaves out photo details (camera, place, date); "Remove photo details" removes them from JPEG, PNG and WebP without re-saving | Privacy by default. Keeping them would need copying blocks between formats; not offered in step 1 |
| 2026-12-13 | Compress keeps JPEG, WebP, AVIF and JPEG XL in their format and turns others into WebP; a file that doesn't shrink is not offered | WebP is small and keeps transparency; same "never hand back something worse" rule as Compress PDF |
| 2026-12-13 | Step 2 filters, curves, colour bands, details, perspective and drawing formulas are this tool's own, printed on the methods page; filters are combinations of the visible sliders, not copies of any app | No standard defines them; anyone can reproduce a filter by hand |
| 2026-12-13 | Drawing offers "Hide (solid)" beside Blur and Pixelate, and the page says the solid box is safest for private details | Blurred or pixelated text can sometimes be partly recovered; a solid box can't |
| 2026-12-18 | .cube tables follow Adobe's Cube LUT Specification 1.0 (Internet Archive copy of Adobe's address; Adobe no longer serves it); sizes above 128 refused although the specification allows 256 | The specification is the only written definition found; a 256 table needs about 200 MB, too much for phones |
