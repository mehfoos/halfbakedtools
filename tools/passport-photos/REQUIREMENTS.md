# Passport and ID photos: requirements

What the tool shall do, written from what it did on 2 January 2027. Requirements shared with other tools are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Reasons are in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Turn a photo into one that meets the official size for a passport, visa or ID, and print it at home,
without uploading it.

**Not in scope.** Promising that an office will accept the photo, or checking expression, glasses, light or focus.
Sample photos and printing costs.

The shared requirements for tools that open visitors' files apply here (`docs/REQUIREMENTS.md`, section 4).

## 1. Documents and sizes

- **PASS-101** The visitor shall be able to choose a country and document, or type a custom size.
- **PASS-102** Every preset shall come from the government's own page, with a link, the date it was read and a reminder
  to check it. ✓ (the source)
- **PASS-103** A preset not yet compared word for word with a saved copy shall say so.
- **PASS-104** Where a page is ambiguous, the tool shall show its reading with an "Assumption" label.
- **PASS-105** Presets shall handle a size in millimetres, an exact pixel size, a shape only, or a whole photo that
  isn't cropped.
- **PASS-106** Where only the office or an approved photographer may take the photo, the tool shall say so in the
  page's words, and offer no photo steps unless the page also gives a size.
- **PASS-107** Each country shall show its flag.

## 2. Placing the face

- **PASS-201** The tool shall find the face and place the frame by itself, with the eyes level and the head centred. ✓
  (the placing)
- **PASS-202** It shall draw lines where it found the chin and the top of the head, so the visitor can judge them.
- **PASS-203** The visitor shall be able to move, resize and level the frame by hand, including when no face is found.
- **PASS-204** It shall show the head's height against the official range. Where the page measures the head another
  way, it shall show its own measurement without comparing it.
- **PASS-205** If the top of the head is cut off, it shall say that the head can't be measured. ✓
- **PASS-206** It shall warn when it finds more than one face, when the frame goes past the edge of the photo, and when
  a photo that is checked whole has too few or too many pixels.

## 3. Background and tone

- **PASS-301** Changing the background, brightness, contrast and colour shall be possible but switched off at first.
  With nothing changed, the photo's pixels shall be left alone. ✓ (tone)
- **PASS-302** Where the official page forbids software changes, its words shall be shown beside these options.

## 4. Saving

- **PASS-401** The photo shall be saved at the official size, and within the official file size where there is one. If
  that can't be done, the page shall say so.
- **PASS-402** For sizes in millimetres, the tool shall make a print sheet with as many photos as fit, a choice of
  paper, and cutting lines. ✓ (how many fit)
- **PASS-403** The print sheet PDF shall have the paper's exact size, so that printing at 100% gives the right photo
  size.

## 5. Software

- **PASS-501** The face finder shall be a version that sends no usage reports, and a copy of it shall be kept in the
  repository. ✓

## Known gaps

- Presets not yet checked, and countries without official rules to use, are listed in `README.md`.
- The chin and top-of-head lines can't be corrected by hand, and there is no offline copy.
- Edges around hair can be wrong when the background is changed.
