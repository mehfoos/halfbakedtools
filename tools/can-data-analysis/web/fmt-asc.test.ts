import { test } from "node:test";
import assert from "node:assert/strict";
import { readAsc, parseAscDate } from "./fmt-asc.ts";
import { F_EXT, F_FD, F_BRS, F_ESI, F_RTR, F_ERR, F_TX, F_DIR_KNOWN } from "./frames.ts";
import type { FileInfo, LogEvent } from "./frames.ts";

function bytesOf(s: string): Uint8Array { return Uint8Array.from(s, (x) => x.charCodeAt(0)); }

function run(chunks: Uint8Array[]) {
  const out: unknown[] = [];
  const infos: FileInfo[] = [];
  const r = readAsc({
    info: (i) => { infos.push(i); out.push({ info: true }); },
    frame: (t, id, ch, flags, dlc, data, off, len) => out.push({ t, id, ch, flags, dlc, data: Array.from(data.subarray(off, off + len)) }),
    event: (e: LogEvent) => out.push({ event: e }),
    skipped: (kind, where, sample) => out.push({ skipped: kind, where, sample }),
  });
  for (const c of chunks) r.push(c);
  r.end();
  return { out, info: infos[infos.length - 1] ?? null, infos };
}
const runText = (s: string) => run([bytesOf(s)]);
const same = (a: unknown, b: unknown) => assert.deepEqual(a, b);
const frames = (out: unknown[]) => out.filter((o) => (o as { t?: number }).t !== undefined && (o as { id?: number }).id !== undefined);
const RX = F_DIR_KNOWN;
const TX = F_DIR_KNOWN | F_TX;

// Written by hand for this test, in the layouts seen in python-can's sample files (see fmt-asc.ts).
const MAIN = [
  "date Sam Sep 30 15:06:13.191 2017",                                          // 1
  "base hex  timestamps absolute",                                              // 2
  "internal events logged",                                                     // 3
  "// version 9.0.0",                                                           // 4
  "// a comment line",                                                          // 5
  "Begin Triggerblock Sat Sep 30 10:06:13.191 PM 2017",                         // 6
  "   0.000000 Start of measurement",                                           // 7
  "   0.015991 CAN 1 Status:chip status error passive - TxErr: 132 RxErr: 0",   // 8
  "   1.015991 2  Statistic: D 0 R 0 XD 0 XR 0 E 0 O 0 B 0.00%",                // 9
  "   2.501000 1 ErrorFrame",                                                   // 10
  "   2.501010 1 ErrorFrame ECC: 10100010",                                     // 11
  "   2.501020 2 ErrorFrame Flags = 0xe Code = 0x82 Position = 5",              // 12
  "   2.510001 2 100 Tx r",                                                     // 13
  "   2.520002 3 200 Rx r Length = 1704000 BitCount = 145 ID = 88888888x",      // 14
  "   2.584921 4 300 Tx r 8 Length = 1704000",                                  // 15
  "   3.098426 1  18EBFF00x       Rx d 8 01 A0 0F A6 60 3B D1 40    Length = 273910 BitCount = 141 ID = 418119424x", // 16
  "   3.297743 1  J1939TP FEE3p        6    0  0   -   Rx   d 3 A0 0F A6",       // 17
  "   4.000000 1  3FF             Tx   d D 55 AA 01 02 03 04 05 06  Length = 232016", // 18
  "   4.100000 1  123x            Rx   d 40 00 01 02 03 04 05 06 07",           // 19: length code 0x40
  "   4.200000 1  7A0             Rx   d 4 01 02",                              // 20: missing bytes
  "  30.005021 CANFD   1 Rx        300                                   1 0 8  8 11 c2 03 04 05 06 07 08   102203  133   303000 e0006659 46500250 4b140250 20011736 2001040d", // 21
  "  30.005071 CANFD   3 Tx        30a  Some_Name_12                  1 1 9 12 01 02 03 04 05 06 07 08 09 0A 0B 0C   102203  133   303000 e0006659", // 22
  "  30.300981 CANFD   3 Tx     50005x                                0 1 5 0 140000 73 200050 7a60 46500250", // 23
  "  30.400000 CANFD   2 Rx        123  0 0 1 1 AB 0 0 0",                      // 24: classic frame in a CANFD record
  "  30.806898 CANFD   5 Tx ErrorFrame Not Acknowledge error, dominant error flag fffe c7 31ca", // 25
  "  31.000000 CANFD   1 TxRq 1 0 0 1 1 01",                                     // 26
  "  31.100000 CANFD   1 1d3 Rx 1 0 d 8 8 78 88 00 00 00 00 0c e6",              // 27: CANoe 7.x order
  "  31.200000 CANFD   1 Rx 1d3 1 0 0 0",                                         // 28: no flags, no data
  "  31.300000 SV: 1 0 1 Env::Var = 3",                                          // 29
  "something else",                                                              // 30
  "",                                                                            // 31
  "End TriggerBlock",                                                            // 32
].join("\r\n") + "\r\n";

