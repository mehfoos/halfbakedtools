# Third-party components shipped with the image editor

Copied from installed npm packages into the built site (`tool.json` "vendor", or bundled into the page's script)
at build time. None of it is committed to this repository.

| Component | Licence | What we ship |
|---|---|---|
| @imagemagick/magick-wasm 0.0.47 (ImageMagick 7.1.2-37 in WebAssembly) | Apache-2.0 (the package); ImageMagick licence (ImageMagick); bundled libraries under their own licences, listed in the package's `NOTICE` | The package's JavaScript bundled (loaded on first use); the engine `vendor/magick/magick.wasm.gz` (the 32-bit build, `dist/x86`, gzip-compressed by `tool.json` "vendorGzip" and unpacked by the page); `LICENSE` and `NOTICE` in `vendor/licenses/` |
| fflate | MIT | Bundled (zip downloads); its `LICENSE` in `vendor/licenses/` |

The `NOTICE` file names every library inside the engine with its version and licence text: aom 3.15.3, brotli
1.2.1, bzip2 1.0.8, libde265 1.1.3 (LGPL-3.0), OpenEXR 3.5.5, libffi 3.8.3, FreeType 2.15.0, GLib 2.64.3 (LGPL),
libheif 1.23.7 (LGPL-3.0), Highway 1.4.0, Imath 3.2.3, libjpeg-turbo 3.2.1, libjxl 0.13.0, Little CMS 2.20.0,
liblqr 0.4.2, OpenJPEG 2.5.4, OpenJPH 0.33.0, libpng 1.6.59, LibRaw 0.22.3 (LGPL-2.1), libtiff 4.7.2, libwebp
1.6.0, libxml2 2.15.4, zlib 1.4.0, zstd 1.6.0.

**LGPL parts (libde265, libheif, LibRaw, GLib, liblqr).** They are inside the separately served engine file, which
the page loads at run time, so a visitor can replace it; the licence texts are in the `NOTICE` file, linked from the
methods page, and the methods page links the source code of magick-wasm 0.0.47 and of each LGPL library. This is
our reading of the LGPL, not legal advice.

**HEVC patents.** HEIC pictures are compressed with HEVC (H.265), which patent pools cover. libde265 is distributed
openly by ImageMagick and others; whether serving it needs a patent licence was not established. The owner chose on
13 Dec 2026 to include HEIC opening (DECISIONS.md).
