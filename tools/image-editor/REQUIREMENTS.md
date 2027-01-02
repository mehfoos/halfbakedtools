# Image editor: requirements

What the tool shall do, written from what it did on 2 January 2027. Requirements shared with other tools are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Reasons are in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Edit, compress, convert and resize pictures, and remove their hidden details, without installing an app or
uploading anything.

**Not in scope.** AI edits (removing objects, changing skies, automatic improvement), saving HEIC, and sliders for
camera RAW.

The shared requirements for tools that open visitors' files apply here (`docs/REQUIREMENTS.md`, section 4).

## 1. Opening and saving

- **IMG-101** The home page shall offer five tasks: Edit a photo, Compress, Convert, Resize, and Remove photo details.
- **IMG-102** The tool shall open and save common formats, including JPEG, PNG, WebP, AVIF, JPEG XL, TIFF and GIF. HEIC
  and camera RAW shall be opened only. The methods page shall list every format. ✓
- **IMG-103** A file's format shall be recognised from its content, not its name, except where the content doesn't say.
  ✓
- **IMG-104** The browser's own decoder shall be tried first. The large engine for other formats shall be downloaded
  only when needed, and the page shall say how big it is.
- **IMG-105** A picture over 16.8 megapixels shall be reduced to that, keeping its shape, and the page shall say so. ✓
  (the reduction)
- **IMG-106** Photos shall open the right way up.
- **IMG-107** Every saved picture shall leave out the photo's hidden details (camera, place, date).
- **IMG-108** Formats without transparency shall show see-through parts as white. ✓

## 2. Edit a photo

- **IMG-201** Edits shall be kept as settings and redrawn from the original each time, so nothing wears away and the
  saved picture matches the preview.
- **IMG-202** The editor shall have undo, redo, and "Hold to compare" with the original.
- **IMG-203** Crop and rotate: free or fixed shapes, quarter turns, flips, straightening without empty corners, and
  perspective. ✓ (shapes, straightening, perspective)
- **IMG-204** Adjust: sliders for light, colour, vignette and sharpness, which change nothing at 0, and a picker for a
  white or grey spot. ✓
- **IMG-205** Filters: ready-made looks built from the visible sliders, so each can be adjusted further, and .cube
  colour tables from a file. A bad table shall be refused with a reason. ✓ (tables)
- **IMG-206** Retouch: heal a spot, paint or place an adjustment, and blur the background or add motion blur. ✓
- **IMG-207** Text that can be dragged, turned and styled.
- **IMG-208** Draw: pen, highlighter, arrow, box, solid hide, blur and pixelate. The page shall say that the solid box
  is the safe choice for private details.
- **IMG-209** More tools: tone curve, colour bands, black and white, structure, dehaze, glow, grain, double exposure,
  and a frame.
- **IMG-210** Animated GIF and WebP pictures shall keep every frame when saved as GIF or WebP. ✓
- **IMG-211** Save shall offer format, quality and width, starting with the picture's own format.
- **IMG-212** Heavy work shall run in the background, so the page keeps responding, even during a save.

## 3. Many files at once

- **IMG-301** Compress, Convert, Resize and Remove photo details shall take any number of pictures, and start only when
  the button is pressed.
- **IMG-302** Each file shall show its own result or the reason it failed. One failure shall not stop the others.
- **IMG-303** Each result shall be downloadable by itself, and two or more together as a zip.
- **IMG-304** Compress shall work to a file size or with ready-made settings. For a size, it shall lower quality before
  dimensions, and say when the size can't be reached. ✓
- **IMG-305** A compressed file that isn't smaller shall not be offered.
- **IMG-306** Resize shall take a width, a height, both (the picture fits inside) or a percentage, and always keep the
  shape. ✓
- **IMG-307** Remove photo details shall copy JPEG, PNG and WebP picture data unchanged and keep only what is needed to
  draw it, with the colour profile and rotation. Other formats shall be saved again. ✓

## Known gaps

- Real phones, Safari, Firefox and real camera RAW files haven't been tried.
- Colours outside the standard sRGB range may be lost when saving. 16-bit and HDR pictures become 8-bit.
- Saving a very large straightened picture can hold the page up for about half a second.
