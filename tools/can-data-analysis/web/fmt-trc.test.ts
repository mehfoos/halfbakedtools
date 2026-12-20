// Tests for the PEAK TRC reader. Fixtures are typed by hand. Where a fixture says "spec p.N", its rows are the example
// on that page of "PEAK CAN TRC File Format" (PEAK-System, last update 2025-08-04), typed from the document with its
// column-description comment lines shortened; the expected results are typed by hand from the spec's column rules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readTrc, msTextToNs, startTime } from "./fmt-trc.ts";
import { F_EXT, F_FD, F_BRS, F_ESI, F_RTR, F_ERR, F_TX, F_DIR_KNOWN } from "./frames.ts";
import type { FileInfo, LogEvent } from "./frames.ts";

const FLAG_NAMES: [number, string][] = [[F_EXT, "EXT"], [F_FD, "FD"], [F_BRS, "BRS"], [F_ESI, "ESI"], [F_RTR, "RTR"], [F_ERR, "ERR"]];

function run(pieces: Uint8Array[]) {
  const out: string[] = [];
  const infos: FileInfo[] = [];
  const events: LogEvent[] = [];
  const r = readTrc({
    info: (i) => infos.push(structuredClone(i)),
    frame: (t, id, ch, flags, dlc, data, off, len) => {
      const dir = flags & F_DIR_KNOWN ? (flags & F_TX ? "Tx" : "Rx") : "-";
      if (!(flags & F_DIR_KNOWN) && flags & F_TX) throw new Error("F_TX without F_DIR_KNOWN");
      const fl = FLAG_NAMES.filter(([b]) => flags & b).map(([, n]) => n).join("|") || ".";
      const bytes = [...data.subarray(off, off + len)].map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");
      out.push(`F ${t} ${id.toString(16).toUpperCase()} ch${ch} ${dir} ${fl} ${dlc} [${bytes}]`);
    },
    event: (e) => { events.push(e); out.push(`E ${e.t} ch${e.ch} ${e.kind}: ${e.text}`); },
    skipped: (kind, where, sample) => out.push(`S ${where} ${kind} | ${sample}`),
  });
  for (const p of pieces) r.push(p);
  r.end();
  return { out, infos, events };
}

const bytesOf = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));

/** Reads the text whole, byte by byte and split in two at every position; all must give the same result. */
function read(text: string) {
  const b = bytesOf(text);
  const whole = run([b]);
  assert.deepEqual(run([...b].map((x) => Uint8Array.of(x))), whole, "byte by byte");
  for (let i = 0; i <= b.length; i++) assert.deepEqual(run([b.subarray(0, i), b.subarray(i)]), whole, `split at ${i}`);
  assert.equal(whole.infos.length, 1, "info sent once");
  return whole;
}

const file = (lines: string[]) => lines.join("\r\n") + "\r\n";
const NO_BUS: [string, string] = ["Channel", "The file has no bus column, so every row is reported on channel 1"];
const NO_VERSION: [string, string] = ["File version", "No $FILEVERSION line, so read as version 1.0 (the keyword was added in 1.1)"];
const D8 = "00 00 00 00 00 00 00 00";

test("trc: time offset text to ns is exact", () => {
  assert.equal(msTextToNs("1841"), 1841000000);
  assert.equal(msTextToNs("1059.9"), 1059900000);
  assert.equal(msTextToNs("1059.900"), 1059900000);
  assert.equal(msTextToNs("4294967.295123"), 4294967295123);
  assert.equal(msTextToNs("0.000001"), 1);
  assert.equal(msTextToNs("1.0000001"), null); // finer than 1 ns
  assert.equal(msTextToNs("-1.0"), null);
  assert.equal(msTextToNs("1,5"), null);
});

test("trc: $STARTTIME is days since 1899-12-30, read from its digits", () => {
  // The spec's examples, checked against the start time in each example's own header comment.
  assert.deepEqual(startTime("37704.5364870833"), { readable: "2003-03-24 12:52:32.483997", ms: 1048510352483.997 }); // p.6: 24.03.2003 12:52:32.484
  assert.deepEqual(startTime("45400.635924928486"), { readable: "2024-04-18 15:15:43.913821", ms: 1713453343913.821 }); // p.19: 18.04.2024 15:15:43.913.821
  assert.deepEqual(startTime("25569"), { readable: "1970-01-01 00:00:00.000000", ms: 0 });
  assert.deepEqual(startTime("0.5"), { readable: "1899-12-30 12:00:00.000000", ms: -2209118400000 });
  assert.equal(startTime("4.5e4"), null);
});