test("asc: header, frames, events and skipped lines", () => {
  const { out, info, infos } = runText(MAIN);
  const start = Date.UTC(2017, 8, 30, 22, 6, 13) + 191;
  same(info, {
    format: "asc", version: "9.0.0", start: { text: "Sat Sep 30 10:06:13.191 PM 2017", ms: start, utc: false }, resolutionNs: 0,
    notes: [
      ["Date", "Sam Sep 30 15:06:13.191 2017"], ["Number base", "hex"], ["Time stamps", "absolute"],
      ["Internal events", "logged"], ["Trigger block", "Sat Sep 30 10:06:13.191 PM 2017"],
    ],
  });
  // before the first record, and again when the trigger block gives the start time
  assert.equal(infos.length, 2);
  same(infos[0].start, { text: "Sam Sep 30 15:06:13.191 2017", ms: Date.UTC(2017, 8, 30, 15, 6, 13) + 191, utc: false });
  const expected: unknown[] = [
    { info: true },
    { event: { t: null, ch: null, kind: "comment", text: "a comment line" } },
    { info: true },
    { event: { t: null, ch: null, kind: "marker", text: "Begin Triggerblock Sat Sep 30 10:06:13.191 PM 2017" } },
    { event: { t: 0, ch: null, kind: "marker", text: "Start of measurement" } },
    { event: { t: 15991000, ch: 1, kind: "status", text: "chip status error passive - TxErr: 132 RxErr: 0", fields: { TxErr: "132", RxErr: "0" } } },
    { event: { t: 1015991000, ch: 2, kind: "stats", text: "Statistic: D 0 R 0 XD 0 XR 0 E 0 O 0 B 0.00%", fields: { D: "0", R: "0", XD: "0", XR: "0", E: "0", O: "0", B: "0.00%" } } },
    { t: 2501000000, id: 0, ch: 1, flags: F_ERR, dlc: -1, data: [] },
    { event: { t: 2501000000, ch: 1, kind: "error", text: "ErrorFrame" } },
    { t: 2501010000, id: 0, ch: 1, flags: F_ERR, dlc: -1, data: [] },
    { event: { t: 2501010000, ch: 1, kind: "error", text: "ErrorFrame ECC: 10100010", fields: { ECC: "10100010" } } },
    { t: 2501020000, id: 0, ch: 2, flags: F_ERR, dlc: -1, data: [] },
    { event: { t: 2501020000, ch: 2, kind: "error", text: "ErrorFrame Flags = 0xe Code = 0x82 Position = 5", fields: { Flags: "0xe", Code: "0x82", Position: "5" } } },
    // no length code in the file: dlc -1, never 0
    { t: 2510001000, id: 0x100, ch: 2, flags: F_RTR | TX, dlc: -1, data: [] },
    { t: 2520002000, id: 0x200, ch: 3, flags: F_RTR | RX, dlc: -1, data: [] },
    { t: 2584921000, id: 0x300, ch: 4, flags: F_RTR | TX, dlc: 8, data: [] },
    { t: 3098426000, id: 0x18ebff00, ch: 1, flags: F_EXT | RX, dlc: 8, data: [0x01, 0xa0, 0x0f, 0xa6, 0x60, 0x3b, 0xd1, 0x40] },
    { event: { t: 3297743000, ch: 1, kind: "j1939tp", text: "J1939TP FEE3p        6    0  0   -   Rx   d 3 A0 0F A6" } },
    { t: 4000000000, id: 0x3ff, ch: 1, flags: TX, dlc: 13, data: [0x55, 0xaa, 1, 2, 3, 4, 5, 6] },
    { skipped: "length code over 15", where: 19, sample: "4.100000 1  123x            Rx   d 40 00 01 02 03 04 05 06 07" },
    { skipped: "fewer data bytes than the length code", where: 20, sample: "4.200000 1  7A0             Rx   d 4 01 02" },
    { t: 30005021000, id: 0x300, ch: 1, flags: F_FD | F_BRS | RX, dlc: 8, data: [0x11, 0xc2, 3, 4, 5, 6, 7, 8] },
    { t: 30005071000, id: 0x30a, ch: 3, flags: F_FD | F_BRS | F_ESI | TX, dlc: 9, data: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
    { t: 30300981000, id: 0x50005, ch: 3, flags: F_EXT | F_RTR | TX, dlc: 5, data: [] },
    { t: 30400000000, id: 0x123, ch: 2, flags: RX, dlc: 1, data: [0xab] },
    // a CANFD record also holds Classical CAN frames, so its error frame is not marked CAN FD
    { t: 30806898000, id: 0, ch: 5, flags: F_ERR | TX, dlc: -1, data: [] },
    { event: { t: 30806898000, ch: 5, kind: "error", text: "CANFD   5 Tx ErrorFrame Not Acknowledge error, dominant error flag fffe c7 31ca" } },
    { event: { t: 31000000000, ch: 1, kind: "other", text: "CANFD   1 TxRq 1 0 0 1 1 01" } },
    { skipped: "CANFD line in CANoe 7 column order", where: 27, sample: "31.100000 CANFD   1 1d3 Rx 1 0 d 8 8 78 88 00 00 00 00 0c e6" },
    { skipped: "CANFD line without a flags field", where: 28, sample: "31.200000 CANFD   1 Rx 1d3 1 0 0 0" },
    { skipped: "unknown line", where: 29, sample: "31.300000 SV: 1 0 1 Env::Var = 3" },
    { skipped: "unknown line", where: 30, sample: "something else" },
    { event: { t: null, ch: null, kind: "marker", text: "End TriggerBlock" } },
  ];
  same(out, expected);
});

test("asc: same result in one piece, byte by byte and split at every position", () => {
  const all = bytesOf(MAIN);
  const whole = run([all]).out;
  same(run(Array.from(all, (b) => Uint8Array.of(b))).out, whole);
  for (let i = 1; i < all.length; i++) same(run([all.subarray(0, i), all.subarray(i)]).out, whole);
  // LF and CR line ends, and no final line break
  same(runText(MAIN.replace(/\r\n/g, "\n")).out, whole);
  same(runText(MAIN.replace(/\r\n/g, "\r")).out, whole);
  same(runText(MAIN.slice(0, -2)).out, whole);
});

const DEC_REL = [
  "date Thu Apr 28 10:44:52.480 am 2022",
  "base dec  timestamps relative",
  "no internal events logged",
  "Begin TriggerBlock Thu Apr 28 10:44:52.480 am 2022",
  " 0.000000 Start of measurement",
  " 0.100000 1  291             Rx   d 3 1 200 255",
  " 0.250000 2  1000x           Tx   d 2 16 0",
  " 0.000001 1  Statistic: D 2 R 0 XD 0 XR 0 E 0 O 0 B 0.04%",
  " 1.5 CANFD 1 Rx 2047 1 0 10 16 0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 0 0 1000",
  " 0.1 1  2048            Rx   d 1 1",
  "End TriggerBlock",
  "Begin TriggerBlock Thu Apr 28 10:50:00.000 am 2022",
  " 0.5 1  7               Rx   d 1 99",
].join("\n");

test("asc: base dec and relative time stamps", () => {
  const { out, info } = runText(DEC_REL);
  same(info, {
    format: "asc", version: "", start: { text: "Thu Apr 28 10:44:52.480 am 2022", ms: Date.UTC(2022, 3, 28, 10, 44, 52) + 480, utc: false }, resolutionNs: 0,
    notes: [
      ["Date", "Thu Apr 28 10:44:52.480 am 2022"], ["Number base", "dec"],
      ["Time stamps", "relative (each time is the gap since the line before; added up here)"], ["Internal events", "not logged"],
      ["Trigger block", "Thu Apr 28 10:44:52.480 am 2022"], ["Trigger block", "Thu Apr 28 10:50:00.000 am 2022"],
    ],
  });
  same(frames(out), [
    { t: 100000000, id: 291, ch: 1, flags: RX, dlc: 3, data: [1, 200, 255] },
    { t: 350000000, id: 1000, ch: 2, flags: F_EXT | TX, dlc: 2, data: [16, 0] },
    { t: 1850001000, id: 2047, ch: 1, flags: F_FD | F_BRS | RX, dlc: 10, data: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] },
    // the second trigger block starts the sum again, from its own date: 307.52 s after the first block's date
    { t: 308020000000, id: 7, ch: 1, flags: RX, dlc: 1, data: [99] },
  ]);
  // 2048 is over the 11-bit range
  assert.ok(out.some((o) => (o as { skipped?: string }).skipped === "identifier not understood"));
  const stats = out.find((o) => (o as { event?: LogEvent }).event?.kind === "stats") as { event: LogEvent };
  assert.equal(stats.event.t, 350001000);
});

