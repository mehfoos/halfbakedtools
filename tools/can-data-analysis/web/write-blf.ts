// Writer for Vector BLF (binary logging format) files. The tool's own code (owner decision D6), written from format
// facts read in the same two open-source projects as the reader (fmt-blf.ts), for facts only, no code copied:
//   [P] python-can can/io/blf.py at commit 81c2712 (LGPL-3.0);
//   [V] vector_blf (Technica-Engineering/vector_blf, GPL-3.0) at commit 3512fc2, src/Vector/BLF/<file>;
// and the layout of the files Vector's own binlog library wrote for vector_blf's tests (tests/unittests/
// events_from_binlog). "Not yet checked" against Vector's tools until the owner opens a written file in one (D2, D6).
// All numbers are little-endian.
//
// File header (144 bytes) [V FileStatistics.h:134-207, FileStatistics.cpp; P blf.py:38-46, 511-519]
//  - "LOGG", header size 144 (u32 at 4; 144 in every sample and in [P blf.py:43]), file size u64 (16), unpacked size
//    u64 (24), object count u32 (32), measurement start SYSTEMTIME (40), last object time SYSTEMTIME (56), the rest 0.
//  - Bytes 8-15 (application and library numbers) and 36-39 are described differently by [P] and [V], and Vector's
//    binlog library and Vector's converter fill them differently (binlog: d4 1a 3e 00 00 00 00 00, an API number
//    4.7.1.0; converter: 05 00 00 00 02 06 08 01, the bytes python-can also writes). This writer claims neither and
//    writes 0 there. Whether a Vector tool accepts that is an open question for the owner's check.
//  - File size: bytes in the file. Unpacked size: 144 plus, for each container, 32 + its unpacked size
//    [V File.cpp:45-62, 785-787, 821-823; P blf.py:654-656] (the binlog samples: 436 = 144 + 32 + 112 + 32 + 116). Object count:
//    the objects inside the containers, not the containers [V File.cpp:741, 762; P blf.py:621].
//  - SYSTEMTIME: eight u16, year, month, day of week (0 = Sunday), day, hour, minute, second, milliseconds
//    [V FileStatistics.h:75-100; P blf.py:115-129]. The start is cut to the whole millisecond and the rest added to
//    every time stamp (as [P blf.py:600-604] does). With no start time both are written as 0, which the reader reads
//    as "no start time". The last object time is the start plus the latest object time written (the latest, not the
//    last in the file, so that frames out of time order do not give an earlier end than the file holds).
//  - The header is only known at the end: push() first returns a placeholder of 144 bytes, and header() returns the
//    real one after end(); the caller writes it over the first 144 bytes (as [V File.cpp:172-180] and
//    [P blf.py:662-673] seek back to the start).
//
// Containers [V LogContainer.cpp, LogContainer.h:30-56; P blf.py:57-58, 625-656]
//  - The objects are written one after another into a stream that is cut into containers of 128 KiB (0x20000 bytes)
//    of unpacked data, the last one shorter; an object may run on into the next container [V UncompressedFile.h:143,
//    File.cpp:798-806; P blf.py:444, 632-636].
//  - Container object: "LOBJ", header size 16, header version 1, object size (32 + packed size), type 10; then
//    compression method u16 (2 = zlib, 0 = none), 6 reserved bytes, unpacked size u32, 4 reserved bytes, packed data;
//    then (object size mod 4) zero bytes [V LogContainer.cpp:29-30, 45-46; P blf.py:653]. zlib level 6, "default for
//    Vector BLF" [V FileStatistics.h:155-159]; packed with fflate.
//
// Objects (header version 1, 32 bytes) [V ObjectHeaderBase.h, ObjectHeader.h:32-81; P blf.py:48-55, 605-611]
//  - "LOBJ", header size 32 (u16), header version 1 (u16), object size (u32), type (u32), flags 2 = time stamp in ns
//    [V ObjectHeader.h:41-49], client index 0, object version 0, time stamp u64 in ns from the start.
//  - CAN_MESSAGE2 (86), for Classical CAN with a length code of 0 to 8 [V CanMessage2.h:32-94, CanMessage2.cpp]:
//    channel u16, flags u8 (bit 0 Tx, bit 7 remote, CanMessage2.h:44-47), length code u8, identifier u32 (bit 31 set
//    for 29-bit, [P blf.py:101, 530-531]), 8 data bytes (the binlog sample has 8; unused bytes 0), frame length u32,
//    bit count u8, 3 reserved bytes. No padding (CanMessage2.cpp writes none). 56 bytes.
//  - CAN_FD_MESSAGE_64 (101), for CAN FD, and for Classical CAN with a length code of 9 to 15, which type 86 doesn't
//    take ("number of valid data bytes, max. 8", CanMessage2.h:55) and type 101 does ("DLC=9: CAN=8", CanFdMessage64.h:
//    41-51) [V CanFdMessage64.h:35-181, CanFdMessage64.cpp]: channel u8, length code u8, valid data bytes u8 (it "can
//    differ from DLC value", h:57-63, so a CAN FD frame read with fewer bytes than its code, as in python-can's
//    test/data/issue_1905.blf, is written as read; other formats leave such a frame out), tx count
//    u8 0, identifier u32, frame length u32, flags u32 (0x0010 remote, 0x1000 EDL = CAN FD, 0x2000 BRS, 0x4000 ESI,
//    CanFdMessage64.h:97-107), bit timing u32 x2 ("may be 0", h:117-130), BRS and CRC-delimiter offsets u32 x2, bit
//    count u16, direction u8 (0 Rx, 1 Tx: values from [P blf.py:401], [V] gives none), ext data offset u8 0 (no
//    extension), CRC u32, then the data bytes. 72 bytes plus the data, and nothing after the data: CanFdMessage64.cpp:41-64
//    writes the fields and the data and no bytes after them. python-can's writer instead pads every object to a
//    multiple of 4 bytes (blf.py:616-618) and its reader looks up to 8 bytes ahead for the next "LOBJ" (blf.py:258-260).
//    No Vector-written file read here has a type 101 object whose size is not a multiple of 4, so which a Vector tool
//    expects is not known: part of the owner's check (D2), with CAN FD frames of 1, 2, 3, 5, 6 and 7 data bytes.
//  - CAN_ERROR (2) for error frames [V CanErrorFrame.h:30-44, CanErrorFrame.cpp]: channel u16, length u16 = 0 ("can
//    be left 0", h:39), and nothing more when the length is 0. 36 bytes. An error frame that had an identifier,
//    length code, data or direction loses them and is counted. python-can's reader does not read this type.
//  - Values this tool doesn't know are written as 0: frame length, bit count, bit timing, CRC, time offsets (as
//    [P blf.py:536-569] does for its own objects).
//
// Not written, each counted: frames on a channel above 65535 (type 86) or 255 (type 101, one byte), remote frames
// with no length code. Changed and counted: unknown direction written as Rx.
import { zlibSync } from "fflate";
import type { LogWriter, WriteFrame, WriteOptions, WriteReport, Start } from "./writers.ts";
import { clock, concat, dirOrRx, prepare, splitStart, Tally, WHY } from "./writers.ts";