test("trc 1.0: spec p.3 example (data, ERROR, FFFFFFFF warning, RTR); no version line means 1.0", () => {
  const r = read(file([
    ";##########################################################################",
    ";   C:\\TraceFile.trc",
    ";",
    ";    CAN activities recorded by PCAN Explorer",
    ";    Start time: 11.09.2002 16:00:20.682",
    ";    PCAN-Net: PCI1",
    ";----+-   ---+--- ----+--- + -+ -- -- ...",
    "     1)      1841      0001 8 00 00 00 00 00 00 00 00",
    "     2)      1842      0008 4 ERROR 00 19 08 08",
    "     3)      1843 FFFFFFFF 4 00 00 00 04 -- -- -- -- BUSLIGHT",
    "     4)      1844      0100 3 RTR",
  ]));
  assert.deepEqual(r.infos[0], {
    format: "trc", version: "", start: null, resolutionNs: 1000000,
    notes: [NO_VERSION, NO_BUS, ["Start time (header comment)", "11.09.2002 16:00:20.682"]],
  });
  assert.deepEqual(r.out, [
    `F 1841000000 1 ch1 - . 8 [${D8}]`,
    "F 1842000000 0 ch1 - ERR -1 []",
    "E 1842000000 ch1 error: Error frame: other error (8), while sending (0), bit position 25 (acknowledge slot), RX error counter 8, TX error counter 8",
    "E 1843000000 ch1 status: Error warning 0x00000004: BUSLIGHT",
    "F 1844000000 100 ch1 - RTR 3 []",
  ]);
  assert.deepEqual(r.events[0].fields, { type: 8, direction: 0, position: 25, rxErrors: 8, txErrors: 8 });
  assert.deepEqual(r.events[1].fields, { code: 4, names: "BUSLIGHT" });
});

test("trc 1.0: a 2-byte error warning code", () => {
  const r = read(file(["     1)      10 FFFFFFFF 2 00 12 -- -- -- -- -- --"]));
  assert.deepEqual(r.out, ["E 10000000 ch1 status: Error warning 0x0012: OVERRUN, BUSOFF"]);
});

test("trc 1.1: spec p.6 example (Rx, Tx, Warng, Error, RTR); 0.1 ms resolution; start time", () => {
  const r = read(file([
    ";$FILEVERSION=1.1",
    ";$STARTTIME=37704.5364870833",
    ";",
    ";   Start time: 24.03.2003 12:52:32.484",
    ";---+--   ----+---- --+-- ----+--- + -+ -- -- -- -- -- -- --",
    "       1)     1059.9 Rx          0300 7 00 00 00 00 04 00 00",
    "       2)     1283.2 Rx          0300 7 00 00 00 00 04 00 00",
    "       3)     1298.9 Tx          0400 2 00 00",
    "       4)     1323.0 Rx          0300 7 00 00 00 00 06 00 00",
    "       5)     1346.8 Warng FFFFFFFF 4 00 00 00 04 BUSLIGHT",
    "       6)     1349.2 Error       0008 4 00 19 08 08",
    "       7)     1352.7 Rx          0100 3 RTR",
  ]));
  assert.deepEqual(r.infos[0], {
    format: "trc", version: "1.1", resolutionNs: 100000, notes: [NO_BUS],
    start: {
      text: "37704.5364870833 days since 1899-12-30 = 2003-03-24 12:52:32.483997 (clock of the recording PC; no time zone given; as written, exact to about 9 µs)",
      ms: 1048510352483.997, utc: false,
    },
  });
  assert.deepEqual(r.out, [
    "F 1059900000 300 ch1 Rx . 7 [00 00 00 00 04 00 00]",
    "F 1283200000 300 ch1 Rx . 7 [00 00 00 00 04 00 00]",
    "F 1298900000 400 ch1 Tx . 2 [00 00]",
    "F 1323000000 300 ch1 Rx . 7 [00 00 00 00 06 00 00]",
    "E 1346800000 ch1 status: Error warning 0x00000004: BUSLIGHT",
    "F 1349200000 0 ch1 - ERR -1 []",
    "E 1349200000 ch1 error: Error frame: other error (8), while sending (0), bit position 25 (acknowledge slot), RX error counter 8, TX error counter 8",
    "F 1352700000 100 ch1 Rx RTR 3 []",
  ]);
});

test("trc 1.2: spec p.8 example (bus column, 1 µs); trailing ';' after $STARTTIME", () => {
  const r = read(file([
    ";$FILEVERSION=1.2",
    ";$STARTTIME=39878.6772258947;",
    ";   Start time: 06.03.2009 16:15:12.317.3",
    "       1)     1059.900 1 Rx           0300 7 00 00 00 00 04 00 00",
    "       2)     1283.231 1 Rx           0300 7 00 00 00 00 04 00 00",
    "       3)     1298.945 1 Tx           0400 2 00 00",
    "       4)     1323.201 1 Rx           0300 7 00 00 00 00 06 00 00",
    "       5)     1346.834 1 Warng FFFFFFFF 4 00 00 00 04 BUSLIGHT",
    "       6)     1349.222 1 Error        0008 4 00 19 08 08",
    "       7)     1352.743 1 Rx           0100 3 RTR",
  ]));
  assert.equal(r.infos[0].version, "1.2");
  assert.equal(r.infos[0].resolutionNs, 1000);
  assert.deepEqual(r.infos[0].notes, []);
  assert.equal(r.infos[0].start?.ms, 1236356112317.302);
  assert.deepEqual(r.out, [
    "F 1059900000 300 ch1 Rx . 7 [00 00 00 00 04 00 00]",
    "F 1283231000 300 ch1 Rx . 7 [00 00 00 00 04 00 00]",
    "F 1298945000 400 ch1 Tx . 2 [00 00]",
    "F 1323201000 300 ch1 Rx . 7 [00 00 00 00 06 00 00]",
    "E 1346834000 ch1 status: Error warning 0x00000004: BUSLIGHT",
    "F 1349222000 0 ch1 - ERR -1 []",
    "E 1349222000 ch1 error: Error frame: other error (8), while sending (0), bit position 25 (acknowledge slot), RX error counter 8, TX error counter 8",
    "F 1352743000 100 ch1 Rx RTR 3 []",
  ]);
});

