# CAN data analysis

Open CAN bus log files in the browser and look through every frame, without uploading them. Later phases add database
(DBC) decoding, J1939, plots and conversion.

## Status and next (20 Dec 2026)

- **Built, not yet live:** phase 1 (tool folder, security policy and its test, background worker, frame store with
  chunk index, readers for Vector ASC, PEAK TRC and candump logs, classic CAN and CAN FD, trace in time order and one
  row per identifier, with filters by identifier, channel, type, direction and time) and phase 2 (Vector BLF reader,
  with counts of the object types it skips). Waiting for the owner's approval of a rendered preview (desktop and
  phone) before visitors see it.
- **Checks:** every reader compared frame by frame with python-can 4.7.0 on python-can's sample files and on larger
  made-up files; all differences explained (`VERIFICATION.md`). Independent check of the readers against their
  sources: done 20 Dec 2026, all findings fixed and re-checked. No file from a current Vector, PEAK or Kvaser tool
  read yet; the owner can test from about January 2027 (D2). Browsers: headless Chrome only.
- **Open questions:** ASC `timestamps relative` with status or statistics lines between frames (do they count in
  the running sum?); TRC and BLF start times have no time zone; the bits of BRS and ESI in BLF type 104 (sources
  disagree). See `DECISIONS.md`.
- **Next phases (plan):** 3 DBC decoding (with the project file that saves settings), 4 J1939 (identifier fields,
  matching modes, transport reassembly, address claims, DM1 and DM2), 5 plots and playback, 6 convert (CSV, XLSX and
  writers for ASC, TRC, BLF and candump), 7 diagnostics, 8 calculated signals, 9 several files and large files
  (alignment, read-on-demand under the memory budget, opt-in on-device cache), 10 more formats (CSV import, MF4,
  Kvaser KME, ETP, J1939 on CAN FD) and an offline copy, 11 live adapters. Phases 4, 5 and 6 can come in any order
  after 3.

## Files and how the parts fit

Everything is in `web/`, flat, with tests beside the code (`*.test.ts`).

- `frames.ts`: the shared contract. Frame flag bits (`F_EXT`, `F_FD`, `F_BRS`, `F_ESI`, `F_RTR`, `F_ERR`, `F_TX`,
  `F_DIR_KNOWN`), the CAN FD length table, `FileInfo` (format, version, start time, resolution, header notes),
  `LogEvent`, and `ReadSink` / `LogReader` / `ReaderFactory`. A reader is fed the file in pieces split anywhere
  (`push`, then `end`) and reports frames, events, header facts and skipped lines to a `ReadSink`. Times are whole
  nanoseconds from the file's own time zero.
- `lines.ts`: splits text fed in pieces into lines (Latin-1, any line ending).
- Readers, each written from the sources listed in its header comment (file and line, or spec page, for every fact):
  `fmt-asc.ts` (`readAsc`), `fmt-trc.ts` (`readTrc`), `fmt-blf.ts` (`readBlf`, uses fflate for zlib), and
  `fmt-candump.ts` (`readCandump`). `detect.ts` (`detectFormat`) recognises the format from the first 4 kB;
  `formats.ts` lists the readers.
- `store.ts`: `FrameStore`, the `ReadSink` that keeps one file's frames in typed arrays, in chunks of 65,536 frames,
  with per-identifier summaries, events (an error frame's details are attached to it), skipped-line counts with
  samples, and the byte range each chunk came from (for read-on-demand later). All stores share one `Budget`;
  when it is full the store stops and says where. `readBlob` feeds a file to a reader in pieces.
- `trace.ts`: filters, views (one file, or several merged by time with per-file shifts), the one-row-per-identifier
  state, changed-byte marking and display formats. Pure.
- `worker.ts`: the background worker. Reads files into stores, builds views and answers the page's requests for
  rows. Started from memory (Vite `?worker&inline`), so the page's security policy binds it.
- `main.ts`, `style.css`: the page (Files panel, trace grid, detail panel); it draws only the rows on screen.
- `csp.ts`: the security policy (no connections at all); `privacy.test.ts` checks the policy and that no code can
  send data or start a worker from a web address.
- `pages/index.astro`: the tool page; `pages/methods.astro`: methods and limits.
- `references.json`: sources, in citation order. `DECISIONS.md`: decisions with reasons. `VERIFICATION.md`: checks.

## Tests

From the repository root:

```
node --test --experimental-strip-types tools/can-data-analysis/web/*.test.ts
npm test        # every tool and the site
npm run build
```

Reader tests use small fixtures typed by hand inside the test files, with expected values typed by hand, and check
that feeding a fixture in one piece, byte by byte, and split at every position gives the same output.

## Checking runs (not committed)

The comparisons with python-can in `VERIFICATION.md` are run outside the repository: python-can 4.7.0 reads each
file, a small Node script reads it with this tool's reader, and a script compares every frame. Third-party sample
files (python-can's test data, vector_blf's binlog test files) are never committed or copied into the repository
(owner decision D10); only their names, SHA-256 checksums and results are recorded. The public J1939 DBC chosen for
later checks (`j1939_utf8.dbc` from the Haskell package ecu 0.0.8) is never saved in the repository either (D4). To
repeat a run: get python-can at commit 81c2712 (or `pip install python-can==4.7.0`) and vector_blf at commit
3512fc2, check the files' SHA-256 against `VERIFICATION.md`, and compare the fields listed there.