const FILE_HEADER = 144;
const CONTAINER = 0x20000;
const CONTAINER_HEAD = 32;
const OBJ_HEAD = 32;
const EXT_ID = 0x80000000;

function sig(b: Uint8Array, o: number, s: string) {
  for (let i = 0; i < 4; i++) b[o + i] = s.charCodeAt(i);
}

function u64(dv: DataView, o: number, v: number) {
  dv.setUint32(o, v % 4294967296, true);
  dv.setUint32(o + 4, Math.floor(v / 4294967296), true);
}

function systemTime(dv: DataView, o: number, ms: number) {
  const c = clock(ms);
  [c.year, c.month, c.weekday, c.day, c.hour, c.minute, c.second, c.ms].forEach((v, i) => dv.setUint16(o + 2 * i, v, true));
}

export class BlfWriter implements LogWriter {
  private opts: WriteOptions;
  private tally = new Tally();
  private start: Start | null;
  private compress: boolean;
  private buf = new Uint8Array(CONTAINER * 2);
  private dv = new DataView(this.buf.buffer);
  private n = 0;                 // bytes in buf
  private fileSize = 0;          // bytes returned so far
  private unpacked = FILE_HEADER;
  private objects = 0;
  private lastT: number | null = null;
  private started = false;
  private ended = false;

  constructor(opts: WriteOptions) {
    this.opts = opts;
    this.start = splitStart(opts.start, this.tally, 1601);
    this.compress = opts.compress !== false;
  }

  /** Room for `k` more bytes in the object buffer. */
  private room(k: number): void {
    if (this.n + k <= this.buf.length) return;
    let size = this.buf.length;
    while (size < this.n + k) size *= 2;
    const nb = new Uint8Array(size);
    nb.set(this.buf.subarray(0, this.n));
    this.buf = nb;
    this.dv = new DataView(nb.buffer);
  }

  /** Appends one object: header, then the type's fields written by `fill` at offset 32. */
  private object(type: number, size: number, t: number, fill: (dv: DataView, b: Uint8Array, o: number) => void) {
    this.room(size);
    const b = this.buf, dv = this.dv, o = this.n;
    b.fill(0, o, o + size);
    sig(b, o, "LOBJ");
    dv.setUint16(o + 4, OBJ_HEAD, true);
    dv.setUint16(o + 6, 1, true);
    dv.setUint32(o + 8, size, true);
    dv.setUint32(o + 12, type, true);
    dv.setUint32(o + 16, 2, true);            // time stamp in ns
    u64(dv, o + 24, t);
    fill(dv, b, o + OBJ_HEAD);
    this.n += size;
    this.objects++;
    this.lastT = this.lastT === null ? t : Math.max(this.lastT, t);
    this.tally.written++;
  }

