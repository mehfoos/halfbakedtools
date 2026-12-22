# PDF tools

Merge, split, reorder, rotate and resize PDF pages; save pages as images or plain text; turn images into a PDF.
Everything runs in the visitor's browser. **No file content ever leaves the device**: that is the tool's central
promise, and it is enforced (see "The no-upload guarantee" below).

The interface is task-first (one page per job), modelled on how ilovepdf.com works but in this
site's theme. Compression, in-page editing, PDF to Word/PowerPoint/Excel/HTML and Word/Excel/PowerPoint to PDF are built; HTML files to PDF is not.
**If you are continuing this work, start with [`ROADMAP.md`](ROADMAP.md).**

## Status and next (22 Dec 2026)

- **Last change 22 Dec 2026 (owner approved a preview):** bookmarks and title kept when a saved file's PDF pages come from one PDF
  (`web/outline.ts`); an optional password on most saved PDFs ("lock" in `web/tasks.ts`, `components/PasswordFields.astro`);
  ten more scripts in "Noto Sans (many alphabets)" and line breaks between words in scripts without spaces
  (`breakable` in `web/textpdf.ts`); `web/open.ts` puts right two faults with password-protected sources. Checked in
  headless Chrome and with qpdf and poppler (`VERIFICATION.md`). Possible next: bookmarks from several merged PDFs.
- **18 Dec 2026 (owner approved a preview):** every task warns before leaving with files added and not yet saved
  (site helper `site/src/lib/unsaved.ts`, wired at the end of `web/ui.ts`; any download counts as saved).
- **Change 13 Dec 2026 (owner approved a preview):** Word, Excel, PowerPoint to PDF
  (`pages/office-to-pdf.astro`, `web/officeui.ts`, `web/officeconv.ts`, `public/sw.js`), LibreOffice 24.8 in
  WebAssembly. The old "sometimes hangs" was a deadlock inside the engine, measured and mitigated (8 threads, a
  3-second pause after start-up, restart and retry); see `DECISIONS.md` and `VERIFICATION.md`. Uses the site's
  `tool.json` "vendorPatch" and "vendorGzip" and the copy of a tool's `public/` folder (`scripts/sync-data.mjs`).
  Checked in headless Chrome only. Next: Safari, Firefox, phones, large documents.
