# Verification log

The tool takes no values from outside data: every value comes from the visitor's file. What is checked is that each
reader reads each file format as its sources describe it. Each reader was compared frame by frame with python-can
4.7.0 (whose `can/io/*.py` are byte-identical to commit 81c2712) on python-can's sample files and on larger files
made for the check. Fields compared for every frame: time, identifier, 29-bit flag, remote, error, CAN FD, BRS, ESI,
direction, channel, length code, data. Sample files are never committed (D10); the scripts and files were kept
outside the repository. "python-can" and "ours" give the number of frames each reader returned.

The DBC parser and the signal decoder (phase 3) were compared in the same way with cantools 46.0.0 (MIT), whose source
was read at commit 0d07870: see "DBC parser" and "Decoder" below.

| Item | Status | Checked against | Date |
|---|---|---|---|
| ASC reader | Checked against python-can, with every difference explained (tables below); re-run after the independent check's fixes | python-can 4.7.0 reader; python-can test data at 81c2712; 7 synthetic files (3 with three trigger blocks) | 2026-12-20 |
| TRC reader | Checked against the specification's examples and python-can (tables below) | PEAK CAN TRC File Format, last update 2025-08-04 (sha256 `74cdfcab7d30c11487b6af9d1fee2fc94c1259aad556f32b8f3471f6c0508811`); python-can 4.7.0 | 2026-12-20 |
| BLF reader | Checked against python-can and Vector binlog- and converter-written files (tables below); re-run after the independent check's fixes | python-can 4.7.0; vector_blf test files (events_from_binlog, events_from_converter, errors) at 3512fc2 | 2026-12-20 |
| candump reader | Checked against python-can (table below); hand-written lines against can-utils' candump.c, lib.c and canplayer.c; re-run after the independent check's fixes | python-can 4.7.0 CanutilsLogReader; can-utils at 23e29e5 | 2026-12-20 |
| Format recognition | Checked: every .asc, .blf and .trc file in python-can's test data recognised as its format (including TRC 1.0 with no `$FILEVERSION`); .gz, .py and .json files give none; every synthetic ASC, TRC and candump file of these checks recognised (a TRC 1.0 file with no header by its `.trc` name) | python-can test data at 81c2712 | 2026-12-20 |
| Worked examples on the methods page (one ASC, TRC and candump line each) | Checked: each line run through the reader gives the values worked out by hand | The tool's readers and `fmtDateTime` | 2026-12-20 |
| Independent check of each reader against its sources (separate reviewer) | Done: TRC sound; BLF 13 findings and text readers 18 findings, all fixed; a re-check of the fixes found 29 of 31 fixed, 1 partly (a container object inside the stream still hides the containers after it, counted), 1 needing no change, and 5 new small items, of which the length code of ASC and TRC error frames (now NA) and the candump error frame identifier (now none) are fixed | PEAK TRC specification 2025-08-04; python-can 81c2712; vector_blf 3512fc2 and its Vector-written test files; can-utils 23e29e5 | 2026-12-20 |
| DBC parser (web/dbc.ts) | Checked against cantools: 92 files read with Windows-1252 and again with UTF-8; 966 messages, 4,937 signals and 8,871 attribute values compared, 0 differences; the 2 files cantools refuses are read, with their out-of-range messages listed as problems and not used (tables below) | cantools 46.0.0 and its source at 0d07870c353312d8bbb9d7b0fc271c1e999ac286; the 91 DBC files of cantools' tests; the public J1939 DBC (ecu 0.0.8, sha256 `5e49ed159863089f263a72952eac2caa2f3b3ee86354d3cbb3f2952d464b524d`, D4) | 2026-12-20 |
| Signal decoder (web/decode.ts) | Checked against cantools: 370,803 frames, 1,303,086 signal values, raw value, physical value (bit for bit) and value-table text all equal; every difference explained (tables below) | cantools 46.0.0 and source at 0d07870; the same DBC files and a made-up database of 78 messages | 2026-12-20 |
| Worked example of the methods page (Intel and Motorola signal from 8 made-up bytes) | Checked: worked out by hand, then run through `decodeMessage`: the same | The tool's decoder | 2026-12-20 |
| Database set (clashes, priority, choices) and project file | Own design, no reference; covered by hand-written tests (see below) | – | 2026-12-20 |
| Independent check of the database parts (DBC parser, decoder, database set; separate reviewer) | Done: no error on valid files (0 differences from cantools and from the reviewer's own decoder); 17 findings on damaged or inconsistent files, edge cases, the licence notice and wording, all fixed with a test each; the reviewer's and the builders' comparisons re-run on the fixed code: valid files unchanged, 0 differences (section below) | cantools 46.0.0 and source at 0d07870; the reviewer's reference decoder written from the definitions; cantools' 91 test DBCs; the public J1939 DBC; random layouts | 2026-12-20 |
| J1939 identifier, NAME, request (web/j1939.ts) | Checked against pretty_j1939 (5,003 identifiers, 2,002 NAMEs, every field equal) and by hand at the PDU1/PDU2 edge, EDP/DP and NAME field edges. Every rule: Not yet checked against the SAE standard (J1939-CHECKLIST.md) | pretty_j1939 at 8dcd955; Linux kernel j1939.rst, transport.c and j1939-priv.h (master, 20 Dec 2026, short id 1e61db4); CSS Electronics pages | 2026-12-20 |
| J1939 transport reassembly (web/tp.ts) | Checked against the builder's generator (3 seeds, 1,275 sessions, all equal), a reviewer's own reassembler (9 seeds, 4,860 sessions, 234,757 frames after the fixes: no complete session with wrong data) and pretty_j1939's tracker (differences explained). Made-up logs only; no real J1939 log | as above | 2026-12-20 |
| J1939 DM1/DM2 (web/dm.ts) | Checked against pretty_j1939 (3 runs; differs only for CM = 1, on purpose) and a reviewer's decoder (20,000 random payloads, 0 differences) | as above | 2026-12-20 |
| Digital Annex reader (web/annex.ts, web/xlsx.ts) | Checked on made-up workbooks only (no SAE content) against pretty_j1939's converter and openpyxl 3.1.5: 240,246 cells and 13,165 signals, 0 differences after the fixes; intended differences explained. No real Annex, no Excel-written file | pretty_j1939 8dcd955; openpyxl 3.1.5; xlsxwriter; LibreOffice | 2026-12-20 |
| Worked example of the methods page (a DM1 frame and a 2-packet BAM from made-up bytes) | Checked: worked out by hand, then run through `splitId`, `decodeDm` and `TpAssembler`: the same (SPN 132306, FMI 5, OC 3; 10 bytes complete) | The tool's modules | 2026-12-20 |
| Independent check of the J1939 parts (separate reviewer) | Done: 16 findings (F1 to F16), 3 of them able to give a wrong value in edge cases (transport); all fixed with a test each; reviewer's runs repeated on the fixed code (section below) | Linux kernel files above; pretty_j1939; own reference reassembler and DM decoder | 2026-12-20 |
| Log writers (web/writers.ts, write-asc.ts, write-trc.ts, write-blf.ts, write-candump.ts) | Checked: 49 own tests (round trip through the tool's readers); 25 python-can sample files written to all 4 formats (100 files, 0 differences on read-back); 104 files and 18,049 frames read by python-can 4.7.0, every difference explained (section below). Not checked in any vendor tool | python-can 4.7.0; python-can's sample files at 81c2712; PEAK TRC specification 2025-08-04; vector_blf 3512fc2; can-utils 23e29e5 | 2026-12-20 |
| Resampling for export (web/resample.ts) | Checked against pandas `merge_asof` and numpy `interp`: previous and nearest 46,080 rows each equal bit for bit, linear equal within 7.4e-13 relative (rounding only); a second run with repeated sample times 23,781 rows, 0 differences | pandas 3.1.2, numpy 2.5.5 | 2026-12-20 |
| CSV and XLSX writers (web/export-csv.ts, xlsx-write.ts, export.ts) | Checked: files read by pandas and openpyxl 3.1.5 and converted by LibreOffice 24.2.7.2, every cell equal (to 15 significant digits after LibreOffice); a table of 1,048,580 rows split into 2 sheets and read back in full. Not checked in Excel or against ECMA-376 | RFC 4180; Microsoft "Excel specifications and limits"; openpyxl 3.1.5 source | 2026-12-20 |
| Plot engine (web/plot.ts, plot-decimate.ts, plot-axes.ts) | Checked: the per-pixel-column reduction against brute force in automated tests (random data, NA, ties, spikes, with and without the index); benchmark: 10 million samples reduced in 2 to 13 ms, index built once in about 100 ms | The tool's own brute-force reference; Node 22 on the build machine | 2026-12-20 |
| Fault tracking, bus health, fault texts (web/faults.ts, health.ts, faulttext.ts, fmi.ts) | Checked on made-up logs and by the reviewer's scenarios, with the bit counts re-read in Bosch's CAN 2.0 Part B; the FMI wording compared with two public pages. Every rule: Not yet checked against J1939-73 | CSS Electronics DM1 page; Schneider Electric and Diesel Laptops FMI pages; Bosch CAN Specification 2.0 | 2026-12-20 |
| Independent check of phases 5 to 7 (separate reviewer) | Done: 24 findings (W1 to W6, E1 to E7, D1 to D11): 2 wrong output, 4 silently lost data, 6 misleading, 12 minor; no finding breaks a normal round trip of the writers. All are being fixed, with a test each (section below) | The reviewer's own models and generators; python-can 4.7.0; pandas; numpy; openpyxl; LibreOffice | 2026-12-20 |
| Browser check of phases 5 to 7 | Done in Chromium driven by Playwright, on a hand-made ASC file (sha256 `083df6ac8f3e8311af53560f535ddbe23e1d77f5943894565f6140c3e0a3580d`): see section below | The built page | 2026-12-20 |
| Every J1939 rule against the SAE standards (J1939-21, -71, -73, -81, Digital Annex) | Not yet checked: the owner's hand check, from J1939-CHECKLIST.md | – | – |
| Output of any log writer opened in a vendor's tool (CANalyzer or CANoe for ASC and BLF, PCAN-View or PCAN-Explorer for TRC, can-utils for candump); BLF header bytes 8 to 15 and 36 to 39 written as zeros; CAN FD frames of 1 to 7 data bytes in BLF type 101 (written without padding) | Not yet checked (owner can test from about January 2027, D2) | – | – |
| Exported workbooks in Microsoft Excel; the XLSX package against ECMA-376; Excel's rules for sheet names | Not yet checked | – | – |
| The SAE standards (J1939-73 for DM1, DM2 and the fault modes, and the rest); the exact wording of each FMI page as a person reads it; the table picture on the CSS page; the Okabe-Ito hex values against the original page | Not yet checked | – | – |
| A real J1939 log with transport frames; a real Digital Annex file; a workbook written by Microsoft Excel | Not yet checked | – | – |
| A DBC file and a recording from the same vehicle or device, or a decoded export from a Vector tool | Not yet checked | – | – |
| Files from a current Vector (CANalyzer, CANoe), PEAK (PCAN-View) or Kvaser tool | Not yet checked (owner can test from about January 2027, D2) | – | – |
| Browsers other than Chrome (headless); phones | Not yet checked | – | – |

Conventions that differ between the readers and are not counted as differences:
- **Channel:** python-can numbers channels from 0 for ASC, TRC and BLF; ours keep the file's 1-based number. Checked as
  ours = python-can + 1 for every frame. For candump python-can gives the interface name; ours number names 1, 2, ...
  in order of first appearance.
- **Length code:** ours is always the code as stored. python-can gives the byte count for CAN FD (ASC, BLF types 100,
  101, 104) and at most 8 for classic ASC codes 9 to 15. Compared through the CAN FD length table.
- **Time:** ours is exact integer ns from the file's digits; python-can adds the start time as a float in seconds
  (up to about 0.12 µs of rounding). Tolerance 1 µs.
- **Error frames:** python-can sets a 29-bit flag and Rx on error frames by its defaults (can/message.py:54, 61);
  the files give no identifier or direction for most of them, so ours give identifier 0 (where the record has none),
  no 29-bit flag and no direction. python-can also marks an ASC error frame in a `CANFD` line as CAN FD
  (asc.py:388-389); ours do not, as that record also holds Classical CAN frames.
- **ASC remote frames without a length code:** python-can gives length code 0; ours give -1 ("not given", shown as NA),
  as the file has none.

## ASC (web/fmt-asc.ts)

Sample files, python-can test data at 81c2712:

| File | sha256 | python-can | ours | Differences and explanation |
|---|---|---|---|---|
| issue_1256.asc | `0218cd00477436f7bf65e6e5874ec309718fe95e2669c014baa71ee4034d97cb` | 1457 | 1457 | none |
| issue_1299.asc | `6399b7a854ff9818def6982fd1e7e6683bb936a4c7a63d53af60177f48181ebd` | 4 | 4 | length code convention only (one "d D" classic frame) |
| logfile.asc | `e3501125412852bdfa62b59dab51dc09009d92a6b1215e7a86f01fc5bef4549b` | 20 | 20 | error frame convention (4, one in a `CANFD` line); remote frames without a length code (2). Ours also give 3 status, 6 statistics, 4 error, 2 J1939TP, 1 comment and 3 marker events, which python-can ignores (asc.py:374-377, 393-395) |
| logfile_errorframes.asc | `72bf18b0a9fcb30b3a2af161e64d4a0ea258e321f6c62ef04e9e183fcfade53b` | 12 | 12 | error frame convention (3); remote frame without a length code (1) |
| single_frame.asc | `5f612f59641f4b6fe817762cbc50a9df85affde6cad3fd4fe9bee8bcbbb8211a` | 1 | 0 | Line 6 is a Classical CAN line with length code hex 40 and 64 bytes, written by python-can's own writer (asc.py:578). python-can keeps 8 of the bytes; ours skip and count the line ("length code over 15"): 0x40 is not a CAN length code and no source shows a classic line with more than 8 bytes, so ours do not guess which bytes count. Not a file a Vector tool would write |
| single_frame_us_locale.asc | `1cccceb7b115654583fe869d218e4f9ae0b17a0db7bf144f50585cc2e346f016` | 1 | 1 | none |
| test_CanErrorFrames.asc | `9bcebd8731fc125761f645033d4db3c52d34b119317a7ba8e8b5a9b76c16bd5c` | 4 | 4 | error frame convention (4, one in a `CANFD` line) |
| test_CanFdMessage.asc | `d55f0ff11f600a5cdee9288d30d3b5e83c1469d068d6c174f705f0729d40c729` | 3 | 3 | none (includes a symbolic name) |
| test_CanFdMessage64.asc | `54150153c9ecd7d0c2736f993cf4fe1f195b3344ec9d6a81bd342f89df5af32d` | 2 | 2 | none (includes a symbolic name) |
| test_CanFdRemoteMessage.asc | `64bfabbd5ae8d902ffed7afa264f4e8bea749c78bb1346d4c5da4e894f0ac5d0` | 1 | 1 | none |
| test_CanMessage.asc (and test_CanMessage.asc.gz, unpacked: the same bytes) | `1518ddf189849286fbbc48a1583672a80ed92707d776da1cecbfb68c1dd6bb3f` | 2 | 2 | none |
| test_CanRemoteMessage.asc | `06322981051b7cccbd79ea62bb6861efc308a50eb7d3e685fad5241d6c48f723` | 3 | 3 | remote frames without a length code (2) |

Synthetic files (5000 lines each, CRLF; classic codes 0 to 15, remote with and without a code, ErrorFrame, CANFD
error, FD data with every BRS/ESI combination and code, classic and remote frames inside CANFD lines, about 1500
symbolic names, status and statistics lines in the absolute files):

| File | sha256 | python-can | ours | Differences |
|---|---|---|---|---|
| synth_hex_abs.asc | `31df5d210c1968a78e8142e5f02997608ed83f7756b3bace65dd45a1b9fc9231` | 4593 | 4593 | conventions only |
| synth_dec_abs.asc | `c5f22db14a592768657469d1975fe6995e8f4793ba4b743758bffbb9bf177d84` | 4571 | 4571 | conventions only |
| synth_hex_rel.asc | `75d2ba8d4744c620463f175226d993b03fc4f4d3e2d5f5e5a0ceae8a5a655aed` | 5000 | 5000 | conventions only; summed relative times equal to the ns |
| synth_dec_rel.asc | `0b3d0b4b531fc4711a9040dbcdc682036b14d08adfaeaf3fdcdd5eef1fe6da9a` | 5000 | 5000 | conventions only; summed relative times equal to the ns |

Three trigger blocks, dates 1 h 0.123456 s and about 23.5 h apart (python-can with `relative_timestamp=False`, TZ=UTC;
ours placed on the first block's date; also checked exactly against the file's digits with integer arithmetic):

| File | sha256 | python-can | ours | Differences |
|---|---|---|---|---|
| blocks_absolute.asc (with statistics lines) | `ca423b7c6884fc38b548a15e615b6af9ab21bfaa2c7b850e29643978a5c6a146` | 528 | 528 | none; times equal to the µs, exact against the digits |
| blocks_relative_nostats.asc | `1400aad7af6749408c434320e6337ce76a319c35ab5e069a3cb933e2697bcd09` | 600 | 600 | 45 times differ by 1 to 2 µs: python-can sums floats at about 1.8e9 s; ours exact against the digits |
| blocks_relative.asc (with statistics lines) | `5a04841e29657f43cec2d72c5a920bd82571e42a4c5e679e2958c9f8557b00f0` | 541 | 541 | times after a statistics line differ, as for edge.asc below; ours exact against the digits |

Deliberate differences, hand-written file edge.asc (`timestamps relative`, sha256
`d8ae2efe594436f4058dadc4e3540709a1b6b9c150bae9d4fc21f7c3f3b2a301`): python-can 8 frames, ours 5, plus 1 statistics
event, 1 other event and 3 skipped lines.

| Line | python-can | ours | Why |
|---|---|---|---|
| Statistic line (gap 0.05 s) between two frames | not counted in the running time | counted: later frames 50 ms later | python-can's writer gives every timed line, frame or not, the gap since the line before (asc.py:519-561), so its reader misreads such files; ours follow the writer (DECISIONS.md). **Not yet checked** against a Vector file |
| `r F` (remote, code as a hex letter) | code 0 (asc.py:231-233 keeps only digits) | code 15 | The writer writes the code in hex (asc.py:575) |
| `d D` classic | code 8 | code 13, 8 bytes | Length code convention |
| `CANFD 1 TxRq ...` | sent frame (asc.py:253) | "other" event | No source says what a transmit request records; a request that is sent has its own Tx line |
| CANoe 7.x column order `CANFD 1 1d3 Rx ...` | frame (asc.py:253-287) | skipped and counted | Known only from python-can's test strings, which write the length code in two different bases (logformats_test.py:572-582) |
| `CANFD 1 Rx 1d3 1 0 0 0` (no flags, no data) | frame flagged both FD and remote (asc.py:320-323) | skipped and counted | No source shows what such a record means |
| `CANFD 1 Rx 1d4 1 0 8 8 01 ... 08` (no flags, 8 bytes) | CAN FD frame (asc.py:320-323, "preserve the existing interpretation") | skipped and counted ("CANFD line without a flags field") | With 8 bytes or fewer, CAN FD and Classical CAN can't be told apart; no file shows which |

Not yet checked: ASC files from a current Vector tool (the samples are hand-made, from CANoe 9 to 12, or from
python-can's writer); relative times, several trigger blocks (whether Vector restarts the times at each block),
decimal files and German month names against a Vector tool.

## TRC (web/fmt-trc.ts)

Sample files, python-can test data at 81c2712 (python-can 4.7.0 TRCReader):

| File | sha256 | python-can | ours | Differences and explanation |
|---|---|---|---|---|
| test_CanMessage.trc | `c76cfa0618dbd7ba3e69caeb36fca285ba91af8c1e6b592e18a5d231fc529bf3` | 2 | 2 | none |
| test_CanMessage_V1_0_BUS1.trc | `ec21b29643e6d0fead99024d7fc3a7925759e9f89b74a543d60f4200ea225d56` | 11 | 11 | direction: python-can Rx (its default), ours not stated; version 1.0 has no direction column (spec p.3) |
| test_CanMessage_V1_1.trc | `f27024d68b5177bd3a1c9f18466cf58b88dfc77ef46d592c0e0935a2b3e381e5` | 11 | 11 | none |
| test_CanMessage_V1_3.trc | `a79c57782b0c570c58a69546fc216ce3f53c67e39d303c1012fab8876eaee8fd` | 11 | 11 | none |
| test_CanMessage_V2_0_BUS1.trc | `7e5e713abdfbe3840c00e8dd5d3ccad019212d37575a6ef55149c9f56020fa8f` | 11 | 11 | none |
| test_CanMessage_V2_1.trc | `9257dc352055a79fb10ab13b645e9cba2ddca9dff726d1ae32ec39d2358716ac` | 11 | 11 | none |

Start times ($STARTTIME) agree to under 1 µs in every file (ours rounded to 1 µs, python-can a float).

The specification's own examples typed into files (spec_*), and seeded random files of 20,000 rows each with every
row type the version allows (rand_*, seed 20261220):

| File | sha256 | python-can | ours | Differences and explanation |
|---|---|---|---|---|
| spec_v1_0.trc | `714022c0950f66a490f7522c21c7bc99a3e46fdcc97d7417bf8076cb4d9b6a73` | error, no frames | 2 (+1 error frame) | python-can raises ValueError on the spec's 1.0 error row `... ERROR 00 19 08 08` (trc.py:160); ours read it as the spec describes (p.3-5) |
| spec_v1_0_noerror.trc (the same without the error row) | `e5f5b9efa4ffdbdd3f136bd93e82da3bf0f6a047050a9af61091ba0b593a0cee` | 2 | 2 | direction (1.0 has none) |
| spec_v1_1.trc | `00bda0ebae4ceddf45a06ba343336fec1d04b5405b2e3a69068d5b136ef8644a` | 5 | 5 (+1 error frame) | none; python-can does not read error rows |
| spec_v1_2.trc | `fd787390e99437b348d33b21900b0405b6986c8b3b8cb8e61b282138c454f4f9` | error, no frames | 5 (+1 error frame) | python-can raises ValueError on the trailing `;` of `$STARTTIME` as printed in the spec's 1.2 example (p.8; trc.py:104) |
| spec_v1_2_nosemicolon.trc | `31b1a53fa2778d2fe8d4f03f534423661bd1a9baaf9681c8a67dfe26153cd9cc` | error, no frames | 3 | python-can does not know version 1.2 and reads it with the 1.0 layout (trc.py:86-96, 127-131) |
| spec_v1_3.trc | `0b9c1c614063b35ed45d288a18d8b1092dacc528f1e4a696cf58c4f29b153d86` | 6 | 5 (+1 error frame) | one J1939 long message (10 bytes, p.11): python-can gives a frame, ours an event (DECISIONS.md) |
| spec_v2_0.trc | `760f72822a40147608962ffd58f7643f16c83baa700cc84c828755509ba296f6` | 7 | 7 (+1 error frame) | none |
| spec_v2_1.trc | `b6a7e79d6079e3e37e5e88f30afc5183a54e50e087b96603ef65ebfe49e19569` | 7 | 7 (+2 error frames) | none |
| spec_v2_1_j1939.trc | `9a386cdc13a3d898adc9484852ff7a2a1d0c7f6e3b43002f5beb34ca4cf0394e` | 1 | 0 | J1939 long message (p.17-18): event, as above |
| spec_v3_0.trc | `977776a82e1c1e51cbae6e80c4f4e39057cb98d255e540dfd5f7065698688d33` | error, no frames | 5 (1 CAN XL row skipped and counted) | python-can does not know version 3.0 |
| rand_v1_0.trc | `e9e6c8f65e1020fe926f16ee1dc4ae09a5f3051b2dd213c86876cb0ebb548a24` | 15002 | 15002 | direction (1.0 has none) |
| rand_v1_1.trc | `7c99309655c7c3ffaee2f05a83dd13edae15ff786b4d3257af8b271a7cf3eb57` | 14213 | 14213 (+2934 error frames) | none |
| rand_v1_3.trc | `0f05ead2b9d186c1bf174aefcb599086789b288d22a00f42dd11799eee20da8d` | 14982 | 14982 | none |
| rand_v2_0.trc | `8065dd0df909f28cf8a8f83dc9a3b403604b7c1bcfc1023e45c3284c21275077` | 15089 | 15089 | none |
| rand_v2_1.trc | `f61641fb2402288e59be27f0147f336146ab27a07bd845119df5d01709631a27` | 14588 | 14588 (+1778 error frames) | none |

No difference in identifier, 29-bit flag, remote, FD, BRS, ESI, length or data in any file. Error frames are left out
of the frame counts in the "ours" column where marked "+", because python-can does not read error rows.

Points where python-can and the specification disagree (for the record; ours follow the specification): versions
1.2 and 3.0 unknown to python-can; 1.0 error frames raise an error; error, warning, status, error counter and EV rows
not read; trailing `;` on `$STARTTIME`; `$STARTTIME` read as UTC (the spec gives no time zone, p.6; ours keep it as
clock time with no zone); 11/29-bit decided by "more than 4 digits" rather than exactly 4 (3 in 3.0) or 8; data
byte count not checked against the length column; J1939 long messages as frames.

In the specification itself: the 2.1 example's `$STARTTIME=41766.4648963872` is 2014-05-07 11:09:27.048, while its
header comment says 07.05.2015 (p.16). The 2.1 and 3.0 examples have a row earlier in time than the row before; ours
report times as written.

Re-run after the independent check's fixes (byte-order mark, `$STARTTIME` past 9999 and its stated precision, both
`l` and `L`, 1.1 to 1.3 warnings of 4 bytes only): every file above gives the same frames, events and skips as before.

Not yet checked: TRC files from a PEAK tool in versions 1.2 or 3.0, or holding J1939 long messages, ER, EC or EV rows,
FD types FB, FE or BI, or 2.x files with the `l` column and FD rows from a real recording.

## BLF (web/fmt-blf.ts)

Sample files, python-can test data at 81c2712:

| File | sha256 | python-can | ours | Differences and explanation |
|---|---|---|---|---|
| issue_1905.blf | `192b89141ff35aeb5b09ea7dd39aca8eddd174ddefcde6873208ba7ccf1811ba` | 22 | 22 | Each type 101 object states 64 data bytes but holds 48 (ext data offset 0, so both sources' readings give 48 from the file). python-can adds 16 zero bytes (blf.py:385-393, "mimics CANoe"); ours keep the 48 and report "BLF data shorter than stated" once for the file, with the count 22 (principle 2: never invent data). All else matches |
| test_CanErrorFrameExt.blf | `d45c5f0debd642b2354a2ab0f0e837d1240b2fe7557906a6cfc915a5a0c4f4f8` | 2 | 2 | Type 73. Identifier, length code and data differ on purpose: vector_blf says they come from "CAN-Core" only, with no flag for when the identifier is valid (CanErrorFrameExt.h:46-55, 96, 115-118, 148-150), and Vector's converter writes 0xFFFFFFFF there; so ours show no identifier or length code on the frame and give the raw id 0x99999999, dlc byte 0x66 and data in the error's details (all equal to vector_blf's test, test_CanErrorFrameExt.cpp:39-57). python-can gives id 0x19999999 (29-bit), length 102 and 8 bytes |
| test_CanFdErrorFrame64.blf | `96b5a6b6a56ef927a51f87c1ccda10c6f858ba7b7587a9ed339bac24044e08da` | 2 | 2 | Type 104 with filler length code 0x22, which is that "of the corrupted message" (CanFdErrorFrame64.h:44): ours keep the error frame with no length code (-1) and no data, count it as "BLF error frame length code above 15", and show the raw values in its details; python-can gives length 64 and 64 bytes. BRS/ESI: see the patched copy below |
| test_CanFdMessage.blf | `5ee6a21f3eba6f82aad0b9964a1e75e30cc38edc1b65e53f98617e7529bb1e13` | 2 | 0 | Filler length code (0x33 or 0x22) on a data frame, not a CAN code (0 to 15): ours skip and count ("BLF length code above 15"). See the patched copies below |
| test_CanFdMessage64.blf | `d6c4551541fd9ce76bc002275e88969d52d5a0e1bb1dd79f16b4e27ac5d1de9c` | 2 | 0 | As above |
| test_CanMessage.blf | `c04d0cb0ed2a34668e643687d9e815e0d5e395746702d2e0b82e286ca6529415` | 2 | 0 | As above |
| test_CanMessage2.blf | `ef135387f6f5b4bc13c1de2336468cc83f1c346b8d296d2d3b5c82fa4890354a` | 2 | 0 | As above |

In all 7 files, 2 objects of type 115 at the end are skipped and counted by ours; python-can ignores them silently and
vector_blf leaves them out of its object count (File.cpp:740). In the 6 files from vector_blf's test program the time
stamps are the filler 0x2222222222222222 ns, above 2^53: ours round them (2,459,565,876,494,606,882 ns becomes
...607,000) and report "BLF time stamp above 2^53 ns (rounded)" once per file.

The same five files with only the length code byte set to a valid value (types 1 and 86: 8; types 100, 101, 104: 15):

| File | sha256 of the patched copy | python-can | ours | Differences |
|---|---|---|---|---|
| test_CanFdErrorFrame64.dlcfixed.blf | `3936c5d426012df350d961abf28f255b2061288f921796929e4068eec413af36` | 2 | 2 | BRS and ESI on both frames: the sources put these bits in different places (python-can bits 0-2, blf.py:103-105, 420; vector_blf bits 7, 6, 5, CanFdErrorFrame64.h:79-94); ours set neither (DECISIONS.md). Flags 0x7777 set bits in both readings, so the file can't settle it |
| test_CanFdMessage.dlcfixed.blf | `f4f218e46a00cec34fa2f0bfadfa08a8563c947472698a8d4ab9ef35e6f3861f` | 2 | 2 | none |
| test_CanFdMessage64.dlcfixed.blf | `122137ab4554f2b7975a91a96e6c8a4ea41cb3716bffc17309a6fd61e9288ce5` | 2 | 2 | none (including an out-of-range ext data offset, 0xee) |
| test_CanMessage.dlcfixed.blf | `06cc3982e806952c3dfc1792daabd4233fca767c13812efa14cebec925eada58` | 2 | 2 | none |
| test_CanMessage2.dlcfixed.blf | `fe19e908ef630cf583a5dfae72a428b0b6e6376e94d7512b6ddd31f96108a6e4` | 2 | 2 | none |

All 109 files written by Vector's binlog library for vector_blf's unit tests (commit 3512fc2,
tests/unittests/events_from_binlog): read by both with no exception and no unreadable bytes (the padding rule holds
in every file); every object read or counted. Events from ours (4 comments, 4 status, 2 statistics, 6 error, 2
other, 2 markers) were checked by hand against the values the test programs wrote (for example statistics 0x2222 =
8738, 0x33333333 = 858993459; texts "xyz"): all match. Skipped: type 115 (218), length code above 15 (8 data frames, plus the 2 type 104 error frames kept
without length code; the files above; test_CanFdMessage64.blf here is a different file from python-can's, with the same result, and its copy with
the code set to 15, sha256 `49e3afd3ad3cd86149ebbd1b71abe563342609de92f4c1ec7cfa3d9a52177031`, gives the same 2 frames
from both), the object types the reader does not read, and in 14 files the filler time stamp above 2^53 ns (once per
file). The only other frame differences: test_CanErrorFrame.blf, 2 error frames (type 2, no identifier or length code)
from ours, none from python-can, which does not read type 2; and the type 73 and 104 error frames, as in the first
table.

<details><summary>The 109 files, with sha256 and frame counts</summary>

| File | sha256 | python-can | ours |
|---|---|---|---|
| test_A429BusStatistic.blf | `1807207007b0b109a8d766023ddb0951d04d0884abc37d9a08066e0caac1d12e` | 0 | 0 |
| test_A429Error.blf | `b6bf60bf0feebfef43698956380210ae6065b40692f96ee513f37f36b7447f0e` | 0 | 0 |
| test_A429Message.blf | `26c888141c654ff75be9f530f9d2dc7d814afb137c3fbe4b008fdca4f3d5dc0d` | 0 | 0 |
| test_A429Status.blf | `09e47ab1f4ae143190fc0dec30dac4d51287f5d6fa900b600b2242ffe2a01f23` | 0 | 0 |
| test_AfdxBusStatistic.blf | `2f906a9432209ee01ebadf71d8b4c61b93ce4facf3258b7aac423d8dab61518b` | 0 | 0 |
| test_AfdxErrorEvent.blf | `98dc9f126dcb2d4450ad51022f85eb0030ced6169b5fd0524a11aedc19cf43c1` | 0 | 0 |
| test_AfdxFrame.blf | `4a40b6cdfd732c6303c0c5421f8daed5e38230d8ad994449e9fae9e101293e74` | 0 | 0 |
| test_AfdxStatistic.blf | `3c15119483186b69995ec005c9b5fb50fb406b5e237172304d746811ff834af1` | 0 | 0 |
| test_AfdxStatus.blf | `ffbdcc92aef4dfb35ef4de56b4e832dee0945870badf927acf08b78363f7659f` | 0 | 0 |
| test_AppText.blf | `b2a439f7745771fc5c8be838a849d939b51eff9fe4898b382699c98cff146a79` | 0 | 0 |
| test_AppTrigger.blf | `99cc630d560818b34abab3000a2e98a75713cf058b610f9d79982221824a767a` | 0 | 0 |
| test_CanDriverError.blf | `988e9abb3d18061d663d34f65a7bf8ad3f03f81a2fbf6701cd7c614b4fae6aae` | 0 | 0 |
| test_CanDriverErrorExt.blf | `7c3c1b51143d9d76bcd18a22d18898bb5057415e16bd092a72ce70e3df0aa476` | 0 | 0 |
| test_CanDriverHwSync.blf | `3e035a85b255bc63fccac40078ae1ce7d2ed755a2ca434e31b52b1017a4debfa` | 0 | 0 |
| test_CanDriverStatistic.blf | `34c2a7357091aec96c9cf0f50e87efb9d3f715bcb44f41b188430d4e469352f7` | 0 | 0 |
| test_CanErrorFrame.blf | `e3eb3c7eb548f91fe79a45a72572a6f3da5b363dec4d99349cf6ba4a7e70a469` | 0 | 2 |
| test_CanErrorFrameExt.blf | `d45c5f0debd642b2354a2ab0f0e837d1240b2fe7557906a6cfc915a5a0c4f4f8` | 2 | 2 |
| test_CanFdErrorFrame64.blf | `96b5a6b6a56ef927a51f87c1ccda10c6f858ba7b7587a9ed339bac24044e08da` | 2 | 2 |
| test_CanFdMessage.blf | `5ee6a21f3eba6f82aad0b9964a1e75e30cc38edc1b65e53f98617e7529bb1e13` | 2 | 0 |
| test_CanFdMessage64.blf | `e4362912625b1cc4152ac57fefa3d24eac8e9de117096662d6840cb3d88b107d` | 2 | 0 |
| test_CanMessage.blf | `c04d0cb0ed2a34668e643687d9e815e0d5e395746702d2e0b82e286ca6529415` | 2 | 0 |
| test_CanMessage2.blf | `ef135387f6f5b4bc13c1de2336468cc83f1c346b8d296d2d3b5c82fa4890354a` | 2 | 0 |
| test_CanOverloadFrame.blf | `a45799a45602bf3974ed70993ae359c6fa6888dd96d1314309a8fb1263f2e2d9` | 0 | 0 |
| test_DiagRequestInterpretation.blf | `f7cfcf162ac7186a4f88dd1be7339b841579e96a285c35fd155d980dc9624316` | 0 | 0 |
| test_DriverOverrun.blf | `d6d3b667181f3e9e2e8c0254c0d1c5b3512a1a12de1a1ae110159527251e685a` | 0 | 0 |
| test_EnvironmentVariable.blf | `3e77654d8ad1ec012a67800495ac816abb7f6ccaf7fedbd94b17e21b3afd4267` | 0 | 0 |
| test_EthernetErrorEx.blf | `cc8f445852b5ec0dfa2f37c7dc60942c704f006cc4fb343c34b7bfab5d9dd3b4` | 0 | 0 |
| test_EthernetErrorForwarded.blf | `2394b40fb55d06f1da22081bbd1329c227e63135b417c7dfa1f16921ada9394c` | 0 | 0 |
| test_EthernetFrame.blf | `98b6f82e52edb6e95eec46d5aa498b1c14d1d8a969008d23a6eff6cc285267a9` | 0 | 0 |
| test_EthernetFrameEx.blf | `300e0aa4324bae088fe790c299c6883de3d99c28243d67a58459742fe5572108` | 0 | 0 |
| test_EthernetFrameForwarded.blf | `bddc6519fb707a4e10a7dfbe8f21f93e1d576291632f0cb5925e66bec3e82b75` | 0 | 0 |
| test_EthernetRxError.blf | `be07a89db4942cb32356d3d497ae30d507f6604b2c50c8af0fd718e63a2b2b82` | 0 | 0 |
| test_EthernetStatistic.blf | `2fc6bcaa33439d6a7fc9e49b3001cb575873ff05629b3376585dd99fad2a1ab8` | 0 | 0 |
| test_EthernetStatus.blf | `b5aae8c0cb775d33f45c90836901c3a7579a773e18777f2267e915d6bc7dacfe` | 0 | 0 |
| test_EventComment.blf | `954b22abd6356f6f23db715c7a87ec10edcb088f3ed641e15f59cb2253e42859` | 0 | 0 |
| test_FlexRayData.blf | `c57a4d22457516a83623d31ec6f44722932a6576fc776523df813e7b9e982249` | 0 | 0 |
| test_FlexRayStatusEvent.blf | `aee485a99b1a6dba16f88f51bd54373ca68120dec04409f9e020112d30218f2b` | 0 | 0 |
| test_FlexRaySync.blf | `295907d6de60fc2bf75d03b1a369009e68d06f3c29351a03bd4ea7c8354d7d04` | 0 | 0 |
| test_FlexRayV6Message.blf | `7f561f9a249188a8898a615082d564dc5c50d09162ef36280e923fb8856472ee` | 0 | 0 |
| test_FlexRayV6StartCycleEvent.blf | `488b7c27769a61b1abb8e32e070bee0306356524b3f1f66b926d959e4804fed8` | 0 | 0 |
| test_FlexRayVFrError.blf | `717dac6199ead17c99cc706decad6df25c6b650a86e5a2a3884980d37faec67c` | 0 | 0 |
| test_FlexRayVFrReceiveMsg.blf | `a7dc13b5ca3248b30c99a5aceecd9bed3b849e261fcdd663b525f8dc1ad03be7` | 0 | 0 |
| test_FlexRayVFrReceiveMsgEx.blf | `95f2dc626952987a00da462242d6e1e6bbf61803074fcd8aadf2dbca4dab5977` | 0 | 0 |
| test_FlexRayVFrStartCycle.blf | `2e3f1dbf47691d40f64caf3f34224f1356f52b70bbb410e1e74f6acfdf9920ed` | 0 | 0 |
| test_FlexRayVFrStatus.blf | `634cc81da9441864b28d0244e9cfdcba8ea43dfeb2c4276d84732cd6ad9f5742` | 0 | 0 |
| test_GlobalMarker.blf | `bb18f9eb20d9482359c53d305ac385bb76a409bc99d8c7521af232f37efbe633` | 0 | 0 |
| test_GpsEvent.blf | `007eb96555dab2ae78ccec8a904add01bd15321833481af2d71f2b311a7fbb5b` | 0 | 0 |
| test_J1708Message.blf | `96b66b1342cde374c5dff9387fc15e8d032a45c5f93b80d3d18124e48f8aa40a` | 0 | 0 |
| test_KLineStatusEvent.blf | `94b09f6fd4d0b9abba0660b93ce91b71df6e125623b62aaed61dd9d0148bef10` | 0 | 0 |
| test_LinBaudrateEvent.blf | `67acd7c0f793403f95c9bcad17dace4d125e45ae0eb1d8b7847afd706cbf462d` | 0 | 0 |
| test_LinChecksumInfo.blf | `21d55e112ff8dba70e2291e9a7f1c37335879ba8af2159af93d31b24033eb290` | 0 | 0 |
| test_LinCrcError.blf | `49d7d13b5b4ee4d0980b290514f63ba1c22612ffa65c31d3c1f3a1c3edb7a582` | 0 | 0 |
| test_LinCrcError2.blf | `aa28c84f84f1c0d7ecbef3a510b29571a94de0493dd24bf0a5554a1160ba0dee` | 0 | 0 |
| test_LinDisturbanceEvent.blf | `023cb418baaf7f86bccedf3fa9cf26b8911792783bdcaa91ae6fdf7ae1d89fc7` | 0 | 0 |
| test_LinDlcInfo.blf | `ee93aafa8f12187b663461dd79f274728ea6a0e026ea46e8c179bce1754ca968` | 0 | 0 |
| test_LinLongDomSignalEvent.blf | `7c6d3becdac98f284eadd74508c48d30faa775775e3b7b397bf70c3e7f7f42d2` | 0 | 0 |
| test_LinLongDomSignalEvent2.blf | `7c3d8530d6f6888c029a2bf3505ca199367f02ea852adb0f1f5527c64f8ab012` | 0 | 0 |
| test_LinMessage.blf | `12a3dc85f78f0f1dcecab4da26bbecb608049e84c399556a0c2830c39d6f7177` | 0 | 0 |
| test_LinMessage2.blf | `92b9375500eb1df808d9d22eca10615ab49160e377a73220af17a37e67daa47e` | 0 | 0 |
| test_LinReceiveError.blf | `ba4bdb96d88f6c0477d0baa16c471685dc863756e634eb93c26b4c83e6edec89` | 0 | 0 |
| test_LinReceiveError2.blf | `194a4224d96a0284cf35b130bf028c9490bd227fd6119e5feedb5f6611400140` | 0 | 0 |
| test_LinSchedulerModeChange.blf | `d2389afbfe72229f6b411b2be77b23eb12e59dbc99738b7ff14598888c6a16d9` | 0 | 0 |
| test_LinSendError.blf | `846cd7ff538515a852bea2dee94d08a152d5e20e9fdac33a65824048ae54b61b` | 0 | 0 |
| test_LinSendError2.blf | `8116dc128cffb126cc2f22f392687dfd18593faad383f96606b79fde798b71b5` | 0 | 0 |
| test_LinShortOrSlowResponse.blf | `dceedbf33c14880029dc744b87e78971ac154b898739f501f42b7aea38a176c3` | 0 | 0 |
| test_LinShortOrSlowResponse2.blf | `ac496f54b22a33ccacd316990df5ca11e6b72e53c454dbbdee583006c56f53b1` | 0 | 0 |
| test_LinSlaveTimeout.blf | `466ec8220f0aa13e3e6cfb81c79dfb31e7730f8e5a57159dd443fb4ec87c46b2` | 0 | 0 |
| test_LinSleepModeEvent.blf | `d27cb38de9d3654cedab64e21d5f4a2017637f05c1bde42fcb1ec7c1539ea54c` | 0 | 0 |
| test_LinSpikeEvent.blf | `b4ba1eeafa0bed21e4f6e89bfe58d18661e1e63240ce239debf5ea700eec6fd5` | 0 | 0 |
| test_LinSpikeEvent2.blf | `a53866454a5baf78590c5428234f28ef350839b0f8334b68731fde2d12b53236` | 0 | 0 |
| test_LinStatisticEvent.blf | `a89fcae380783c4620beef9c25f8c8c135451623d2af052bc9f25aaaba58dd3c` | 0 | 0 |
| test_LinSyncError.blf | `636a4599f44c66532db712f92ebb407e9626ea32c11a6e57491bf1c1adfda534` | 0 | 0 |
| test_LinSyncError2.blf | `bd3e493bdd510663603d3fbb51e407ae086df6af9acdeac641490196e829293a` | 0 | 0 |
| test_LinUnexpectedWakeup.blf | `a7a426ab9fe6fbcb76ff3856e1835e6420bf2670f93d7cceb0aa0ae32ff8950b` | 0 | 0 |
| test_LinWakeupEvent.blf | `d58b9a793c910af449c6d799ea68f93935833c6b2eaa60f86174e8ab9519a811` | 0 | 0 |
| test_LinWakeupEvent2.blf | `bff3c403c804ebcf974f4b18eb9a88d6a0fda85be5be8918558892b8c59046f2` | 0 | 0 |
| test_Most150AllocTab.blf | `4d6b54c4c80863f557c49bd1b809b3819735e0c3b3a759a2276f373a7485462b` | 0 | 0 |
| test_Most150Message.blf | `bcb1c82192e8ca003347c89bd4a87fcbc5b583968fbf5e3779c07dfcaac400e6` | 0 | 0 |
| test_Most150MessageFragment.blf | `1c0260682b44bd0e914a5142f417a8723b51ab3ce991d3fc2c9a862b3f83191a` | 0 | 0 |
| test_Most150Pkt.blf | `7f1f0e84d7e3c59752af04fb8928cedef57a2d56d0f52ebf7308f15e99a783d8` | 0 | 0 |
| test_Most150PktFragment.blf | `f1a5ae8b93ea7db8946705286961a47e125ad15434f3d40ff5d1d3cd9db96a77` | 0 | 0 |
| test_Most50Message.blf | `a7b463c7e38c3780218602e3fe9b24d98227fa57e82243ba825ee11adb01295a` | 0 | 0 |
| test_Most50Pkt.blf | `7239d10be2ebd6d2c98f92c93addea79e7c044c3b24ef53eaea5bd5efc7aee3a` | 0 | 0 |
| test_MostAllocTab.blf | `7e6f5bd4bd26fac4836eec5a72de610efc701a9b05379c7250ea2b5e1123fc97` | 0 | 0 |
| test_MostCtrl.blf | `ce438c991c00fdc9abf6a8c6a6c517e50cc55acae33f4b4a345388c1601cfdee` | 0 | 0 |
| test_MostDataLost.blf | `f87cd9e0e82be92dae53399a942c74720250655269aa64ad33e6ab19690a5827` | 0 | 0 |
| test_MostEcl.blf | `aa9041f605ff2254f6fba276e33f14590ebb999829595e62e580ce42eda9a214` | 0 | 0 |
| test_MostEthernetPkt.blf | `1741a05814322ecffcffb58b042d596e37b41255e86a7138cc4c163e05bdd8de` | 0 | 0 |
| test_MostEthernetPktFragment.blf | `4c0e2056e358276ef94908e26f74afd0a75743148627697141b35804b3c81f3f` | 0 | 0 |
| test_MostGenReg.blf | `9356f8ad25ea0591da5a4413b3d8f19a437114955315096b9e97a56e1423b0f6` | 0 | 0 |
| test_MostHwMode.blf | `e67bd615373348d56a4e2f2f1bac611fbf9e05c1dcf6c61609b45e5e78c88ac7` | 0 | 0 |
| test_MostLightLock.blf | `ac7bcfe12e69206b978ef4dac302bb2de35ffef8c8c1afbce45c9a63a8083e71` | 0 | 0 |
| test_MostNetState.blf | `3d73f73119770f609d02ec63b44244f0ae71ece47d69a20c3a9a897cd188d619` | 0 | 0 |
| test_MostPkt.blf | `cabdc49683d49680f32229d4276cc32460bf06ebc91fe6608b79adf29b0e6520` | 0 | 0 |
| test_MostPkt2.blf | `c4f36266425197af63cf5f607d68ae7a7edfcb2095be29043ff6a00e73e29348` | 0 | 0 |
| test_MostReg.blf | `97cfb7dae49b33b200917f1181ae51525bcbeae6d859d2a9417bd5326c9087fe` | 0 | 0 |
| test_MostSpy.blf | `1613fba276b911d0f2ba00ad4c007897243d2c839dff5ddd6aef6e4f1c1bb380` | 0 | 0 |
| test_MostStatistic.blf | `2de7812b5aef69ae8fc9d8ab5a36de17eafdf0fb6308061c15bbc56513e96805` | 0 | 0 |
| test_MostStatisticEx.blf | `08f8a860eecaffdf2898f8b7004bf395fd24434fd247577903573ab23d14b31d` | 0 | 0 |
| test_MostStress.blf | `c6301d42e429f12fc8c97467bac44df8a6884ebee6bdaec2ae3fc9cece18bc35` | 0 | 0 |
| test_MostSystemEvent.blf | `5d90d4105fac9f5d0708e340206cfedb3c29480179294fe28e4cd5460e8492f1` | 0 | 0 |
| test_MostTrigger.blf | `421f1e53cf90a8012c83c8f1408b267bd284b1139a5dc7d329f56e63553cd7ad` | 0 | 0 |
| test_MostTxLight.blf | `115e77ccdeb54fcbf24ea7f652774959d4a541b02ae5a8952c8fb0d2c80ef7a6` | 0 | 0 |
| test_RealtimeClock.blf | `007e6f951d2a65b5eecc36a562bec0f7c028a72ba3bfc152e7a5f97e6b768d64` | 0 | 0 |
| test_SerialEvent.blf | `2787fd4dd98e62330622553f75f66e28311eb8e583232d56b05a798cfc5e55f8` | 0 | 0 |
| test_SystemVariable.blf | `07e448ef86a9c10442e109dcd699a891e37d9edcac15e97ae81107cdc7c5d5f1` | 0 | 0 |
| test_TestStructure.blf | `246ea83993c7486de4ac8ac31bf5c2e8d92c26366e1b9327a66b6a157e41325c` | 0 | 0 |
| test_WlanFrame.blf | `aa444736eb9357ad5665ca166b666ccd70b72f0be4ce5233f6b5cd5a5e43e9ae` | 0 | 0 |
| test_WlanStatistic.blf | `667abdfeb7b3a8dc5cc7c331d9de6e7756c9bb6c63175ce7faaceca1380c8b02` | 0 | 0 |

</details>

All 61 files written by Vector's converter for vector_blf's unit tests (commit 3512fc2,
tests/unittests/events_from_converter; real values, not fillers), added after the independent check: read with no
exception; every object read or counted. Where vector_blf's tests give expected values, ours match:
- test_CanMessage.blf: 2 frames, id 0x54C5638 (29-bit) channel 1 Tx at 4,876,870,000 ns, and id 0xC8 (29-bit) channel
  2 Rx with data 09 08 07 06 05 04 03 02; python-can the same.
- test_CanErrorFrameExt.blf (type 73): channel 1, length 6, flags 1 ("SJA 1000 ECC is valid"), ecc 0xa2, position 0,
  dlc byte 0, frame length 0, id 0xffffffff, ext flags 0x20a2 (test_CanErrorFrameExt.cpp:114-123), all in the
  error's details; the frame shows no identifier. python-can gives identifier 0x1FFFFFFF, 29-bit: an identifier that
  was never on the bus.
- test_EventComment.blf: "testComment" (the text field holds 261 bytes: the text, then zero bytes and leftovers;
  test_EventComment.cpp:100-102 cuts it at the first zero byte, "Vector bug").
- test_GlobalMarker.blf: "Marker Group", "[1]", "description" (test_GlobalMarker.cpp:115-123). The object states size
  571 but its three texts need 24 bytes more (test_GlobalMarker.cpp:99, "Vector bug"); ours read the texts to the
  object's end (all three end before it), report "BLF text shorter than stated" once, and the 27 bytes after the object
  as "BLF unreadable bytes". python-can stops with "Could not find next object".
- test_CanErrorFrame.blf (type 2): 1 error frame, channel 1, no identifier; python-can none (does not read type 2).
  test_CanDriverStatistic.blf and test_CanDriverError.blf: values as vector_blf's tests expect (checked by the
  independent check).
- test_CanErrorExt.blf (type 73, flags 0xc7, id 0xff, dlc byte 15, data aa x 8): no expected values in vector_blf's
  tests; ours as above for type 73, python-can gives identifier 0xFF, length 15 and the 8 bytes.
- Every other file holds only object types the reader does not read (MOST, LIN, FlexRay, Ethernet, AFDX and others),
  each counted by type; in 67 MOST objects the stated header size is 40 with header version 1, the evidence for the
  reader's rule that fields start at the stated header size (fmt-blf.ts header comment).

<details><summary>The 61 converter-written files, with sha256 and frame counts</summary>

| File | sha256 | python-can | ours |
|---|---|---|---|
| test_AfdxFrame.blf | `2aed866d91004d2ccd9810e7d44db40c4278afcf6e0233221ef553e20e09b1fa` | 0 | 0 |
| test_AfdxStatistic.blf | `129e54868a8b00b4677196e6b9690e8f7cd92132213dfa3f193160c06a00defa` | 0 | 0 |
| test_CanDriverError.blf | `66b0cae957e4a9616e543d52fff76b1fa46b56085ec33e75b955c740f0351d25` | 0 | 0 |
| test_CanDriverStatistic.blf | `9ad5d4e5f466cda133a0491576280f4da228d0a80f455605dc38c56025611eed` | 0 | 0 |
| test_CanErrorExt.blf | `37af5a94e1d49ecda7b7300c78f8d7627ed510149e4dc93f0af05d978ef4ce8a` | 1 | 1 |
| test_CanErrorFrame.blf | `cfb6d3d906844df8d2c3f0d016234d0aecdbb56500bafb3a805dc791c9bf5ef8` | 0 | 1 |
| test_CanErrorFrameExt.blf | `46286e0d932c57599ac463a5f1c8c17ab66ccde7181c9a9f0a3b06504275fbe5` | 1 | 1 |
| test_CanMessage.blf | `31c139256e649aa5155e6b9aa3636876d852421e885ca10402c2ab8357602f57` | 2 | 2 |
| test_EnvironmentVariable.blf | `c635f7d44adc206608b4a681c9256bf1f934e86d6e547b6b45e64cec3f2edfec` | 0 | 0 |
| test_EthernetFrame.blf | `322d7cf062902e100fd4c51920422ed6a6df97f2ed46169454106becffa4505a` | 0 | 0 |
| test_EventComment.blf | `ca62f798445b40ba1182e4139ff0c6683bf902baf2361d246da8e8c5bf65c451` | 0 | 0 |
| test_FlexRayVFrReceiveMsgEx.blf | `a2435791be7105a1fdc58a00d1ebb08bebf3bc8de0a6239166fc642b39065056` | 0 | 0 |
| test_FlexRayVFrStartCycle.blf | `952afef8e87511c13b966b704d3e54d8c367ea6932e74c74d9f1aa8526801dbd` | 0 | 0 |
| test_GlobalMarker.blf | `98c051da56d2202b5ee1eb9f7b03a11cbfc584a0f55576ef611438a27bd9b228` | error ("Could not find next object") | 0 (1 marker) |
| test_GpsEvent.blf | `06349c80fa6e6b0a467896b7232b93bc7cbafe952407c174d30d7d19a1521e2f` | 0 | 0 |
| test_LinBaudrateEvent.blf | `c85baa07f6339bd194baa04d9a78909264a16542b4e6b29524dfc1c57b66d2eb` | 0 | 0 |
| test_LinChecksumInfo.blf | `48a31db9d946c48b48089bf95b6fe8c1cfeb9b4df33bdfc2acfcb8784b710a96` | 0 | 0 |
| test_LinCrcErro2.blf | `76d2cbc41f1c77aaf81d7c33a0d3d5ccdf8a4240cd8e6aaa4b993d7bdb575742` | 0 | 0 |
| test_LinDisturbanceEvent.blf | `35cc9146b643e522abdaaf4aecdb3e65d35f057ad2d68c766df8172e189ac318` | 0 | 0 |
| test_LinDlcInfo.blf | `60ba58159877c46ea9e1c14ddf4a82f8c81a833884c6e747eb0895b3716fae5c` | 0 | 0 |
| test_LinLongDomSignalEvent2.blf | `eb5f3bbb6ef15d4ea78623f6c309a25d149483d840700baf0f27609544dcdb33` | 0 | 0 |
| test_LinMessage2.blf | `d795f59c0e00426c760af7914b1d012c1c2a151c7f00d584404d93310aa735d8` | 0 | 0 |
| test_LinReceiveError2.blf | `e6f4574542d88a0408ff5a3ebf8f3b5066b5c67b41481b5bd9cfd637ffc1abb0` | 0 | 0 |
| test_LinSchedulerModeChange.blf | `a4e14dea5f9cce3a02f5156d46732d9d32af759dd8913d46318a64fea04c678e` | 0 | 0 |
| test_LinSendError2.blf | `94ceca38a8eef4793ae6393b050e2bfa2e2ac4c3fb8e22649bdd6d2888f087db` | 0 | 0 |
| test_LinShortOrSlowResponse.blf | `49c7784ea4c13bed7e57dbab431790b421f1217f9df14671d6069ff99e935c0c` | 0 | 0 |
| test_LinSlaveTimeout.blf | `27ee515d8ec50edc9c3b647986245538c619488362d10390b000edd017ece5ff` | 0 | 0 |
| test_LinSleepModeEvent.blf | `26316855f9b00f568fb8cbff179ec80f6534e3092e346fab461d6a2dc6b9b217` | 0 | 0 |
| test_LinSpikeEvent2.blf | `ef15d7fe762876252fc735a00ba4ea3a19b4ff0ddffceda977783c1b52cf837d` | 0 | 0 |
| test_LinStatisticEvent.blf | `d54671ee7aa0c35ed38dc2acf9d207818342901fa41f6fb99873d417b48ae86a` | 0 | 0 |
| test_LinSyncError2.blf | `9f144a94f9d2ad19e7872b245cd1319b5d9cdeb2032939f1f5a39f1a360f045e` | 0 | 0 |
| test_LinUnexpectedWakeup.blf | `c34f2a54ec1d7e9c75c40f24af7d0ce4f26a5177c0c69de35e4ad937a09d9d1f` | 0 | 0 |
| test_LinWakeupEvent2.blf | `ba37991664615901f75f6d3725e50c8c831ebb5bee613f6dd4c293761002a3ea` | 0 | 0 |
| test_Most150AllocTab.blf | `059cc80e2d5d2c080c133cebe795b89eae97775434e211400d0b877eb73b46f5` | 0 | 0 |
| test_Most150Message.blf | `2f7c09ef4d73ee56a557ff16d62d6f89260680552d0e8a44638228fac53662bb` | 0 | 0 |
| test_Most150MessageFragment.blf | `03a485116b218fbaf10096f8e3aa458c9781312c7220b5014aa84da6ce23d81e` | 0 | 0 |
| test_Most150Pkt.blf | `6ed0a75f494677080d5f341c2e4439620da0f10cc7ebb73e8119cb64fbf4fbd0` | 0 | 0 |
| test_Most150PktFragment.blf | `b3a0da5fcd3b06483dba816ba37486c315625789dfb84a93233d0a23804393da` | 0 | 0 |
| test_Most50Message.blf | `70760098f052e9d93a7e48ec16b0031b727d057501d6792fb3bbc1ae4efd7afa` | 0 | 0 |
| test_Most50Pkt.blf | `e8cc3a3a29938f7c1133d18140a3f3242a943ba6316695b9cb6d7d176f274e17` | 0 | 0 |
| test_MostAllocTab.blf | `70f6db10629baa55dfd0108eb5a4312f91da9e101151bd3335d6764664cd0efd` | 0 | 0 |
| test_MostCtrl.blf | `32f1074cba23ca0dd65d758665cf373fadce7d43b0a4184ea9e4f522f0b4adc6` | 0 | 0 |
| test_MostDataLost.blf | `9a80d8ddefcd49cad44ba11d9181221ce138b593102318c6fdb374127378df49` | 0 | 0 |
| test_MostEcl.blf | `9f769d232853c9983fd9e70b3c458300537a1e79cc174e1fc177600f6ecc3fad` | 0 | 0 |
| test_MostEthernetPkt.blf | `676d55f2bec900bcbf457d7dcb3ed76c04870ec49815fa18c2d14704e585682e` | 0 | 0 |
| test_MostEthernetPktFragment.blf | `26dc7c203c485f1bdd9513d842fcf33df2dfc59871a45118bf7864ef1aafb9c1` | 0 | 0 |
| test_MostGenReg.blf | `3f12d6d5c460dd797ca8d0bf17d16c46680e1527eded24fb3b9add8ad8c954f5` | 0 | 0 |
| test_MostHwMode.blf | `e0debeebbfcbca1d54129d8cbbf82c1417ac5abbc87c3fe8e472009ed08c792a` | 0 | 0 |
| test_MostLightLock.blf | `eaea345571fdf6c45652166f6b9ce7ab036f8dd89284adf70ce69186dde3d2a6` | 0 | 0 |
| test_MostNetState.blf | `0fcad06e05a0cd246515f2c143b7b96f946aa598e0d0842149c2539a4d5f4ee4` | 0 | 0 |
| test_MostPkt2.blf | `c5063269c9d1bc35a34c01fa7f89363f6dba605c89bf21bd92a80b0fbd771019` | 0 | 0 |
| test_MostReg.blf | `4887a11b1dde8d65dea1a74531abc43637415e5e77ae586929f683bb91a7d19f` | 0 | 0 |
| test_MostSpy.blf | `4d36ad905dad54adc5107dc87cade60346f1511e139c9e80d4ec3cad04f5c4d5` | 0 | 0 |
| test_MostStatistic.blf | `96d0d59c04674c605c61af603cce100317b76c176a1a01adfb83736052aec1dc` | 0 | 0 |
| test_MostStatisticEx.blf | `d51efb5815c303bac03b4a9331e23aee07ae6773f2bb4c0d9f175b15c27b955b` | 0 | 0 |
| test_MostStress.blf | `100d207af69b203e0d12365c35c62a3379c3e8de1095fc38f45fa290a7afc2b3` | 0 | 0 |
| test_MostSystemEvent.blf | `ecf9329d08048ff34b9569fa1648ef0fc4c82647df77a5ddffdd448f3348dd76` | 0 | 0 |
| test_MostTrigger.blf | `61cbd4077cf5747731665434dad508f93e796ce2346559feb5d3a44c537cdaa9` | 0 | 0 |
| test_MostTxLight.blf | `fa98a9b13863656c4c9fdb719b67394929d1c5ce7a75a5db9d0e05c0380b6d22` | 0 | 0 |
| test_SerialEvent.blf | `1ee1d6b0f0de083a91e9278c8bee7fdf2c97aedea1435b8b8b69b8e0acf73b25` | 0 | 0 |
| test_SystemVariable.blf | `d7497c98abfe6cdb7ced5ef3d79410973f3ed5dd9ea605d885b2613b2e9b1869` | 0 | 0 |

</details>

The 5 damaged files in vector_blf's tests/unittests/errors (commit 3512fc2): each problem reported once, never an
exception. FileWithTruncatedCompressedLogContainer.blf (sha256 `701f6630b165840c3b3b94c3a7364d58eba10de133260c6a84654f7006aa6d2b`):
1 frame (as python-can), then one "BLF file cut short" naming the container and the object cut short (before the fixes:
two entries for the one cut). FileWithTruncatedUncompressedLogContainer.blf (`cb691f09f1d147627943229847a314a26299e3ad24e4cd2c4b648c2f9d090df0`):
the same, one entry. FileWithTruncatedCanMessage.blf (`3a1da8f304a08112c777e4a5f69291e972fcd682e52b4dd056989ff3bcef212e`)
and FileWithUnknownObjectType.blf (`fc320bd3238ec2ff2ad4a3f3e2b2c693d6907436d8ad6f8919cd4aca78d4f5ad`): their one
complete CAN message has the filler length code 0x33, so ours skip it (python-can gives 1 frame); the cut object and
type 160 are counted. FileWithoutLogContainers.blf (`0d742953db6829c4ff87b0d5c07e89b3af8171e2d57029c0f81d9457cfeb65f9`):
2 objects outside a container, counted; python-can 0 frames.

The independent check's own parser (written from vector_blf's struct layouts, /tmp/check/fable-blf/indep.py, adjusted
for the new type 73 and 104 rules) agrees with ours on all 37 frames of these 182 files, apart from the rounding of the
filler time stamps, and every object is a frame, an event or a counted entry (the marker file also has its 27
unreadable bytes).

Larger files written by python-can's BLFWriter (seeded random: classic 0 to 8 bytes, remote, error and CAN FD frames
of every length with BRS and ESI, 4 channels, Rx and Tx, 11- and 29-bit identifiers, a global marker every 1000
frames; types 1, 73, 100 and 96 with header version 1 and 1 ns time stamps). The small files were also read in
333-byte and 65,536-byte pieces with identical results. Re-run after the independent check's fixes (pieces of 333
bytes, and of 1,000 and 1,048,576 bytes for the last four rows), with 3 more files from the independent check's
gen.py (30,000 frames each, 3% error frames, 6 channels): the only differences are the error frames, which
python-can writes as type 73 with its flags 0 ("no information valid") and an identifier, length code and data;
ours show them with no identifier or length code (the rule for type 73 above). No container check reported anything:
stated unpacked sizes and zlib check values match in every python-can-written file.

