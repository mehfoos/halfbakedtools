// The byte-level fast paths must change nothing: each reader is compared, call for call, with the same reader with its
// fast path switched off, on generated files full of near misses, fed whole, in random pieces and byte by byte.
import { test } from "node:test";
import assert from "node:assert/strict";
import { zlibSync } from "fflate";
import type { ReaderFactory } from "./frames.ts";
import { readCandump, readCandumpSlow } from "./fmt-candump.ts";
import { readAsc, readAscSlow } from "./fmt-asc.ts";
import { readTrc, readTrcSlow } from "./fmt-trc.ts";
import { readBlf, readBlfSlow } from "./fmt-blf.ts";
import { writeAll } from "./writers.ts";

type Rng = (n: number) => number; // whole number from 0 to n - 1
function seeded(seed: number): Rng {
  let a = seed >>> 0;
  return (n) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), a | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return Math.floor((((x ^ (x >>> 14)) >>> 0) / 4294967296) * n);
  };
}
const pick = <T>(r: Rng, a: readonly T[]): T => a[r(a.length)];
const times = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));
const HEXES = "0123456789ABCDEF";
const hexText = (r: Rng, n: number) => times(n, () => HEXES[r(16)]).join("");
const anyCase = (r: Rng, s: string) => (r(10) === 0 ? s.toLowerCase() : s);
const byteText = (r: Rng) => anyCase(r, hexText(r, 2));
const digitText = (r: Rng, n: number) => times(n, () => String(r(10))).join("");

const ODD = [..." \t\r\n0123456789abcdefABCDEFgxX#.()_-+RT:;=/$lLd\u00a0\u000b\u000c\u00ff\u0000"];
const WORDS = ["", "0", "1", "8", "9", "15", "16", "64", "65", "7FF", "800", "0800", "1FFFFFFF", "20000000", "FFFFFFFF",
  "123456789", "18FEF100x", "20000000x", "Rx", "Tx", "TxRq", "RTR", "r", "d", "R", "T", "DT", "FD", "ER", "ST", "-",
  "ErrorFrame", "CANFD", "9007199.999999", "99999999999999999999.000000", "1.", ".5", "1.0000000005"];

/** Damages a line in one or a few ways; most lines are left as they are. */
function mutate(r: Rng, line: string): string {
  if (r(3) !== 0) return line;
  for (let n = 1 + r(3); n > 0; n--) {
    const at = r(line.length + 1);
    const tok = line.split(" ");
    const k = r(tok.length);
    switch (r(9)) {
      case 0: line = line.slice(0, at) + pick(r, ODD) + line.slice(at); break;
      case 1: line = line.slice(0, at) + line.slice(at + 1); break;
      case 2: line = line.slice(0, at) + pick(r, ODD) + line.slice(at + 1); break;
      case 3: line = line.slice(0, at); break;
      case 4: tok[k] = pick(r, WORDS); line = tok.join(" "); break;
      case 5: tok.splice(k, 1); line = tok.join(" "); break;
      case 6: tok.splice(k, 0, pick(r, [...WORDS, tok[k]])); line = tok.join(" "); break;
      case 7: line = line + pick(r, [" ", "  ", "\t", " x", " 00", " Length = 1 BitCount = 2 ID = 3x"]); break;
      default: line = line.toLowerCase();
    }
  }
  return line;
}

/** Lines to bytes with every kind of line end; the last line is sometimes left without one. */
function fileOf(r: Rng, lines: string[]): Uint8Array {
  const mainEnd = pick(r, ["\n", "\r\n", "\r"]);
  let s = r(8) === 0 ? "\u00ef\u00bb\u00bf" : "";
  lines.forEach((l, i) => {
    s += l;
    if (i < lines.length - 1 || r(2)) s += r(12) === 0 ? pick(r, ["\n", "\r\n", "\r", "\n\r"]) : mainEnd;
  });
  return Uint8Array.from(s, (c) => c.charCodeAt(0) & 255);
}

function record(factory: ReaderFactory, pieces: Uint8Array[]): unknown[] {
  const calls: unknown[] = [];
  const reader = factory({
    info: (i) => calls.push(["info", structuredClone(i)]),
    frame: (t, id, ch, flags, dlc, data, off, len) =>
      calls.push(["frame", t, id, ch, flags, dlc, len, Array.from(data.subarray(off, off + len)).join()]),
    event: (e) => calls.push(["event", structuredClone(e)]),
    skipped: (kind, where, sample) => calls.push(["skipped", kind, where, sample]),
  });
  for (const p of pieces) reader.push(p);
  reader.end();
  return calls;
}