test("asc: time stamps are converted to whole ns exactly", () => {
  const lines = ["0.000001", "2.5010", "17.876708", "123456.789012", "0.1234567894", "0.1234567895"]
    .map((s) => `${s} 1 1 Rx d 0`).join("\n");
  same(frames(runText(lines).out).map((f) => (f as { t: number }).t),
    [1000, 2501000000, 17876708000, 123456789012000, 123456789, 123456790]);
});

test("asc: no base line, no header at all", () => {
  const { out, info } = runText("1.000000 1 7FF Rx d 1 FF\n");
  same(info, {
    format: "asc", version: "", start: null, resolutionNs: 0,
    notes: [["Number base", "hex (the file has no base line; read as hex, as python-can does)"],
      ["Time stamps", "absolute (the file has no base line; read as absolute, as python-can does)"]],
  });
  same(frames(out), [{ t: 1e9, id: 0x7ff, ch: 1, flags: RX, dlc: 1, data: [0xff] }]);
  const empty = runText("");
  same(empty.out, [{ info: true }]);
});

test("asc: dates as python-can reads them", () => {
  const u = (y: number, mo: number, d: number, h: number, mi: number, s: number, ms = 0) => Date.UTC(y, mo - 1, d, h, mi, s) + ms;
  same(parseAscDate("Tue May 27 04:09:35.000 pm 2014"), u(2014, 5, 27, 16, 9, 35));
  same(parseAscDate("Die Mai 27 04:09:35.000 pm 2014"), u(2014, 5, 27, 16, 9, 35));
  same(parseAscDate("Thu Apr 28 10:44:52.480 2022"), u(2022, 4, 28, 10, 44, 52, 480));
  same(parseAscDate("Sat Sep 30 15:06:13.191 pm 2017"), u(2017, 9, 30, 15, 6, 13, 191));
  same(parseAscDate("Sat Sep 30 15:06:13.191 am 2017"), u(2017, 9, 30, 15, 6, 13, 191));
  same(parseAscDate("Mon Oct 12 06:42:09 PM 2026"), u(2026, 10, 12, 18, 42, 9));
  same(parseAscDate("Mon Oct 12 12:00:00 AM 2026"), u(2026, 10, 12, 0, 0, 0));
  same(parseAscDate("Mon Oct 12 12:00:00 PM 2026"), u(2026, 10, 12, 12, 0, 0));
  same(parseAscDate("Mit M\u00c4R 1 1:02:03.5 2023"), u(2023, 3, 1, 1, 2, 3, 500));
  same(parseAscDate("Fre Okt 6 23:59:59.999999 2023"), u(2023, 10, 6, 23, 59, 59, 999.999));
  same(parseAscDate("Son Dez 31 00:00:00 2023"), u(2023, 12, 31, 0, 0, 0));
  assert.equal(parseAscDate("Sat Sept 30 15:06:13.191 2017"), null); // month not recognised
  assert.equal(parseAscDate("Sat Feb 30 15:06:13.191 2017"), null);  // no such day
  assert.equal(parseAscDate("Sat Sep 30 15:06:13.191 2017 extra"), null);
  assert.equal(parseAscDate("Sep 30 15:06:13.191 2017"), null);      // no weekday word
  assert.equal(parseAscDate("Sat Sep 30 24:00:00 2017"), null);
});