test("trc 1.3: spec p.10 example (reserved column) plus hand-written bus 2, 29-bit and J1939 long message rows", () => {
  const r = read(file([
    ";$FILEVERSION=1.3",
    ";$STARTTIME=40023.5245451516",
    ";   Bus Name               Connection               Protocol Bit rate",
    ";   1    Connection1       TestNet@pcan_usb         CAN      500 kBit/s",
    "      1)      1059.900 1 Rx         0300 - 7      00 00 00 00 04 00 00",
    "      2)      1283.231 1 Rx         0300 - 7      00 00 00 00 04 00 00",
    "      3)      1298.945 1 Tx         0400 - 2      00 00",
    "      4)      1323.201 1 Rx         0300 - 7      00 00 00 00 06 00 00",
    "      5)      1346.834 1 Warng FFFFFFFF - 4       00 00 00 04 BUSLIGHT",
    "      6)      1349.222 1 Error      0008 - 4      00 19 08 08",
    "      7)      1352.743 1 Rx         0100 - 3      RTR",
    // Hand-written, not from the spec:
    "      8)      1400.000 3 Rx     18FEF100 - 8      01 02 03 04 05 06 07 08",
    "      9)      1500.001 4 Tx     18EBFF00 2A 10    11 22 33 44 55 66 77 88 99 aa",
    "     10)      1600.000 1 Rx         0300 - 9      00 00 00 00 00 00 00 00 00",
  ]));
  assert.deepEqual(r.infos[0].notes, []);
  assert.deepEqual(r.out, [
    "F 1059900000 300 ch1 Rx . 7 [00 00 00 00 04 00 00]",
    "F 1283231000 300 ch1 Rx . 7 [00 00 00 00 04 00 00]",
    "F 1298945000 400 ch1 Tx . 2 [00 00]",
    "F 1323201000 300 ch1 Rx . 7 [00 00 00 00 06 00 00]",
    "E 1346834000 ch1 status: Error warning 0x00000004: BUSLIGHT",
    "F 1349222000 0 ch1 - ERR -1 []",
    "E 1349222000 ch1 error: Error frame: other error (8), while sending (0), bit position 25 (acknowledge slot), RX error counter 8, TX error counter 8",
    "F 1352743000 100 ch1 Rx RTR 3 []",
    "F 1400000000 18FEF100 ch3 Rx EXT 8 [01 02 03 04 05 06 07 08]",
    "E 1500001000 ch4 j1939tp: J1939 long message 18EBFF00, 10 bytes, destination 2A",
    // A long message is J1939 only: an 11-bit identifier with 9 bytes is still read as one (the spec does not tie
    // the length to the identifier); the tool's J1939 stage decides what to do with it.
    "E 1600000000 ch1 j1939tp: J1939 long message 300, 9 bytes",
  ]);
  assert.deepEqual(r.events[2].fields, { id: 0x18ebff00, len: 10, data: "11 22 33 44 55 66 77 88 99 AA", dir: "Tx", dest: "2A" });
});