function cut(r: Rng, b: Uint8Array, max: number): Uint8Array[] {
  const out: Uint8Array[] = [];
  for (let i = 0; i < b.length;) {
    const n = r(20) === 0 ? 0 : 1 + r(max);
    out.push(b.subarray(i, i + n));
    i += n;
  }
  return out;
}

function compare(fast: ReaderFactory, slow: ReaderFactory, r: Rng, bytes: Uint8Array, byByte: boolean, label: string) {
  const ways = [[bytes], cut(r, bytes, 7), cut(r, bytes, 200)];
  if (byByte) ways.push(times(bytes.length, (i) => bytes.subarray(i, i + 1)));
  ways.forEach((pieces, w) => assert.deepStrictEqual(record(fast, pieces), record(slow, pieces), `${label}, way ${w}`));
}

/** How many bytes a read turns into strings: few when the fast path takes the lines. */
function converted(factory: ReaderFactory, b: Uint8Array): number {
  const real = String.fromCharCode;
  let n = 0;
  String.fromCharCode = (...c: number[]) => { n += c.length; return real(...c); };
  try { record(factory, [b]); } finally { String.fromCharCode = real; }
  return n;
}

// candump ------------------------------------------------------------------------------------------------------------

function candumpLines(r: Rng, clean: boolean): string[] {
  const tz = !clean && r(5) === 0;
  let sec = tz ? r(100) : 1_700_000_000;
  const places = !clean && r(5) === 0 ? 9 : 6;
  return times(clean ? 100 : 60, () => {
    sec += r(3);
    const stamp = `(${tz ? String(sec).padStart(3, "0") : sec}.${digitText(r, !clean && r(30) === 0 ? pick(r, [3, 6, 9]) : places)})`;
    const name = clean ? "can0" : pick(r, ["can0", "can0", "can0", "can1", "vcan0", "can10", "slcan0"]);
    const ext = r(2) === 0;
    const id = anyCase(r, ext ? pick(r, ["0", "1"]) + hexText(r, 7) : r(8) + hexText(r, 2));
    const fd = r(4) === 0;
    const len = fd ? pick(r, [0, 1, 8, 12, 16, 20, 24, 32, 48, 64]) : r(9);
    const data = times(len, () => byteText(r)).join("");
    let line = `${stamp} ${name} ${id}#${fd ? "#" + r(8).toString() : ""}${data}${pick(r, ["", " R", " T"])}`;
    if (clean) return line;
    if (r(25) === 0) {
      line = pick(r, ["", "   ", "# comment", "DROPCOUNT: dropped 2 CAN frames on 'can0' socket (total drops 5)",
        `${stamp} can0 20000004#0000000000000000`, `${stamp} can0 123#R`, `${stamp} can0 123#R8_F T`,
        `${stamp} can0 123#1122334455667788_C`, `${stamp} can0 123#11.22.33`, `${stamp}  can0   123#11  R`,
        `(9999999999.000000) can0 123#11`, `${stamp} can0 12345#01:02:00000000#11`, `${stamp} can0 123##8` ]);
    }
    return mutate(r, line);
  });
}

// ASC ----------------------------------------------------------------------------------------------------------------

function ascLines(r: Rng, clean: boolean): string[] {
  const odd = !clean && r(4) === 0;
  const lines = ["date Wed Nov 15 10:13:20.000 2023",
    odd ? pick(r, ["base dec  timestamps absolute", "base hex  timestamps relative", ""]) : "base hex  timestamps absolute",
    "internal events logged"];
  if (r(2) || clean) lines.push("Begin Triggerblock Wed Nov 15 10:13:20.000 2023", "   0.000000 Start of measurement");
  let sec = 0;
  for (let n = clean ? 100 : 60; n > 0; n--) {
    sec += r(3);
    const time = `${!clean && r(40) === 0 ? "9007199" : sec}.${digitText(r, clean || r(8) ? 6 : 1 + r(11))}`;
    const ch = 1 + r(3);
    const ext = r(2) === 0;
    const id = anyCase(r, ext ? pick(r, ["0", "1"]) + hexText(r, 1 + r(7)) + "x" : String(r(8)) + hexText(r, r(3)));
    const dir = pick(r, ["Rx", "Tx"]);
    const gap = " ".repeat(1 + r(4));
    let line: string;
    if (r(4) === 0) {
      const dlc = r(16);
      const fdBit = r(4) !== 0;
      const len = fdBit ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 16, 20, 24, 32, 48, 64][dlc] : Math.min(dlc, 8);
      const name = r(4) === 0 ? "EngineData " : "";
      const flags = (fdBit ? 0x1000 : 0).toString(16);
      line = `${time} CANFD ${ch} ${dir}${gap}${id}${gap}${name}${r(2)} ${r(2)} ${dlc.toString(16)} ${len} ` +
        `${times(len, () => byteText(r)).join(" ")} 130000 140 ${flags} 0 46500250 460a0250 20011736 20010205`;
      line = line.replace("  130000", " 130000");
    } else {
      const dlc = r(9) === 0 ? 9 + r(7) : r(9);
      const data = times(Math.min(dlc, 8), () => byteText(r)).join(" ");
      line = `${" ".repeat(r(4))}${time} ${ch}${gap}${id}${gap}${dir}   d ${dlc.toString(16).toUpperCase()}${data && " " + data}` +
        (r(3) === 0 ? "  Length = 273910 BitCount = 141 ID = 418119424x" : "");
    }
    if (!clean) {
      if (r(25) === 0) {
        line = pick(r, ["", "// a comment", "// version 9.0.0", "base dec  timestamps relative", "base hex",
          "date Thu Nov 16 10:13:20.000 2023", "Begin Triggerblock Thu Nov 16 10:13:21.500 2023", "End TriggerBlock",
          "no internal events logged", `${time} 1  ErrorFrame  ECC: 1`, `${time} 1  Statistic: D 0 R 0`,
          `${time} CAN 1 Status:chip status error active`, `${time} 1 123 Rx r`, `${time} 1 123 Rx r 8`,
          `${time} CANFD 1 Rx ErrorFrame x`, `${time} 1 J1939TP FEE3p 6 0 0 - Rx d 23`, `${time} 1 123 TxRq d 1 00`,
          `${time} CANFD 1 Rx 123 1 0 9 12 ${"00 ".repeat(12)}0 0 10`, "Messbeginn"]);
      }
      line = mutate(r, line);
    }
    lines.push(line);
  }
  return lines;
}