- **Offline copy (5 Dec 2026, owner approved):** `/tools/pdf-tools/offline/` is one HTML file (about 61 MB) holding
  every task, to save and run from disk; its policy blocks every connection. Linked as a download from the home page
  and the methods page. Left out to keep it small: OCR languages other than English
  (Chinese, Japanese and Korean fonts added at the owner's request). Tested from disk in headless Chrome only (see VERIFICATION.md).
- **Change 10 Dec 2026 (owner approved a preview):** "Make PDF look scanned"
  (`web/scan.ts`, `web/scanui.ts`, `pages/look-scanned.astro`): strength, greyscale / black and white / colour,
  lighter or darker print, tilt up to 0 to 5°, scanner edge (grey line, dark border or none), and Edit PDF's additions (text, tick, date, signature, pictures, drawing) drawn in before the effect, different on each page, detail, and a page-by-page preview that is
  exactly the saved page. Checked in headless Chrome at desktop and Pixel 7 sizes only. Next:
  possibly an option to keep the text searchable; its settings in the settings file.
- **Earlier change 6 Dec 2026 (PR 20, owner approved):** a magnifier button on each page thumbnail opens that page larger in an overlay (Close, Esc or tap outside; Previous/Next and arrow keys). Checked in headless Chrome at desktop and Pixel 7 sizes, not on a real phone.
- Earlier change 5 Dec 2026: on a phone, tapping a field on the form drawing opens it in a sheet at the bottom of the
  screen instead of scrolling down to the list. Centre/right text alignment was already done (25 Nov). Plan: `ROADMAP.md`.
- **Next:** after Office to PDF: other browsers and phones for it, and large real documents.
- **Known gaps:** not tried on real phones (the field sheet was checked in headless Chrome at Pixel 7 size, which has
  no on-screen keyboard); page thumbnails don't show additions; only Merge tried in Firefox and WebKit; large
  real-world PDFs untested.

## How it works

- The visitor adds PDFs and images. Each is read into memory with the browser's File API and fingerprinted (SHA-256).
- The **session** (`web/session.ts`) is a list of sources (name, size, fingerprint, never content) and a list of
  output pages, each `{ src, page, rotate, scale }`. Every edit is a pure function returning a new page list.
- **Saving as PDF** (`web/build.ts`) copies the listed pages from the sources into new PDFs with pdf-lib, then
  applies rotation and scale. Pages are copied as they are: no re-compression, text stays text.
- **Saving as images or text** (`web/render.ts`) draws or reads each page with PDF.js.
- **The settings file** is the session as JSON. Loading it and re-adding the same files (matched by fingerprint)
  restores the work. It holds no content and no passwords.

## The no-upload guarantee

1. `web/csp.ts` is a Content-Security-Policy, set in a `<meta>` tag on the tool page (production builds), that makes
   the browser refuse connections to any other origin and all form submissions.
   **A page's policy does not bind workers started from a web address**, so every worker must be started from a
   blob (see `web/render.ts`); then the policy covers the libraries too. The one exception is Word, Excel,
   PowerPoint to PDF, whose engine starts its own workers from web addresses: there `public/sw.js`, a service
   worker installed only when the visitor sets up the converter, adds the policy (and the isolation headers the
   engine needs) as headers to those files and refuses requests to other sites; `privacy.test.ts` checks it.
2. `web/privacy.test.ts` fails `npm test` (and so blocks deployment) if this tool's own code contains a network
   API, if its pages load anything from another site, or if the policy is weakened.
3. Libraries are bundled from `node_modules`; PDF.js support files are copied by `scripts/sync-data.mjs` (the
   `vendor` list in `tool.json`) and served from this site. No CDN, ever.

Never add: a server-side step, a third-party script or font, telemetry, or "remember my files" storage.

## Files

- `tool.json`: name, summary, status, pages, and `vendor` (library folders to serve)
- `web/tasks.ts`: the list of tasks (Merge PDF, Split PDF, ...) and which controls each shows
- `components/Task.astro`: the page every task uses; `pages/<task>.astro` are one-line wrappers
- `pages/index.astro`: the grid of tasks; `pages/methods.astro`: how it works, checks and limits
- `web/ranges.ts`: page-range text ("1-3, 5, 8-")
- `web/session.ts`: session model, page edits, split plan, settings file (read and write)
- `web/build.ts`: writes PDFs (pdf-lib). No DOM, so it is tested in Node
- `web/outline.ts`: bookmarks and title carried into a file made of copied pages (pure, tested)
- `web/open.ts`: opens source PDFs, password-protected ones included (use it rather than `PDFDocument.load` for sources)
- `web/render.ts`: browser-only PDF.js wrapper (previews, page images, text)
- `web/marks.ts`: text and pictures added to pages: model and geometry (pure, tested); `web/editor.ts`: the page editor
- `web/scan.ts`: Make PDF look scanned: the look of each page and the pixel changes (pure, tested); `web/scanui.ts`: draws and stores the pages (browser)
- `web/stamps.ts`: page numbers (things applied to every page when saving; pure, tested)
- `web/compress-core.ts`: compression rules (pure, tested); `web/compress.ts`: rewrites pictures (browser)
- `web/bmp.ts`, `web/text.ts`, `web/exif.ts`: small pure helpers
- `web/csp.ts`: the security policy
- `web/ui.ts`: wires everything to the page
- `components/TaskBody.astro`, `components/TextBody.astro`: the task pages without the site layout (shared by the
  site's pages and the offline copy); their styles in `web/task.css`, `web/text-task.css`, `web/home.css`
- `pages/offline.astro`: the single-file offline copy, built with the site: bundles `web/offline-entry.ts` into one
  module script, rebuilds the PDF.js worker as a classic script, and packs PDF.js's support files, Tesseract and the
  English language data as base64; `web/offline.ts` hands those to PDF.js and Tesseract from memory
- `web/core.test.ts`, `web/privacy.test.ts`: tests
- `DECISIONS.md`, `VERIFICATION.md`, `ROADMAP.md`

## Maintaining

- `npm test`, then `npm run build`. The policy is only applied in production builds, so check behaviour against
  `dist/` (for example `python3 -m http.server -d dist`), not only `npm run dev`.
- When updating `pdfjs-dist` or `@cantoo/pdf-lib`, re-run the end-to-end checks listed in `VERIFICATION.md`.
- There is no `references.json` yet because no page cites a source. Add one when the first citation is needed
  (see `ROADMAP.md`, "Sources to archive").