  private frame(w: WriteFrame): void {
    const tally = this.tally;
    const f = prepare(w, this.opts, tally, true);
    if (!f) return;
    const t = f.t + (this.start?.restNs ?? 0);
    if (!Number.isSafeInteger(t)) { tally.skip(WHY.time); return; }
    const rawId = (f.id + (f.ext ? EXT_ID : 0)) >>> 0;
    if (f.err) {
      if (f.ch > 0xffff) { tally.skip("channel above 65535 (BLF)"); return; }
      if (f.id !== 0 || f.len > 0 || f.dlc >= 0 || f.fd || f.ext || f.dir) {
        tally.change("error frame written without its identifier, length code, data or direction");
      }
      this.object(2, OBJ_HEAD + 4, t, (dv, _b, p) => { dv.setUint16(p, f.ch, true); });
      return;
    }
    if (f.rtr && f.dlc < 0) { tally.skip(WHY.remoteNoDlc); return; }
    if (!f.fd && f.dlc <= 8) {
      if (f.ch > 0xffff) { tally.skip("channel above 65535 (BLF)"); return; }
      const dir = dirOrRx(f, tally);
      this.object(86, OBJ_HEAD + 24, t, (dv, b, p) => {
        dv.setUint16(p, f.ch, true);
        b[p + 2] = (dir === "Tx" ? 0x01 : 0) | (f.rtr ? 0x80 : 0);
        b[p + 3] = f.dlc;
        dv.setUint32(p + 4, rawId, true);
        b.set(f.data.subarray(0, f.len), p + 8);
      });
      return;
    }
    if (f.ch > 0xff) { tally.skip("channel above 255 (BLF type 101)"); return; }
    const dir = dirOrRx(f, tally);
    const flags = (f.rtr ? 0x0010 : 0) | (f.fd ? 0x1000 : 0) | (f.brs ? 0x2000 : 0) | (f.esi ? 0x4000 : 0);
    this.object(101, OBJ_HEAD + 40 + f.len, t, (dv, b, p) => {
      b[p] = f.ch;
      b[p + 1] = f.dlc;
      b[p + 2] = f.len;
      dv.setUint32(p + 4, rawId, true);
      dv.setUint32(p + 12, flags, true);
      b[p + 34] = dir === "Tx" ? 1 : 0;
      b.set(f.data.subarray(0, f.len), p + 40);
    });
  }

  /** One container holding buf[0..k), removed from the buffer. */
  private container(k: number): Uint8Array {
    const raw = this.buf.subarray(0, k);
    const packed = this.compress ? zlibSync(raw, { level: 6 }) : raw.slice();
    const size = CONTAINER_HEAD + packed.length;
    const out = new Uint8Array(size + (size % 4));
    const dv = new DataView(out.buffer);
    sig(out, 0, "LOBJ");
    dv.setUint16(4, 16, true);
    dv.setUint16(6, 1, true);
    dv.setUint32(8, size, true);
    dv.setUint32(12, 10, true);
    dv.setUint16(16, this.compress ? 2 : 0, true);
    dv.setUint32(24, k, true);
    out.set(packed, CONTAINER_HEAD);
    this.unpacked += CONTAINER_HEAD + k;
    this.buf.copyWithin(0, k, this.n);
    this.n -= k;
    return out;
  }

  private emit(parts: Uint8Array[]): Uint8Array {
    const out = concat(parts);
    this.fileSize += out.length;
    return out;
  }

  push(frames: WriteFrame[]): Uint8Array {
    if (this.ended) throw new Error("push() after end()");
    const parts: Uint8Array[] = [];
    if (!this.started) { this.started = true; parts.push(this.makeHeader(false)); }
    for (const w of frames) {
      this.frame(w);
      while (this.n >= CONTAINER) parts.push(this.container(CONTAINER));
    }
    return this.emit(parts);
  }

  end(): Uint8Array {
    if (this.ended) throw new Error("end() called twice");
    this.ended = true;
    const parts: Uint8Array[] = [];
    if (!this.started) { this.started = true; parts.push(this.makeHeader(false)); }
    if (this.n > 0) parts.push(this.container(this.n));
    return this.emit(parts);
  }

  /** The file header with the totals; call after end(). It replaces the first 144 bytes of the output. */
  header(): Uint8Array | null {
    if (!this.ended) throw new Error("header() before end()");
    return this.makeHeader(true);
  }

  private makeHeader(final: boolean): Uint8Array {
    const h = new Uint8Array(FILE_HEADER);
    const dv = new DataView(h.buffer);
    sig(h, 0, "LOGG");
    dv.setUint32(4, FILE_HEADER, true);
    if (final) {
      u64(dv, 16, this.fileSize);
      u64(dv, 24, this.unpacked);
      dv.setUint32(32, this.objects, true);
      if (this.start) {
        systemTime(dv, 40, this.start.ms);
        if (this.lastT !== null) systemTime(dv, 56, this.start.ms + Math.floor(this.lastT / 1_000_000));
      }
    }
    return h;
  }

  report(): WriteReport { return this.tally.report(); }
}
