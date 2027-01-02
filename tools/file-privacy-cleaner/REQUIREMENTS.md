# File privacy cleaner: requirements

What the tool shall do, written from what it did on 2 January 2027. Requirements shared with other tools are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Reasons are in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Show someone about to share a file what it says about them, and give them a copy without it.

**Not in scope.** Changing what can be seen, heard or read in the file (faces, voices, names in the text). That is
redaction.

The shared requirements for tools that open visitors' files apply here (`docs/REQUIREMENTS.md`, section 4).

## 1. Files

- **CLEAN-101** The visitor shall be able to choose or drop any number of files at once.
- **CLEAN-102** The tool shall clean pictures (JPEG, PNG, WebP, GIF, TIFF, SVG, HEIC, AVIF), PDFs, Word, Excel,
  PowerPoint and OpenDocument files, video (MP4, MOV, M4V, 3GP) and sound (MP3, M4A, FLAC, WAV). The page shall list
  them.
- **CLEAN-103** Files shall be recognised by their content, not their name.
- **CLEAN-104** A file it can't clean, or a damaged one, shall be refused with a reason and never offered as clean. ✓
- **CLEAN-105** Long videos shall be changed in place, without reading the whole file into memory.

## 2. Showing and choosing

- **CLEAN-201** Each file shall list the hidden details found, with their values, in groups.
- **CLEAN-202** Every detail and every group shall have a tick box. All start ticked, which means removed.
- **CLEAN-203** With several files, the visitor shall be able to choose for all at once. A later choice for one file
  shall win for that file.
- **CLEAN-204** Details that can't be kept, such as signatures, earlier versions and damaged blocks, shall be marked
  "always removed".
- **CLEAN-205** When names are removed from comments and tracked changes, each person shall become "Author 1", "Author
  2" and so on, the same person keeping the same number.

## 3. Cleaning

- **CLEAN-301** Cleaners shall work from a list of what to keep, so that unknown hidden data goes too. ✓ (pictures)
- **CLEAN-302** The picture, sound, pages and text themselves shall be left as they were. ✓
- **CLEAN-303** Rotation and colour profiles shall be kept, so pictures look the same. ✓ (JPEG)
- **CLEAN-304** Pictures, sound and documents inside Office files shall be cleaned too. ✓ (pictures in Word files)
- **CLEAN-305** Earlier versions and unused objects inside a PDF shall be left behind. ✓
- **CLEAN-306** Comments, tracked changes, hidden sheets, speaker notes and other content shall be kept and pointed
  out, not silently deleted.
- **CLEAN-307** If a removed name also appears in the document's text, the page shall say so. ✓

## 4. Checking and saving

- **CLEAN-401** Every copy shall be read again after cleaning. The page shall say if a ticked detail is still there, or
  if one the visitor kept was lost.
- **CLEAN-402** Each copy shall be downloadable by itself, and two or more together as a zip. If a zip would be too
  large, the page shall say so.
- **CLEAN-403** Copies shall be named after the original with "-cleaned", or plainly (file-1.jpg) if the visitor asks.
  ✓
- **CLEAN-404** No copy shall be offered where nothing was found or the visitor keeps everything.
- **CLEAN-405** The page shall tell visitors to keep the original and open each copy before sharing it.

## Known gaps

- Old Office files, RTF, e-books, OGG, AVI, MKV, camera RAW and password-protected files aren't supported.
- Copies haven't been opened in Microsoft Office, and no video from a real GoPro, drone or iPhone has been tried.