// TRC ----------------------------------------------------------------------------------------------------------------

const COLUMNS: Record<string, string> = { "2.0": "N,O,T,I,d,l,D", "2.1": "N,O,T,B,I,d,R,L,D", "3.0": "N,O,T,I,d,l,D" };

function trcLines(r: Rng, clean: boolean, v: string): string[] {
  const cols = !clean && r(4) === 0 ? pick(r, ["N,O,T,I,d,L,D", "O,T,B,I,d,l,D", "N,O,T,B,I,d,R,l,D", "O,T,I,d,l,D", "D"]) : COLUMNS[v];
  const lines = v === "1.0" ? [";"] : [`;$FILEVERSION=${v}`, ";$STARTTIME=45244.925925925926"];
  if (v >= "2" && cols) lines.push(`;$COLUMNS=${cols}`);
  lines.push(";   Start time: 2023-11-14 22:13:20.000");
  for (let n = 1; n <= (clean ? 100 : 60); n++) {
    const time = `${!clean && r(40) === 0 ? "9007199999" : n * 3}.${digitText(r, clean || r(8) ? 3 : 1 + r(7))}`;
    const ext = r(2) === 0;
    const id = anyCase(r, ext ? pick(r, ["0", "1"]) + hexText(r, 7) : (v === "3.0" ? "" : "0") + r(8) + hexText(r, 2));
    const dir = pick(r, ["Rx", "Tx"]);
    const type = v < "2" || r(3) ? "DT" : pick(r, ["FD", "FB", "FE", "BI"]);
    const dlc = type === "DT" ? r(9) : r(16);
    const len = [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 16, 20, 24, 32, 48, 64][dlc];
    const data = times(len, () => byteText(r)).join(" ");
    let line: string;
    if (v === "1.0") line = `${String(n).padStart(6)}) ${time.padStart(11)}  ${id}  ${len}  ${data} `;
    else if (v === "1.1") line = `${String(n).padStart(6)}) ${time.padStart(11)}  ${dir}     ${id}  ${len}  ${data} `;
    else if (v === "1.2") line = `${n}) ${time} ${1 + r(2)} ${dir} ${id} ${len} ${data}`;
    else if (v === "1.3") line = `${String(n).padStart(7)}) ${time.padStart(13)} ${1 + r(2)}  ${dir} ${id} -  ${len}    ${data} `;
    else {
      const words = cols.split(",").map((c) => c === "N" ? String(n).padStart(7) : c === "O" ? time.padStart(13) : c === "T" ? type
        : c === "B" ? String(1 + r(2)) : c === "I" ? id.padStart(8) : c === "d" ? dir : c === "R" ? "-"
        : c === "l" ? String(len) : c === "L" ? String(dlc) : data);
      line = words.join(" ") + (r(2) ? " " : "");
    }
    if (!clean) {
      if (r(25) === 0) {
        line = pick(r, ["", "; comment", ";$FILEVERSION=2.0", ";$COLUMNS=N,O,T,I,d,l,D", `${n}) ${time} Warng FFFFFFFF 4 00 00 00 08 BUSHEAVY`,
          `${n}) ${time} Rx 0300 1 RTR`, `${n}) ${time} Error 0008 4 00 02 00 00`, `${n}) ${time} 1 Rx 18FEF100 - 12 ${"00 ".repeat(12)}`,
          `${n} ${time} ER 1 - Rx - 5 04 00 02 00 00`, `${n} ${time} ST 1 - Rx - 4 00 00 00 08`, `${n} ${time} EV 1 text  here`,
          `${n} ${time} RR 1 0100 Rx - 8`, `${n} ${time} DT 1 18FEF100 Rx - 9 ${"11 ".repeat(9)}`]);
      }
      line = mutate(r, line);
    }
    lines.push(line);
  }
  return lines;
}