test("asc: unrecognised date keeps the text with no time", () => {
  const { info } = runText("date 2017-09-30 15:06\nbase hex timestamps absolute\n");
  same(info?.start, { text: "2017-09-30 15:06", ms: null, utc: false });
});

/** Reads the text whole, byte by byte and split in two at every position; all must give the same result. */
function readAll(s: string) {
  const all = bytesOf(s);
  const whole = run([all]);
  same(run(Array.from(all, (x) => Uint8Array.of(x))).out, whole.out);
  for (let i = 1; i < all.length; i++) same(run([all.subarray(0, i), all.subarray(i)]).out, whole.out);
  return whole;
}
const skips = (out: unknown[]) => out.filter((o) => (o as { skipped?: string }).skipped !== undefined)
  .map((o) => [(o as { where: number }).where, (o as { skipped: string }).skipped]);

const twoBlocks = (mode: string) => [
  `base hex  timestamps ${mode}`,
  "Begin Triggerblock Mon Oct 12 10:00:00.000 2026",
  "   0.250000 1  100 Rx d 1 01",
  "End TriggerBlock",
  "Begin Triggerblock Mon Oct 12 11:00:00.000250 2026",
  "   0.500000 1  101 Rx d 1 02",
  "   0.500000 1  102 Rx d 1 03",
  "End TriggerBlock",
  "Begin Triggerblock not a date",
  "   0.100000 1  103 Rx d 1 04",
].join("\n");