test("trc 2.0: spec p.12 example (DT, FD with l column, ER, ST, EC with empty ID and length, RR)", () => {
  const r = read(file([
    ";$FILEVERSION=2.0",
    ";$STARTTIME=42209.4075997106",
    ";$COLUMNS=N,O,T,I,d,l,D",
    ";",
    ";   Start time: 24.07.2015 09:46:56.615.0",
    ";---+-- ------+------ +- --+----- +- +- +- -- -- -- -- -- -- --",
    "       1      1059.900 DT      0300 Rx 7 00 00 00 00 04 00 00",
    "       2      1283.231 DT      0300 Rx 7 00 00 00 00 04 00 00",
    "       3      1298.945 DT      0400 Tx 2 00 00",
    "       4      1323.201 DT      0300 Rx 7 00 00 00 00 06 00 00",
    "       5      1334.416 FD      0500 Tx 12 01 02 03 04 05 06 07 08 09 0A 0B 0C",
    "       6      1334.522 ER           Rx    04 00 02 00 00",
    "       7      1334.531 ST           Rx    00 00 00 08",
    "       8      1334.643 EC           Rx    02 02",
    "       9      1335.156 DT 18EFC034 Tx 8 01 02 03 04 05 06 07 08",
    "      10      1336.543 RR      0100 Rx 3",
  ]));
  assert.deepEqual(r.infos[0].notes, [["Columns", "N,O,T,I,d,l,D"], NO_BUS]);
  assert.deepEqual(r.out, [
    "F 1059900000 300 ch1 Rx . 7 [00 00 00 00 04 00 00]",
    "F 1283231000 300 ch1 Rx . 7 [00 00 00 00 04 00 00]",
    "F 1298945000 400 ch1 Tx . 2 [00 00]",
    "F 1323201000 300 ch1 Rx . 7 [00 00 00 00 06 00 00]",
    "F 1334416000 500 ch1 Tx FD 9 [01 02 03 04 05 06 07 08 09 0A 0B 0C]",
    "F 1334522000 0 ch1 - ERR -1 []",
    "E 1334522000 ch1 error: Error frame: stuff error (4), while sending (0), bit position 2 (ID.28 to ID.21), RX error counter 0, TX error counter 0",
    "E 1334531000 ch1 status: Hardware status 0x00000008: BUSWARNING",
    "E 1334643000 ch1 status: Error counters changed: RX 2, TX 2",
    "F 1335156000 18EFC034 ch1 Tx EXT 8 [01 02 03 04 05 06 07 08]",
    "F 1336543000 100 ch1 Rx RTR 3 []",
  ]);
  assert.deepEqual(r.events.map((e) => e.fields), [
    { type: 4, direction: 0, position: 2, rxErrors: 0, txErrors: 0, dirColumn: "Rx" },
    { code: 8 },
    { rxErrors: 2, txErrors: 2 },
  ]);
});

test("trc 2.1: spec p.16 example (bus, reserved, L column, EV for one bus and all buses)", () => {
  const r = read(file([
    ";$FILEVERSION=2.1",
    ";$STARTTIME=41766.4648963872",
    ";$COLUMNS=N,O,T,B,I,d,R,L,D",
    ";",
    ";   Start time: 07.05.2015 11:09:27.047.8",
    "       1      1059.900 DT 1       0300 Rx - 7     00 00 00 00 04 00 00",
    "       2      1283.231 DT 1       0300 Rx - 7     00 00 00 00 04 00 00",
    "       3      1298.945 DT 1       0400 Tx - 2     00 00",
    "       4      1323.201 DT 1       0300 Rx - 7     00 00 00 00 06 00 00",
    "       5      1334.416 FD 1       0500 Tx - 9     01 02 03 04 05 06 07 08 09 0A 0B 0C",
    "       6      1334.222 ER 1          - Rx - 5     04 00 02 00 00",
    "       7      1334.224 EV 1 User-defined event for bus 1",
    "       8      1334.225 EV - User-defined event for all busses",
    "       9      1334.231 ST 1          - Rx - 4     00 00 00 08",
    "      10      1334.268 ER 1          - Rx - 5     04 00 02 08 00",
    "      11      1334.643 EC 1          - Rx - 2     02 02",
    "      12      1335.156 DT 1 18EFC034 Tx - 8       01 02 03 04 05 06 07 08",
    "      13      1336.543 RR 1       0100 Rx - 3",
  ]));
  assert.deepEqual(r.infos[0].notes, [["Columns", "N,O,T,B,I,d,R,L,D"]]);
  // The spec's example gives 41766.46... days, which is 2014-05-07, while its header comment says 07.05.2015.
  assert.match(r.infos[0].start?.text ?? "", /= 2014-05-07 11:09:27\.047854 /);
  assert.deepEqual(r.out, [
    "F 1059900000 300 ch1 Rx . 7 [00 00 00 00 04 00 00]",
    "F 1283231000 300 ch1 Rx . 7 [00 00 00 00 04 00 00]",
    "F 1298945000 400 ch1 Tx . 2 [00 00]",
    "F 1323201000 300 ch1 Rx . 7 [00 00 00 00 06 00 00]",
    "F 1334416000 500 ch1 Tx FD 9 [01 02 03 04 05 06 07 08 09 0A 0B 0C]",
    "F 1334222000 0 ch1 - ERR -1 []",
    "E 1334222000 ch1 error: Error frame: stuff error (4), while sending (0), bit position 2 (ID.28 to ID.21), RX error counter 0, TX error counter 0",
    "E 1334224000 ch1 comment: User-defined event for bus 1",
    "E 1334225000 chnull comment: User-defined event for all busses",
    "E 1334231000 ch1 status: Hardware status 0x00000008: BUSWARNING",
    "F 1334268000 0 ch1 - ERR -1 []",
    "E 1334268000 ch1 error: Error frame: stuff error (4), while sending (0), bit position 2 (ID.28 to ID.21), RX error counter 8, TX error counter 0",
    "E 1334643000 ch1 status: Error counters changed: RX 2, TX 2",
    "F 1335156000 18EFC034 ch1 Tx EXT 8 [01 02 03 04 05 06 07 08]",
    "F 1336543000 100 ch1 Rx RTR 3 []",
  ]);
});

