# Verification log

The tool takes no values from outside data: every value comes from the visitor's file. What is checked is that each
reader reads each file format as its sources describe it. Each reader was compared frame by frame with python-can
4.7.0 (whose `can/io/*.py` are byte-identical to commit 81c2712) on python-can's sample files and on larger files
made for the check. Fields compared for every frame: time, identifier, 29-bit flag, remote, error, CAN FD, BRS, ESI,
direction, channel, length code, data. Sample files are never committed (D10); the scripts and files were kept
outside the repository. "python-can" and "ours" give the number of frames each reader returned.

| Item | Status | Checked against | Date |
|---|---|---|---|
| ASC reader | Checked against python-can, with every difference explained (tables below) | python-can 4.7.0 reader; python-can test data at 81c2712; 4 synthetic files | 2026-12-20 |
| TRC reader | Checked against the specification's examples and python-can (tables below) | PEAK CAN TRC File Format, last update 2025-08-04 (sha256 `74cdfcab7d30c11487b6af9d1fee2fc94c1259aad556f32b8f3471f6c0508811`); python-can 4.7.0 | 2026-12-20 |
| BLF reader | Checked against python-can and Vector binlog-written files (tables below) | python-can 4.7.0; vector_blf test files at 3512fc2 | 2026-12-20 |
| candump reader | Checked against python-can (table below) | python-can 4.7.0 CanutilsLogReader | 2026-12-20 |
| Format recognition | Checked: every .asc, .blf and .trc file in python-can's test data recognised as its format (including TRC 1.0 with no `$FILEVERSION`); .gz, .py and .json files give none | python-can test data at 81c2712 | 2026-12-20 |
| Worked examples on the methods page (one ASC, TRC and candump line each) | Checked: each line run through the reader gives the values worked out by hand | The tool's readers and `fmtDateTime` | 2026-12-20 |
| Independent check of each reader against its sources (separate reviewer) | In progress | – | – |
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
  no 29-bit flag and no direction.

## ASC (web/fmt-asc.ts)

Sample files, python-can test data at 81c2712:

| File | sha256 | python-can | ours | Differences and explanation |
|---|---|---|---|---|
| issue_1256.asc | `0218cd00477436f7bf65e6e5874ec309718fe95e2669c014baa71ee4034d97cb` | 1457 | 1457 | none |
| issue_1299.asc | `6399b7a854ff9818def6982fd1e7e6683bb936a4c7a63d53af60177f48181ebd` | 4 | 4 | length code convention only (one "d D" classic frame) |
| logfile.asc | `e3501125412852bdfa62b59dab51dc09009d92a6b1215e7a86f01fc5bef4549b` | 20 | 20 | error frame convention (4). Ours also give 3 status, 6 statistics, 4 error, 2 J1939TP, 1 comment and 3 marker events, which python-can ignores (asc.py:374-377, 393-395) |
| logfile_errorframes.asc | `72bf18b0a9fcb30b3a2af161e64d4a0ea258e321f6c62ef04e9e183fcfade53b` | 12 | 12 | error frame convention (3) |
| single_frame.asc | `5f612f59641f4b6fe817762cbc50a9df85affde6cad3fd4fe9bee8bcbbb8211a` | 1 | 0 | Line 6 is a Classical CAN line with length code hex 40 and 64 bytes, written by python-can's own writer (asc.py:578). python-can keeps 8 of the bytes; ours skip and count the line ("length code over 15"): 0x40 is not a CAN length code and no source shows a classic line with more than 8 bytes, so ours do not guess which bytes count. Not a file a Vector tool would write |
| single_frame_us_locale.asc | `1cccceb7b115654583fe869d218e4f9ae0b17a0db7bf144f50585cc2e346f016` | 1 | 1 | none |
| test_CanErrorFrames.asc | `9bcebd8731fc125761f645033d4db3c52d34b119317a7ba8e8b5a9b76c16bd5c` | 4 | 4 | error frame convention (4) |
| test_CanFdMessage.asc | `d55f0ff11f600a5cdee9288d30d3b5e83c1469d068d6c174f705f0729d40c729` | 3 | 3 | none (includes a symbolic name) |
| test_CanFdMessage64.asc | `54150153c9ecd7d0c2736f993cf4fe1f195b3344ec9d6a81bd342f89df5af32d` | 2 | 2 | none (includes a symbolic name) |
| test_CanFdRemoteMessage.asc | `64bfabbd5ae8d902ffed7afa264f4e8bea749c78bb1346d4c5da4e894f0ac5d0` | 1 | 1 | none |
| test_CanMessage.asc (and test_CanMessage.asc.gz, unpacked: the same bytes) | `1518ddf189849286fbbc48a1583672a80ed92707d776da1cecbfb68c1dd6bb3f` | 2 | 2 | none |
| test_CanRemoteMessage.asc | `06322981051b7cccbd79ea62bb6861efc308a50eb7d3e685fad5241d6c48f723` | 3 | 3 | none |

