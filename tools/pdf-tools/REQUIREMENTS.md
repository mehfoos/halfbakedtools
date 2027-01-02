# PDF tools: requirements

What the tool shall do, written from what it did on 2 January 2027. Requirements shared with other tools are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Reasons are in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Do the common PDF jobs (contracts, payslips, medical letters, ID scans) without handing the file to
anyone.

**Not in scope.** Anything that needs a server: AI summaries and translation, sending a scan from a phone to a
computer, asking others to sign, and turning a web address into a PDF. The home page shall say why each isn't offered.
Claiming a Word-perfect conversion.

The shared requirements for tools that open visitors' files apply here (`docs/REQUIREMENTS.md`, section 4). The owner's
original list is in `DECISIONS.md`, and what is left to build is in `ROADMAP.md`.

## 1. All tasks

- **PDF-101** A feature that can't be done on the visitor's device shall not be offered. This outranks every other
  requirement.
- **PDF-102** Each job shall have its own page: choose files, see them with that job's few options, press one button.
  The tasks are listed in `web/tasks.ts`. ✓ (each has a page)
- **PDF-103** The home page shall group the tasks (Optimise, Organise, Convert to PDF, Convert from PDF, Edit,
  Security) with Optimise first, and mark tasks not built yet.
- **PDF-104** Tasks that act on whole files shall show a list of files. Tasks that need pages shall show them one
  screenful at a time, each page able to open larger.
- **PDF-105** An all-in-one workspace shall offer most page tasks together, for jobs with several steps.
- **PDF-106** Page changes shall be undoable.
- **PDF-107** Saved files shall have a name different from the original's (report-merged.pdf). If the name chosen
  matches a file added, the tool shall ask first. ✓ (names)
- **PDF-108** The visitor shall be able to save a settings file and carry on later by adding the same files again. It
  shall hold no content and no passwords, and older versions shall still open. ✓
- **PDF-109** Password-protected PDFs shall open once the visitor gives the password.
- **PDF-110** Tasks that save a PDF shall offer an optional password for it, closed at first, except where that can't
  work. ✓
- **PDF-111** Pages shall be copied as they are, with text staying text, unless a task has to turn them into pictures;
  the page shall then say so first. ✓ (the copying)
- **PDF-112** Bookmarks and the title shall be kept when every page comes from one PDF, and never in a redacted file. ✓
- **PDF-113** Text the tool adds shall work in many alphabets, in the visitor's own font if they choose one, and come
  out correctly when copied. A character that can't be drawn shall be reported. ✓
- **PDF-114** One downloadable page shall hold the tasks for use without a connection, and say what it leaves out. ✓
  (that it blocks every connection)

## 2. Organise

- **PDF-201** Merge: PDFs and pictures into one file, in the visitor's order. ✓
- **PDF-202** Split: one file per page, every few pages, or at chosen pages, saved as a zip. ✓
- **PDF-203** Extract, remove, reorder, duplicate and turn pages, by ticking or by typing page numbers and ranges. ✓
- **PDF-204** Ticks shall start on for tasks where they only say which pages to use, and off where they mean keep or
  delete.

## 3. Optimise

- **PDF-301** Compress shall work to a size the visitor chooses, starting at about half the file, or by level. It shall
  use the mildest settings that fit. ✓ (the search)
- **PDF-302** It shall show the real new size and a before-and-after page before anything is downloaded.
- **PDF-303** It shall leave text alone by default. Turning pages into pictures shall be a separate choice with a
  warning.
- **PDF-304** A file that doesn't get smaller shall not be offered.
- **PDF-305** OCR shall add searchable, invisible text to scanned pages without changing how they look, in 40
  languages, and name the pages it is unsure of. ✓ (the text layer and languages)
- **PDF-306** Repair shall save a clean copy, say what it found, name pages it couldn't read, and never claim to bring
  back missing content. ✓

## 4. Edit

- **PDF-401** Edit PDF shall add text, ticks, dates, signatures, pictures, shapes, highlights and freehand drawing,
  which can be moved, resized and turned. It shall say that it can't change what is already on the page.
- **PDF-402** Editors shall show the page exactly as it will be saved.
- **PDF-403** Editing or filling a PDF shall keep its form fields where the pages are otherwise unchanged. ✓
- **PDF-404** Fill in PDF forms shall list the fields in reading order, show them on the form, and optionally fix the
  answers in place. A PDF with no fields shall be pointed to Edit PDF. ✓ (listing and filling)
- **PDF-405** Crop shall hide what is outside the box, and say that it is hidden, not deleted. ✓ (the crop)
- **PDF-406** Resize pages shall scale the contents with the page. ✓
- **PDF-407** Page numbers and watermarks shall look the same on every page, whatever its turn. The page shall say that
  a watermark is a label, not protection. ✓ (the placing)
- **PDF-408** Make PDF look scanned shall offer strength, colour, tilt and grain, let the visitor add text or a
  signature first, and say that the result can't be searched. ✓ (the effect)

## 5. Convert

- **PDF-501** To PDF: pictures, with page size and margins; plain text; and Word, Excel, PowerPoint and OpenDocument
  files. ✓ (pictures and text)
- **PDF-502** The Office converter shall be downloaded only when the visitor asks for it, and try again if it stalls.
- **PDF-503** From PDF: pictures of pages (JPEG, PNG, TIFF, BMP, WebP), stored pictures, plain text, Word, PowerPoint,
  Excel, Markdown, HTML and PDF/A.
- **PDF-504** Stored pictures shall come out as they are in the file. Any that are skipped shall be counted. ✓
- **PDF-505** Rough conversions shall say beforehand what isn't kept, such as tables, pictures and bold.
- **PDF-506** PDF/A shall follow PDF/A-2b, and a file that can't be converted shall be refused with reasons. ✓

## 6. Security

- **PDF-601** Redact shall remove the content for good: pages with marked areas are rebuilt as pictures, and nothing
  under the areas stays in the file. ✓
- **PDF-602** It shall find words to remove, and check the saved file for them afterwards. ✓
- **PDF-603** Protect shall lock a file with one password. Unlock shall need the password and never guess it. ✓
  (Protect)
- **PDF-604** Sign shall place a drawing of a signature, and say that it isn't a digital signature.
- **PDF-605** Compare shall show words added and removed, page by page, and say that it compares text only. ✓

## Known gaps

- Changing or removing what is already on a page (other than redacting), and HTML files to PDF, aren't built.
- Real phones and large real PDFs are untried, and most tasks have been tried only in Chrome.
- Files merged from several PDFs lose their bookmarks and titles.