test("trc 2.1: hand-written FB, FE, BI, J1939 long message, status flags, no N column, lower-case hex, CR line ends", () => {
  const r = read([
    ";$FILEVERSION=2.1",
    ";$COLUMNS=O,T,B,I,d,R,L,D",
    "  10.000 FB 2 18DAF110 Rx - 15 " + Array.from({ length: 64 }, (_, i) => (i + 1).toString(16).padStart(2, "0")).join(" "),
    "  10.001 FE 2      07ff Tx - 8 aa bb cc dd ee ff 00 11",
    "  10.002 BI 2      0001 Rx - 0",
    "  10.003 DT 3 18ECFF00 Rx 2B 9 01 02 03 04 05 06 07 08 09",
    "  10.004 ST 3        - Rx - 4 00 04 00 12",
    "  10.005 ST 3        - Rx - 4 00 00 00 00",
    "  10.006 FD 3      0123 Rx - 2 C1 C2",
  ].join("\r"));
  const d64 = Array.from({ length: 64 }, (_, i) => (i + 1).toString(16).toUpperCase().padStart(2, "0")).join(" ");
  assert.equal(r.infos[0].start, null);
  assert.deepEqual(r.out, [
    `F 10000000 18DAF110 ch2 Rx EXT|FD|BRS 15 [${d64}]`,
    "F 10001000 7FF ch2 Tx FD|ESI 8 [AA BB CC DD EE FF 00 11]",
    "F 10002000 1 ch2 Rx FD|BRS|ESI 0 []",
    "E 10003000 ch3 j1939tp: J1939 long message 18ECFF00, 9 bytes, destination 2B",
    "E 10004000 ch3 status: Hardware status 0x00040012: OVERRUN, BUSOFF, BUSPASSIVE",
    "E 10005000 ch3 status: Hardware status 0x00000000: OK",
    "F 10006000 123 ch3 Rx FD 2 [C1 C2]",
  ]);
  assert.deepEqual(r.events[0].fields, { id: 0x18ecff00, len: 9, data: "01 02 03 04 05 06 07 08 09", dir: "Rx", dest: "2B" });
  assert.deepEqual(r.events[1].fields, { code: 0x40012 });
});

test("trc 2.1: l column (byte count) with FD; a byte count no CAN FD frame can have is skipped", () => {
  const r = read(file([
    ";$FILEVERSION=2.1",
    ";$COLUMNS=N,O,T,B,I,d,l,D",
    "1 1.000 FD 1 0100 Rx 12 01 02 03 04 05 06 07 08 09 0A 0B 0C",
    "2 2.000 FD 1 0100 Rx 10 01 02 03 04 05 06 07 08 09 0A",
    "3 3.000 DT 1 0100 Rx 3 01 02 03",
    "4 4.000 RR 1 0100 Rx 8",
  ]));
  assert.deepEqual(r.out, [
    "F 1000000 100 ch1 Rx FD 9 [01 02 03 04 05 06 07 08 09 0A 0B 0C]",
    "S 4 CAN FD length not valid | 2 2.000 FD 1 0100 Rx 10 01 02 03 04 05 06 07 08 09 0A",
    "F 3000000 100 ch1 Rx . 3 [01 02 03]",
    "F 4000000 100 ch1 Rx RTR 8 []",
  ]);
});