Synthetic files (5000 lines each, CRLF; classic codes 0 to 15, remote with and without a code, ErrorFrame, CANFD
error, FD data with every BRS/ESI combination and code, classic and remote frames inside CANFD lines, about 1500
symbolic names, status and statistics lines in the absolute files):

| File | sha256 | python-can | ours | Differences |
|---|---|---|---|---|
| synth_hex_abs.asc | `31df5d210c1968a78e8142e5f02997608ed83f7756b3bace65dd45a1b9fc9231` | 4593 | 4593 | conventions only |
| synth_dec_abs.asc | `c5f22db14a592768657469d1975fe6995e8f4793ba4b743758bffbb9bf177d84` | 4571 | 4571 | conventions only |
| synth_hex_rel.asc | `75d2ba8d4744c620463f175226d993b03fc4f4d3e2d5f5e5a0ceae8a5a655aed` | 5000 | 5000 | conventions only; summed relative times equal to the ns |
| synth_dec_rel.asc | `0b3d0b4b531fc4711a9040dbcdc682036b14d08adfaeaf3fdcdd5eef1fe6da9a` | 5000 | 5000 | conventions only; summed relative times equal to the ns |

Deliberate differences, hand-written file edge.asc (`timestamps relative`, sha256
`d8ae2efe594436f4058dadc4e3540709a1b6b9c150bae9d4fc21f7c3f3b2a301`): python-can 8 frames, ours 6, plus 1 statistics
event, 1 other event and 2 skipped lines.

| Line | python-can | ours | Why |
|---|---|---|---|
| Statistic line (gap 0.05 s) between two frames | not counted in the running time | counted: later frames 50 ms later | No source settles it (DECISIONS.md, 2026-12-20). **Not yet checked** against a Vector file |
| `r F` (remote, code as a hex letter) | code 0 (asc.py:231-233 keeps only digits) | code 15 | The writer writes the code in hex (asc.py:575) |
| `d D` classic | code 8 | code 13, 8 bytes | Length code convention |
| `CANFD 1 TxRq ...` | sent frame (asc.py:253) | "other" event | No source says what a transmit request records; a request that is sent has its own Tx line |
| CANoe 7.x column order `CANFD 1 1d3 Rx ...` | frame (asc.py:253-287) | skipped and counted | Known only from python-can's test strings, which write the length code in two different bases (logformats_test.py:572-582) |
| `CANFD 1 Rx 1d3 1 0 0 0` (no flags, no data) | frame flagged both FD and remote (asc.py:320-323) | skipped and counted | No source shows what such a record means |