| File | sha256 | Settings | python-can | ours | Differences |
|---|---|---|---|---|---|
| synth_plain.blf | `305dae6c901cdb40b4ebfdd28d9fceba1e43a8605a83bbe91da2b0c2f25ce03b` | no compression | 5000 | 5000 | 147 error frames (type 73 rule) |
| synth_small_containers.blf | `e6ea6c244713056189126a8b109fd1be8047a36bccecd2e7100b294520853602` | 1000-byte containers: most objects span two | 3000 | 3000 | 78 error frames (type 73 rule) |
| synth_zlib.blf | `ab60fad54c988f15b311ac0a9532b6136104383c1a601057a7943506fa26e3c0` | zlib, 128 kB containers | 5000 | 5000 | 167 error frames (type 73 rule) |
| big.blf | `31b98cb8c6f03c8926252c486acca15b5c2ab646599615c4a0b8ad6662bb7f1c` | zlib, 400,000 frames, 10.1 MB | 400000 | 400000 | 11,968 error frames (type 73 rule) (read in about 0.45 s in Node 22, 1 MB pieces) |
| gen/plain.blf (independent check) | `c652189f8572717c5fc92ba6adf50f2e304085d18e7be6ad839e5f8cb3b8576b` | compression level 0 | 30000 | 30000 | 898 error frames (type 73 rule) |
| gen/small.blf (independent check) | `4e62d70178f6333e06510e36d96c6fd5a48ba3cec950038fdf9fe409ce17113d` | 1000-byte containers | 30000 | 30000 | 898 error frames (type 73 rule) |
| gen/z.blf (independent check) | `270ce14adb36f3aa5829ff467a12f8b455f89d9d778857754381b3829a632933` | zlib | 30000 | 30000 | 898 error frames (type 73 rule) |

