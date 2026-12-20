# CAN data analysis

Open CAN bus log files in the browser and look through every frame, without uploading them, and decode signals with
DBC databases and J1939. Later phases add plots and conversion.

## Status and next (20 Dec 2026)

- **Live:** phases 1 and 2 (main 7469cf6, 20 Dec 2026), and phase 3 (below): tool folder, security policy and its test, background worker,
  frame store with chunk index, readers for Vector ASC, PEAK TRC, Vector BLF and candump logs (classic CAN and CAN FD),
  trace in time order and one row per identifier, with filters by identifier, channel, type, direction and time.
- **Phase 3 live (main 8e6f6cf, 20 Dec 2026):** DBC decoding: the DBC parser (`dbc.ts`), the signal decoder with
  Intel and Motorola layouts, signed and floating-point signals, scaling, value tables and simple and extended
  multiplexing (`decode.ts`), the database set with clash finding and choices (`dbset.ts`), the Databases and Channels
  panels, signals in the trace rows, and the project file (`project.ts`). Independent check done, 17 findings fixed.
- **Phase 4 (J1939) built, checked, going live (local commits up to 55a7f9f):** identifier fields and PGN (`j1939.ts`),
  matching modes per channel and database, transport reassembly with BAM and RTS/CTS (`tp.ts`), DM1 and DM2
  (`dm.ts`), requests and address claims (`j1939log.ts`), and the SAE J1939 Digital Annex reader for the user's own
  copy (`annex.ts`, `xlsx.ts`); the J1939 parts of the page are in `ui-j1939.ts`; project file version 2.
  Independent check done and its 16 findings fixed (20 Dec 2026). **Every J1939 rule is "Not yet checked against the
  SAE standard":** the rules come from the Linux kernel documentation and source, CSS Electronics and pretty_j1939.
  **For the owner:** check them by hand against the standards with [`J1939-CHECKLIST.md`](J1939-CHECKLIST.md) (one
  line per rule: where it is in the code, the source it came from, the SAE document to check in). No real J1939 log and
  no real Digital Annex has been read; the time rule (750 and 1250 ms) is the Linux kernel's, not SAE's.
- **Checks:** every reader compared frame by frame with python-can 4.7.0 on python-can's sample files and on larger
  made-up files; all differences explained (`VERIFICATION.md`). Independent check of the readers against their
  sources: done 20 Dec 2026, all findings fixed and re-checked. The DBC parser and decoder compared with cantools
  46.0.0 (92 DBC files, 1.3 million signal values): no differences apart from those explained in `VERIFICATION.md`.
  Independent check of the database parts: done 20 Dec 2026, no error on valid files, 17 findings on damaged files,
  edge cases and wording, all fixed and the comparisons re-run (0 differences from cantools on valid files). No file
  from a current Vector, PEAK or Kvaser tool read yet, and no DBC with a recording from the same device; the owner can
  test from about January 2027 (D2). Browsers: headless Chrome only. J1939 and the Annex reader: compared with
  pretty_j1939 and a reviewer's own reassembler on made-up data (`VERIFICATION.md`).
- **Open questions:** ASC `timestamps relative` with status or statistics lines between frames (do they count in
  the running sum?); TRC and BLF start times have no time zone; the bits of BRS and ESI in BLF type 104 (sources
  disagree); where `SG_MUL_VAL_` ranges and the `m<k>` of the `SG_` line would disagree (this tool follows the
  ranges). See `DECISIONS.md`.
- **Next phases (plan):** 5 plots and playback, 6 convert (CSV, XLSX and writers for ASC, TRC, BLF and candump), 7 diagnostics, 8
  calculated signals, 9 several files and large files (alignment, read-on-demand under the memory budget, opt-in
  on-device cache), 10 more formats (CSV import, MF4, Kvaser KME, ETP, J1939 on CAN FD) and an offline copy, 11 live
  adapters. Phases 5 and 6 can come in any order.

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
- Databases: `dbtypes.ts` (the shared types: `Database`, `DbMessage`, `DbSignal`, `DecodedSignal`), `dbc.ts`
  (`parseDbc`: DBC text to `Database`, following cantools, problems listed with line numbers), `decode.ts`
  (`decodeMessage`, `extractRaw`: bytes to raw and physical values, following cantools), `dbset.ts` (databases per
  channel, one lookup per channel, clashes and the user's choices, keyed by SHA-256 and file name), `project.ts` (the
  project file, and SHA-256 fed in pieces), `ui-db.ts` and `ui-project.ts` (the Databases, Channels and Project
  panels), `ui-common.ts`.
- J1939: `j1939types.ts` (shared types), `j1939.ts` (identifier fields, NAME, request), `tp.ts` (`TpAssembler`:
  BAM and RTS/CTS sessions, with the time rule), `dm.ts` (`decodeDm`), `j1939log.ts` (sessions and address claims
  gathered while a file is read), `annex.ts` and `xlsx.ts` (`readDigitalAnnex`: the user's own Digital Annex .xlsx to a
  `Database`, with a list of what is not decodable), `ui-j1939.ts` (the J1939 columns, session rows, DM lines and the
  Address claims table). `J1939-CHECKLIST.md`: the rules for the owner's hand check against the SAE standards.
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
(owner decision D10); only their names, SHA-256 checksums and results are recorded. The public J1939 DBC used in
the DBC checks (`j1939_utf8.dbc` from the Haskell package ecu 0.0.8) is never saved in the repository either (D4).
The J1939 checks use made-up logs and made-up workbooks only, and pretty_j1939 (commit 8dcd955) as the reference;
no SAE content is read or kept. To
repeat a run: get python-can at commit 81c2712 (or `pip install python-can==4.7.0`) and vector_blf at commit
3512fc2, check the files' SHA-256 against `VERIFICATION.md`, and compare the fields listed there.
For the database checks, get cantools at commit 0d07870 (or `pip install cantools==46.0.0`), load each DBC file with
it and with `parseDbc`, and compare the fields listed in `VERIFICATION.md`; decode the same frames with
`Message.decode(...)` and `decodeMessage`.