Not yet checked: ASC files from a current Vector tool (the samples are hand-made, from CANoe 9 to 12, or from
python-can's writer); relative times, several trigger blocks, decimal files and German month names against a Vector
tool.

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

Not yet checked: TRC files from a PEAK tool in versions 1.2 or 3.0, or holding J1939 long messages, ER, EC or EV rows,
FD types FB, FE or BI, or 2.x files with the `l` column and FD rows from a real recording.

## BLF (web/fmt-blf.ts)

Sample files, python-can test data at 81c2712:

| File | sha256 | python-can | ours | Differences and explanation |
|---|---|---|---|---|
| issue_1905.blf | `192b89141ff35aeb5b09ea7dd39aca8eddd174ddefcde6873208ba7ccf1811ba` | 22 | 22 | Each type 101 object states 64 data bytes but holds 48. python-can adds 16 zero bytes (blf.py:385-393, "mimics CANoe"); ours keep the 48 and count each object as "BLF data shorter than stated" (principle 2: never invent data). All else matches |
| test_CanErrorFrameExt.blf | `d45c5f0debd642b2354a2ab0f0e837d1240b2fe7557906a6cfc915a5a0c4f4f8` | 2 | 2 | Length code byte is 0x66 (a filler from vector_blf's test program). vector_blf: only the lower 4 bits are the code (CanErrorFrameExt.h:96), so ours give 6 and 6 bytes; python-can uses the whole byte and gives 8 bytes |
| test_CanFdErrorFrame64.blf | `96b5a6b6a56ef927a51f87c1ccda10c6f858ba7b7587a9ed339bac24044e08da` | 2 | 0 | Filler length code (0x33 or 0x22), not a CAN code (0 to 15): ours skip and count ("BLF length code above 15"). See the patched copies below |
| test_CanFdMessage.blf | `5ee6a21f3eba6f82aad0b9964a1e75e30cc38edc1b65e53f98617e7529bb1e13` | 2 | 0 | As above |
| test_CanFdMessage64.blf | `d6c4551541fd9ce76bc002275e88969d52d5a0e1bb1dd79f16b4e27ac5d1de9c` | 2 | 0 | As above |
| test_CanMessage.blf | `c04d0cb0ed2a34668e643687d9e815e0d5e395746702d2e0b82e286ca6529415` | 2 | 0 | As above |
| test_CanMessage2.blf | `ef135387f6f5b4bc13c1de2336468cc83f1c346b8d296d2d3b5c82fa4890354a` | 2 | 0 | As above |

In all 7 files, 2 objects of type 115 at the end are skipped and counted by ours; python-can ignores them silently and
vector_blf leaves them out of its object count (File.cpp:740).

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
in every file); every object read or counted. Events from ours (4 comments, 4 status, 2 statistics, 4 error, 2
other, 2 markers) were checked by hand against the values the test programs wrote (for example statistics 0x2222 =
8738, 0x33333333 = 858993459; texts "xyz"): all match. Skipped: type 115 (218), length code above 15 (10, the files
above; test_CanFdMessage64.blf here is a different file from python-can's, with the same result, and its copy with
the code set to 15, sha256 `49e3afd3ad3cd86149ebbd1b71abe563342609de92f4c1ec7cfa3d9a52177031`, gives the same 2 frames
from both), and the object types the reader does not read. The only other frame difference: test_CanErrorFrame.blf,
2 error frames (type 2, no identifier, given 0) from ours, none from python-can, which does not read type 2.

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
| test_CanFdErrorFrame64.blf | `96b5a6b6a56ef927a51f87c1ccda10c6f858ba7b7587a9ed339bac24044e08da` | 2 | 0 |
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

Larger files written by python-can's BLFWriter (seeded random: classic 0 to 8 bytes, remote, error and CAN FD frames
of every length with BRS and ESI, 4 channels, Rx and Tx, 11- and 29-bit identifiers, a global marker every 1000
frames; types 1, 73, 100 and 96 with header version 1 and 1 ns time stamps). The small files were also read in
333-byte and 65,536-byte pieces with identical results.

| File | sha256 | Settings | python-can | ours | Differences |
|---|---|---|---|---|---|
| synth_plain.blf | `305dae6c901cdb40b4ebfdd28d9fceba1e43a8605a83bbe91da2b0c2f25ce03b` | no compression | 5000 | 5000 | none |
| synth_small_containers.blf | `e6ea6c244713056189126a8b109fd1be8047a36bccecd2e7100b294520853602` | 1000-byte containers: most objects span two | 3000 | 3000 | none |
| synth_zlib.blf | `ab60fad54c988f15b311ac0a9532b6136104383c1a601057a7943506fa26e3c0` | zlib, 128 kB containers | 5000 | 5000 | none |
| big.blf | `31b98cb8c6f03c8926252c486acca15b5c2ab646599615c4a0b8ad6662bb7f1c` | zlib, 400,000 frames, 10.1 MB | 400000 | 400000 | none (read in about 0.5 s in Node 22, 1 MB pieces, peak memory 90 MB) |

Not yet checked: a BLF file from CANoe, CANalyzer or a Vector logger (none public found; the binlog-written files are
the closest); object header version 2 and 10 µs time stamps (only the tool's own test fixtures); the BRS and ESI bits
of type 104.

## candump (web/fmt-candump.ts)

| File | sha256 | python-can | ours | Differences and explanation |
|---|---|---|---|---|
| gen.log (600 lines written by python-can's CanutilsLogWriter: classic 0 to 8 bytes, 8 bytes with R/T markers, remote with length, CAN FD with BRS/ESI up to 64 bytes, error frames; interfaces vcan0 and can1; 11- and 29-bit) | `1de66a75afa171187e37a82c502e071160f9ed110005ca47f99411f7b1ea5ab6` | 600 | 600 | none, apart from conventions: error frames (python-can sets the 29-bit flag from the 8-digit text; can-utils sets it only when the error flag is not set, lib.c:206-209) and channel names |

Hand-written lines (edge.log, edge2.log): `_E` after 8 bytes gives length code 14 (lib.c:299-308), python-can 8;
`R8_9` gives a remote frame with code 9, python-can 8; dotted data `11.22...` is read (lib.h allows the dots),
python-can raises ValueError; lower-case `r`, 9-digit fractions (exact ns), a CAN XL line (skipped, "CAN XL frame")
and a time stamp in date form (skipped): as can-utils describes.

Not yet checked: a log from `candump -tz` (times from the first frame, not the epoch; the file does not say which).

## Fixes

None yet.