const TEXT: [string, ReaderFactory, ReaderFactory, (r: Rng, clean: boolean) => string[], number][] = [
  ["candump", readCandump, readCandumpSlow, candumpLines, 100],
  ["asc", readAsc, readAscSlow, ascLines, 100],
  ...["1.0", "1.1", "1.2", "1.3", "2.0", "2.1", "3.0"].map((v): [string, ReaderFactory, ReaderFactory, (r: Rng, clean: boolean) => string[], number] =>
    [`trc ${v}`, readTrc, readTrcSlow, (r, clean) => trcLines(r, clean, v), 25]),
];

for (const [name, fast, slow, make, files] of TEXT) {
  test(`fast readers: ${name} gives the same calls as the string code`, () => {
    const r = seeded(name.length * 7919 + name.charCodeAt(name.length - 1));
    for (let i = 0; i < files; i++) compare(fast, slow, r, fileOf(r, make(r, false)), i < 4, `${name} file ${i}`);
  });

  if (name === "trc 1.0") continue; // no fast path
  test(`fast readers: ${name} takes its usual lines without making strings`, () => {
    const r = seeded(5);
    const bytes = fileOf(r, make(r, true));
    compare(fast, slow, r, bytes, true, `${name} clean`);
    assert.ok(converted(fast, bytes) < converted(slow, bytes) / 4, `${converted(fast, bytes)} of ${converted(slow, bytes)}`);
  });
}

// BLF ----------------------------------------------------------------------------------------------------------------

test("fast readers: BLF containers unpacked whole or in slices give the same calls, damaged or not", () => {
  const r = seeded(11);
  const frames = times(3000, (i) => ({ t: i * 1000, id: r(0x800), ch: 1, flags: 0, dlc: 8, data: Uint8Array.from(times(8, () => r(256))), len: 8 }));
  const good = writeAll("blf", frames, { start: null }).bytes;
  compare(readBlf, readBlfSlow, r, good, false, "sound");

  // A small file made here, one container, so that each kind of damage is certain to meet the unpacker.
  const view = new DataView(good.buffer);
  const headerSize = view.getUint32(4, true);
  const objects = Uint8Array.from({ length: 48 * 20 }, (_, i) => {
    const at = i % 48;
    return at < 4 ? "LOBJ".charCodeAt(at) : at === 4 ? 32 : at === 6 ? 1 : at === 8 ? 48 : at === 12 ? 1 : at === 16 ? 2 : at === 35 ? 8 : at > 39 ? i & 255 : 0;
  });
  const file = (packed: Uint8Array, stated: number) => {
    const out = new Uint8Array(headerSize + 32 + packed.length + 4);
    out.set(good.subarray(0, headerSize));
    out.set(Uint8Array.from("LOBJ", (c) => c.charCodeAt(0)), headerSize);
    const v = new DataView(out.buffer, headerSize);
    v.setUint16(4, 16, true); v.setUint16(6, 1, true); v.setUint32(8, 32 + packed.length, true);
    v.setUint32(12, 10, true); v.setUint16(16, 2, true); v.setUint32(24, stated, true);
    out.set(packed, headerSize + 32);
    return out;
  };
  const packed = zlibSync(objects);
  assert.equal(record(readBlf, [file(packed, objects.length)]).filter((c) => (c as unknown[])[0] === "frame").length, 20);
  for (const stated of [0, 1, objects.length - 1, objects.length, objects.length + 1, 0xffffffff]) {
    compare(readBlf, readBlfSlow, r, file(packed, stated), false, `stated ${stated}`);
  }
  for (let i = 0; i < 300; i++) {
    let p = packed.slice();
    if (r(3) === 0) p = p.subarray(0, r(p.length));
    else if (r(3) === 0) p = Uint8Array.from([...p, ...times(1 + r(6), () => r(256))]);
    else p[r(p.length)] ^= 1 << r(8);
    compare(readBlf, readBlfSlow, r, file(p, objects.length), false, `damage ${i}`);
  }
});