Damaged files and pieces (re-run after the fixes, scripts in /tmp/check/blf-fix/): 6,000 randomly damaged copies of
the 7 python-can samples and 8 vector_blf and generated files (/tmp/check/fable-blf/fuzz.ts, with length code -1
allowed): no exception, and the same output whole and in random pieces every time (before the fixes: 270 of 6,400
differed, all with a damaged zlib container). A zlib container stating 256 MiB unpacked from 256 kB: peak process
memory about 150 to 180 MB, whole or in 1 MB pieces (before: above 1.6 GB for a 512 MiB one); one stating less than
it unpacks to is stopped at the stated size.

Mutation check of the tests (/tmp/check/blf-fix/mutate.py): each of 72 single changes (a wrong offset, bit, limit or
rule: the independent check's 50, adapted to the new code, and 22 for the new rules) is made to fmt-blf.ts in turn and
the tests run. Before the fixes 21 of the checker's 50 went unnoticed; after, see "Fixes" below.

Not yet checked: a BLF file from CANoe, CANalyzer or a Vector logger (none public found; the binlog- and
converter-written files are the closest); object header version 2 and 10 µs time stamps (only the tool's own test
fixtures); the BRS and ESI bits of type 104; when an identifier in a type 73 error frame is valid (no source says);
the data length of types 101 and 104 where vector_blf's reading (valid data bytes) and python-can's (up to the ext
data offset) differ: ours use the valid data bytes present in the object, as vector_blf's test of its binlog-written sample
expects (64 data bytes with ext data offset 0x50, test_CanFdMessage64.cpp:41, 52-55; that sample's frames are remote by
filler flags, so no data is shown from it), and count each file where they differ. Not yet checked against a Vector
tool.

## candump (web/fmt-candump.ts)

| File | sha256 | python-can | ours | Differences and explanation |
|---|---|---|---|---|
| gen.log (600 lines written by python-can's CanutilsLogWriter: classic 0 to 8 bytes, 8 bytes with R/T markers, remote with length, CAN FD with BRS/ESI up to 64 bytes, error frames; interfaces vcan0 and can1; 11- and 29-bit) | `1de66a75afa171187e37a82c502e071160f9ed110005ca47f99411f7b1ea5ab6` | 600 | 600 | none, apart from conventions: error frames (python-can sets the 29-bit flag from the 8-digit text; can-utils sets it only when the error flag is not set, lib.c:211-212) and channel names |

Hand-written lines (edge.log, edge2.log): `_E` after 8 bytes gives length code 14 (lib.c:307-313), python-can 8;
`R8_9` gives a remote frame with code 9, python-can 8; dotted data `11.22...` is read (lib.h allows the dots),
python-can raises ValueError; lower-case `r`, 9-digit fractions (exact ns), a CAN XL line (skipped, "CAN XL frame")
and a time stamp in date form (skipped): as can-utils describes.

Hand-written lines (edge3.log, sha256 `84806502a6b92664af619196d24ab18c05d78ebe0d9b922bc9c1c84b8be6ea16`, from a
`-tz` log): `(000.000000)` and `(001.500000000)` are read as times from the first frame, with no date (candump pads
epoch seconds to 10 digits and `-tz` seconds to 3, candump.c:234-244, 264-283); `(002.5)` is skipped and counted
(can-utils' readers accept only 6 or 9 fraction digits, canplayer.c:456-468), python-can reads 2.5 s; a `DROPCOUNT`
line (candump.c:843-845) becomes an event, python-can stops with ValueError on it (the same file without that line,
`0f913e0489cb75663d6c54449b83fee71b88d58d92c21f771f3b50080121c552`, gives python-can 4 frames, ours 3).

The frame-text parser was rewritten in this tool's own structure (one pattern per frame kind). Old and new parsers
gave the same result on 400,018 strings (random and structured, 19,002 of them valid frames), and the whole reader the
same frames and skips on gen.log, edge.log and edge2.log.

Not yet checked: a real `candump -tz` log, and candump-style lines written by programs other than candump.

## DBC parser (web/dbc.ts)

Reference: cantools 46.0.0 (`database.load_file(path, database_format='dbc', strict=False)`, default encoding cp1252),
source read at commit 0d07870c353312d8bbb9d7b0fc271c1e999ac286 (MIT). Files: every `*.dbc` / `*.DBC` in cantools'
`tests/files/dbc/` (91) and the public J1939 DBC `j1939_utf8.dbc` from ecu 0.0.8 (owner decision D4: only in this
uncommitted checking run, never saved in the repository). Third-party files are not committed (D10). Run on 2026-12-20
twice, with the default encoding on both sides (Windows-1252 / cp1252) and with `utf-8` on both sides; the scripts
(`compare.py`, `dump.ts`) were kept outside the repository.

Both runs: 92 files, 2 refused by cantools, **966 messages, 4,937 signals and 8,871 explicit attribute values compared,
0 differences**.

What is compared:
- Database: version, node names, value tables (`VAL_TABLE_`), attribute definitions (object, type, enumeration list,
  default), database attributes, database comment.
- Per message (file order; cantools drops `VECTOR__INDEPENDENT_SIG_MSG`, so ours does too in `messages`): identifier,
  extended flag, name (cantools uses `SystemMessageLongSymbol` when given; ours keeps the short name and the long one
  in `attrs`), length, senders (cantools' list = ours `sender` plus `BO_TX_BU_`), CAN FD and J1939 from `VFrameFormat`,
  cycle time, comment, every explicit attribute (enumeration index mapped to its text).
- Per signal (matched by name; cantools sorts by start bit, ours keeps file order): start bit, length, byte order,
  signedness, floating-point type, factor, offset, minimum and maximum, unit, receivers, comment, value table,
  multiplexor flag, multiplexer ids and signal (cantools' rules, dbc_loader.py:902-955, replayed on ours), every
  explicit attribute, long name.
- The comparator itself was tested by changing our output on purpose (every `m<k>` plus one, the first value-table
  entry dropped): it then reported 2,406 differences.

Representation differences that are not counted: a range written `[0|0]` is minimum and maximum None in cantools and 0
and 0 in ours; an empty unit is None in cantools and "" in ours; sender `Vector__XXX` is an empty list in cantools and ""
in ours; ours apply `BA_DEF_DEF_` defaults to attributes, so only cantools' explicit values were compared.

Files cantools refuses (nothing to compare):
- `issue_199.dbc`: cantools stops with "Standard frame id 0x10630000 is more than 11 bits in message DriverDoorStatus".
  Ours lists 11 problems "identifier out of range: message not used" and uses none of the 11 messages (until the
  independent check's fix F1 it read them all, and they could match other frames).
- `issue_199_extended.dbc`: cantools stops with "Extended frame id 0x7fffffff is more than 29 bits". Ours: the same, 11
  problems, no message used.

Not comparable with cantools (it refuses the whole file at the first statement it cannot match): recovery from broken
statements. Covered by hand-written tests in `dbc.test.ts` and a fuzz run: 3,680 random cuts and byte changes of these
92 files, 20 MB of random bytes, 500,000 stray `SG_` lines and a 2 MB unterminated string gave no exception; the slowest
was 1.7 s (the 20 MB of random bytes). Line numbers: every `BO_` and `SG_` line number reported for these 92 files
(5,975 items) points at the line that starts with that `BO_` or `SG_` and name.

Speed (Node 22.23.5, this machine): `j1939_utf8.dbc` (1,551,673 bytes, 20,110 lines; 545 messages, 3,818 signals, 10
unassigned) takes 73 to 115 ms (warm), 118 ms on the first call; cantools takes 0.69 s.

Per file (sha256; messages and signals ours / cantools; unassigned signals; the problems our parser lists, as "kind:
count"; no differences in any file):

| File | sha256 | Messages ours / cantools | Signals ours / cantools | Unassigned | Our problems |
|---|---|---|---|---|---|
| BU_BO_REL_.dbc | `366e708fbdff72b13d34f0b46ae1c401b9dedf45ea00c2882fdffec7826c9236` | 1 / 1 | 1 / 1 | 0 | not used: relation attribute: 2 |
| BU_BO_REL_Message.dbc | `926b47400bd32ff0b44035f0cc348b19fce835bb7e24e266e98563240bf3130b` | 1 / 1 | 1 / 1 | 0 | not used: relation attribute: 3 |
| BU_EV_REL_.dbc | `c5acbef42bafcffdb99efe7bbf64d30dca8fd095acc16c46833428caed98f420` | 0 / 0 | 0 / 0 | 0 | not used: environment variable: 1; not used: relation attribute: 2 |
| CamelCaseEmpty.dbc | `730e48ba2200642dcf0c3e9932710d584d15f52b61f8362569991a29d0a93bcd` | 1 / 1 | 0 / 0 | 0 | - |
| abs.dbc | `5a6be1679a9575eaa57e98369b388ae0ec8c795473407770a700efffd0ee597e` | 18 / 18 | 89 / 89 | 0 | - |
| add_two_dbc_files_1.dbc | `87d63ea1df7ef51f8363a3aea7a5585dd1a3fdead8098ce6aae4ec72c8718d38` | 2 / 2 | 0 / 0 | 0 | - |
| add_two_dbc_files_2.dbc | `8957c1de2eff78fd3cf593bc567a15d59042c5e60846e688a111317e1c9444f2` | 1 / 1 | 0 / 0 | 0 | - |
| attribute_Event.dbc | `999586cf2e447aef6b5cfb4e2dbea6279c03decabcff7bc08de9e173b857a2d5` | 1 / 1 | 1 / 1 | 0 | - |
| attributes.dbc | `658331c8dbee3d45d13b70b9abcc28003152b2e304088ce5196d7953d8fd3571` | 2 / 2 | 2 / 2 | 0 | not used: node comment: 1; not used: node attribute: 1 |
| bad_message_length.dbc | `c46fed438b4a2cf80020c6d83ab4449c3645af0c4e5d2ee83cbc11bef7db3a8d` | 1 / 1 | 1 / 1 | 0 | signal outside the message length: 1 |
| big_numbers.dbc | `9335158afda4cff0572dc5bbd1d406c57b4cf79a946a9bd20eacb28308435d8c` | 2 / 2 | 2 / 2 | 0 | not used: node comment: 1; not used: node attribute: 1 |
| bus_comment.dbc | `680c43dcae5644be89562f3be2bdfe7d030db8a753775394ddbdb5bb621efe57` | 1 / 1 | 12 / 12 | 0 | - |
| bus_comment_bare.dbc | `abb001da8be74dad9ed654c1615ffaec88b1270fb631ff60cb88ce66f22bd672` | 0 / 0 | 0 / 0 | 0 | - |
| bus_comment_bare_out.dbc | `a38b32bd90dd4a4beb10ee1f9bc506b85bbd0582c40717e6c8ae30a984a899fa` | 0 / 0 | 0 / 0 | 0 | - |
| bus_fd_baudrate.dbc | `2e1e69b9404df51885e078fd509853e4890ae363b8f3dbf15cfaae14897d509b` | 0 / 0 | 0 / 0 | 0 | - |
| bus_fd_baudrate_alias.dbc | `e4a6427edd96cf35cd20bc813d2f71fb671694fb8afa2b28be0bd8d889373568` | 0 / 0 | 0 / 0 | 0 | - |
| c_keyword_signal_names.dbc | `793abbdcb98180494ba91974083278b50b1cd6fa49374d831d6ba3c3fd152809` | 3 / 3 | 12 / 12 | 0 | - |
| choices.dbc | `30a760dcbd3ddf6b737274f4164cd702c25e4906acc3e13d80de8bbc9617c0b5` | 1 / 1 | 1 / 1 | 0 | - |
| choices_issue_with_name.dbc | `8e65f29d6b72b66bc8192fb2ced636ecddbcded304391c75a30fd34078a630a0` | 1 / 1 | 1 / 1 | 0 | - |
| comments_hex_and_motorola_converted_from_sym.dbc | `ad1f03cbd74e180f5f08774ff20f42777642eb9b4484b32e9515254bc73a40a9` | 2 / 2 | 11 / 11 | 0 | - |
| cp1252.dbc | `cdd06bd74b6e8e8d4fbff4176f0c6ed5b3242cddd77c54a2c0b890dd3216fc22` | 0 / 0 | 0 / 0 | 0 | not used: node comment: 1 |
| dump_signal_choices.dbc | `afe1c50d2f9b9c3af4a3b8c040abe3a57d8e31ee701855c690171f71438a1d55` | 1 / 1 | 2 / 2 | 0 | - |
| emc32.dbc | `2dce40bfc95a6b2d66fd96d4805b75048f6eb70ef442d93ce6b2951a35296cca` | 1 / 1 | 5 / 5 | 0 | not used: environment variable: 18 |
| empty_choice.dbc | `af7e4c15a7dd6963e0a085deb4ef77677989fc9d19855ade53908204eb7eb255` | 1 / 1 | 3 / 3 | 0 | - |
| empty_ns.dbc | `43b3393e4d9cadb6c50086fc5bb73fc3a196e94f532c3528f89e365a4c362edc` | 0 / 0 | 0 / 0 | 0 | - |
| environment_variable_data.dbc | `a74e6d235b77feaa19ff5e757d91632996b662312652948589cd08abddb8f05b` | 0 / 0 | 0 / 0 | 0 | not used: environment variable: 3 |
| environment_variable_multiple_access_nodes.dbc | `0b2c93291567580f51a0136865feb5b1417c823695d405c7a9a01f9d640625f7` | 0 / 0 | 0 / 0 | 0 | not used: environment variable: 2 |
| fd_test.dbc | `525136162176e531f0ce508038c31f81e52efdf52691fed9bfd2ec01fd80efcb` | 4 / 4 | 4 / 4 | 0 | - |
| fd_test_int.dbc | `ed62fa8736730b0b2ccc6b876fe15a4657d9e32ed82ae21e228ca23349928337` | 4 / 4 | 4 / 4 | 0 | - |
| floating_point.dbc | `b50c9bbf22bcdd899e91668007b235103fd897d844170b96e4bfcd932fda09b4` | 2 / 2 | 3 / 3 | 0 | not used: node comment: 1 |
| floating_point_use_float.dbc | `7134ba40ca1a754df22dbedf66bf4d580a8c065cbd994403d428a0d303298b3f` | 3 / 3 | 4 / 4 | 0 | not used: node comment: 1 |
| foobar.dbc | `d467486c4f745475f311e0e9ff9392ed18e7e3e961c6c26846e20f005764a4a8` | 5 / 5 | 8 / 8 | 0 | not used: node comment: 1; not used: relation attribute: 7; not used: node attribute: 2; not used: signal group: 1 |
| is_in_phys_range.dbc | `e25948936b359347747ab049269e42711418ab148950dcefd5b9f67ee3fd72e8` | 2 / 2 | 4 / 4 | 0 | - |
| issue_163_newline.dbc | `1c0143d242aa05afff65d356589e5af499194cc1ddef3e54d6af450b5cc89fa5` | 1 / 1 | 0 / 0 | 0 | - |
| issue_168.DBC | `898573ae0772d6d8f3e0667c5353fb685fd2b502a7c7754be130be2dfa80b8fd` | 5 / 5 | 8 / 8 | 0 | not used: node comment: 1; not used: relation attribute: 6; not used: node attribute: 2; not used: signal group: 1 |
| issue_184_extended_mux_cascaded.dbc | `4d753054addc9d5f52fc06af82a99bc5461eea8f35388de364557f4c2e7ae253` | 1 / 1 | 5 / 5 | 0 | - |
| issue_184_extended_mux_cascaded_dumped.dbc | `dc7b471628a5db9dfd1111ef7654bc803e0102a90f89a40178a580a4c3bcbb77` | 1 / 1 | 5 / 5 | 0 | - |
| issue_184_extended_mux_independent_multiplexors.dbc | `ba80180b5f53e7d1413661862ec3487e09787a85ce21a1e0c5e920aa07f81489` | 1 / 1 | 6 / 6 | 0 | - |
| issue_184_extended_mux_independent_multiplexors_dumped.dbc | `6357609687274ae8a5381abbff590e7c7712d99e65d085df3ae3d70059c1b5d8` | 1 / 1 | 6 / 6 | 0 | - |
| issue_184_extended_mux_multiple_values.dbc | `a7a3574958a724612bed2e67b516b4ba7c1d915fc0ba18e07ca1eb652b6d89b8` | 1 / 1 | 4 / 4 | 0 | - |
| issue_184_extended_mux_multiple_values_dumped.dbc | `d6018eb4aaab77c10dfd19a51a379f9828872f5a2d037ab79d3cb9f1b285a456` | 1 / 1 | 4 / 4 | 0 | - |
| issue_199.dbc | `12d72b38fa72c35f08a511c98d909f59146da4751fa90afdc524a17507378591` | 0 (11 not used) / refused | 0 (25 not used) / refused | 0 | identifier out of range: message not used: 11 |
| issue_199_extended.dbc | `7ed6f8192ed404ccbde18fd02a2f7258c9996d8c925a0bb8d428fb80db8ba2e1` | 0 (11 not used) / refused | 0 (25 not used) / refused | 0 | identifier out of range: message not used: 11 |
| issue_207_sig_plus.dbc | `f4d08b991eb06d2938a331a30b4bafc6a764be935be95f941eabff0f5ae9c35c` | 1 / 1 | 2 / 2 | 0 | - |
| issue_228.dbc | `bd337ae80949c814b0a265b1634eead8943d3ef75bcaac7db46a704c259a40fe` | 2 / 2 | 5 / 5 | 0 | not used: signal group: 1 |
| issue_62.dbc | `de6734c62c231b5d7e7b9dccd188f9d4849f5393010c062e119417c99b733f11` | 0 / 0 | 0 / 0 | 18 | - |
| issue_63.dbc | `9ba2375d856bf0bf5e37d45220ed73c1f92e3a3b4170745afabcee68909c0c3b` | 1 / 1 | 6 / 6 | 0 | - |
| issue_636_negative_scaling.dbc | `3a2228e566585d02285cec10231c439cc5641683f6adc5c3beca0f5e49a20128` | 1 / 1 | 1 / 1 | 0 | - |
| issue_725.dbc | `919882a3cbda26ab66d3d65fb98fbd4d87215f4913bce621b8b70d451d7e737b` | 1 / 1 | 1 / 1 | 0 | - |
| issue_784.dbc | `9146a7fcbfc17305648843667dba10bd33776ad96049b73d27662e23cfac057f` | 2 / 2 | 3 / 3 | 0 | not used: node comment: 1; not used: relation attribute: 6 |
| j1939.dbc | `c24d30144bc314ea20061fcdba8e9fc75c8be74623ee06c90cd03ae025c0a935` | 2 / 2 | 2 / 2 | 0 | not used: node attribute: 2 |
| long_names.dbc | `0129560173f14755ff428046c7c7274d1cd0d6008cc3d77029ef16ae744fd9b0` | 10 / 10 | 13 / 13 | 0 | not used: environment variable: 3; not used: signal group: 1 |
| long_names_multiple_relations.dbc | `46d2dd34ad2f5783efbee4bb66cbd6d898876a686798d073076165a313d4061e` | 8 / 8 | 13 / 13 | 0 | - |
| long_names_multiple_relations_dumped.dbc | `7a835d074f7656ad4d254503c7a2763e982d377345ee2700792c3f562f40a21d` | 8 / 8 | 13 / 13 | 0 | - |
| message-dlc-zero.dbc | `55b18ccefce084ef82e51c7e16ffc694c8a5bc6bd6f94ba8b26da1fb44052f0a` | 1 / 1 | 0 / 0 | 0 | - |
| mod_name_len_dest.dbc | `83fbacdc7f671e6efb3e027f8da323be6dfbfa501964c1e4350704cfa789bc76` | 1 / 1 | 1 / 1 | 0 | not used: node comment: 1 |
| mod_name_len_src.dbc | `360c40f615310b3af8638d87c60597a5c143640eeacff5704ee7c3d8af4d955d` | 1 / 1 | 1 / 1 | 0 | not used: node comment: 1 |
| motohawk.dbc | `e077649cd9653268f94ca088cfb17363b6732667f400c92eda6c8446c74821f1` | 1 / 1 | 3 / 3 | 0 | - |
| motohawk_fd.dbc | `aebc768a77a1b57ab5206e784f3c75ba380b11a7001b96a6277cd762ee1eb8c2` | 1 / 1 | 3 / 3 | 0 | - |
| motohawk_use_round.dbc | `7180dacc9ba2f996652d976863fd1588ae7feeaddbfd7732f324402c277f1290` | 1 / 1 | 3 / 3 | 0 | - |
| motohawk_with_comments.dbc | `b4f1f778e681d69686d779dbd109296c70a20bb0b646d2d4c5672d96d83a6663` | 1 / 1 | 3 / 3 | 0 | - |
| msxii_system_can.dbc | `ab72b73c353d1d1868a26e61ae4b827999bf3bd9928d69d13e4e0a488eb1221b` | 1 / 1 | 73 / 73 | 0 | - |
| multiple_senders.dbc | `843a898fa280cc33bcfae3e6751b5cb7e061076498a2307ff79f1fc32449f3d9` | 1 / 1 | 1 / 1 | 0 | - |
| multiplex.dbc | `2b34c7ade5bb1e0f3f4ae512d78b41a49adb23a2e9f870d3f48054865ae30293` | 1 / 1 | 12 / 12 | 0 | - |
| multiplex_2.dbc | `95f99e88fbb8693f7e78735c570a630a9ec2cd6f76efaef7ed556db698340090` | 4 / 4 | 19 / 19 | 0 | - |
| multiplex_2_dumped.dbc | `f3d92996d6d9cb24e389bf476a91b37a0dee6e8f73a39f006456edde78ed0e11` | 4 / 4 | 19 / 19 | 0 | - |
| multiplex_choices.dbc | `a5957fed9cb049f7865f7a5105b469b0a9ee7f9b3c77dd0f7a003347a6f2b683` | 3 / 3 | 29 / 29 | 0 | - |
| multiplex_choices_dumped.dbc | `4d3786e4c39d217528ab86a454c5b8c8000f8afab5863b750780d32f3f59ebb0` | 3 / 3 | 29 / 29 | 0 | - |
| multiplex_dumped.dbc | `f21945f238fe940c481a629813034225c91a9bc7810ea8ed789b0a6d3a678c3e` | 1 / 1 | 12 / 12 | 0 | - |
| no_sender.dbc | `724fa21647871581aba91f6d7d47e6faa0d10342f0bd6a6bec9da9de16d7dbea` | 1 / 1 | 1 / 1 | 0 | - |
| no_signals.dbc | `623ac5063a7bdf87ec4eefc350ed94c250c230392865128c58e07d82afc463df` | 2 / 2 | 0 / 0 | 0 | - |
| open_actuator.dbc | `4870580e5f477d30f8fe58c47c215dce2445ee6f7e517bd782386796e7f4eded` | 5 / 5 | 21 / 21 | 0 | - |
| padding_bit_order.dbc | `f9d574accc969687909a2457ebd87c5b886ac451590c3c770e6f8b4313500341` | 5 / 5 | 13 / 13 | 0 | - |
| relation_attributes.dbc | `afec1543c19bfb416cf78843bc19057be667873a61c27f58fedf995fea8899c7` | 2 / 2 | 2 / 2 | 0 | not used: node comment: 1; not used: relation attribute: 6 |
| sig_groups.dbc | `a764dff4afa62c1554edc283fc49265c1d65c91c929c2b1d07d13075b3395f39` | 4 / 4 | 10 / 10 | 0 | not used: signal group: 3 |
| sig_groups_del.dbc | `07dd3ee117637d5cd196849b77edcf9e91627cf24692f824ff303bcb54f7fa49` | 4 / 4 | 10 / 10 | 0 | - |
| sig_groups_out.dbc | `c0f718f067a23b7858d6863d940d6c7cef32075b413f93aea7508c299f45753a` | 4 / 4 | 10 / 10 | 0 | not used: signal group: 4 |
| signed.dbc | `1c274239787a2b2c14f132373a7d191a6ee31b6ca7e81a196142e544a934cb0b` | 11 / 11 | 18 / 18 | 0 | - |
| socialledge-written-by-cantools-with-default-sort-signals.dbc | `6f770028100036c855301823ef0d92f3e444cd22c6b94ecb9ca62d3515bbe71c` | 5 / 5 | 19 / 19 | 0 | not used: node comment: 3 |
| socialledge-written-by-cantools-with-sort-signals-by-name.dbc | `2ce4b00d9d182930cf579fadca0cd4d4b7de1186af3a67604629785736ad9927` | 5 / 5 | 19 / 19 | 0 | not used: node comment: 3 |
| socialledge-written-by-cantools.dbc | `2ea2a562060d3f62651c2f3186b2fa72aeb15e8ec50b04efe59e925716fc4895` | 5 / 5 | 19 / 19 | 0 | not used: node comment: 3 |
| socialledge.dbc | `e3769d6b84eb3df186492690f26da314f233b6ea474a7f1a1edd960d7f27bff4` | 5 / 5 | 19 / 19 | 0 | not used: node comment: 3 |
| string_attribute_escaping.dbc | `4eea3f00ae4d740744e3057f5ed6c5d13951421d00e11ef4103d3f28b9c4d5b4` | 1 / 1 | 1 / 1 | 0 | not used: environment variable: 2; not used: relation attribute: 4; not used: node attribute: 1 |
| test_extended_id_dump.dbc | `25aeaa0638bf761114a98847dd1814f27c618c8c20685886379c2ad895e1009d` | 2 / 2 | 2 / 2 | 0 | - |
| test_multiplex_dump.dbc | `88619da0699d0fefb29557272cba54842b50f26116ee5e09a9484b8f55795443` | 1 / 1 | 3 / 3 | 0 | - |
| timing.dbc | `5237c226806f9700eac934cdb2925926f5756e3e96698f5b70dc2e0513d124e8` | 2 / 2 | 2 / 2 | 0 | - |
| unquoted_attributes.dbc | `3fca1a3952c73899b548854c7581a7ed9187b242bd627178c376e8f460ea1c07` | 1 / 1 | 1 / 1 | 0 | not used: environment variable: 2; not used: node attribute: 1 |
| val_table.dbc | `3d71e08b866cf6e496f97080e7adcfef535db1c50573d0097f0338bf6ed6a5e7` | 1 / 1 | 1 / 1 | 0 | - |
| variable_dlc.dbc | `61311d236f77ca788d5ce0b3133fd334ca008dd26d0b3f5a7abcc7f34590b83a` | 2 / 2 | 8 / 8 | 0 | - |
| vehicle.dbc | `55692e14309ed8dd3a73c646fa99138d0edd496193a3a8c2e7c42e58ecc39796` | 217 / 217 | 462 / 462 | 0 | - |
| vframeformat_int.dbc | `7836f2b2ba2b0333b4b7b859f8cff6093b02634d4987ea08c0df128096d7fcf6` | 2 / 2 | 2 / 2 | 0 | - |
| j1939_utf8.dbc | `5e49ed159863089f263a72952eac2caa2f3b3ee86354d3cbb3f2952d464b524d` | 545 / 545 | 3818 / 3818 | 10 | not used: attribute or comment of VECTOR__INDEPENDENT_SIG_MSG: 1; not used: node attribute: 220 |

Not yet checked: bytes hex 81, 8D, 8F, 90 and 9D (Python's cp1252 with `errors='replace'` gives U+FFFD, the browser's
`TextDecoder('windows-1252')` gives the control character; none of the 92 files has one); a DBC written by Vector's
CANdb++ (cantools' test files are cantools' own, some from other tools); text encodings other than Windows-1252 and
UTF-8.

## Decoder (web/decode.ts)

Reference: cantools 46.0.0 from the same environment, read alongside commit 0d07870. The installed 46.0.0 differs from
0d07870 in the files that matter only in `conversion.py` NamedSignalConversion.raw_to_scaled (46.0.0 looks up a float
raw value's text with `int(raw)`, so 2.5 gives the text of 2; 0d07870 only for a whole number; decode.ts follows
0d07870), `_get_mux_number` (encoding only) and send-type / SecOC changes; `Message._decode` and `utils.decode_data`
are the same. Scripts and data in `/tmp/check/decode/` (not committed).

Method: each DBC was loaded with cantools (`strict=False`, `sort_signals=None`; the J1939 file as UTF-8) and exported
to the tool's message and signal shape (multiplexing markers and `SG_MUL_VAL_` ranges read from the `SG_` lines). Frames
per message: all zeros, all ones, for each signal its most significant (sign) bit alone and all bits but it, all sign
bits together, and random frames (200 for cantools' files, 300 for the made-up file, 100 for J1939), and for every
multiplexor each of its defined values (3 random frames each, with parent multiplexors set to a value that enables it).
Each frame was decoded at full length, also cut to a random shorter length (`allow_truncated=True`), and for about 10
% with 1 to 8 extra bytes. cantools was called as `Message.decode(data, decode_choices=False|True, scaling=True|False,
allow_truncated=..., decode_containers=False, allow_unknown_mux=True)`, which is what `Database.decode_message()` calls
after the identifier lookup. Compared for every signal cantools returned: raw value (exact; floats by value including
-0 and NaN), physical value (bit for bit), value-table text, and that no signal is in one result and not the other (a
signal ours lists with no value and the note "frame shorter than the signal" must be one cantools dropped as
truncated). Run twice: on messages exported from cantools (decoder alone), and on messages from this tool's `parseDbc()`
(parser and decoder together): the same result.

| Set | Files (loaded) | Messages | Frames | Signals compared | Raw equal | Physical equal | Text equal | Signals with text | Multiplexed signals | In one only |
|---|---|---|---|---|---|---|---|---|---|---|
| cantools tests/files/dbc (all 91) | 91 (89) | 421 | 184,726 | 279,231 | all | all | all | 9,436 | 4,222 | 0 |
| synthetic.dbc (78 messages of 8 to 200 bytes, random Intel and Motorola layouts of 1 to 64 bits, signed, float32/64, 15 factor and offset pairs; sha256 starts `e8b96b806254c16d`) | 1 | 78 | 51,849 | 252,786 | all | all | all | 1,864 | 0 | 0 |
| J1939 public DBC (j1939_utf8.dbc, sha256 `5e49ed159863089f263a72952eac2caa2f3b3ee86354d3cbb3f2952d464b524d`) | 1 | 545 | 134,228 | 771,069 | all | all | all | 373,858 | 2,422 | 0 |

Signals that ours listed as "frame shorter than the signal" and cantools dropped as truncated: 98,757 / 106,358 /
242,572 (the three sets; all matched; none decoded from missing bytes).

Differences that are not errors:
- Files cantools cannot load: `issue_199.dbc` and `issue_199_extended.dbc` (above).
- 430 frames where cantools raised `DecodeError: unpacking failed`, all in `bad_message_length.dbc`, whose message is 1
  byte long but whose signal sits at bit 8 (byte 1). Ours lists the problem "signal outside the message length" for the
  file; the signal's values carry the note "beyond the message's length in the database (1 bytes)", and frames too
  short for it give no value and the note "frame shorter than the signal".
- Physical values that are whole numbers above 2^53 (cantools returns a Python integer): 3,336 / 20,305 / 275 cases
  (the three sets), where ours returns the nearest 64-bit float with a note ("raw value above 2^53: physical value
  rounded" or "physical value above 2^53: rounded"). The raw text is always exact. Notes given: raw above 2^53 3,374 /
  27,200 / 331; physical above 2^53 0 / 6,765 / 0.
- NaN and infinite floats: cantools returns nan and inf; ours gives no physical value and a note (54 and 1,104 NaN in two
  sets; 19 values in the made-up set where a huge float times the factor passes the 64-bit range: "physical value beyond
  the 64-bit float range").
- Multiplexing, where ours deliberately differs (when a signal has `SG_MUL_VAL_` ranges, the ranges alone decide;
  cantools also adds the `m<k>` value of the `SG_` line when the message has a single `M`): not exercised. In all 106
  signals with `SG_MUL_VAL_` in cantools' files, `m<k>` lies inside the ranges; the J1939 file has none.

Rounding. cantools and ours compute raw x factor + offset in two rounded 64-bit float steps, so the result can differ in
the last digits from the exact decimal result (factor and offset as written, computed exactly, rounded once). Of the
floating-point physical values compared, 22,157 of 95,831 (cantools' files), 18,689 of 143,572 (made-up) and 31,744 of
195,799 (J1939) differ from the exactly rounded value. Examples (abs.dbc): Yaw_Rate raw 32767 x 0.005 + -163.84 =
-0.0049999999999954525 (exact: -0.005); raw 53984 gives 106.08000000000001 (exact: 106.08); AY1 raw 32768 x 0.000127465
+ -4.1768 = -2.688000000006241e-05 (exact: -2.688e-05). The error is about 1e-16 of the larger of raw x factor and the
offset, except near zero after a large offset (cancellation). Ours keeps cantools' arithmetic so the two agree. The
trace shows physical values to 15 significant digits (238.99999999999997 as 239), the Details table and the tooltip in
full; display only, the value is unchanged (owner's decision, `DECISIONS.md`). Whole-number factors and offsets are exact (integers, BigInt where needed), as in cantools.

Speed (J1939 file, Node 22, this machine): 4,096 random frames cycled 1,000,000 times through `decodeMessage` with full
result objects: 0.70 s per million frames (about 1.4 million frames a second, 9.3 million signals a second).

Worked example on the methods page (8 made-up bytes, one Intel and one Motorola signal, a value text and a 5-byte
frame): worked out by hand and run through `decodeMessage`; raw 2035, -180 and 1, physical 87.1875, -18 and 1, text
"On", and NA with the note "frame shorter than the signal" for the signal beyond the 5 bytes: the same.

Per file (sha256 first 16 digits; the full checksums are in the parser table above):

| File | sha256 (first 16) | Messages | Frames | Signals compared | Result |
|---|---|---|---|---|---|
| BU_BO_REL_.dbc | `366e708fbdff72b1…` | 1 | 439 | 415 | all equal |
| BU_BO_REL_Message.dbc | `926b47400bd32ff0…` | 1 | 438 | 406 | all equal |
| BU_EV_REL_.dbc | `c5acbef42bafcffd…` | 0 | 0 | 0 | no messages |
| CamelCaseEmpty.dbc | `730e48ba2200642d…` | 1 | 425 | 0 | all equal |
| abs.dbc | `5a6be1679a9575ea…` | 18 | 8082 | 17560 | all equal |
| add_two_dbc_files_1.dbc | `87d63ea1df7ef51f…` | 2 | 850 | 0 | all equal |
| add_two_dbc_files_2.dbc | `8957c1de2eff78fd…` | 1 | 420 | 0 | all equal |
| attribute_Event.dbc | `999586cf2e447aef…` | 1 | 435 | 406 | all equal |
| attributes.dbc | `658331c8dbee3d45…` | 2 | 858 | 803 | all equal |
| bad_message_length.dbc | `c46fed438b4a2cf8…` | 1 | 430 | 0 | cantools raised an error on 430 frames (see below) |
| big_numbers.dbc | `9335158afda4cff0…` | 2 | 869 | 813 | all equal |
| bus_comment.dbc | `680c43dcae5644be…` | 1 | 497 | 681 | all equal |
| bus_comment_bare.dbc | `abb001da8be74dad…` | 0 | 0 | 0 | no messages |
| bus_comment_bare_out.dbc | `a38b32bd90dd4a4b…` | 0 | 0 | 0 | no messages |
| bus_fd_baudrate.dbc | `2e1e69b9404df518…` | 0 | 0 | 0 | no messages |
| bus_fd_baudrate_alias.dbc | `e4a6427edd96cf35…` | 0 | 0 | 0 | no messages |
| c_keyword_signal_names.dbc | `793abbdcb9818049…` | 3 | 1343 | 3294 | all equal |
| choices.dbc | `30a760dcbd3ddf6b…` | 1 | 432 | 406 | all equal |
| choices_issue_with_name.dbc | `8e65f29d6b72b66b…` | 1 | 435 | 230 | all equal |
| comments_hex_and_motorola_converted_from_sym.dbc | `ad1f03cbd74e180f…` | 2 | 927 | 3110 | all equal |
| cp1252.dbc | `cdd06bd74b6e8e8d…` | 0 | 0 | 0 | no messages |
| dump_signal_choices.dbc | `afe1c50d2f9b9c3a…` | 1 | 426 | 792 | all equal |
| emc32.dbc | `2dce40bfc95a6b2d…` | 1 | 442 | 2105 | all equal |
| empty_choice.dbc | `af7e4c15a7dd6963…` | 1 | 440 | 914 | all equal |
| empty_ns.dbc | `43b3393e4d9cadb6…` | 0 | 0 | 0 | no messages |
| environment_variable_data.dbc | `a74e6d235b77feaa…` | 0 | 0 | 0 | no messages |
| environment_variable_multiple_access_nodes.dbc | `0b2c93291567580f…` | 0 | 0 | 0 | no messages |
| fd_test.dbc | `525136162176e531…` | 4 | 1729 | 1637 | all equal |
| fd_test_int.dbc | `ed62fa8736730b0b…` | 4 | 1725 | 1629 | all equal |
| floating_point.dbc | `b50c9bbf22bcdd89…` | 2 | 879 | 820 | all equal |
| floating_point_use_float.dbc | `7134ba40ca1a754d…` | 3 | 1287 | 1163 | all equal |
| foobar.dbc | `d467486c4f745475…` | 5 | 2176 | 2669 | all equal |
| is_in_phys_range.dbc | `e25948936b359347…` | 2 | 878 | 1130 | all equal |
| issue_163_newline.dbc | `1c0143d242aa05af…` | 1 | 425 | 0 | all equal |
| issue_168.DBC | `898573ae0772d6d8…` | 5 | 2167 | 2672 | all equal |
| issue_184_extended_mux_cascaded.dbc | `4d753054addc9d5f…` | 1 | 476 | 492 | all equal |
| issue_184_extended_mux_cascaded_dumped.dbc | `dc7b471628a5db9d…` | 1 | 483 | 499 | all equal |
| issue_184_extended_mux_independent_multiplexors.dbc | `ba80180b5f53e7d1…` | 1 | 477 | 880 | all equal |
| issue_184_extended_mux_independent_multiplexors_dumped.dbc | `6357609687274ae8…` | 1 | 474 | 853 | all equal |
| issue_184_extended_mux_multiple_values.dbc | `a7a3574958a72461…` | 1 | 478 | 483 | all equal |
| issue_184_extended_mux_multiple_values_dumped.dbc | `d6018eb4aaab77c1…` | 1 | 480 | 511 | all equal |
| issue_199.dbc | `12d72b38fa72c35f…` | – | – | – | cantools could not load it: UnsupportedDatabaseFormatError: DBC: "Standard frame id 0x10630000 is more than 11 bits in |
| issue_199_extended.dbc | `7ed6f8192ed404cc…` | – | – | – | cantools could not load it: UnsupportedDatabaseFormatError: DBC: "Extended frame id 0x7fffffff is more than 29 bits in |
| issue_207_sig_plus.dbc | `f4d08b991eb06d29…` | 1 | 432 | 782 | all equal |
| issue_228.dbc | `bd337ae80949c814…` | 2 | 870 | 1940 | all equal |
| issue_62.dbc | `de6734c62c231b5d…` | 0 | 0 | 0 | no messages |
| issue_63.dbc | `9ba2375d856bf0bf…` | 1 | 450 | 2132 | all equal |
| issue_636_negative_scaling.dbc | `3a2228e566585d02…` | 1 | 429 | 224 | all equal |
| issue_725.dbc | `919882a3cbda26ab…` | 1 | 432 | 227 | all equal |
| issue_784.dbc | `9146a7fcbfc17305…` | 2 | 867 | 1217 | all equal |
| j1939.dbc | `c24d30144bc314ea…` | 2 | 849 | 786 | all equal |
| long_names.dbc | `0129560173f14755…` | 10 | 4334 | 4966 | all equal |
| long_names_multiple_relations.dbc | `46d2dd34ad2f5783…` | 8 | 3471 | 4497 | all equal |
| long_names_multiple_relations_dumped.dbc | `7a835d074f7656ad…` | 8 | 3459 | 4487 | all equal |
| message-dlc-zero.dbc | `55b18ccefce084ef…` | 1 | 216 | 0 | all equal |
| mod_name_len_dest.dbc | `83fbacdc7f671e6e…` | 1 | 430 | 383 | all equal |
| mod_name_len_src.dbc | `360c40f615310b3a…` | 1 | 430 | 377 | all equal |
| motohawk.dbc | `e077649cd9653268…` | 1 | 440 | 1214 | all equal |
| motohawk_fd.dbc | `aebc768a77a1b57a…` | 1 | 440 | 1194 | all equal |
| motohawk_use_round.dbc | `7180dacc9ba2f996…` | 1 | 444 | 1202 | all equal |
| motohawk_with_comments.dbc | `b4f1f778e681d696…` | 1 | 431 | 1192 | all equal |
| msxii_system_can.dbc | `ab72b73c353d1d18…` | 1 | 967 | 1277 | all equal |
| multiple_senders.dbc | `843a898fa280cc33…` | 1 | 426 | 221 | all equal |
| multiplex.dbc | `2b34c7ade5bb1e0f…` | 1 | 499 | 638 | all equal |
| multiplex_2.dbc | `95f99e88fbb8693f…` | 4 | 1894 | 2610 | all equal |
| multiplex_2_dumped.dbc | `f3d92996d6d9cb24…` | 4 | 1907 | 2567 | all equal |
| multiplex_choices.dbc | `a5957fed9cb049f7…` | 3 | 1447 | 1772 | all equal |
| multiplex_choices_dumped.dbc | `4d3786e4c39d2175…` | 3 | 1437 | 1803 | all equal |
| multiplex_dumped.dbc | `f21945f238fe940c…` | 1 | 498 | 658 | all equal |
| no_sender.dbc | `724fa21647871581…` | 1 | 427 | 222 | all equal |
| no_signals.dbc | `623ac5063a7bdf87…` | 2 | 640 | 0 | all equal |
| open_actuator.dbc | `4870580e5f477d30…` | 5 | 2213 | 6597 | all equal |
| padding_bit_order.dbc | `f9d574accc969687…` | 5 | 2178 | 4526 | all equal |
| relation_attributes.dbc | `afec1543c19bfb41…` | 2 | 856 | 806 | all equal |
| sig_groups.dbc | `a764dff4afa62c15…` | 4 | 1742 | 3836 | all equal |
| sig_groups_del.dbc | `07dd3ee117637d5c…` | 4 | 1755 | 3877 | all equal |
| sig_groups_out.dbc | `c0f718f067a23b78…` | 4 | 1740 | 3821 | all equal |
| signed.dbc | `1c274239787a2b2c…` | 11 | 4767 | 5194 | all equal |
| socialledge-written-by-cantools-with-default-sort-signals.dbc | `6f770028100036c8…` | 5 | 2229 | 3624 | all equal |
| socialledge-written-by-cantools-with-sort-signals-by-name.dbc | `2ce4b00d9d182930…` | 5 | 2224 | 3663 | all equal |
| socialledge-written-by-cantools.dbc | `2ea2a562060d3f62…` | 5 | 2227 | 3601 | all equal |
| socialledge.dbc | `e3769d6b84eb3df1…` | 5 | 2227 | 3588 | all equal |
| string_attribute_escaping.dbc | `4eea3f00ae4d7407…` | 1 | 433 | 228 | all equal |
| test_extended_id_dump.dbc | `25aeaa0638bf7611…` | 2 | 856 | 798 | all equal |
| test_multiplex_dump.dbc | `88619da0699d0fef…` | 1 | 444 | 791 | all equal |
| timing.dbc | `5237c226806f9700…` | 2 | 857 | 704 | all equal |
| unquoted_attributes.dbc | `3fca1a3952c73899…` | 1 | 425 | 220 | all equal |
| val_table.dbc | `3d71e08b866cf6e4…` | 1 | 425 | 395 | all equal |
| variable_dlc.dbc | `61311d236f77ca78…` | 2 | 877 | 2467 | all equal |
| vehicle.dbc | `55692e14309ed8dd…` | 217 | 94506 | 143721 | all equal |
| vframeformat_int.dbc | `7836f2b2ba2b0333…` | 2 | 857 | 813 | all equal |
| synthetic.dbc | `e8b96b806254c16d…` | 78 | 51849 | 252786 | all equal |
| j1939_utf8.dbc | `5e49ed159863089f…` | 545 | 134228 | 771069 | all equal |

Not yet checked: a decoded export from a Vector tool for the same file and recording; Motorola signals against a real
recording; the `SG_MUL_VAL_` rule where ours differs from cantools.

## Database set and project file (web/dbset.ts, web/project.ts)

These are the tool's own design, not a sourced format, so there is no reference to compare with: they are covered by the
hand-written tests `dbset.test.ts` and `project.test.ts` (clash kinds, the test for identical definitions, priority and
choices keyed by SHA-256 and file name; the project file's layout, refusal of other kinds and newer versions, SHA-256
fed in pieces against known values and the browser's own function, base64, matching of files by SHA-256). Not yet
checked: the clash dialog, saving and loading a project and the "open these files again" list in browsers other than
headless Chrome and on phones.

## Independent check of the database parts (2026-12-20)

A separate reviewer checked `dbc.ts`, `decode.ts` and `dbset.ts` at commits 4317345..92e4842 (report kept outside the
repository with its scripts). Method: a reference decoder of its own written from the definitions only (Intel and
Motorola bit order, two's complement, IEEE bits, exact rational raw x factor + offset, multiplexing); 2,050 random
messages over seeds 1 to 7 (108,182 frames: 1 to 64 bytes, lengths 1 to 64 bits, Intel and Motorola, signed, float32
and float64, 26 factor and offset forms, value tables, simple, three-level extended and several independent
multiplexors; frames full, short and long), run three ways (reference, cantools, ours); the J1939 file and cantools' 91
test files three ways; the parser against cantools on every field; hand-written nasty and adversarial files. Result:
no error on valid files (raw, presence and text equal to the reference everywhere; physical equal to cantools bit for
bit). Findings and what was done:

| # | Finding | Fix |
|---|---|---|
| F1 | A message whose identifier is too wide for its frame type was kept and, with the extra bits cut off, matched another frame (e.g. `BO_ 3221225473` decoded 29-bit frame 0x1) | Parser leaves it out (problem "identifier out of range: message not used"); the database set skips any such message and no longer cuts identifiers |
| F2 | A damaged multiplexor line dropped the `SG_MUL_VAL_` range, so its signal fell back to the other multiplexor and was decoded in the wrong frames | The range is kept (problem still listed); the decoder lists the signal as NA with "its multiplexor ... is not in the database: presence not known", and the signals under it likewise. Also new: a message whose unreadable `SG_` line may have been a multiplexor, with `m<k>` signals following the one left, gets a problem |
| F3 | A start bit of 2^31 or more wrapped in 32-bit arithmetic and read the wrong byte | Division instead of `>>`/`&`; such a signal is "frame shorter than the signal" (and F7's problem) |
| F4 | An `m<k>M` signal with no `SG_MUL_VAL_` in a message with several multiplexors was decoded in every frame with no note or problem | Note on its values and a problem, the same rule as cantools (the single signal marked M) |
| F5 | `SG_MUL_VAL_` naming the signal itself, or a range upside down, hid signals silently | Listed and not used |
| F6 | `m<k>` outside the signal's `SG_MUL_VAL_` ranges was not reported | Problem "m<k> value outside its SG_MUL_VAL_ ranges" |
| F7 | A signal beyond the message's length was not reported, and the methods page said bytes beyond the length are ignored (they were not) | Problem "signal outside the message length"; its values carry a note; it is read from the frame's own bytes; methods corrected |
| F8 | A whole-number result above 2^53 from a non-integer factor had no note (25 values in the random runs) | Note "physical value above 2^53: may be rounded" |
| F9 | Float arithmetic shows e.g. 238.99999999999997 for 239 (same as cantools) | Owner's decision: shown to 15 significant digits, full value in the tooltip and Details (display only) |
| F10 | A missing closing quote swallowed the rest of the file behind one problem | Outside `CM_`, a text in quotes that would run over a keyword line is a problem ("closing quote may be missing") and reading goes on at that line |
| F11 | Extra text after an `SG_` line dropped the message's later signals as "SG_ outside a message" | That line only is a "bad SG_ line"; the message goes on |
| F12 | "Decode with both" gave two different files of the same name the same prefix | First 8 hex digits of the SHA-256 added (`b#1a2b3c4d.x`) |
| F13 | A priority list naming none of a group's databases resolved clashes by load order | Sets no order; the clash waits for a choice |
| F14 | Multiplexor values above 2^53 were compared as floats | `m<k>` and `SG_MUL_VAL_` values above 2^53 are listed and not used, so every comparison is exact |
| F15 | "Identical definition" ignored long names and frame format | Both compared (message and signal long names, frame format) |
| F16 | cantools' MIT notice was incomplete in the code and not shipped | Full licence text in `public/licenses/cantools-LICENSE.txt`, served and linked from the methods page; both headers give the exact copyright line and point to it |
| F17 | Methods: "Where it is stricter: none that is known" was wrong | Lists `@2` and `xM` (cantools reads them as Intel and as a multiplexor; ours: bad `SG_` line) |

Every finding has a test in `dbc.test.ts`, `decode.test.ts`, `dbset.test.ts` or `trace.test.ts` (fixtures written by
hand).

Re-run on the fixed code (2026-12-20; scripts and generated files outside the repository):
- Parser against cantools (builders' `compare.py`, Windows-1252 and UTF-8): 92 files, 2 refused, 966 messages, 4,937
  signals, 8,871 attribute values, 0 differences. Parser output against the code before the fixes on all 92 files and
  the reviewer's 3 nasty files: messages and problems unchanged except `bad_message_length.dbc` (new problem, F7) and
  the two `issue_199` files (messages now not used, F1).
- Decoder against cantools (builders' `compare.mjs`, stored layouts): 279,231 (cantools' files), 252,786 (made-up) and
  771,069 (J1939) signal values, raw, physical and text all equal; parser and decoder together (`compare-dbc.mjs`):
  452,199 and 771,069 values, all equal.
- Reviewer's three-way runs: random layouts regenerated with its generator for seeds 1 to 7 (1,750 messages, 92,336
  frames, 349,855 raw values): raw, presence and text equal to the reference everywhere, physical equal to cantools in
  all 348,410 values cantools returned (it raised on 190 frames: NaN multiplexor, its own bug); the only text
  differences are cantools 46.0.0's float text (3,862, documented). Whole-number exact results shown inexact without a note:
  24 before the fixes, 1 after; the one left is 2015.0000000000002 for 2015, float noise below 2^53 (F9), which needs
  no note; the 23 above 2^53 now carry one (F8). J1939 (26,654
  frames, 163,045 values) and cantools' files (27,613 values): identical to the run before the fixes.
- Reviewer's adversarial cases (`adv.ts`, `adv2.ts`, `adv3.ts`, `dbset_test.ts`) give the fixed behaviour above;
  `signalBits` against `extractRaw` on 200,000 random layouts: 0 differences.

Still open, for the owner: no Vector specification was available, so "right" for damaged files means "no value without
a warning", not agreement with CANdb++. In a message whose unreadable `SG_` line may have been a multiplexor and that
has no `SG_MUL_VAL_` lines, the `m<k>` signals follow the multiplexor that is left, with a problem on the message but no
note on each value (the decoder cannot know which line was lost).

## J1939 and the Digital Annex reader (2026-12-20)

Everything below was run on made-up data only (own generators, made-up workbooks with invented PGNs and SPNs). No SAE
document was read, no SAE content was used or produced, and pretty_j1939's `J1939db.json` was never opened (describe.py
opens it only when given a path, lines 442-446; the scripts passed a stub or no path). Full records, kept outside the
repository: `/tmp/work/verify-j1939.md`, `/tmp/work/verify-annex.md`, `/tmp/work/check-j1939.md`; scripts in
`/tmp/check/` (`j1939`, `annex`, `fable-j1939`, `j1939-fix`).

Sources read: Linux kernel `Documentation/networking/j1939.rst` (sha256 `2e48c57da60816a3722f1051694ba18faffcfa07e83bdf81cf2e4380cca91b38`),
`net/can/j1939/transport.c` (`08fa56bc2d84ef4575f6c0cd2468443e2211b4d6c8f3e9d0ab21942f8eeb8714`) and `j1939-priv.h`
(`26a6f08a295de01dbe95ff24bcddd31f23b0dbbdce040fbf9e1bb18c233dfa11`), all master as fetched 20 Dec 2026 (short commit id
1e61db4; the full 40-character id could not be read because the GitHub API was blocked); pretty_j1939 at
8dcd95549338796ffe6f5b59bb3dc0b49a6a13fc; CSS Electronics' "J1939 Explained" and "J1939-73 Diagnostics Explained",
read through an automated page summary because the site is blocked from the build machine (every CSS quotation in the
code needs a person to re-read the page, the byte-numbering sentence of the DM1 page especially).

Builders' runs (reference: pretty_j1939 8dcd955 with bitstring 4.x):
- Transport: own generator, 3 seeds (15,851, 13,772 and 16,488 frames; 425 sessions each): every session matched the
  generator's ground truth on first frame, addresses, PGN, size, status and data; exactly the 2 planted frames in no
  session per file. Against pretty_j1939's tracker: 243 BAM and 68 RTS/CTS complete in both with the same data; the
  differences are explained: pretty_j1939 stores an RTS session under the wrong addresses for the acknowledgement (37
  RTS/CTS sessions lost, 22 emitted early on another session's acknowledgement), takes a BAM with a repeated packet
  (11) and a message with all packets but no acknowledgement (3), which this tool calls out of sequence or incomplete.
- DM1/DM2: 3 seeds, 420 single-frame DM1 and 184, 170 and 186 transported messages per seed: lamps, SPN, FMI, OC and CM
  equal except for CM = 1 (this tool shows no SPN; pretty_j1939 prints one from the current layout). The flash byte is
  not decoded by pretty_j1939: checked by hand-worked tests only.
- Identifiers and NAMEs: 5,003 identifiers (PGN, destination, source) and 2,002 NAMEs (nine fields), 0 differences.
- Annex: 4 made-up workbooks (3,001 and 401 PGNs; written by openpyxl, xlsxwriter and LibreOffice): cells 240,246 and
  33,002, 0 differences from openpyxl with pretty_j1939's cleaning; signals compared with pretty_j1939's converter field by
  field: 0 differences except the whole-byte ranges of 3 or more bytes (pretty_j1939 reads two halves against its own
  comment; settled by decoding a made-up frame with its describer) and one SPN that pretty_j1939 moves to bit 0 by a
  special case (it is wrong; this tool keeps the sheet's bit and lists the neighbour as not decodable). Reading speed:
  0.55 to 0.68 s for 16,110 rows.

Independent check (`/tmp/work/check-j1939.md`, findings F1 to F16): own reference reassembler and generator (7 ECUs, 2
channels, 54 session lanes, 25 fault kinds plus noise, 9 seeds, 4,860 sessions), 20,000 random DM payloads, hand-made
identifier and NAME cases, 10 hand-written xlsx packages, 5,503 made-up cell texts. Findings and what was done:

| # | Finding | Fix |
|---|---|---|
| F1 | Sessions joined across any time and across a lost announce; CTS and acknowledgement bytes not compared (wrong value, needs one missing frame) | Time rule (750 and 1250 ms, status "timed out", kernel receive timers as the tool's rule); CTS, acknowledgement and abort must name the session's PGN; an acknowledgement with another size or packet count is not used |
| F2 | An abort applied without reading which message it names; an abort to 0xFF closed a BAM | Matched on the PGN in either direction; both or none: listed; to 0xFF: listed |
| F3 | A unicast BAM or an RTS to 0xFF opened or replaced a session | Listed with the reason; nothing opened or closed |
| F4 | CTS = 0x11 and other layouts can cite the kernel's transport.c | Cited (references and checklist) |
| F5 | Accepted without a note: resend from another packet, differing resent bytes, announce under 9 bytes | One note each |
| F6, F7, F8 | Out-of-date rule list in tp.ts; DM wording (DM2 "no active", all-0xFF, CSS byte numbering); FMI and OC under CM = 1 not sourced | Headers rewritten; DM2 note; under CM = 1 SPN, FMI and OC are NA |
| F9 | Values outside the PGN range unflagged | Request above 0x3FFFF "not a PGN"; * after a PGN when bit 25 is set |
| F10 to F13 | Annex: two-part position not checked against length; inconsistent rows, overlaps and differing PG lengths placed silently; "x unit/N bits" read as x/N; trailing words after "bit"; thousands comma; pretty_j1939's unidecode step | Refused or listed as described in DECISIONS.md; wording says "this reader's copy" |
| F14 | An empty `<v/>` stopped the whole workbook; XlsxError escaped | Empty cell, counted; error wrapped |
| F15 | Apache-2.0 licence text not shipped | `public/licenses/pretty_j1939-LICENSE.txt`, named in the headers and on the methods page, with a test |
| F16 | Checklist had no Annex section and some identifiers from no source; verify-j1939.md said `J1939db.json` was loaded on import | Checklist extended (95 rules); sentence corrected |

Re-run on the fixed code: 9 seeds, 4,860 sessions, 234,757 frames: 0 complete sessions with wrong data; 20,000 DM
payloads: 0 differences; Annex: 13,165 signals match pretty_j1939 with 0 differences.

Still open, for the owner: every rule against the SAE standards (J1939-CHECKLIST.md); a real J1939 log; a real Digital
Annex and an Excel-written workbook; ECMA-376 (the site was unreachable; xlsx facts come from openpyxl 3.1.5); the
CSS quotations. The generator and the references come from the same open sources, so agreement is not proof against
the standard.

## Log writers, export, plots and diagnostics (2026-12-20)

Made-up and python-can sample data only. Full records, kept outside the repository: `/tmp/work/verify-writers.md`,
`/tmp/work/verify-export.md`, `/tmp/work/verify-faults.md`, the independent check `check-phase5-7.md`; scripts in
`/tmp/check/` (`writers`, `export`, `faults`, `plot`, `fable57`, `integrate`). Third-party sample files are never
committed (D10).

### Log writers

- **Own round trip:** 49 tests (`write-*.test.ts`, `writers.test.ts`): identifiers 0, 0x7FF and 0x1FFFFFFF, 0 to 8 bytes,
  length codes 9 to 15 on Classical frames, remote frames with and without a code, every CAN FD length code and every
  BRS/ESI pair, 64 bytes, channels 1 to 16, Rx, Tx and unknown direction, error frames; each written, read back by the
  tool's readers and compared field by field; the text of each text format line by line; BLF bytes field by field;
  output independent of batch size; every refusal reason. Times equal to each format's resolution.
- **python-can on synthetic files:** 3,000 seeded random frames per format (40 % 29-bit, Classical, remote, CAN FD
  with BRS/ESI, 3 % error frames, 8 or 16 channels, sub-microsecond parts, a start with a sub-millisecond part). Frames
  written 3,000 in ASC and BLF, 2,900 in TRC and candump (100 error frames left out, counted); largest time difference
  0.119 µs (BLF, TRC), 0 in ASC and candump.
- **python-can on converted sample files:** all 25 sample files of python-can's `test/data` (12 ASC, 7 BLF, 6 TRC)
  written to all four formats: 100 files, our own read-back equal to the frames written in all 100. With the 4
  synthetic files, 104 files and 18,049 frames were compared with python-can's reading of the same file.
  Frames left out in the conversions, by reason (each reported by the writer): CAN FD frames with fewer data bytes than
  their length code (22 in issue_1905.blf, in ASC, TRC and candump; BLF keeps them); error frames in TRC and candump;
  remote frames without a length code in TRC, BLF and candump; the two BLF error-frame samples whose made-up time
  stamps (0x2222222222222222 ns) are above 2^53.
- **Every difference from python-can:** apart from these, identifiers, flags, channels, direction and data agree on
  every frame; times to 1 µs in the text formats and within 0.119 µs in BLF and TRC (python-can holds absolute times as
  a binary float).

| Count | Difference | Which is right |
|---|---|---|
| 300 | Classical CAN length code 9 to 15 (ASC `d D`, candump `_D`): python-can gives 8 | Both read the same 8 bytes; python-can keeps the byte count, not the code. The code is what the file says (asc.py:244-245; lib.c:307-313) |
| 157 | The same in BLF (type 101 without the CAN FD bit): python-can gives the CAN FD byte count (12 to 64) | The data bytes agree (8). vector_blf CanFdMessage64.h:41-51 says length code 9 to 15 means 8 bytes for CAN; python-can applies the CAN FD table regardless |
| 5 | ASC remote frame with no length code (`r`): ours -1 (not given), python-can 0 | AGENTS.md principle 2: unknown is not zero |
| 111 | BLF error frames (type 2) not read by python-can | python-can 4.7.0 reads only types 73 and 104 for errors; type 2 is in vector_blf (CanErrorFrame.h:30-44) and is read by this tool's reader |

- Files written with no start time were also read by python-can (ASC, TRC without `$STARTTIME`, BLF with SYSTEMTIME 0,
  candump): times from 0.
- Note: the TRC specification's own 2.1 example (p.16) gives `$STARTTIME=41766.4648963872` and "Start time:
  07.05.2015"; 41766 days from 30 December 1899 is 7 May 2014. The writer follows the definition (p.6), and its tests
  check against the definition, not the example.

### Export

- **Sources read** (20 Dec 2026, through a page reader): RFC 4180 section 2 rules 1 to 7 and the ABNF; Microsoft's
  "Excel specifications and limits" (1,048,576 rows by 16,384 columns; 15 digits of precision; 32,767 characters in a
  cell; the 31-character sheet-name limit is not on that page, it is openpyxl's `child.py:98-99`); openpyxl 3.1.5's
  installed source for the package layout (xml/constants.py:26-36, 47-63, 91-108; packaging/manifest.py:58-61;
  cell/_writer.py:21-22, 113-123; workbook/child.py:12, 98-99; utils/escape.py:10-23; reader/strings.py:19;
  styles/numbers.py:54), as ECMA-376 could not be reached.
- **Fill methods against pandas and numpy:** 600 seeded series of 1 to 60 samples (gaps of 1 to 5 ns or up to 1 ms, a
  fifth starting near 1e15 ns, about 10 % NA, row times a fixed step or the series' own update instants, a maximum age on
  about 40 % of the cases). previous = `merge_asof(direction="backward", tolerance=maximum age)`; nearest =
  `merge_asof(direction="nearest")` with rows before the first sample emptied (pandas would fill them from the later
  sample; ties go to the earlier sample in both); linear = `numpy.interp(left=NaN, right=NaN)`, with rows at a sample
  time taken from that sample.

| Method | Rows | Empty or NA rows | Equal | Differences |
|---|---|---|---|---|
| previous | 46,080 | 10,980 | 46,080 bit for bit | 0 |
| nearest | 46,080 | 8,732 | 46,080 bit for bit | 0 |
| linear | 46,080 | 16,889 | 40,859 bit for bit, the rest within 7.4e-13 relative | 0 |

  The linear differences are rounding only (this tool computes v0 + (v1 - v0)(t - t0)/(t1 - t0); numpy slope × (t - t0)
  + v0). A second run with many repeated sample times (4,373 repeats) compared previous with `merge_asof` backward:
  23,781 rows, 0 differences.
- **CSV and XLSX:** workbooks written for names with Unicode, `&`, `"`, `<%>`, `[ ] : * ?` and a literal `_x0041_`, values NA,
  Infinity, 1e-7, 1.5e21, 0.1 + 0.2 and a repeated time stamp, in both layouts. openpyxl opened every workbook and every
  data cell equalled the CSV for the same table; pandas read every CSV; LibreOffice converted every workbook to CSV and
  to .xlsx without an error (16 cells kept only 15 significant digits, for example 0.30000000000000004 became 0.3, the
  precision Excel states). A table of 1,048,580 rows (sha256 `44cc1923...4490`, 14.6 MB, about 7 s) was split into
  "(1 of 2)" with 1,048,575 data rows and "(2 of 2)" with 5, and read back in full; with "stop" nothing was written. One
  difference between readers: a literal `_x0041_` in a header is written `_x005F_x0041_`; LibreOffice shows it correctly,
  openpyxl 3.1.5 does not undo the escape in inline strings.
- **Unit tests:** `resample.test.ts` 17, `export-csv.test.ts` 6, `xlsx-write.test.ts` 7, `export.test.ts` 11; all tool
  tests 413 pass at that time.

### Plots

- The reduction to each pixel column's first, lowest, highest and last real sample (`plot-decimate.ts`) is compared with
  a brute-force version in `plot-decimate.test.ts` (random data, NA, ties, spikes, with and without the lowest/highest
  index; index queries against plain scans). Benchmark on the build machine (`/tmp/check/plot/bench.ts`): 10 million
  samples reduced in 2 to 13 ms; the index is built once in about 100 ms, in the worker.
- The colour hex values are the ones in R's `colorstuff.R` at commit 03fb944, lines 277 to 281 (the file was fetched and
  is the same as the one the author read). Not yet checked against the Okabe-Ito page itself.

### Diagnostics

- **FMI wording** (`/tmp/work/verify-faults.md`): the Schneider Electric Machine Expert page and the Diesel Laptops page
  were read through a page reader that paraphrases; every entry 0 to 21 and 31 has the meaning both pages give; 22 to 30 are
  absent from the first and "reserved for SAE assignment" in the second; the CSS page names 0, 4, 5, 13 and 31 with the same
  meanings (its table is an image). No entry repeats a page's phrase. Not yet checked: the exact wording as a person sees it.
- **Bit counts** re-read in the Bosch CAN Specification 2.0 Part B (stored copy through a page reader): start of frame 1
  (p.43); arbitration 12 standard or 32 extended (p.43-45); control 6 (p.45); data 0 to 8 bytes (p.47); CRC 15 + delimiter 1
  (p.47-48); acknowledgement 2 (p.48); end of frame 7 (p.49); intermission 3 (p.53); stuffing covers start of frame to CRC
  sequence (p.58). So 47 + 8n and 67 + 8n. The frame sizes 111, 131, 47 (remote) and 67 were recomputed by hand, and the
  bus load of 1,100 frames (1,098 × 111 bits / ((9.991 s + 2 µs) × 250,000) = 4.879510583623144 %) equals the module's
  figure exactly; a saturated bus gives 99.90 % whole and 99.0 to 99.5 % per window, below 100 as a lower bound must be.
- **Tracker scenarios** (independent check): on/off/on, silence, the 3 s boundary (exactly 3 s is not a silence, 3.000000001 s
  is), out-of-order and equal times, CM = 1, DM1 and DM2 mixed, a too-short message, the same code twice in one message,
  occurrence count 127: correct apart from findings D1, D2, D6, D10. The modules' own tests passed (133 of 133).
- Made-up logs only; no real J1939 log.

### Independent check of phases 5 to 7 (`check-phase5-7.md`)

A separate reviewer, on a snapshot at commit 8ad3a18, with their own fixtures and models.

What was found correct:
- **Writers:** random fixtures (seeds 1, 2, 3 and 5; 2,500 to 9,000 frames; Classical, CAN FD with every length code and
  BRS/ESI, remote, error frames, 11/29-bit, channels 0 to 70000, hour-long jumps, start time none, whole ms, with a
  sub-ms part, UTC) written with the four writers and read back by the tool's readers and python-can 4.7.0, compared with
  the reviewer's separate model: 0 differences in time, identifier, channel, flags, length code and data in all four formats.
  python-can's own writers' files for 1,435 frames read identically (TRC: note N1 below). BLF header counts (file size,
  unpacked size, object count, start and last-object time) correct on a 5-container file of 8,639 objects. A start time with
  a sub-ms part: start + time unchanged in all formats.
- **Resampling:** 400 random cases against a brute-force model of D5, pandas and numpy (17,682 cells): 0 differences.
- **CSV and XLSX:** the reviewer's own strict RFC 4180 tokenizer and Python's csv module; numbers printed with the shortest
  round-trip text read back exactly (0.1 + 0.2, 1e21, 5e-324 and others); openpyxl and LibreOffice agreed on every cell.
- **Diagnostics:** active periods, silences, occurrence counts, CM = 1 and DM2 as in the tracker scenarios above; bus
  load recomputed by hand; the CSV reader of fault texts (BOM, CR LF, quotes, semicolons, hex numbers, lookup order).

The 24 findings and what was done (each code fix has a test that fails on the code before the fix; the lead's decisions are in DECISIONS.md):

| Finding | Kind | Subject | Fix or decision |
|---|---|---|---|
| W1 | silently lost data | candump default interface name `can<ch-1>` can equal a name given for another channel | fixed: a channel whose default name is taken is left out and counted; the same name for two channels is refused |
| W2 | minor | candump times always cut to 1 µs although the format has a 9-digit form | fixed: new option for 9-digit nanosecond times (as candump -N); microseconds stay the default, cut counted |
| W3 | minor | BLF header "last object time" is that of the last object written, not the latest | fixed: the header holds the latest time |
| W4 | minor | CAN FD frame with no length code and an odd byte count written to BLF with the next length code, not counted | fixed: left out and counted unless the byte count is an exact CAN FD length |
| W5 | minor | BLF type 101 objects written without padding | comment states what each source does; for the owner's check (CAN FD frames of 1, 2, 3, 5, 6, 7 bytes) |
| W6 | minor | the ASC header line "no internal events logged" cited an opposite form only | fixed: cites log2asc.c:443 (in references.json) |
| E1 | wrong output | date-time cells of a start with a sub-ms part carry invented digits (e.g. `.012199951` for `.012200000`) | fixed: start rounded to the whole microsecond, no invented digits |
| E2 | misleading | several frames at one instant: samples of different frames paired by rank | fixed: each sample keeps its frame; one row per frame |
| E3 | misleading | integer-coded signals limited to previous for nearest too | decided and fixed: previous or nearest, not linear |
| E4 | wrong output (extreme values) | linear fill overflows to Infinity above about 1e290 | fixed: no overflow |
| E5 | minor | sheet names: control characters, 31 characters in UTF-16 units, "History" | fixed |
| E6 | minor | CSV cells starting with `=`, `+`, `-` or `@` are read as formulas by spreadsheet programs | fixed in the about file: an apostrophe goes before such text, with a note row |
| E7 | minor | the 15-digit warning misses a time base whose ends are far from the origin | fixed: fixed-step row times are checked too |
| D1 | misleading | lamp runs not ended at a DM1 silence | fixed: a DM1 silence ends a lamp run |
| D2 | misleading | filler groups shown as faults with periods | fixed: filler groups counted per address, never shown as faults |
| D3 | misleading | a cyclic message that stops is not reported | fixed: a gap "until the end of the log", and from the start of the log for a message that starts late |
| D4 | silently lost data | fault text CSV: fields beyond the header, or a space before a quote, dropped | fixed: a row with extra non-empty fields is rejected, with its line and the reason; spaces before an opening quote are ignored |
| D5 | silently lost data | an unclosed quote swallows the rest of the fault text file | fixed: listed with the line where the quote opened; that row is not used |
| D6 | silently lost data | the same SPN and FMI twice in one message with different counts: the second dropped | fixed: noted on the code |
| D7 | misleading | "at least" figure above 100 % when the resolution is unknown or the bit rate too low | fixed: notes beside the figure when the resolution is unknown or it is above 100 % |
| D8 | minor | a backwards interval enters the smallest interval | fixed: backwards intervals left out of smallest, mean and largest |
| D9 | minor | statistics events with no channel not kept | fixed: kept and shown |
| D10 | minor | no end-of-log step: an address that stops sending is not reported at the end | fixed: an end-of-log step |
| D11 | minor | "DM2 is sent only on request" attributed to a page that does not say it | comment now states only what the page reader returned; the tool assumes no timing for DM2 |

(The fixes have not been re-checked by an independent reader; the browser check below was re-run after them with no console errors.) Note N1: python-can's TRC writer prints 29-bit
identifiers without leading zeros (7 digits); the PEAK specification says 8 and this tool's reader skips such rows as
"identifier not readable", counted (360 of 1,435 frames). A reader decision from phase 1.

### Browser check

Chromium driven by Playwright, on a hand-made ASC file (sha256 `083df6ac8f3e8311af53560f535ddbe23e1d77f5943894565f6140c3e0a3580d`):
all four writers wrote 130 frames, which were read back with identical identifiers, data and flags and a time difference
of 0 ns; a filtered output held 20 frames; the zip held `about.csv` and 2 CSV files; the workbook had an About sheet and
the signals' sheets; plots drew, cursors read values, the limits notice "25 samples above the axis limits" and the XY
pairing note showed; Diagnostics showed SPN 100, FMI 1, active from 2.500 to 4.500 s; no console errors and no requests to
other sites. Only Chromium: Firefox, Safari and phones not yet checked.

## DBC writer, "Save as DBC" (web/dbc-write.ts) (2026-12-20)

Follows cantools `dbc_writer.py` at commit 0d07870 (MIT); its header lists the lines. Checked by reading what it writes
back with this tool's parser and with cantools 46.0.0 (`load_file`, `strict=False`), and by decoding random frames with
the database before and after. The sample files are not part of this repository; only the results are recorded.

- **DBC files (a):** cantools' 91 test files (the SHA-256 of each is in "DBC parser" above), the public J1939 DBC
  `j1939_utf8.dbc` (sha256 `5e49ed159863089f263a72952eac2caa2f3b3ee86354d3cbb3f2952d464b524d`) and the tool's three
  example DBC files (`example.dbc` `5a1e5707…`, `example-b.dbc` `c059fa7a…`, `j1939-demo.dbc` `37509342…`): 95 files,
  982 messages, 4,985 signals and 28 in no message. Read, written (Windows-1252), read again: **0 differences** with this
  tool's parser in every file (names compared by their long name; attribute values equal to the default left out) and
  0 differences in 19,640 random frames decoded by the tool. With cantools: the claim first recorded here ("0 differences
  in 92 files") was wrong: the comparison left out values cantools takes only from `BA_` lines, and the writer did not
  write values equal to their default, so bus baud rates (`bus_fd_baudrate.dbc`, `foobar.dbc`), signal start values
  (`vehicle.dbc`) and 741 messages' `VFrameFormat` in the J1939 file were lost to cantools (independent check B1).
  After the fix, re-run with the checker's own comparison (`ct.py`, which also compares buses, `signal.initial`,
  attribute definitions and every message, signal and database attribute): cantools loads 93 originals; 92 files with
  0 differences (before the fix: 76 of 92, 778 differences), and `padding_bit_order.dbc` with 2. Explained:
  `padding_bit_order.dbc` has a range of 2^64 − 1, which this tool holds as a 64-bit float (2^64) and so writes as
  18446744073709551616 (listed in the report as "Signal ranges beyond 2^53"); cantools refuses the originals of
  `issue_199.dbc` and `issue_199_extended.dbc` (identifiers too wide), whose 11 messages this tool leaves out and lists.
  cantools decoded every random frame the same with the original and the written file. The J1939 file read and written
  as UTF-8: 0 differences in both readers.
- **Digital Annex (b):** the example `demo-annex.xlsx` (sha256 `bb37d0ac…a50ff5`; 2 PGNs, 5 SPNs) and a made-up Annex
  (sha256 `65c2824f…14312b`; 120 PGNs, 880 decodable SPNs, 24 not decodable; invented numbers and "Made-up" labels, made by
  a generator outside the repository, no SAE content). The written DBC read back by this tool and by cantools gives the
  same messages, signals (by SPN, and by the name before writing) and decoded values as the Annex Database: 2,440
  frames, 0 value differences (re-run after the fixes below, both encodings, and 240 frames of the checker's made-up
  `probe-annex.xlsx`; cantools now gives every message its own name: 120 of 120, 12 of 12).
  The only differences are those the report lists: 24 cycle times of 12.5 ms not written (GenMsgCycleTime is a whole
  number) and, in Windows-1252, 5 "Ω" signs written as "?" (kept with UTF-8).
- **Tests** (`dbc-write.test.ts`, 12 at first, 25 after the fixes below): the name rule; a hand-made Database written to exactly the text typed in the
  test; read back equal; a hand-made DBC with most statements (multiplexing with `SG_MUL_VAL_`, floats, `BO_TX_BU_`,
  signals in no message, enum, HEX, FLOAT and STRING attributes) read, written and read back equal and decoded equal,
  and written the same a second time; renamed names with their references (`SG_MUL_VAL_`, `CM_`); each report item; a
  made-up Annex workbook to DBC and back.
- **Browser (Chromium, Playwright, deviceScaleFactor 1):** the example `j1939.log` and `example-10s.asc` with
  `demo-annex.xlsx` and `example.dbc`; "Save as DBC" on each downloaded `demo-annex.dbc` and `example-written.dbc`; the
  originals removed and the downloaded files opened: J1939 matching proposed again from VFrameFormat, the plot picker
  listed the same 17 signals as with the originals, and SPN 590003 (made up) plotted 29 samples from the saved file. No
  console errors, no requests to other sites.
- **Not yet checked:** any DBC written here in Vector CANdb++ or another vendor's tool (D2); attribute definitions the
  writer makes for Annex texts have no range, which cantools accepts and CANdb++ has not been tried with; a real
  Digital Annex.

## Calculated signals (web/calc-parse.ts, web/calc-eval.ts, web/calc.ts) (2026-12-22)

No outside values: the rules are the tool's own (methods page, "Calculated signals"; DECISIONS.md 2026-12-22). What is
checked is that the interpreter follows them.

- **Unit tests (`calc.test.ts`, 21 tests):** parser precedence, `^` right to left and before a leading minus, 26 error
  cases each with its column; every operator and function with its NA rule and NA reason; bit operations above 32 bits
  and at the 2^53 − 1 limit; the trigger and previous-value rule (equal time stamps, NA samples, a trigger the formula
  does not use); deriv, integral, movavg and delay against examples worked out by hand in the test's comments; circles
  (two and three signals, through a trigger) and their users; references (J1939 senders, channel and file qualifiers,
  ambiguity, the shortest unique form); the part file and the project file round trip.
- **Brute-force reference (in the same tests):** 300 random formulas (depth 4, every function) on random series with
  NA values and repeated times, evaluated by the tool in random block sizes and by a sample-by-sample reference written
  from the stated rules: every value (relative 1e-9) and every NA reason equal.
- **Independent implementation with pandas 3.1.2 and numpy 2.5.5 (22 Dec 2026):** 22 formulas (arithmetic, division by
  zero, sqrt and ln domains, min and max, deriv, integral with and without NA, movavg over 0.5, 1 and 2 s, delay 0.25,
  0.3 and 1.5 s, bit operations, three-valued logic, power, round and %, atan2, isna) on 3 random sets (inputs of
  100,000, 60,000 and 30,000 samples, about 3 % NA, about 5 % repeated times), written again by hand with `merge_asof`
  (backward, exact matches allowed) for previous values, `rolling` with a time window, `diff` and `cumsum`. NA positions
  compared exactly, values to 1e-9 relative: 21 of 22 formulas equal in each set (largest difference 2.2e-13 relative).
  The one difference is intended: in `[a] ^ [b]` numpy follows IEEE 754 (NaN^0 = 1, 1^NaN = 1) where the tool gives NA
  for an NA input (217, 233 and 224 rows; 0 once numpy's result is set to NA where an input is NA). Run files' SHA-256:
  seed 1 `51d8f8a2…`, seed 2 `c1331338…`, seed 3 `95030c80…` (scripts and files kept outside the repository).
- **Speed:** 10 million trigger samples, a second input, 9 steps: about 1.4 s in Node 22 (the decoding of the inputs is
  not included; it is that of Plots and Convert).
- **Browser (Chromium via Playwright, 22 Dec 2026):** on the hand-made ASC log and DBC used for phases 5 to 7: a formula
  typed, one built with "[" autocomplete and the picker, a typing error (column and mark shown), a circle of two
  (reported on both); part file saved, entries removed and loaded back; calculated signals plotted (cursor values worked
  out by hand: 87 km/h × 2 = 174), edited (the plot followed), exported to CSV and XLSX (the about block lists formula,
  trigger and inputs), saved in a project and loaded in a fresh page with the files opened again; no console errors,
  no requests to other sites. Phone width (390 px): usable in one column.
- **Independent check (22 Dec 2026, snapshot e5927cc, `check-calc.md`):** a separate session wrote its own tokenizer,
  parser and vectorised reference from the methods page (numpy `searchsorted`, `math.fsum`) and ran 1,500 random
  formulas (block sizes 4096 and 7) and 39 hand-worked edge cases. No wrong value from ordinary data; 14 findings, all
  fixed. Each fix has a test in `calc-check.test.ts` named after the finding ("check C1: ..." to "check C14: ..."),
  and every one of them was run on the checked code (`git archive HEAD`) and failed there.

  | # | Finding | Fix |
  |---|---|---|
  | C1 | two frames of one message with one time stamp were mixed (`[M.b] − 10·[M.a]` gave −10) | inputs from the trigger's own message read from the trigger's frame (DECISIONS) |
  | C2 | 1,000 brackets or a 6,000-term sum overflowed the stack; the worker's signal list stopped | nesting limit 100, tree depth 1,000, FormulaError with a position; compileList never throws; the catalogue catches |
  | C3 | `constructor(1)`, `toString(1)` parsed | `funcOf` with `Object.hasOwn` |
  | C4 | `movavg(x, 0)` saved, error without a column | `checkFormula`: compile's checks are FormulaErrors at the argument |
  | C5 | file `trace[1]@x.asc`, long names with "[", same-named files could not be written; the picker wrote text that did not parse | escapes `\[ \] \@`, split at the first unescaped "@", `file#n` (DECISIONS) |
  | C6 | duplicate, " X " or "A.a" names from files: wrong status, a hidden decoded signal | names trimmed and checked on load, status per place, unusable names out of the Resolver and the catalogue |
  | C7 | movavg NA for ever after an overflow of its running sum | sum worked out again from the window; mean as Σ x/n when the sum overflows |
  | C8 | `atan2(-[y], [x])` gave −π for y = 0 | y + 0 |
  | C9 | `!0+1` was 0 | `!` at unary precedence (DECISIONS) |
  | C10 | the integral was NA at the first NA sample, where it is known | known there, NA from the next sample |
  | C11 | 0/1 and whole-number results allowed linear fill | kind from the formula: one-bit or integer-coded |
  | C12 | "samples put in time order" note of an input lost | passed on to the calculated signal's note |
  | C13 | U+2212 in the tab's own help rejected; NBSP rejected invisibly; lone surrogates in messages | accepted; whole code point and U+ number named; columns by code point |
  | C14 | `movavg([a], 1e6)` on 10 M samples used +320 MB to give NA | nothing kept when the window is longer than the data; delay keeps only samples it can use |

  Re-runs on the fixed code (the checker's scripts in a copy with their imports pointed at the working tree):
  `deep.ts` every deep or long case a FormulaError (was RangeError from 1,000 brackets, 5,000 signs, 10,000 terms);
  `deep2.ts` compileAll returns for 3,000 to 10,000 terms (10,000 threw); `probe1.ts` `!0+1` = 2, `1 + !0` = 2,
  `atan2(-0,-1)` = π, the five built-in object names "Unknown function", the five windows FormulaErrors with columns
  9 to 11, `1−2` = −1, NBSP accepted, "😀 (U+1F600)"; `resolver.ts` (picker text in brackets) every signal's text
  parses and resolves to it, including `trace[1]@x.asc` and both `drive.asc` files (`#1`, `#2`), and the suggestions
  parse; `deps.ts` "A.a" no longer hides the decoded A.a; `space.ts` catalogue name "X"; `mavg.ts` 1.7e308 case
  NaN NaN 8.5e307 1 1 1 (was NaN throughout); `perf.ts` `movavg([a], 1e6)` +3 MB, 138 ms (was +319 MB, 476 ms),
  others unchanged in time; the same-frame case through `evaluateCalcs` with frame numbers: `[M.b] − 10·[M.a]` =
  0, 0, 0, 0 (was 0, −10, 0, 0), `[M.a] − [M 0x001.a]` 0 throughout (`movavg([M.a], 1)` still 1 then 1.5 at one
  instant: two samples, as documented). The 1,500 random formulas and 39 edge cases against the checker's reference:
  the differences are only the two rules changed on purpose (`!`, the integral at an NA sample); with its reference
  changed for those two rules, 0 differences apart from the kinds it had accepted (a number straight against a word
  such as `2and`, an error; `[c] % cos(...)` with c up to 2^40, a 1-ulp cosine difference magnified by fmod).
- **Not yet checked:** in browsers other than Chromium; against another program's calculated channels (for example a
  Vector or PEAK tool) on a real log; on files larger than the memory budget (phase 9).

## Fixes

- 2026-12-20, independent check of phases 5 to 7 (findings W1 to W6, E1 to E7, D1 to D11): see the table in "Log writers,
  export, plots and diagnostics". The fixes are being applied; each gets a test, and the reviewer's runs are repeated on the
  fixed code and recorded here.
- 2026-12-20, independent check of the database parts (findings F1 to F17): see the table in the section above.
- 2026-12-20, independent check of the DBC writer at e318b25 (findings B1 to B13, observation O1). Each fix has a test in
  `dbc-write.test.ts` named after the finding ("B1: ..." to "B13: ...") or, for O1, in `decode.test.ts` ("a whole-number
  factor whose product is beyond the float range ..."); every one of them was run on the code before the fix and failed.

  | # | Finding | Fix |
  |---|---|---|
  | B1 | attribute values equal to the default dropped; cantools lost bus baud rates and signal start values | the parser keeps which attributes the file gives (`attrsInFile`); those are written even when equal to the default, as cantools writes every value it read |
  | B2 | an Annex group label written as the message's long symbol; texts with spaces as long symbols; two PGs with one label collided in cantools | long symbols hold only DBC names (the source DBC's own long name, or the cleaned name before the cut); the name before any other change in `MessageNameInSource` / `SignalNameInSource`; the label only in `Label` |
  | B3 | a multiplexor cut to 32 characters stopped its signals decoding in cantools | such a multiplexor gets no long symbol (full name in `SignalNameInSource`) and is counted in the report; a multiplexor whose long name comes from the source is written as read, with a note. The 32-character limit is kept: it is the limit the writer follows for other tools, and cantools then decodes the file the same (made-up selectors: 355 of 800 frames differed in cantools, now 0) |
  | B4 | an Annex range beyond 2^53 written without a report line | numbers beyond 2^53 reported whatever the source; factors and offsets too unless written as the DBC file's own text |
  | B5 | problems beyond the reader's 5,000 reported as "1 warning ... written as read" | their number is reported as its own item, saying it is not known which lines they were |
  | B6 | Annex rows that are in the file listed as "Not in this file"; the page said the report names them | a repeated SPN with the same cells, a PG data length that differs and formula cells without a result are notes; the page says the report counts them and the not-decodable list names them |
  | B7 | the report piled up in the database comment on each save | the report ends with a fixed line; a report at the start of the comment is replaced on the next save |
  | B8 | an attribute named `__proto__` lost its range and default | definitions held in a Map |
  | B9 | a message named `VECTOR__INDEPENDENT_SIG_MSG` was lost on reading | "_" put in front, counted as a changed name |
  | B10 | nodes with long names counted as changed, short names could swap | the parser keeps each node's short name (`nodeShortNames`); the writer uses it |
  | B11 | a UTF-8 file read back wrong by default, with no note | a report note, and the encoding choice says to open the file as UTF-8 |
  | B12 | parts of the source dropped while the report said "Everything the tool read is in this file" | the reader counts a second `VERSION`, a `BA_` with several objects, an attribute range with one or more than two numbers, a whole-number attribute with a fraction, a repeated value key and a repeated `SG_MUL_VAL_`; the report says "Everything the tool kept from the source"; the methods page lists the reader's rules |
  | B13 | SPN numbers above the declared range written with no note | attribute values outside their definition's range are reported (a range of 0 to 0 is taken as none, as files cantools wrote use it). The demo and test Annexes keep their made-up SPNs above 524,287 on purpose, so none can be taken for a real one; their reports now say so |
  | O1 | the decoder threw for a whole-number factor whose product is beyond the float range | such a value is shown as NA, "beyond the 64-bit float range", on all four paths |

  Re-runs on the fixed code (the checker's scripts with their imports pointed at the working tree): 95 DBC files read,
  written and read again by this tool, 0 differences; cantools as above; the made-up multiplexor file decodes in
  cantools as in the tool; the checker's random databases (4 seeds, 2,080 databases, both encodings) show no long symbol
  that is not a DBC name, every non-empty name before kept, and no other difference than characters Windows-1252 cannot hold
  (reported); its made-up Annex workbooks give 12 messages with 12 names in cantools, and the 64-bit range is reported.
  Not changed: an enum attribute whose list repeats a text is written with the first index of that text (same text).

- 2026-12-20, independent check of the text readers (ASC, TRC, candump, format recognition):
  - ASC: frames in a second or later trigger block now count from that block's date, placed after the first block's
    date (python-can asc.py:359-366); before, they counted from the first block's date with the offsets restarted.
  - ASC: an error frame in a `CANFD` line is no longer marked CAN FD; a remote frame without a length code gives
    -1 (not given), not 0; `CANFD` lines with no flags field and 8 bytes or fewer, or whose length code and data length
    disagree, are skipped and counted instead of read as CAN FD; channels below 1, `date`/`base` lines after the first
    record, and a token followed by `=` taken as a remote length code are no longer accepted; times past 2^53 ns are
    skipped and counted (ASC and candump), as TRC already did.
  - candump: fractions other than 6 or 9 digits are skipped and counted (canplayer.c:456-468); `-tz` logs are told
    apart by their seconds padding and shown with no date; `DROPCOUNT` lines become events; line citations in lib.c
    corrected; the frame-text parser rewritten in the tool's own structure, with the same results.
  - TRC: a UTF-8 byte-order mark is ignored (also ASC, candump and recognition); `$STARTTIME` past the year 9999 is not
    read and the start text says how exact its digits are; both `l` and `L` columns, a 2.1-style error row in a 2.0
    file, and 2-byte warnings after 1.0 have their own skip kinds.
  - Recognition: a leading `;` alone no longer makes a file TRC (an INI file was taken for one); `LOGG` followed by
    text is not BLF; ASC frame lines without a header, TRC 1.0 rows without a header and candump CAN XL lines count
    as hints; candump fractions must be 6 or 9 digits.
  - Tests added so that every one of 71 single-line changes to these readers (the checker's 44 plus 27 for the new
    behaviour) makes a test fail; before, 9 of the checker's 44 went unnoticed.
- 2026-12-20, independent check of the BLF reader (/tmp/work/check-blf.md, findings F1 to F13):
  - Type 73 error frames: the frame no longer carries the identifier (Vector's converter writes 0xFFFFFFFF there,
    shown before as identifier 1FFFFFFF, 29-bit), nor a length code or data; the raw id, dlc byte and data bytes are in
    the error's details (F1; F6 is then moot). Type 2 error frames give length code -1 (none in the format), not 0.
  - Texts (types 65, 92, 96) end at their first zero byte (F2). A global marker whose texts run past its object, as
    Vector's converter writes it, is read to the object's end instead of skipped (F3).
  - Types 101 and 104: the data length is the valid data bytes present in the object (vector_blf), no longer cut at the
    ext data offset (python-can); files where the two readings differ are counted under their own kind (F4).
  - An unread object that runs past the end of the file is reported as cut short (F5). A type 104 error frame with a
    length code over 15 is kept without length code or data, and counted (F7).
  - zlib containers are unpacked in fixed 16 kB slices of packed bytes whatever the pieces pushed, stopped at their
    stated unpacked size, and reported when smaller than stated or when the zlib check value does not match (F8).
  - Comments: which facts rest on one source, the relocatable byte's position, the header-size rule as the reader's own
    with its evidence, direction 1 = Tx from python-can only; the methods page says the same (F10). The constant
    `CAN_MSG_EXT` renamed `EXT_ID_BIT` (F13).
  - "BLF data shorter than stated" is one entry per file with the count (issue_1905.blf: 1 entry for 22 objects, was
    22); one cut gives one entry, naming the object it cut (F11). Time stamps above 2^53 ns are counted once per file;
    padding must be zero bytes (F12).
  - Tests (F9): new fixtures, hand-built with a distinct, non-symmetric value in every field, for every read type, plus
    the cases above. Of 72 single changes to the reader (the checker's 50, adapted, and 22 for the new rules), 71 make
    a test fail; the one left (type 101 channel read as `u16 & 0xff` instead of `u8`) gives the same value for every
    input. Before: 21 of the checker's 50 went unnoticed.
  - Not changed: a corrupt container size that swallows the following containers (F12, E15) is still counted as
    "BLF object type 10" inside it; restarting at the top level is left for the owner.
- 2026-12-20, independent check of the J1939 parts (findings F1 to F16): see the table in "J1939 and the Digital Annex reader".

## Configuration file, version 3 (web/config.ts, web/ui-project.ts, web/ui-remember.ts), 22 Dec 2026

- Unit tests (`config.test.ts`): a configuration with every setting away from its default, and one with every default,
  read back equal and saved again to the same text; a damaged file: 13 kinds of unusable field each listed and replaced
  by its default, references to files not in the file left out, and what was read reads back with no further loss;
  version 2 files load with no settings and nothing reported; a version 4 file is refused; file numbers mapped both
  ways, calculated signals kept as -1. `project.test.ts` (versions 1 and 2) unchanged and passing.
- Headless Chromium (Playwright 1.63, 1600x1000, device scale 1; script and pictures outside the repository): two
  hand-made ASC logs and one DBC opened; set a time offset, a folded file, a DBC save encoding, open Channels and
  Memory, budget 512 MB, a calculated signal, an identifier filter, "Since previous row", find text with a scope and
  match case, go to a time, one expanded and one selected row, two plots with four signals (one calculated), zoom and
  pan, cursors A and B, fixed and right-side axis limits, a hidden signal, straight line with markers, grid off, box
  drag, clock time, XY settings, Diagnostics settings and a fault text row, Convert settings in both parts, "Trace
  beside plot". Saved; page reloaded; configuration loaded; files opened with the folder picker (files in a folder and a
  subfolder, plus one not named): saved again, the JSON equal to the first apart from the time saved. Again with
  "Choose these files" in another order, with "Put the settings back again" pressed once more: the same. Screenshots of
  Set-up, Diagnostics, Plots (with the trace beside), Convert and Calculated compared pixel by pixel: Set-up and
  Diagnostics identical; the others differ only by status lines that are not settings ("4 added.", "Added Double
  speed…", the go-to result, the plot's status line). A folder holding a log with the right name and size but other
  content: opened, its SHA-256 found different, closed again and reported; "Put the settings back now" with no file
  open listed each item not put back (the three files, each plot signal, the XY signal, the clock time, Convert's channels and export signals). A version 2 file loaded and said it holds no tab settings. No console errors; no
  request to any other site.
- Remembering files, headless Chromium: the option is shown; ticking it stores nothing (`indexedDB.databases()` empty);
  a handle made by the page (origin private file system) stored in the same database was found after a reload,
  offered for the configuration, and refused because its size had changed; "Forget" deleted the database. Not tried:
  the browser's own file picker and permission prompt (they cannot be driven headless), and other browsers. Browser
  support from MDN's browser-compat-data 8.1.14 (17 Dec 2026): `showOpenFilePicker`, `requestPermission` and
  `getAsFileSystemHandle` Chrome 86 and Edge 86, not Firefox or Safari; `webkitdirectory` Chrome 7, Edge 13, Firefox 50,
  Safari 11.1.

## Offline copy (pages/offline.astro), 22 Dec 2026

| What | Result | How | Date |
|---|---|---|---|
| Offline copy opened from disk: every tab, Annex to DBC, BLF and CSV out, calculated signals, configuration save and load, plot export (PNG, report, interactive page, both opened from disk); no request other than the file itself and blob: worker; no console errors | Checked | Chromium 158 headless, file:// (/tmp/check/offline/check.cjs) | 2026-12-22 |

Not tested: Firefox, Safari, Edge, real phones; "remember files" in the offline copy.

## Large files and several files (web/store.ts, web/fast-scan.ts, web/align.ts), 23 Dec 2026

All logs were made up (not committed): candump of 2, 10 and 37.75 million frames, ASC of 1.6 and 10 million, TRC and BLF of
2 million. Times are from headless Chromium on a 4-core cloud computer; they will differ on other machines.

| What | Before | After |
|---|---|---|
| 37.75 million frames, candump, 1.9 GB, 1,024 MB budget: read | 73 s, stopped at 36.96 million | 12 to 13 s, whole; 530 MB counted, page process at most 726 MB while reading |
| The same with a 300 MB budget | not tried | 13 s, whole; a search in the data 17 s (3.6 s at 1,024 MB), one signal 16 s (2.4 s), Diagnostics 14 s (4.2 s) |
| 10 million frames, ASC, 635 MB: read | 22.7 s | 5.1 s |
| 10 million frames in 40 files, opened in reverse order | not measured | read in 7.6 s, merged view 0.1 s |
| 5 million frames in 12 overlapping files | not measured | read in 5.1 s, merged view 0.3 s |

An early Diagnostics run used about 4 GB; the made-up log had a different fault code in each DM2 message. With that
corrected the page process stayed at 1.6 GB. A log that really holds hundreds of thousands of different fault codes would
still use that much.

- **Against python-can 4.7.0:** ASC 1,575,497 frames; TRC 2.1, BLF and candump 2,000,000 each; this tool with a 16 MB
  budget, so that most data bytes were read again from the file: identifiers, 29-bit flag, lengths and data bytes all
  the same; times from the first frame within 0.23 µs (the precision of python-can's times, held in seconds since 1970
  as a double).
- **Fast against slow readers:** the same calls on generated files and on every frame of the logs above
  (`fast-readers.test.ts`). **Views** against a row-by-row definition, 120 random sets of 1 to 6 files
  (`paging.test.ts`); **lining up** against the trace's own merge rule, 300 random cases (`align.test.ts`).
- **Old against new version in Chromium:** the site's five example logs, the logs above and several together: file facts,
  trace rows with and without filters, one row per identifier, search, signals, Diagnostics and CSV tables the same;
  converted files byte for byte the same (ASC, BLF, TRC, candump), also with a 16 MB budget (32 MB for two files). The
  XLSX export was not compared.
- **Independent check** (another model, the code and awkward files): 9 findings, all fixed. The last frames of a log with no
  final line break, or a BLF cut off, could not be read again; choosing a format for a waiting file read it twice;
  a half-filled block could be taken for a whole one; merging more than 4 files with the budget full read the file at
  nearly every row; transport sessions arriving during a paused pass were decoded twice; Cancel on a waiting file did
  nothing until its turn; an offset was rounded in one place and not in another (up to 0.00025 ns); two on speed and the
  progress figure. After the fixes its comparison of slow and fast readers with random re-reading ran on 4,704
  made-up awkward files (3.2 million frames) with no difference. The fixes have not had a second independent read.
- **On screen** (1440 x 900 and iPhone 13 size): lining up on an event, undo, one after another, the budget button, progress and
  Cancel; no console errors and no sideways overflow. The offline copy opened the ASC log from disk.

Not tested: Firefox, Safari, Edge, real phones, real recordings of this size, BLF files over 1 GB.

## Overview, times as links, undo, example and folded heading (1 Jan 2027)

- **Unit tests** (`overview.test.ts`, 7): counts, mean time, changed bytes and the order of findings on hand-made frames and on
  the made-up example; the findings come from the same functions as Diagnostics. `config.test.ts`: the Overview's settings
  saved, read back and, when damaged, refused with words.
- **On screen** (Playwright, Chromium, 1440 x 900 and iPhone 13 size): the made-up example, and seven made-up logs with several
  databases. Choosing a stretch by dragging and by typing; its trace; time links from Overview and Diagnostics and the way back,
  with the shown file restored; the selected frame's signals in both trace modes; Plot; "Show only" and its undo; undo of a
  signal, a file and a database, with the plots returning; saving and loading the configuration. No page errors and no
  sideways overflow. The offline copy was opened from disk.
- **Large log:** 5 million made-up candump frames (230 MB): Cancel stops the overview. In Node, 10 million frames took 1.75 s,
  the longest step 41 ms.
- **Automated accessibility check** (axe, desktop): nothing on Set-up, Overview, Diagnostics and Convert; the trace grid's roles
  still fail, as before this change.

Not tested: Firefox, Safari, Edge, real phones, screen readers, real recordings. No independent check of this change.

## Logs far apart, trace roles, phone controls (1 Jan 2027, version 0.11.0)

- **Unit tests:** `align.test.ts`: when the offer is made (a two-day pause, the one-minute and ten-times limits on both sides,
  overlapping files counted once, offsets, a file without a start time); places and lining up with every file at zero, by
  the trace's own merge rule. `config.test.ts`: the setting saved and read back; a file without it loads with no complaint.
- **On screen** (Playwright, Chromium, 1440 x 900 and iPhone 13 size): four made-up logs, one dated a year before the others:
  the offer, both choices, the plot axis (0 to 31,544,713 s before, 0 to 10 s after), the trace's order, "Clock as recorded"
  switched off, a merged conversion, the setting saved and loaded again. No page errors, no sideways overflow.
- **Automated accessibility check** (axe-core, WCAG 2 A and AA, 2.1, 2.2 and best-practice rules, and the label-in-name rule; "region" left
  out): nothing on the trace (time order, a row expanded, one row per identifier, no matching rows), Plots and Set-up, at
  both sizes. Before: three rules failed on the trace. In Chromium's accessibility tree, every row of the grid holds only
  cells.
- **Phone:** with the example drive open, the first trace row starts 371 px down the page (before: 549 px) on a 664 px
  window; the tab bar ends at 136 px.
- **Found on the way and fixed:** in "One row per identifier", a filter that matched nothing left the old rows on screen and
  stopped the script (seen in version 0.10.0 too).

Not tested: a real screen reader, Firefox, Safari, Edge, real phones, real recordings. No independent check of this change.