test("asc: later trigger blocks are placed by their own date, in both time stamp modes", () => {
  const ts = (mode: string) => frames(readAll(twoBlocks(mode)).out).map((f) => (f as { t: number }).t);
  // block 2 starts 3600.000250 s after block 1; block 3's date can't be read, so its times stay as written
  same(ts("absolute"), [250000000, 3600500250000, 3600500250000, 100000000]);
  same(ts("relative"), [250000000, 3600500250000, 3601000250000, 100000000]);
  const { info } = readAll(twoBlocks("absolute"));
  same(info?.start, { text: "Mon Oct 12 10:00:00.000 2026", ms: Date.UTC(2026, 9, 12, 10), utc: false });
  same(info?.notes.filter((n) => n[0].startsWith("Trigger block")), [
    ["Trigger block", "Mon Oct 12 10:00:00.000 2026"], ["Trigger block", "Mon Oct 12 11:00:00.000250 2026"],
    ["Trigger block 3", "its date could not be read, so its times are not placed relative to block 1"],
    ["Trigger block", "not a date"],
  ]);
  // the first block has no readable date: later blocks can't be placed either
  const r = readAll("Begin Triggerblock\n1.0 1 1 Rx d 0\nBegin Triggerblock Mon Oct 12 11:00:00 2026\n1.0 1 2 Rx d 0\n");
  same(frames(r.out).map((f) => (f as { t: number }).t), [1e9, 1e9]);
  same(r.info?.notes.find((n) => n[0] === "Trigger block 2"), ["Trigger block 2", "the first block's date could not be read, so its times are not placed relative to block 1"]);
});

test("asc: times beyond 2^53 ns are skipped and counted, not shown inexact", () => {
  const far = "time more than 104 days from the file's time zero";
  const a = readAll("9007199.254740 1 1 Rx d 0\n9007199.254741 1 2 Rx d 0\n99999999999.5 1 123 Rx d 0\n");
  same(frames(a.out).map((f) => (f as { t: number }).t), [9007199254740000]);
  same(skips(a.out), [[2, far], [3, far]]);
  const r = readAll("base hex timestamps relative\n9000000.0 1 1 Rx d 0\n7199.254741 1 2 Rx d 0\n0.000001 1 3 Rx d 0\n");
  same(frames(r.out).length, 1);
  same(skips(r.out), [[3, far], [4, far]]);
});

