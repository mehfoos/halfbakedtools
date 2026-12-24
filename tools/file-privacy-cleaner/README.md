# File privacy cleaner

Shows the hidden details in photos, documents, videos and sound (author, place, dates, device, editing history) and
makes copies without the ones the visitor ticks, many files at once, in the visitor's browser. **No file ever leaves the device**: the page
can't send data and sets a policy blocking other sites (`web/privacy.test.ts`).

## Status and next (24 Dec 2026)

- **Live since 24 December 2026** (early version), after the owner's OK of a preview.
- **Owner's copies:** all 11 filed 24 December 2026. id3.org answered "500 Internal Server Error" that day, so the ID3
  copy is the Internet Archive's capture of 17 December 2026 (full text; its logo and styling are missing).
- **Next, if wanted:** remove comments and accept tracked changes (an option), RTF, old Office files, OGG, AVI and MKV,
  EPUB, attachments inside PDFs.
- **Known gaps:** not opened in Microsoft Office; headless Chrome only; no real GoPro, drone or iPhone videos tried.

## How it works

- `web/clean.ts`: recognises a file and sends it to its cleaner; `cleanFile` cleans, then reads the copy again.
- Every cleaner returns what it found, notes on what stays, and the copy (`web/types.ts`). They work from lists of what
  to **keep**, so unknown blocks are dropped.
- Choices: `Options.rules` says which details or groups to keep. `Finds.add` lists a detail and returns whether to keep
  it; `Finds.gone` lists one that is always removed. `compare` in `clean.ts` checks both ways: nothing ticked is left,
  nothing kept is lost.
- `web/images.ts` (JPEG, PNG, WebP, GIF), `web/tiff.ts`, `web/svg.ts`, `web/bmff.ts` (MP4, MOV, HEIC, AVIF: changes in
  place, as patches, so long videos aren't read into memory), `web/audio.ts`, `web/office.ts`, `web/odf.ts`, `web/pdf.ts`.
- `web/exif.ts`: reads Exif, XMP, IPTC. `web/xml.ts`: edits XML text without touching the rest. `web/zip.ts`.
- `web/worker.ts`, `web/background.ts`: the cleaning runs in a worker started from memory. `web/main.ts`: the page.

## Files

- `tool.json`, `pages/`, `web/` (tests beside the code), `references.json`, `DECISIONS.md`, `VERIFICATION.md`,
  `THIRD-PARTY.md`
