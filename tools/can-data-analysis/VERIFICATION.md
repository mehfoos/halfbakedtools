# Verification log

The tool takes no values from outside data: every value comes from the visitor's file. What is checked is that each
reader reads each file format as its sources describe it. Each reader was compared frame by frame with python-can
4.7.0 (whose `can/io/*.py` are byte-identical to commit 81c2712) on python-can's sample files and on larger files
made for the check. Fields compared for every frame: time, identifier, 29-bit flag, remote, error, CAN FD, BRS, ESI,
direction, channel, length code, data. Sample files are never committed (D10); the scripts and files were kept
outside the repository. "python-can" and "ours" give the number of frames each reader returned.

| Item | Status | Checked against | Date |
|---|---|---|---|
| ASC reader | Checked against python-can, with every difference explained (tables below); re-run after the independent check's fixes | python-can 4.7.0 reader; python-can test data at 81c2712; 7 synthetic files (3 with three trigger blocks) | 2026-12-20 |
| TRC reader | Checked against the specification's examples and python-can (tables below) | PEAK CAN TRC File Format, last update 2025-08-04 (sha256 `74cdfcab7d30c11487b6af9d1fee2fc94c1259aad556f32b8f3471f6c0508811`); python-can 4.7.0 | 2026-12-20 |
| BLF reader | Checked against python-can and Vector binlog- and converter-written files (tables below); re-run after the independent check's fixes | python-can 4.7.0; vector_blf test files (events_from_binlog, events_from_converter, errors) at 3512fc2 | 2026-12-20 |
| candump reader | Checked against python-can (table below); hand-written lines against can-utils' candump.c, lib.c and canplayer.c; re-run after the independent check's fixes | python-can 4.7.0 CanutilsLogReader; can-utils at 23e29e5 | 2026-12-20 |
| Format recognition | Checked: every .asc, .blf and .trc file in python-can's test data recognised as its format (including TRC 1.0 with no `$FILEVERSION`); .gz, .py and .json files give none; every synthetic ASC, TRC and candump file of these checks recognised (a TRC 1.0 file with no header by its `.trc` name) | python-can test data at 81c2712 | 2026-12-20 |
| Worked examples on the methods page (one ASC, TRC and candump line each) | Checked: each line run through the reader gives the values worked out by hand | The tool's readers and `fmtDateTime` | 2026-12-20 |
| Independent check of each reader against its sources (separate reviewer) | Done: TRC sound; BLF 13 findings and text readers 18 findings, all fixed; a re-check of the fixes found 29 of 31 fixed, 1 partly (a container object inside the stream still hides the containers after it, counted), 1 needing no change, and 5 new small items, of which the length code of ASC and TRC error frames (now NA) and the candump error frame identifier (now none) are fixed | PEAK TRC specification 2025-08-04; python-can 81c2712; vector_blf 3512fc2 and its Vector-written test files; can-utils 23e29e5 | 2026-12-20 |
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

## Fixes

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