test("trc 3.0: spec p.19 example: classic and FD rows read, CAN XL rows counted and skipped", () => {
  const r = read(file([
    ";$FILEVERSION=3.0",
    ";$STARTTIME=45400.635924928486",
    ";$COLUMNS=N,O,T,B,I,d,R,V,S,A,r,s,L,D",
    ";",
    ";   Start time: 18.04.2024 15:15:43.913.821",
    "       1      1059.900 DT 1       300 Rx - - - -           - - 7    00 00 00 00 04 00 00",
    "       2      1283.231 DT 1       300 Rx - - - -           - - 7    00 00 00 00 04 00 00",
    "       3      1298.945 DT 1       400 Tx - - - -           - - 2    00 00",
    "       4      1323.201 DT 1       300 Rx - - - -           - - 7    00 00 00 00 06 00 00",
    "       5      1334.416 FD 1       500 Tx - - - -           - - 9    01 02 03 04 05 06 07 08 09 0A 0B 0C",
    "       6      1334.222 ER 1          - Rx - - - -          - - 5    04 00 02 00 00",
    "       7      1334.224 EV 1 User-defined event for bus 1",
    "       8      1334.225 EV - User-defined event for all busses",
    "       9      1334.231 ST 1          - Rx - - - -          - - 4    00 00 00 08",
    "      10      1334.268 ER 1          - Rx - - - -          - - 5    04 00 02 08 00",
    "      11      1334.643 EC 1          - Rx - - - -          - - 2    02 02",
    "      12      1335.156 DT 1 18EFC034 Tx - - - -            - - 8    01 02 03 04 05 06 07 08",
    "      13      1336.543 RR 1       100 Rx - - - -           - - 3",
    "      14      2131.122 XL 1       100 Tx - 00 03 00000456 0 0 3     03 11 22 33",
    "      15      2216.188 XL 1       63F Rx - 01 06 18FEF200 0 0 7     AD 00 BD 04 FF FF FF FF",
    "      16      2277.024 XL 1       006 Tx - 00 07 00000333 0 0 11    00 01 02 03 04 05 06 07 08 09 0A 0B",
    "      17      2309.435 XL 1       005 Tx - FF 03 20000456 0 0 8     0A 11 22 33 44 55 66 77 88",
    "      18      2389.125 XL 1       002 Tx - 00 06 A0000222 0 0 0     CC",
    "      19      2412.111 XL 1       005 Tx - 00 06 20000222 0 0 7     11 22 33 44 55 66 77 88",
  ]));
  assert.equal(r.infos[0].version, "3.0");
  assert.equal(r.infos[0].start?.ms, 1713453343913.821);
  const xl = r.out.filter((l) => l.startsWith("S "));
  assert.deepEqual(xl.map((l) => l.split(" | ")[0]), [19, 20, 21, 22, 23, 24].map((n) => `S ${n} CAN XL row (not supported)`));
  assert.deepEqual(r.out.filter((l) => !l.startsWith("S ")), [
    "F 1059900000 300 ch1 Rx . 7 [00 00 00 00 04 00 00]",
    "F 1283231000 300 ch1 Rx . 7 [00 00 00 00 04 00 00]",
    "F 1298945000 400 ch1 Tx . 2 [00 00]",
    "F 1323201000 300 ch1 Rx . 7 [00 00 00 00 06 00 00]",
    "F 1334416000 500 ch1 Tx FD 9 [01 02 03 04 05 06 07 08 09 0A 0B 0C]",
    "F 1334222000 0 ch1 - ERR -1 []",
    "E 1334222000 ch1 error: Error frame: stuff error (4), while sending (0), bit position 2 (ID.28 to ID.21), RX error counter 0, TX error counter 0",
    "E 1334224000 ch1 comment: User-defined event for bus 1",
    "E 1334225000 chnull comment: User-defined event for all busses",
    "E 1334231000 ch1 status: Hardware status 0x00000008: BUSWARNING",
    "F 1334268000 0 ch1 - ERR -1 []",
    "E 1334268000 ch1 error: Error frame: stuff error (4), while sending (0), bit position 2 (ID.28 to ID.21), RX error counter 8, TX error counter 0",
    "E 1334643000 ch1 status: Error counters changed: RX 2, TX 2",
    "F 1335156000 18EFC034 ch1 Tx EXT 8 [01 02 03 04 05 06 07 08]",
    "F 1336543000 100 ch1 Rx RTR 3 []",
  ]);
});

test("trc 3.0: hand-written PE, OF, EN rows, a 3.0 bit position, FB, and a 4-digit identifier (3.0 uses 3)", () => {
  const r = read(file([
    ";$FILEVERSION=3.0",
    ";$COLUMNS=N,O,T,B,I,d,L,D",
    "1 1.000 PE 1 - Rx 6 02 01 2A 05 06 01",
    "2 2.000 OF 2 - Tx 3 01 03 00",
    "3 3.000 EN 1 - Rx 5 08 00 1D 7F 80",
    "4 4.000 ER 1 - Rx 5 01 01 31 00 00",
    "5 5.000 FB 1 7FF Rx 9 01 02 03 04 05 06 07 08 09 0A 0B 0C",
    "6 6.000 DT 1 0300 Rx 1 01",
  ]));
  assert.deepEqual(r.out, [
    "E 1000000 ch1 error: Protocol exception: form error (2), while receiving (1), bit position 42 (SDT field), RX error counter 5, TX error counter 6, source error generator (1)",
    "E 2000000 ch2 other: Overload frame: while receiving (1), position code 3, source CAN bus (0)",
    "E 3000000 ch1 error: Error notification: other error (8), while sending (0), bit position 29 (ESI bit), RX error counter 127, TX error counter 128",
    "F 4000000 0 ch1 - ERR -1 []",
    "E 4000000 ch1 error: Error frame: bit error (1), while receiving (1), bit position 49 (XL data field), RX error counter 0, TX error counter 0",
    "F 5000000 7FF ch1 Rx FD|BRS 9 [01 02 03 04 05 06 07 08 09 0A 0B 0C]",
    "S 8 identifier not readable | 6 6.000 DT 1 0300 Rx 1 01",
  ]);
  assert.deepEqual(r.events[0].fields, { type: 2, direction: 1, position: 42, rxErrors: 5, txErrors: 6, source: 1, dirColumn: "Rx" });
  assert.deepEqual(r.events[1].fields, { direction: 1, position: 3, source: 0, dirColumn: "Tx" });
});

