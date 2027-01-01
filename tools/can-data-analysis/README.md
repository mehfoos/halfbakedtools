# CAN data analysis

Open CAN bus log files in the browser and look through every frame, without uploading them, and decode signals with
DBC databases and J1939, plot signals, convert logs to other formats and signals to CSV and Excel, and look for fault
codes and bus problems, and work out calculated signals with formulas. Large logs and several logs at once are supported. Later phases add more formats.

## Status and next (1 Jan 2027)

- **Three problems from the review fixed, live (1 Jan 2027, version 0.11.0, on the owner's OK):** (1) "Start every
  file at zero" (`farApart` in `align.ts`, `ui-align.ts`; worker message `ownZero`; saved in the configuration file),
  offered under the tabs when logs were recorded far apart and always under "Line up files"; (2) the trace is one
  ARIA grid: `#grid` takes the keyboard focus, rows and cells sit directly in it, a sub-row is one cell over all
  columns; axe reports nothing on any tab checked; (3) on a phone, Find, the step buttons and Go to are behind "Find, go to"
  (`#findToggle`). Also fixed: "One row per identifier" kept its old rows when no row matched the filters.
  Not tried: a real screen reader, Safari, Firefox, a real phone.
- **Experience review applied, live (1 Jan 2027, on the owner's OK for all seven):** the seven
  suggestions of the review against ISO 9241-110, Shneiderman, Nielsen Norman Group and MIT lecture notes. (1) the
  page heading folds to a strip once a log is open (`can-ready`, `can-head` in `main.ts` and `style.css`); (2) an
  Overview tab (`overview.ts` pure and in steps, `ui-overview.ts`), using the Diagnostics settings, saved in the
  configuration file; (3) cautions as one line, the full `<Caveat>` a click away (`.notefold`); (4) the selected
  frame's signals beside the trace with Plot buttons (`ui-inspect.ts`); (5) times as links with a way back
  (`toast.ts`, `jumpTo` in `main.ts`); (6) Undo for files, databases and plotted signals; (7) a made-up example
  (`example.ts`).
  **Found and not done:** Diagnostics and Set-up are long pages. The other three are done in 0.11.0 (above).
- **Phase 9, large and several files, live (23 Dec 2026, on the owner's OK):** byte-level readers for text
  logs (`fast-scan.ts` and fast paths in `fmt-asc.ts`, `fmt-candump.ts`, `fmt-trc.ts`; each `read*Slow` stays as the
  reference in tests); frames packed to about 6 bytes plus data; data bytes let go when the budget is full and read
  from the file again (`store.ts`, `Pager`; readers `save` and `restore` their state); files read one after another;
  merged views without a list per file; plots, Diagnostics and calculated signals in steps, with progress and Cancel;
  "Read it again with a budget of … MB"; "Line up files" (`align.ts`, `ui-align.ts`). Measured in Chromium on a made-up
  candump log of 37.75 million frames (1.9 GB): read in 12 to 13 s using 530 MB (before: 73 s, stopped at 36.96 million);
  also opens with a 300 MB budget. Independent check (9 findings) fixed, each with a test or a repeat of its script.
  **Not done:** the on-device cache (D11), left out by the owner's decision (23 Dec 2026, `DECISIONS.md`); joining the parts of one recording into one log on
  opening (today: convert to one file); BLF is unpacked at about 25 MB/s. Not tried: other browsers, phones with large
  files, BLF over 1 GB, real recordings of this size.
- **Owner's copies (23 Dec 2026): all 30 sources filed.** The last two were replaced on the owner's yes: CODESYS help page for the Schneider FMI page (404), and a Simma Software copy of the Bosch CAN 2.0 specification for the Sabanci one (see `DECISIONS.md`). No tool wording changed.
- **Offline copy (22 Dec 2026), built, waiting for the owner's preview:** `pages/offline.astro` builds one HTML file of about 2.3 MB at /tools/can-data-analysis/offline/ (classic worker, own policy with no connections), linked from the tool page and methods; the page markup now lives in `components/CanApp.astro`, shared by both pages. Checked from disk in Chromium only.
- **Configuration file (22 Dec 2026), built, waiting for the owner's preview (desktop and phone):** the project file is
  now called the configuration file and, as version 3 (`config.ts`; versions 1 and 2 still load), saves every tab's
  settings: plots (signals, styles, axes, zoom, cursors, XY), find and go-to, selected and expanded rows, Diagnostics
  and Convert settings, fault texts, folded sections, the last tab used. Loading lists the files with "Choose these
  files" (several at once), "Choose the folder they are in" and drop; anything not put back is listed. Optional
  "Remember files on this computer" (file handles in IndexedDB, off by default, Chrome and Edge only, `ui-remember.ts`).
  Checked in headless Chromium: save, reload, reopen by folder and by multi-select in another order, saved again: the
  same JSON both ways; screenshots of every tab equal apart from status lines. Not tried: the browser's own permission
  prompt and file picker for remembered files; Firefox and Safari.
- **Export plots (22 Dec 2026), built, waiting for the owner's preview (desktop and phone):** one Export menu in the
  plot toolbar ("Signals to CSV or Excel…" first, then the plot exports): a picture (PNG at ×1 or ×2 and a chosen
  width, or SVG through `plot-svg.ts`), a set of pictures (one PNG per plot, zip), a report (one HTML file, no
  script, prints to PDF) and an interactive page (one HTML file with the exact samples, packed by `plot-pack.ts`, and
  a viewer, `viewer-main.ts`, built at site build time by `viewer-build.ts` and carried in the tool page as data).
  Pure parts in `plot-export.ts`, page in `ui-plot-export.ts`. Checked in Chromium (1400 px): every kind saved; the
  report and the interactive page opened from file:// with no console message and no request; zoom, cursors and
  signal toggles in the interactive page. Not done: XY plots in the interactive page; Safari and Firefox not tried;
  a phone check of the dialog.
- **Layout (22 Dec 2026), built, waiting for the owner's preview (desktop and phone):** a first tab, Set-up (Files,
  Databases, Project), with the other tabs usable once a log file has been read; no automatic tab change, "Next: Trace"
  at its foot, a status line and warning mark for Set-up in the sticky tab bar (`tabs.ts`); "Trace beside plot" on
  windows at least 1400 px wide, with a bar to share the width (review No. 11); active filters as removable chips
  (`chips.ts`, No. 18); "Compact" rows and toolbars, saved in the project file (No. 25). Checked in Chromium at
  1440x900, 1920x1080 and iPhone 13. Not done: the open tab and the split are not saved; per-column filters.
- **Interface review applied (22 Dec 2026), built, waiting for the owner's preview (desktop and phone):** from
  `ux-review.md` (proposals 1a, 1c, 2 to 10, 13, 14, 16; 1b replaced by warning marks, D-rows in `DECISIONS.md`).
  Drawn icons (`icons.ts`), tooltips, "?" help pop-ups and menus (`tip.ts`); compact trace and plot toolbars (one row
  each on a 1440 px screen); Project folded by default with Save and Load in its heading; sticky tab bar; warning
  marks in folded Files and Databases headings; signal lists grouped by message, name first, searching identifiers and
  SPNs (`ui-signals.ts`, shared by Plots, Convert and Calculated); values at the cursors in the legend and the table
  under the plot; Fit the value axes; per-signal rows with hide, remove and a menu; trace row marked T on the plots,
  "Show in trace" and double-click; plot keys; Diagnostics settings folded, per-identifier tables closed with "Only
  rows with gaps"; DA FF, File column tooltip, "Δt"; 24 px targets; the phone page no longer overflows. Measured
  (2 logs + 1 DBC, nothing folded by hand): trace grid at 2,536 px on desktop (was 2,993) and 3,364 px on the phone
  (was 4,098); 943 and 1,320 px with Files and Databases folded. Not done: proposals 12, 15, 17 (later; 11, 18 and 25 done in the layout entry above);
  screen readers, Safari and Firefox not tried.
- **Phase 8, calculated signals (22 Dec 2026), built, waiting for the owner's preview:** a "Calculated" tab with a
  list of signals (name, unit, formula, trigger), an editor with a live preview worked out in the worker (first values,
  counts of NA by reason) and a signal picker with "[" autocomplete; the tool's own parser and interpreter
  (`calc-parse.ts`, `calc-eval.ts`; no eval, as the security policy requires) and definitions, references, circles and
  the part file (`calc.ts`). Arithmetic, comparisons, three-valued logic, if, min, max, maths, bit operations on whole
  numbers to 2^53 − 1, deriv, integral (previous-value rectangles), movavg and delay. Usable in Plots, in Convert's
  export (the about block lists formula, trigger and inputs) and in other formulas; saved in the project file (optional
  field, version 2 kept) and as `calculated-signals.json`. Checked: unit tests with a brute-force reference, a separate
  pandas implementation (22 formulas, 3 random sets: equal apart from the intended NaN^0 difference), and Chromium
  (`VERIFICATION.md`). 10 million samples in about 1.4 s. Not yet checked: other browsers; a vendor tool's calculated
  channels on a real log. Not done: units are not checked; no maximum age for held inputs; not shown in the trace.
  Independent check (22 Dec 2026, C1 to C14, `check-calc.md`): all fixed, each with a test in `calc-check.test.ts`;
  inputs from the trigger's own message now read from the same frame, `!` binds like a leading minus, the integral is
  known at the first NA sample (rule changes in `DECISIONS.md`); the fixes have not had a second independent read.
- **Save as DBC (20 Dec 2026), built, waiting for the owner's preview:** every database entry, DBC or Digital
  Annex, can be saved as a DBC file (`dbc-write.ts`, following cantools' writer), with a report of what DBC cannot
  hold (also the file's first comment); an Annex entry says the file holds content from the visitor's Annex and is
  covered by their SAE licence terms. Checked: 95 DBC files and 2 made-up Annexes read back by this tool and cantools,
  every difference listed in the report (`VERIFICATION.md`). Not yet checked in CANdb++ (D2). Independent check of the
  writer (B1 to B13, O1) done 20 Dec 2026: all fixed, each with a test; cantools now 0 differences in 92 of 93 files
  (the one left is the reported 2^64 − 1 range); the fixes have not had a second independent read.
- **Owner's UI requests (20 Dec 2026), built, waiting for the owner's preview:** the Files and Databases sections and
  each file and database can be collapsed, name always in view, with "Collapse every / Expand every" (`ui-collapse.ts`);
  trace search with places to search, match case, whole word, Find next / previous (Enter, Shift+Enter, F3,
  Shift+F3), offer to go round at the end, Count matches, progress and Cancel, run in the worker (`search.ts`);
  "Go to" a row, a time or a date and time, the last row at or before it, replacing "Go to time" (`goto.ts`); time as
  the first column in "One row per identifier". Checked in Chromium on a hand-made log and on 1.5 million frames.
- **Phases 1-7 live** (20 Dec 2026; tool version 0.7.0, 2026-12-20; 0.8.0 with phase 8): **5 plots** (`plot.ts`, `plot-decimate.ts`, `plot-axes.ts`, `signals.ts`,
  `ui-plots.ts`: step lines, NA breaks lines, cursors, XY plots, all open files on one time line); **6 convert**
  (`writers.ts` with `write-asc.ts`, `write-trc.ts`, `write-blf.ts`, `write-candump.ts`; `convert.ts`; signals to CSV
  and XLSX with `resample.ts`, `export.ts`, `export-csv.ts`, `xlsx-write.ts`; `ui-convert.ts`; `version.ts`);
  **7 diagnostics** (`faults.ts`, `health.ts`, `fmi.ts`, `faulttext.ts`, `diag.ts`, `ui-diag.ts`).
- **Checks of phases 5-7** (`VERIFICATION.md`): writers 104 files and 18,049 frames read by python-can 4.7.0, every
  difference explained; fill methods equal to pandas `merge_asof` and numpy `interp`; workbooks read by openpyxl and
  LibreOffice; plot reduction against brute force (10 million samples in 2 to 13 ms); browser check in Chromium
  (Playwright). Independent check done 20 Dec 2026: 24 findings, all fixed or answered (each code fix with a test); the fixes
  have not had a second independent read, and the browser check was re-run after them.
  **Not yet checked:** every writer in the vendors' own tools, Excel, ECMA-376, the SAE standards (J1939-73).
- **Next steps, for the owner:**
  - From about January 2027 (D2) open each writer's output in the vendor's tool: CANalyzer or CANoe (ASC, BLF),
    PCAN-View or PCAN-Explorer (TRC), can-utils (candump), and the workbooks in Excel. Include in the BLF test the
    header bytes 8 to 15 and 36 to 39 (written as zeros) and CAN FD frames of 1 to 7 data bytes (BLF type 101, written
    without padding).
  - Re-read the FMI pages and the CSS Electronics DM1 page by hand (they were read through a page reader that
    paraphrases), and the hex values of the Okabe-Ito colours against the original page.
  - Phase 9: try a real log of 1 GB or more.
  - Later phases (plan): **10** more formats (CSV import, MF4, Kvaser KME, ETP, J1939 on CAN FD)
    **11** live adapters (on hold, owner 23 Dec 2026).
- **Not done yet in phases 5-7:** plot layouts are not saved in the project file; no colour, line or limit-line
  editing; no image or CSV export of the plot view; no time range for signal export; a fill method cannot be set per
  signal in the page; XY axes are automatic only; the trace's filters cannot be reused in Convert.
- **Site change to propose later** (not made; it needs the owner): a `docs/DECISIONS.md` row for clearly labelled
  resampling (D5 as built: filled values are labelled and the method is recorded in every export).
- **Earlier status (phases 1-4):**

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
- **Next phases (plan):** see "Next steps" above.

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
- `store.ts`: `FrameStore`, the `ReadSink` that keeps one file's frames in chunks of 65,536, packed when full, with
  per-identifier summaries, events (an error frame's details are attached to it), skipped-line counts with samples, and
  a mark per chunk (file position and reader state) from which `Pager` reads its data bytes again. All stores share one
  `Budget`, which lets go of the data bytes used longest ago; when that is not enough the store stops and says where.
  `readBlob` feeds a file to a reader in pieces.
- `fast-scan.ts`: number and line scanning on bytes for the text readers' fast paths.
- `align.ts`, `ui-align.ts`: offsets that line files up.
- `trace.ts`: filters, views (one file, or several merged by time with per-file shifts), the one-row-per-identifier
  state, changed-byte marking and display formats. Pure.
- `worker.ts`: the background worker. Reads files into stores, builds views and answers the page's requests for
  rows. Started from memory (Vite `?worker&inline`), so the page's security policy binds it.
- `overview.ts`, `ui-overview.ts`: the Overview tab. `ui-inspect.ts`: the selected frame's signals beside the trace.
  `toast.ts`: the message with Undo or Back, and times as links. `example.ts`: the made-up example.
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
- Phases 5-7: `series.ts` (the `Series` type), `signals.ts` (decoded signals as series), `plot*.ts` (plot engine),
  `writers.ts` and `write-*.ts` (log writers), `convert.ts`, `resample.ts`, `export*.ts`, `xlsx-write.ts` (signal
  export), `faults.ts`, `health.ts`, `fmi.ts`, `faulttext.ts`, `diag.ts` (diagnostics), `version.ts`, and the pages
  `ui-plots.ts`, `ui-convert.ts`, `ui-diag.ts`. Each file's header comment lists its sources.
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
