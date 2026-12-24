# Verification log

| Item | Status | Checked against | Date |
|---|---|---|---|
| Exif tag numbers: Artist 315, Copyright 33432, CameraOwnerName 42032, BodySerialNumber 42033, GPS pointer 34853 | Checked | CIPA DC-008-2016 (English) | 2026-12-24 |
| Other Exif tag numbers and names (`EXIF_TAGS`) | Results agree with ExifTool 13.70 on its sample files; not each checked in the standard | ExifTool | 2026-12-24 |
| TIFF tags 270, 271, 272, 305, 306, 315, 316, 33432 | Checked | TIFF 6.0 | 2026-12-24 |
| TIFF tags kept (`KEEP` in tiff.ts) | Not yet checked one by one | – | – |
| PNG chunks kept | Checked (every chunk the specification defines except text, time and Exif) | PNG, third edition, chunk tables | 2026-12-24 |
| WebP chunks and VP8X flags | Checked (chunk names, order of flags) | RFC 9649 | 2026-12-24 |
| GIF comment (0xFE) and application (0xFF) extensions | Checked | GIF89a | 2026-12-24 |
| MP4/MOV: free boxes, times from 1904, handler name, movie header layout | Checked | QuickTime File Format 2001; Apple's current "Movie header atom" page | 2026-12-24 |
| FLAC: only STREAMINFO required, block numbers, last-block flag | Checked | RFC 9639 | 2026-12-24 |
| ID3 frame meanings | Checked for TPE1, TENC, TOWN, TDRC, TSSE, PRIV, APIC, GEOB, COMM; others not yet checked | ID3v2.4.0 frames | 2026-12-24 |
| PDF clause numbers | Checked against the table of contents only, not the clauses' text | PDF 32000-1:2008 | 2026-12-24 |
| Word's editing session numbers | Checked | Microsoft Learn, Rsids class | 2026-12-24 |
| Kinds of hidden data in Office files | Checked for Word only | Microsoft Support, Document Inspector | 2026-12-24 |

## Cleaned files read by other programs (24 Dec 2026)

- 60 of ExifTool's test files (`t/images`, commit of 24 Dec 2026) that this tool supports were cleaned and read with
  `exiftool -a -G1 -s -ee -u`: only structure and colour profile entries left.
- 27 made files (Pillow, python-docx, openpyxl, python-pptx, LibreOffice 24.2, pypdf, ffmpeg, with details added by
  ExifTool): the planted name, serial number, city, maker and position were in none of the copies, also inside the zips.
- Same files, before and after: pixels identical (Pillow; all frames and pages), video and sound identical (ffmpeg md5
  of decoded streams), PDF pages identical (pdfium), documents identical when drawn by LibreOffice.
- A video with a track relabelled as GoPro sensor data had that track's samples blanked, picture unchanged.
- Not done: Microsoft Office, real GoPro/drone/phone videos, Safari, Firefox, phones.

## Keeping chosen details (24 Dec 2026)

- The same 87 files, each cleaned keeping everything, each group and each single detail in turn (1450 copies): the
  second reading found every kept detail and nothing else.
- ExifTool 13.70 on the copies keeping everything, places only and people only: GPS entries equal to the original's
  (GPS date and time belong to "Dates and times"; a version number with nothing beside it goes); no author, date, maker
  or serial entry in the places-only copies; one new warning (a CIFF block in ExifTool.jpg, everything kept).
- Made files, same three choices: pixels, video, sound, PDF pages and documents drawn by LibreOffice unchanged.