test("trc: rows that cannot be read are skipped with a stable kind, never dropped", () => {
  const r = read(file([
    ";$FILEVERSION=2.1",
    ";$STARTTIME=1,5",
    ";$COLUMNS=N,O,T,B,I,d,R,L,D",
    ";$CUSTOM=hello",
    "1 1.0x DT 1 0100 Rx - 1 01",
    "2 2.000 DT 1 00100 Rx - 1 01",
    "3 3.000 DT 1 0800 Rx - 1 01",
    "4 4.000 DT 1 20000000 Rx - 1 01",
    "5 5.000 DT 1 0100 Rx - 2 01",
    "6 6.000 DT 1 0100 Xx - 1 01",
    "7 7.000 DT - 0100 Rx - 1 01",
    "8 8.000 DT 1 0100 Rx - 1 0G",
    "9 9.000 XL 1 0100 Rx - 1 01",
    "10 10.000 QQ 1 0100 Rx - 1 01",
    "11 11.000 FD 1 0100 Rx - 16 01",
    "12 12.000 RR 1 0100 Rx - 1 01",
    "13 13.000 ER 1 - Rx - 4 01 02 03 04",
    "14 14.000 DT 1 18EEFF00 Rx - 1786 01",
    "15 15.000 DT 1",
    "garbage",
    ";$FILEVERSION=2.0",
    "16 16.000 DT 1 0100 Rx - 0",
  ]));
  assert.deepEqual(r.infos[0].notes, [["$STARTTIME", "1,5 (not read: not a decimal number up to the year 9999)"], ["Columns", "N,O,T,B,I,d,R,L,D"], ["$CUSTOM", "hello"]]);
  assert.deepEqual(r.out.map((l) => l.split(" | ")[0]), [
    "S 5 time offset not readable",
    "S 6 identifier not readable",
    "S 7 identifier not readable",
    "S 8 identifier not readable",
    "S 9 data bytes do not match the length",
    "S 10 direction not Rx or Tx",
    "S 11 bus '-' on a frame",
    "S 12 data bytes not readable",
    "S 13 message type XL not known in TRC 2.1",
    "S 14 message type QQ not known in TRC 2.1",
    "S 15 length out of range",
    "S 16 remote frame with data bytes",
    "S 17 ER row not 5 data bytes",
    "S 18 length out of range",
    "S 19 row has fewer columns than $COLUMNS",
    "S 20 unknown line",
    "S 21 header keyword after the first row",
    "F 16000000 100 ch1 Rx . 0 []",
  ]);
  assert.equal(r.out[0], "S 5 time offset not readable | 1 1.0x DT 1 0100 Rx - 1 01");
});

test("trc 1.x: lengths over 8 outside 1.3, unknown types and short rows are skipped", () => {
  const r = read(file([
    ";$FILEVERSION=1.1",
    "1) 1.0 Rx 0100 9 01 02 03 04 05 06 07 08 09",
    "2) 2.0 Qx 0100 1 01",
    "3) 3.0 Rx 0100",
    "4 4.0 Rx 0100 1 01",
    "5) 5.0 Error 0001 2 01 02",
    "6) 6.0 Rx 0100 1 01 02",
  ]));
  assert.deepEqual(r.out.map((l) => l.split(" | ")[0]), [
    "S 2 length out of range",
    "S 3 unknown message type",
    "S 4 unknown line",
    "S 5 unknown line",
    "S 6 error frame not 4 data bytes",
    "S 7 data bytes do not match the length",
  ]);
});

test("trc: unknown version, 2.x without $COLUMNS, $COLUMNS out of order, header-only file", () => {
  assert.deepEqual(read(file([";$FILEVERSION=4.0", "1 1.000 DT 1 0100 Rx - 1 01"])).out,
    ["S 2 TRC version not supported | 1 1.000 DT 1 0100 Rx - 1 01"]);
  assert.deepEqual(read(file([";$FILEVERSION=2.1", "1 1.000 DT 1 0100 Rx - 1 01"])).out,
    ["S 2 TRC 2.x or 3.0 row without a $COLUMNS line | 1 1.000 DT 1 0100 Rx - 1 01"]);
  // B is only allowed in 2.1 and later (p.12, 17); V only in 3.0 (p.20).
  for (const [v, c] of [["2.0", "N,O,T,B,I,d,L,D"], ["2.1", "N,O,T,I,B,d,L,D"], ["2.1", "N,O,T,I,d,V,L,D"], ["3.0", "N,O,T,I,d,L,V,D"]]) {
    assert.deepEqual(read(file([`;$FILEVERSION=${v}`, `;$COLUMNS=${c}`, "1 1.000 DT 0100 Rx 1 01"])).out.map((l) => l.split(" | ")[0]),
      ["S 3 $COLUMNS not in an order the specification allows"], c);
  }
  // both length columns: the order lines show one slot for l and L (p.12, 17, 20)
  assert.deepEqual(read(file([";$FILEVERSION=3.0", ";$COLUMNS=N,O,T,I,d,l,L,D", "1 1.000 DT 100 Rx 1 1 01"])).out.map((l) => l.split(" | ")[0]),
    ["S 3 $COLUMNS has both l and L (the specification shows one or the other)"]);
  const h = read(file([";$FILEVERSION=2.1", ";$STARTTIME=25569.5", ";$COLUMNS=N,O,T,B,I,d,R,L,D"]));
  assert.deepEqual(h.out, []);
  assert.deepEqual(h.infos[0].start, { text: "25569.5 days since 1899-12-30 = 1970-01-01 12:00:00.000000 (clock of the recording PC; no time zone given; as written, exact to about 8640 s)", ms: 43200000, utc: false });
  assert.deepEqual(read("").infos[0], { format: "trc", version: "", start: null, resolutionNs: 1000000, notes: [NO_VERSION, NO_BUS] });
});