test("asc: CANFD records: flags, length codes in the base, and lines that can't be read safely", () => {
  const b64 = Array.from({ length: 64 }, (_, k) => k.toString(16).padStart(2, "0")).join(" ");
  const { out } = readAll([
    "base hex  timestamps absolute",
    "1.0 CANFD 1 Rx 123 1 1 9 8 01 02 03 04 05 06 07 08 0 0 1000",        // 2: code 9 is 12 bytes, 8 given
    "1.1 CANFD 1 Rx 124 1 0 9 12 01 02 03 04 05 06 07 08 09 0A 0B 0C",     // 3: no flags, over 8 bytes: CAN FD
    "1.2 CANFD 1 Rx 125 1 0 8 8 01 02 03 04 05 06 07 08",                 // 4: no flags, 8 bytes: type unknown
    "1.3 CANFD 1 Rx 126 0 0 3 2 01 02 0 0 0",                             // 5: classic, code 3, 2 bytes
    "1.4 CANFD 1 Rx 127 1 0 8 8 11 22 33 44 55 66 77 88 0 0 1000",        // 6: only the FD bit 0x1000
    "1.5 CANFD 1 Rx 128 1 1 8 8 11 22 33 44 55 66 77 88 0 0 2000",        // 7: 0x2000 is not the FD bit
    `1.6 CANFD 1 Tx 129 0 0 f 64 ${b64} 0 0 1000`,                       // 8: length code f (hex), 64 bytes
    "1.7 CANFD 0 Rx 12A 0 0 1 1 01 0 0 0",                                // 9: channel 0
  ].join("\n"));
  const s8 = [0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88];
  same(frames(out), [
    { t: 1.1e9, id: 0x124, ch: 1, flags: F_FD | F_BRS | RX, dlc: 9, data: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
    { t: 1.4e9, id: 0x127, ch: 1, flags: F_FD | F_BRS | RX, dlc: 8, data: s8 },
    { t: 1.5e9, id: 0x128, ch: 1, flags: RX, dlc: 8, data: s8 },
    { t: 1.6e9, id: 0x129, ch: 1, flags: F_FD | TX, dlc: 15, data: Array.from({ length: 64 }, (_, k) => k) },
  ]);
  same(skips(out), [[2, "length code and data length disagree"], [4, "CANFD line without a flags field"],
    [5, "length code and data length disagree"], [9, "channel not understood"]]);
});

test("asc: header lines after the first record, odd channels and remote length codes", () => {
  const { out, info } = readAll([
    "date Mon Oct 12 10:00:00 2026",
    "base hex  timestamps absolute",
    "1.0 1  10 Rx d 1 10",
    "base dec  timestamps relative",          // 4: not obeyed
    "date Tue Oct 13 10:00:00 2026",          // 5: not obeyed
    "2.0 1  10 Rx d 1 10",
    "3.0 0  10 Rx d 1 10",                    // 7: channel 0
    "4.0 99999999999999999999  10 Rx d 1 10", // 8: channel too large
    "5.0 1  10 Rx r D = 5",                   // a trailing field named D: no length code
    "6.0 1  10 Rx r D",
  ].join("\n"));
  same(info?.start, { text: "Mon Oct 12 10:00:00 2026", ms: Date.UTC(2026, 9, 12, 10), utc: false });
  same(info?.notes, [["Date", "Mon Oct 12 10:00:00 2026"], ["Number base", "hex"], ["Time stamps", "absolute"]]);
  same(frames(out), [
    { t: 1e9, id: 0x10, ch: 1, flags: RX, dlc: 1, data: [0x10] },
    { t: 2e9, id: 0x10, ch: 1, flags: RX, dlc: 1, data: [0x10] },
    { t: 5e9, id: 0x10, ch: 1, flags: F_RTR | RX, dlc: -1, data: [] },
    { t: 6e9, id: 0x10, ch: 1, flags: F_RTR | RX, dlc: 13, data: [] },
  ]);
  same(skips(out), [[4, "header line after the first record"], [5, "header line after the first record"],
    [7, "channel not understood"], [8, "channel not understood"]]);
});

test("asc: base dec length codes; UTF-8 byte-order mark and UTF-8 month names", () => {
  same(frames(readAll("base dec timestamps absolute\n1.0 1 100 Rx d 10 1 2 3 4 5 6 7 8\n").out),
    [{ t: 1e9, id: 100, ch: 1, flags: RX, dlc: 10, data: [1, 2, 3, 4, 5, 6, 7, 8] }]);
  // "Mär" and "MÄR" as UTF-8 bytes, after a UTF-8 byte-order mark
  const { info } = readAll("\u00ef\u00bb\u00bfdate Mit M\u00c3\u00a4r 1 01:02:03 2023\nbase hex timestamps absolute\n");
  same(info?.start, { text: "Mit M\u00c3\u00a4r 1 01:02:03 2023", ms: Date.UTC(2023, 2, 1, 1, 2, 3), utc: false });
  same(parseAscDate("Mit M\u00c3\u0084R 1 01:02:03 2023"), Date.UTC(2023, 2, 1, 1, 2, 3));
});