test("trc: exact long time offsets; 8-digit identifiers are 29-bit whatever their value", () => {
  assert.equal(msTextToNs("8865991436.040038"), 8865991436040038);
  const r = read(file([
    ";$FILEVERSION=2.1",
    ";$COLUMNS=N,O,T,B,I,d,R,L,D",
    "      1         1.000 DT 1 00000100 Rx - 1    11",
    "      2         2.000 DT 1     0100 Rx - 1    22",
    "      3         3.000 EC 1        - Rx - 2    01 02",
  ]));
  assert.deepEqual(r.out, [
    "F 1000000 100 ch1 Rx EXT 1 [11]",
    "F 2000000 100 ch1 Rx . 1 [22]",
    "E 3000000 ch1 status: Error counters changed: RX 1, TX 2",
  ]);
  assert.deepEqual(r.events[0].fields, { rxErrors: 1, txErrors: 2 });
});

test("trc: every error frame bit position code has the specification's name (p.14-15)", () => {
  // Typed from the table on p.14-15, in its order.
  const names: [number, string][] = [
    [2, "ID.28 to ID.21"], [3, "start of frame"], [4, "bit SRTR"], [5, "bit IDE"], [6, "ID.20 to ID.18"],
    [7, "ID.17 to ID.13"], [8, "CRC sequence"], [9, "reserved bit 0"], [10, "data field"], [11, "data length code"],
    [12, "bit RTR"], [13, "reserved bit 1"], [14, "ID.4 to ID.0"], [15, "ID.12 to ID.5"], [17, "active error flag"],
    [18, "intermission"], [19, "tolerate dominant bits"], [23, "error delimiter"], [24, "CRC delimiter"],
    [25, "acknowledge slot"], [26, "end of frame"], [27, "acknowledge limiter"], [28, "overload flag"],
  ];
  const hex2 = (v: number) => v.toString(16).toUpperCase().padStart(2, "0");
  const rows = names.map(([code], k) => `${k + 1} ${k + 1}.000 ER Rx 01 00 ${hex2(code)} 03 04`);
  const r = read(file([";$FILEVERSION=2.0", ";$COLUMNS=N,O,T,I,d,l,D", ...rows, "99 99.000 ER Rx 01 00 10 03 04"]));
  const texts = r.events.map((e) => e.text);
  assert.deepEqual(texts.slice(0, names.length), names.map(([code, name]) =>
    `Error frame: bit error (1), while sending (0), bit position ${code} (${name}), RX error counter 3, TX error counter 4`));
  // a code the table does not list keeps its number only
  assert.equal(texts[names.length], "Error frame: bit error (1), while sending (0), bit position 16, RX error counter 3, TX error counter 4");
});

test("trc: byte-order mark, $STARTTIME past 9999, a 2.1-style error row in a 2.0 file, 4-byte warnings from 1.1", () => {
  const r = read(file([
    "\u00ef\u00bb\u00bf;$FILEVERSION=2.0",
    ";$STARTTIME=2958466",
    ";$COLUMNS=N,O,T,I,d,l,D",
    "      1         1.000 ER - Rx 5 04 00 02 00 00",
  ]));
  assert.equal(r.infos[0].version, "2.0");
  assert.equal(r.infos[0].start, null);
  assert.deepEqual(r.infos[0].notes[0], ["$STARTTIME", "2958466 (not read: not a decimal number up to the year 9999)"]);
  assert.deepEqual(r.out, ["S 4 ER row not laid out as TRC 2.0 says (ID and length empty) |       1         1.000 ER - Rx 5 04 00 02 00 00"]);
  assert.equal(startTime("2958465.5")?.readable, "9999-12-31 12:00:00.000000");
  const w = read(file([";$FILEVERSION=1.1", "     1)      10.0 Warng FFFFFFFF 2 00 12"]));
  assert.deepEqual(w.out, ["S 2 error warning length not 4 |      1)      10.0 Warng FFFFFFFF 2 00 12"]);
});
