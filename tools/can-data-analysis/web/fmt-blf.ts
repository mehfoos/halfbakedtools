// Reader for Vector BLF (binary logging format) files.
//
// Vector publishes no specification of BLF. This reader is the tool's own code, written from format facts read in
// two open-source readers (read for facts only, no code copied, owner decision D6):
//   [P] python-can can/io/blf.py at commit 81c2712 (LGPL-3.0), the same file as in python-can 4.7.0;
//   [V] vector_blf (Technica-Engineering/vector_blf, GPL-3.0) at commit 3512fc2, src/Vector/BLF/<file>.
// and checked against sample files written by Vector's own binlog library (vector_blf's unit test data) and by
// python-can. All numbers are little-endian.
//
// File layout
//  - File header [V FileStatistics.h:134-207, FileStatistics.cpp:19-33; P blf.py:38-46]: "LOGG" (offset 0),
//    header size u32 (4; 144 in every sample), file size u64 (16), unpacked size u64 (24), object count u32 (32),
//    measurement start SYSTEMTIME (40), last object time SYSTEMTIME (56). SYSTEMTIME is eight u16: year, month,
//    day of week, day, hour, minute, second, milliseconds [V FileStatistics.h:75-100]. Bytes 8-15 and 36-39 are
//    described differently by [P] and [V], so they are not shown. The objects start at the header size [P blf.py:181-182].
//  - Then objects, each starting "LOBJ" [V ObjectHeaderBase.h:159]: header size u16 (4), header version u16 (6),
//    object size u32 (8, the whole object including its header), object type u32 (12) [V ObjectHeaderBase.h:207-248,
//    ObjectHeaderBase.cpp:41-44; P blf.py:48-49].
//  - At the top level the objects are log containers (type 10) [V File.cpp:768-776]: compression method u16 (16;
//    0 = none, 2 = zlib) [V LogContainer.h:31-37, LogContainer.cpp:65-91], unpacked size u32 (24), data from 32 to
//    the object size [V LogContainer.cpp:18-27; P blf.py:57-58, 200-212].
//  - The unpacked data of all containers, joined in order, is one stream of objects; an object can begin in one
//    container and end in the next [V File.cpp:793 copies every container into one stream; P blf.py:215-224 keeps
//    the unread tail for the next container].
//  - Padding: some object types are followed by (object size mod 4) bytes of padding (note: not "up to a multiple
//    of 4"): log containers [V LogContainer.cpp:29-30; P blf.py:197-198], app text, event comment, global marker and
//    other variable-length types [V AppText.cpp:25-26, EventComment.cpp:24-25, GlobalMarker.cpp:36-37]; CAN objects
//    have none [V CanMessage.cpp:14-21 and the other CAN readers]. Both readers then look for the next "LOBJ"
//    rather than trust the rule: [V ObjectHeaderBase.cpp:18-40] scans forward, [P blf.py:259-260] allows up to
//    4 bytes. Confirmed in Vector-written samples: app text of 51 bytes then 3 zero bytes, global marker of 81
//    bytes then 1; in all 182 sample files every padding byte is 0. This reader's own rule: up to 3 zero bytes
//    before the next "LOBJ" are padding; more bytes, or any byte that is not 0, are reported.
//  - Object header version 1 [V ObjectHeader.h:32-81]: flags u32 (16), client index u16 (20), object version u16
//    (22), time stamp u64 (24). Version 2 [V ObjectHeader2.h:32-120]: flags u32 (16), time stamp status u8 (20),
//    reserved u8 (21), object version u16 (22), time stamp u64 (24), original time stamp u64 (32). [P blf.py:51-55]
//    agrees. Flags: 1 = time stamp in 10 µs units, 2 = in nanoseconds [V ObjectHeader.h:41-49; P blf.py:108-109].
//    Other flag values: [P blf.py:310] reads them as nanoseconds, [V] says nothing; this reader skips such objects.
//    Time stamps above 2^53 ns can't be held exactly (frames.ts); they are rounded and counted once per file.
//  - Where the type's own fields start is this reader's own rule: at the header size the object states. Neither
//    source says so; both read a fixed 32 or 40 bytes, chosen per type [V ObjectHeader.cpp:15-21, ObjectHeader2.cpp:
//    14-22; P blf.py:298-303]. Evidence for the rule: in vector_blf's converter-written samples, 67 MOST objects
//    (types 33-39, 67-70, 76-85, 95) state header version 1 with header size 40; vector_blf reads them with its
//    40-byte header (for example MostEcl.h:22) and their fields begin at byte 40 (test_MostEcl.cpp:103, channel 1).
//    Every CAN object in the samples has header version 1 and header size 32, where the two rules agree.
//  - Object type numbers [V ObjectHeaderBase.h:23-156].
//  - zlib containers are unpacked by fflate in slices of a fixed size, whatever the size of the pieces pushed, so
//    the output never depends on how the file is cut, and one push can't unpack without limit. A container is
//    stopped once its output passes its stated unpacked size ([V LogContainer.cpp:82-83] rejects a size that
//    differs), and a container that unpacks to less, or whose zlib check value (Adler-32 of the unpacked data,
//    stored most significant byte first after the packed data [RFC 1950 section 2.2, zlib doc/rfc1950.txt at tag
//    v1.3.1]) does not match, is reported. fflate does not check that value itself.
//  - Texts (app text, event comment, global marker) end at their first 0 byte: Vector's converter writes the
//    stated length with 0 bytes and leftover bytes after the text, and vector_blf's own tests cut it there, calling
//    it a "Vector bug" [V tests/unittests/test_EventComment.cpp:101, test_GlobalMarker.cpp:118-122].
//  - Some things are counted once per file rather than once per object, as one "skipped" entry giving the count and
//    the first object (the frames themselves are kept): data shorter than stated, data length that differs between
//    the sources (types 101 and 104), texts shorter than stated, and time stamps above 2^53 ns.
// Object layouts (offsets from the start of the object's own fields) are given at each reader function below.
import { Unzlib, unzlibSync } from "fflate";
import { F_EXT, F_FD, F_BRS, F_ESI, F_RTR, F_ERR, F_TX, F_DIR_KNOWN } from "./frames.ts";
import type { FileInfo, LogEvent, ReaderFactory, ReadSink } from "./frames.ts";

const HEADER_FIELDS = 72;      // bytes of the file header this reader uses
const BASE = 16;               // object header base
const CONTAINER_HEAD = 32;     // base + container fields
const MAX_OBJECT = 1 << 20;    // objects of a read type larger than this are skipped unread (corrupt size)
const ZLIB_SLICE = 16384;      // packed bytes given to the unpacker at a time
const WHOLE_MAX = 1 << 24;      // largest stated size unpacked in one go (it is allocated on the file's word)
const EXT_ID_BIT = 0x80000000; // identifier bit for a 29-bit identifier [P blf.py:101, 317-318]
const ID_MASK = 0x1fffffff;    // [P blf.py:317]

const READ_TYPES = new Set([1, 2, 3, 4, 31, 65, 73, 74, 86, 92, 96, 100, 101, 104]);

/** True when the n bytes at i are the start of "LOBJ" (an object cut short, not padding). */
const isSigStart = (b: Uint8Array, i: number, n: number) => n > 0 && [0x4c, 0x4f, 0x42, 0x4a].slice(0, n).every((c, k) => b[i + k] === c);
const isSig = (b: Uint8Array, i: number) => b[i] === 0x4c && b[i + 1] === 0x4f && b[i + 2] === 0x42 && b[i + 3] === 0x4a;
const anyNonZero = (b: Uint8Array, from: number, to: number) => {
  for (let i = from; i < to; i++) if (b[i] !== 0) return true;
  return false;
};

function hex(n: number, digits = 0): string {
  return "0x" + (n >>> 0).toString(16).padStart(digits, "0");
}

function latin1(b: Uint8Array, off: number, len: number): string {
  let s = "";
  for (let i = 0; i < len; i += 4096) s += String.fromCharCode(...b.subarray(off + i, off + Math.min(len, i + 4096)));
  return s;
}

/** A text of at most len bytes, ending at its first 0 byte (see the header comment). */
function cText(b: Uint8Array, off: number, len: number): string {
  const z = b.subarray(off, off + len).indexOf(0);
  return latin1(b, off, z >= 0 ? z : len);
}

function sampleHex(b: Uint8Array, off: number, len: number): string {
  const n = Math.min(len, 40);
  let s = "";
  for (let i = 0; i < n; i++) s += (i ? " " : "") + b[off + i].toString(16).padStart(2, "0");
  return n < len ? s + " ..." : s;
}

const p2 = (n: number) => String(n).padStart(2, "0");

/** SYSTEMTIME (eight u16) as text and as ms-if-UTC; null when all zero or not a valid date. */
function systemTime(dv: DataView, o: number): { text: string; ms: number | null } | null | "invalid" {
  const v: number[] = [];
  for (let i = 0; i < 8; i++) v.push(dv.getUint16(o + 2 * i, true));
  if (v.every((x) => x === 0)) return null;
  const [y, mo, , d, h, mi, s, ms] = v;
  if (y < 1601 || mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59 || s > 59 || ms > 999) return "invalid";
  const t = Date.UTC(y, mo - 1, d, h, mi, s, ms);
  if (new Date(t).getUTCDate() !== d) return "invalid";
  return { text: `${y}-${p2(mo)}-${p2(d)} ${p2(h)}:${p2(mi)}:${p2(s)}.${String(ms).padStart(3, "0")}`, ms: t };
}

/** Things counted once per file: kind -> count, where and description of the first. Reported at the end. */
type Tally = Map<string, { n: number; where: number; first: string }>;

function note(tally: Tally, kind: string, where: number, first: string) {
  const e = tally.get(kind);
  if (e) e.n++;
  else tally.set(kind, { n: 1, where, first });
}

/** What was left unfinished when the object stream broke, for the caller to report. */
interface Cut { where: number; what: string }

/** The object stream's state between two containers. */
interface InnerState {
  held: Uint8Array; abs: number; skipLeft: number; skipType: number; skipAt: number; junk: number; junkAt: number; junkNZ: boolean; starts: number[];
}

/**
 * The stream of objects inside the containers. Holds at most one object (plus what has arrived of the next).
 * `where` for anything reported is the file offset of the container in which the object begins.
 */
function objectStream(sink: ReadSink, units: Set<number>, tally: Tally) {
  let buf = new Uint8Array(1 << 16);
  let dv = new DataView(buf.buffer);
  let bs = 0, be = 0;          // unread bytes are buf[bs..be)
  let abs = 0;                 // position of buf[bs] in the joined unpacked stream
  let skipLeft = 0;            // bytes of an unread object still to pass over
  let skipType = 0, skipAt = 0;
  let junk = 0, junkAt = 0;    // bytes passed over while looking for "LOBJ"
  let junkNZ = false;          // ... and whether any of them is not 0
  const starts: number[] = []; // pairs: unpacked position where a container's data begins, its file offset

  function containerAt(pos: number): number {
    let f = 0;
    for (let i = 0; i < starts.length && starts[i] <= pos; i += 2) f = starts[i + 1];
    return f;
  }

  function prune() {
    while (starts.length >= 4 && starts[2] <= abs) starts.splice(0, 2);
  }

  function reportJunk() {
    if (junk > 3 || junkNZ) sink.skipped("BLF unreadable bytes", junkAt, `${junk} bytes that are not a BLF object`);
    junk = 0;
    junkNZ = false;
  }

  function append(chunk: Uint8Array) {
    const need = be - bs + chunk.length;
    if (need > buf.length - bs) {
      if (need > buf.length) {
        let n = buf.length;
        while (n < need) n *= 2;
        const nb = new Uint8Array(n);
        nb.set(buf.subarray(bs, be));
        buf = nb;
        dv = new DataView(buf.buffer);
      } else {
        buf.copyWithin(0, bs, be);
      }
      be -= bs;
      bs = 0;
    }
    buf.set(chunk, be);
    be += chunk.length;
  }

  function consume(n: number) {
    bs += n;
    abs += n;
    if (bs === be) bs = be = 0;
  }

  function run() {
    for (;;) {
      const n = be - bs;
      if (n < 4) return;
      if (!isSig(buf, bs)) {
        if (junk === 0) junkAt = containerAt(abs);
        let i = bs + 1;
        while (i + 4 <= be && !isSig(buf, i)) i++;
        if (i + 4 > be) i = Math.max(bs + 1, be - 3); // keep a possible start of "LOBJ"
        if (!junkNZ) junkNZ = anyNonZero(buf, bs, i);
        junk += i - bs;
        consume(i - bs);
        continue;
      }
      reportJunk();
      if (n < BASE) return;
      const where = containerAt(abs);
      const size = dv.getUint32(bs + 8, true);
      const type = dv.getUint32(bs + 12, true);
      if (size < BASE) {
        sink.skipped("BLF bad object size", where, `object type ${type}, size ${size}`);
        consume(4);
        continue;
      }
      if (!READ_TYPES.has(type) || size > MAX_OBJECT) {
        sink.skipped(READ_TYPES.has(type) ? "BLF object too large" : `BLF object type ${type}`, where, `${size} bytes: ${sampleHex(buf, bs, BASE)} ...`);
        const k = Math.min(n, size);
        consume(k);
        skipLeft = size - k;
        skipType = type;
        skipAt = where;
        if (skipLeft > 0) return;
        prune();
        continue;
      }
      if (n < size) return;
      readObject(bs, size, type, where);
      consume(size);
      prune();
    }
  }

  function readObject(o: number, size: number, type: number, where: number) {
    const hs = dv.getUint16(o + 4, true);
    const hv = dv.getUint16(o + 6, true);
    if (hv !== 1 && hv !== 2) {
      sink.skipped(`BLF object header version ${hv}`, where, `object type ${type}: ${sampleHex(buf, o, size)}`);
      return;
    }
    if (hs < (hv === 1 ? 32 : 40) || hs > size) {
      sink.skipped("BLF bad object header size", where, `object type ${type}, header ${hs}, size ${size}`);
      return;
    }
    const oflags = dv.getUint32(o + 16, true);
    let unit: number;
    if (oflags === 1) unit = 10000;
    else if (oflags === 2) unit = 1;
    else {
      sink.skipped("BLF unknown time stamp unit", where, `object type ${type}, flags ${hex(oflags)}`);
      return;
    }
    units.add(unit);
    const tLo = dv.getUint32(o + 24, true), tHi = dv.getUint32(o + 28, true);
    const t = (tLo + tHi * 4294967296) * unit;
    if (t > Number.MAX_SAFE_INTEGER) {
      note(tally, "BLF time stamp above 2^53 ns (rounded)", where,
        `object type ${type}: time stamp ${hex(tHi, 8)}${(tLo >>> 0).toString(16).padStart(8, "0")} in ${unit === 1 ? "ns" : "10 µs"} units`);
    }
    const p = o + hs;
    const plen = size - hs;
    const short = (need: number) => {
      if (plen >= need) return false;
      sink.skipped(`BLF object type ${type} too short`, where, `${plen} bytes after the header, at least ${need} needed`);
      return true;
    };
    const u8 = (i: number) => buf[p + i];
    const u16 = (i: number) => dv.getUint16(p + i, true);
    const u32 = (i: number) => dv.getUint32(p + i, true);
    const ev = (kind: LogEvent["kind"], ch: number | null, text: string, fields: Record<string, string | number>) =>
      sink.event({ t, ch, kind, text, fields });
    const badDlc = (dlc: number) => {
      if (dlc <= 15) return false;
      sink.skipped("BLF length code above 15", where, `object type ${type}, length code ${dlc}`);
      return true;
    };
    const cutShort = (stated: number, present: number) => {
      if (present < stated) {
        note(tally, "BLF data shorter than stated", where,
          `object type ${type}: ${stated} data bytes stated, ${present} present; frames keep the bytes present`);
      }
    };
    /**
     * Data length of types 101 and 104 (fields of `head` bytes before the data). vector_blf reads `valid` bytes
     * whatever the ext data offset says [V CanFdMessage64.cpp:32-33, CanFdErrorFrame64.cpp:34-35]; python-can stops at the
     * ext data offset when it is not 0 [P blf.py:387-390, 413-416]. This reader keeps the valid bytes that are in
     * the object, and counts the objects where python-can's reading would give a different length.
     */
    const fd64Len = (valid: number, ext: number, head: number) => {
      const present = Math.max(0, Math.min(valid, plen - head));
      const byOffset = Math.max(0, Math.min(valid, (ext !== 0 ? ext : size) - hs - head));
      cutShort(valid, present);
      if (byOffset !== present) {
        note(tally, "BLF FD 64: data length differs between sources (valid bytes used)", where,
          `object type ${type}: ${valid} valid bytes, ext data offset ${ext}: python-can ${byOffset}, kept ${present}`);
      }
      return present;
    };

    switch (type) {
      case 1: case 86: {
        // CAN_MESSAGE (1) [V CanMessage.h:34-73, CanMessage.cpp:14-21; P blf.py:60-61]: channel u16 (0),
        // flags u8 (2: bit 0 Tx, bit 5 NERR, bit 6 WU, bit 7 remote), dlc u8 (3), id u32 (4), data 8 bytes (8).
        // CAN_MESSAGE2 (86) [V CanMessage2.h:32-94, CanMessage2.cpp:14-25]: the same first 8 bytes, then data
        // (all bytes but the last 8), then frame length u32, bit count u8 and 3 reserved bytes.
        // The NERR and WU bits are described only by [V] and are not used.
        if (short(16)) return;
        const fl = u8(2), dlc = u8(3), rawId = u32(4);
        if (badDlc(dlc)) return;
        const area = type === 1 ? 8 : plen - 16;
        let flags = F_DIR_KNOWN | (fl & 0x01 ? F_TX : 0) | (rawId & EXT_ID_BIT ? F_EXT : 0);
        let len = Math.min(dlc, 8);
        if (fl & 0x80) { flags |= F_RTR; len = 0; }
        else { cutShort(len, Math.min(len, area)); len = Math.min(len, area); }
        sink.frame(t, rawId & ID_MASK, u16(0), flags, dlc, buf, p + 8, len);
        return;
      }
      case 100: {
        // CAN_FD_MESSAGE [V CanFdMessage.h:30-116, CanFdMessage.cpp:14-27; P blf.py:63-65, 340-365]: channel u16 (0),
        // flags u8 (2: bit 0 Tx, bit 5 NERR, bit 6 WU, bit 7 remote), dlc u8 (3), id u32 (4), frame length u32 (8),
        // arbitration bit count u8 (12), FD flags u8 (13: bit 0 EDL, bit 1 BRS, bit 2 ESI), valid data bytes u8 (14),
        // reserved (15-19), data 64 bytes (20), reserved u32 (84).
        if (short(20)) return;
        const fl = u8(2), dlc = u8(3), rawId = u32(4), fd = u8(13), valid = u8(14);
        if (badDlc(dlc)) return;
        let flags = F_DIR_KNOWN | (fl & 0x01 ? F_TX : 0) | (rawId & EXT_ID_BIT ? F_EXT : 0)
          | (fd & 0x01 ? F_FD : 0) | (fd & 0x02 ? F_BRS : 0) | (fd & 0x04 ? F_ESI : 0);
        let len = 0;
        if (fl & 0x80) flags |= F_RTR;
        else {
          len = Math.max(0, Math.min(valid, 64, plen - 20));
          cutShort(valid, len);
        }
        sink.frame(t, rawId & ID_MASK, u16(0), flags, dlc, buf, p + 20, len);
        return;
      }
      case 101: {
        // CAN_FD_MESSAGE_64 [V CanFdMessage64.h:35-181, CanFdMessage64.cpp:15-38; P blf.py:67-72, 366-407]:
        // channel u8 (0), dlc u8 (1), valid data bytes u8 (2), tx count u8 (3), id u32 (4), frame length u32 (8),
        // flags u32 (12: 0x0010 remote, 0x1000 EDL, 0x2000 BRS, 0x4000 ESI), bit timing u32 x2 (16, 20),
        // BRS and CRC-delimiter time offsets u32 x2 (24, 28), bit count u16 (32), direction u8 (34),
        // ext data offset u8 (35, from the start of the object; 0 = none), CRC u32 (36), data (40).
        // Data length: see fd64Len above.
        // Direction: [V CanFdMessage64.h:161-164] gives no values; [P blf.py:401] reads 0 as received and anything
        // else as transmitted. This reader takes 0 = Rx and 1 = Tx (1 = Tx inferred from [P]); other = not known.
        if (short(40)) return;
        const dlc = u8(1), valid = u8(2), rawId = u32(4), fl = u32(12), dir = u8(34), ext = u8(35);
        if (badDlc(dlc)) return;
        let flags = (rawId & EXT_ID_BIT ? F_EXT : 0) | (fl & 0x1000 ? F_FD : 0) | (fl & 0x2000 ? F_BRS : 0)
          | (fl & 0x4000 ? F_ESI : 0);
        if (dir === 0) flags |= F_DIR_KNOWN;
        else if (dir === 1) flags |= F_DIR_KNOWN | F_TX;
        let len = 0;
        if (fl & 0x0010) flags |= F_RTR;
        else len = fd64Len(valid, ext, 40);
        sink.frame(t, rawId & ID_MASK, u8(0), flags, dlc, buf, p + 40, len);
        return;
      }
      case 2: {
        // CAN_ERROR [V CanErrorFrame.h:30-44, CanErrorFrame.cpp:14-19]: channel u16 (0), length u16 (2; "can be
        // left 0"), then a reserved u32 if length > 0. No identifier and no length code: the frame record carries
        // id 0 and length code -1 (frames.ts).
        if (short(4)) return;
        const ch = u16(0);
        sink.frame(t, 0, ch, F_ERR, -1, buf, p, 0);
        ev("error", ch, `Error frame (BLF type 2), length ${u16(2)}`, { "BLF type": 2, length: u16(2) });
        return;
      }
      case 73: {
        // CAN_ERROR_EXT [V CanErrorFrameExt.h:36-152, CanErrorFrameExt.cpp:14-28; P blf.py:74-75, 325-339]:
        // channel u16 (0), length u16 (2), flags u32 (4), ecc u8 (8), position u8 (9), dlc u8 (10), reserved u8 (11),
        // frame length in ns u32 (12), id u32 (16), ext flags u16 (20), reserved u16 (22), data (24 to the end).
        // [V] says the id, dlc and data are "from CAN-Core" / "only for CAN-Core" (CanErrorFrameExt.h:96, 115-118,
        // 148-150) and that `flags` says which information is valid (h:46-55), with no flag for the id; the sources
        // also read the dlc byte differently ([V h:96] lower 4 bits, [P blf.py:328, 336-337] whole byte). So the frame
        // record carries id 0 and length code -1, and the raw id, dlc byte and data are shown only in the event.
        if (short(24)) return;
        const ch = u16(0), rawId = u32(16);
        const nData = plen - 24;
        sink.frame(t, 0, ch, F_ERR, -1, buf, p, 0);
        const data = sampleHex(buf, p + 24, nData);
        ev("error", ch,
          `Error frame (BLF type 73): flags ${hex(u32(4))}, ecc ${hex(u8(8), 2)}, position ${u8(9)}, dlc byte ${u8(10)}, ` +
          `frame length ${u32(12)} ns, id ${hex(rawId)}, ext flags ${hex(u16(20), 4)}, data (${nData} bytes) ${data}`,
          { "BLF type": 73, length: u16(2), flags: hex(u32(4)), ecc: hex(u8(8), 2), position: u8(9), dlc: u8(10),
            "frame length ns": u32(12), id: hex(rawId), "ext flags": hex(u16(20), 4), data });
        return;
      }
      case 104: {
        // CAN_FD_ERROR_64 [V CanFdErrorFrame64.h:35-183, CanFdErrorFrame64.cpp:14-40; P blf.py:77-82, 408-433]:
        // channel u8 (0), dlc u8 (1), valid data bytes u8 (2), ecc u8 (3), flags u16 (4), error code ext u16 (6),
        // FD ext flags u16 (8), ext data offset u8 (10), reserved u8 (11), id u32 (12), frame length u32 (16),
        // bit timing u32 x2 (20, 24), time offsets u32 x2 (28, 32), CRC u32 (36), error position u16 (40),
        // reserved u16 (42), data (44). The two sources give different bits for EDL, BRS and ESI in the FD ext flags
        // ([P blf.py:103-105, 420]: bits 0-2; [V CanFdErrorFrame64.h:79-92]: bits 7, 6, 5), so those are not used;
        // the frame is marked FD only when it carries more than 8 data bytes. The dlc is that "of the corrupted
        // message" [V h:44], so a dlc above 15 does not drop the error: the frame keeps length code -1 and no data,
        // and the event shows the raw values. Data length: see fd64Len above.
        if (short(44)) return;
        const ch = u8(0), dlc = u8(1), valid = u8(2), rawId = u32(12), ext = u8(10);
        let len = 0;
        if (dlc > 15) {
          sink.skipped("BLF error frame length code above 15", where,
            `object type 104, length code ${dlc}: error frame kept without length code or data`);
        } else len = fd64Len(valid, ext, 44);
        const flags = F_ERR | (rawId & EXT_ID_BIT ? F_EXT : 0) | (len > 8 ? F_FD : 0);
        sink.frame(t, rawId & ID_MASK, ch, flags, dlc > 15 ? -1 : dlc, buf, p + 44, len);
        ev("error", ch,
          `Error frame (BLF type 104): ecc ${hex(u8(3), 2)}, flags ${hex(u16(4), 4)}, error code ext ${hex(u16(6), 4)}, ` +
          `FD flags ${hex(u16(8), 4)}, id ${hex(rawId)}, frame length ${u32(16)} ns, CRC ${hex(u32(36))}, ` +
          `error position ${u16(40)}`,
          { "BLF type": 104, dlc, "valid data bytes": valid, ecc: hex(u8(3), 2), flags: hex(u16(4), 4),
            "error code ext": hex(u16(6), 4), "FD flags": hex(u16(8), 4), id: hex(rawId), "frame length ns": u32(16),
            crc: hex(u32(36)), "error position": u16(40) });
        return;
      }
      case 3: {
        // CAN_OVERLOAD [V CanOverloadFrame.h:30-40, CanOverloadFrame.cpp:14-18]: channel u16 (0), reserved.
        if (short(2)) return;
        ev("other", u16(0), "Overload frame", { "BLF type": 3 });
        return;
      }
      case 4: {
        // CAN_STATISTIC [V CanDriverStatistic.h:30-92, CanDriverStatistic.cpp:16-24]: channel u16 (0), bus load u16
        // (2, in 1/100 %), then u32 counts of standard data (4), extended data (8), standard remote (12), extended
        // remote (16), error (20) and overload (24) frames.
        if (short(28)) return;
        const f = { "BLF type": 4, "bus load (1/100 %)": u16(2), "standard data frames": u32(4),
          "extended data frames": u32(8), "standard remote frames": u32(12), "extended remote frames": u32(16),
          "error frames": u32(20), "overload frames": u32(24) };
        ev("stats", u16(0), "Driver statistics: " + Object.entries(f).slice(1).map(([k, v]) => `${k} ${v}`).join(", "), f);
        return;
      }
      case 31: case 74: {
        // CAN_DRIVER_ERROR (31) [V CanDriverError.h:30-58, CanDriverError.cpp:16-19]: channel u16 (0), Tx errors u8
        // (2), Rx errors u8 (3), error code u32 (4). CAN_DRIVER_ERROR_EXT (74) [V CanDriverErrorExt.h:32-83,
        // CanDriverErrorExt.cpp:16-24] adds flags u32 (8) and state u8 (12), both "to be defined".
        if (short(type === 31 ? 8 : 13)) return;
        const f: Record<string, string | number> = { "BLF type": type, "Tx errors": u8(2), "Rx errors": u8(3),
          "error code": hex(u32(4)) };
        if (type === 74) { f.flags = hex(u32(8)); f.state = hex(u8(12), 2); }
        ev("status", u16(0), "Driver error: " + Object.entries(f).slice(1).map(([k, v]) => `${k} ${v}`).join(", "), f);
        return;
      }
      case 96: {
        // GLOBAL_MARKER [V GlobalMarker.h:31-104, GlobalMarker.cpp:18-34; P blf.py:84-86]: commented event type u32
        // (0), colours u32 x2 (4, 8), group name length u32 (16), marker name length u32 (20), description length u32
        // (24), reserved (28-39), then the three texts. Bytes 12-15: [V GlobalMarker.cpp:22-24] reads a relocatable
        // byte at 12, [P blf.py:84-86] at 15; not used. A text that runs past the object's end is read up to the end
        // and counted once per file: Vector's converter writes an object size 24 bytes too small, a "Vector bug"
        // [V tests/unittests/test_GlobalMarker.cpp:99] (vector_blf reads on into the following bytes).
        if (short(40)) return;
        const lens = [u32(16), u32(20), u32(24)];
        let at = 40;
        const [group, marker, desc] = lens.map((n) => {
          const k = Math.max(0, Math.min(n, plen - at));
          const s = cText(buf, p + at, k);
          at += k;
          return s;
        });
        if (40 + lens[0] + lens[1] + lens[2] > plen) {
          note(tally, "BLF text shorter than stated", where,
            `object type 96: ${lens.join(" + ")} text bytes stated, ${plen - 40} in the object; texts read to its end`);
        }
        ev("marker", null, `Marker: ${[group, marker, desc].filter((s) => s !== "").join(" / ")}`,
          { "BLF type": 96, group, marker, description: desc, "commented event type": u32(0) });
        return;
      }
      case 65: case 92: {
        // APP_TEXT (65) [V AppText.h:45-106, AppText.cpp:18-23]: source u32 (0: 0 measurement comment, 1 database
        // channel information, 2 metadata), reserved u32 (4), text length u32 (8), reserved u32 (12), text (16).
        // EVENT_COMMENT (92) [V EventComment.h:32-55, EventComment.cpp:18-22]: commented event type u32 (0),
        // text length u32 (4), reserved u64 (8), text (16). Texts are in the Windows code page (MBCS); read here
        // one byte to one character. A text past the object's end is read to the end and counted, as for type 96.
        if (short(16)) return;
        const n = type === 65 ? u32(8) : u32(4);
        if (16 + n > plen) {
          note(tally, "BLF text shorter than stated", where,
            `object type ${type}: ${n} text bytes stated, ${plen - 16} in the object; text read to its end`);
        }
        const text = cText(buf, p + 16, Math.min(n, plen - 16));
        if (type === 65) ev("comment", null, `Text (source ${u32(0)}): ${text}`, { "BLF type": 65, source: u32(0), text });
        else ev("comment", null, `Comment: ${text}`, { "BLF type": 92, "commented event type": u32(0), text });
        return;
      }
    }
  }

  return {
    /** What is held of an unfinished object, to go on from at the start of a container. */
    save: () => ({ held: buf.slice(bs, be), abs, skipLeft, skipType, skipAt, junk, junkAt, junkNZ, starts: starts.slice() }),
    restore(s: InnerState) {
      ({ abs, skipLeft, skipType, skipAt, junk, junkAt, junkNZ } = s);
      starts.push(...s.starts);
      append(s.held);
    },
    /** A container's data begins here; `fileOffset` is where the container starts in the file. */
    container(fileOffset: number) {
      const pos = abs + (be - bs);
      starts.push(pos, fileOffset);
    },
    feed(chunk: Uint8Array) {
      let c = chunk;
      if (skipLeft > 0) {
        const k = Math.min(skipLeft, c.length);
        skipLeft -= k;
        abs += k;
        c = c.subarray(k);
        if (skipLeft === 0) prune();
      }
      if (c.length === 0) return;
      append(c);
      run();
    },
    /**
     * The stream breaks here (lost container, or end of file). Reports bytes that are not objects, and returns the
     * object left unfinished, if any, for the caller to report together with the reason for the break.
     */
    flush(): Cut | null {
      // After run(), what is held either starts with "LOBJ" or is at most 3 bytes (padding, by the rule above).
      const n = be - bs;
      let cut: Cut | null = null;
      if (skipLeft > 0) {
        cut = { where: skipAt, what: `skipped object type ${skipType}: its last ${skipLeft} bytes missing` };
      } else if (n >= 4 || isSigStart(buf, bs, n)) {
        const what = n >= BASE ? `object type ${dv.getUint32(bs + 12, true)}: ${n} of ${dv.getUint32(bs + 8, true)} bytes`
          : `${n} bytes: ${sampleHex(buf, bs, n)}`;
        cut = { where: containerAt(abs), what };
      } else if (n > 0) {
        if (junk === 0) junkAt = containerAt(abs);
        junk += n;
        if (!junkNZ) junkNZ = anyNonZero(buf, bs, be);
      }
      reportJunk();
      abs += n;
      bs = be = 0;
      skipLeft = 0;
      starts.length = 0;
      return cut;
    },
  };
}

/** Adler-32 sums [RFC 1950 section 2.2]: s1 = 1 + sum of bytes, s2 = sum of s1 values, both modulo 65521. */
function adlerAdd(s: { a: number; b: number }, d: Uint8Array) {
  let a = s.a, b = s.b;
  for (let i = 0; i < d.length;) {
    const end = Math.min(d.length, i + 3800); // small enough that the sums can't lose precision before the modulo
    // Eight bytes a turn: the same sums in the same order, several times faster.
    for (; i + 8 <= end; i += 8) {
      a += d[i]; b += a; a += d[i + 1]; b += a; a += d[i + 2]; b += a; a += d[i + 3]; b += a;
      a += d[i + 4]; b += a; a += d[i + 5]; b += a; a += d[i + 6]; b += a; a += d[i + 7]; b += a;
    }
    for (; i < end; i++) { a += d[i]; b += a; }
    a %= 65521;
    b %= 65521;
  }
  s.a = a;
  s.b = b;
}

function blfReader(sink: ReadSink, useFast: boolean) {
  // Frames reported so far, for save(). A place to start again from is the start of a container, as the unpacker's own
  // state inside one can't be kept.
  let frames = 0;
  let mark: { from: number; frames: number; state: InnerState } | null = null;
  const report = sink;
  sink = {
    info: (i) => report.info(i), event: (e) => report.event(e), skipped: (k, w, s) => report.skipped(k, w, s),
    frame: (t, id, ch, flags, dlc, data, off, len) => { frames++; report.frame(t, id, ch, flags, dlc, data, off, len); },
  };
  const units = new Set<number>();
  const tally: Tally = new Map();
  const inner = objectStream(sink, units, tally);
  let info: FileInfo | null = null;

  // Top level: 0 file header, 1 rest of file header, 2 object header, 3 container data, 4 passing over, 5 stopped.
  let state = 0;
  let pos = 0;                       // file offset of the next byte
  const head = new Uint8Array(HEADER_FIELDS);
  let headN = 0;
  const top = new Uint8Array(CONTAINER_HEAD);
  let topN = 0, topAt = 0;
  let topJunk = 0, topJunkAt = 0, topJunkNZ = false;
  let left = 0;                      // bytes left in state 1, 3 or 4
  // The zlib container being read: its unpacker, packed bytes not yet given to it, unpacked bytes so far and stated.
  let inflater: Unzlib | null = null;
  let broken = false;                // the current container could not be unpacked, or was stopped
  let stage = new Uint8Array(ZLIB_SLICE);
  let stageN = 0;
  let outN = 0, stated = 0;
  const adler = { a: 1, b: 0 };
  const tail = new Uint8Array(4);    // the last 4 packed bytes seen: the zlib check value at the container's end
  let tailN = 0;

  function readHeader() {
    const dv = new DataView(head.buffer);
    if (!(head[0] === 0x4c && head[1] === 0x4f && head[2] === 0x47 && head[3] === 0x47)) {
      sink.skipped("BLF file does not start with LOGG", 0, sampleHex(head, 0, 16));
      state = 5;
      return;
    }
    const hs = dv.getUint32(4, true);
    if (hs < HEADER_FIELDS) {
      sink.skipped("BLF bad file header", 0, `header size ${hs}`);
      state = 5;
      return;
    }
    const notes: [string, string][] = [];
    notes.push(["Header size", `${hs} bytes`]);
    notes.push(["File size (stated in the header)", `${dv.getUint32(16, true) + dv.getUint32(20, true) * 4294967296} bytes`]);
    notes.push(["Unpacked size (stated in the header)", `${dv.getUint32(24, true) + dv.getUint32(28, true) * 4294967296} bytes`]);
    notes.push(["Object count (stated in the header)", String(dv.getUint32(32, true))]);
    const raw = (o: number) => Array.from({ length: 8 }, (_, i) => dv.getUint16(o + 2 * i, true)).join(" ");
    const st = systemTime(dv, 40);
    let start: FileInfo["start"] = null;
    if (st === "invalid") notes.push(["Start time (not a valid date)", raw(40)]);
    else if (st) start = { text: st.text, ms: st.ms, utc: false };
    const sp = systemTime(dv, 56);
    if (sp === "invalid") notes.push(["Last object time (not a valid date)", raw(56)]);
    else if (sp) notes.push(["Last object time", sp.text]);
    info = { format: "blf", version: "", start, resolutionNs: 0, notes };
    sink.info(info);
    left = hs - HEADER_FIELDS;
    state = left > 0 ? 1 : 2;
  }

  /** Reports a break in the object stream, with the object it left unfinished, if any. */
  function breakStream(kind: string, where: number, why: string) {
    const cut = inner.flush();
    sink.skipped(kind, where, cut ? `${why}; ${cut.what}` : why);
  }

  /** Unpacked bytes of the current zlib container, up to its stated size. */
  function unpacked(chunk: Uint8Array) {
    if (broken) return;
    const room = stated - outN;
    const c = chunk.length > room ? chunk.subarray(0, room) : chunk;
    outN += c.length;
    adlerAdd(adler, c);
    if (c.length) inner.feed(c);
    if (chunk.length > room) {
      broken = true;
      breakStream("BLF container larger than stated", topAt, `unpacks to more than the ${stated} bytes stated; the rest is not read`);
    }
  }

  /** Gives the staged packed bytes to the unpacker. `quiet`: the file is cut short, which is reported instead. */
  function pushStage(final: boolean, quiet = false) {
    const c = stage.subarray(0, stageN);
    stage = new Uint8Array(ZLIB_SLICE);
    stageN = 0;
    if (!inflater || broken) return;
    try {
      inflater.push(c, final);
    } catch (e) {
      broken = true;
      if (!quiet) breakStream("BLF container could not be unpacked", topAt, `zlib: ${(e as Error).message}`);
    }
  }

  /** Packed bytes of a zlib container, staged so that the unpacker always gets the same slices. */
  function stageIn(piece: Uint8Array) {
    if (piece.length >= 4) { tail.set(piece.subarray(piece.length - 4)); tailN = 4; }
    else for (const x of piece) { tail.copyWithin(0, 1); tail[3] = x; tailN = Math.min(4, tailN + 1); }
    let i = 0;
    while (i < piece.length) {
      if (stageN === ZLIB_SLICE) pushStage(false);
      const k = Math.min(piece.length - i, ZLIB_SLICE - stageN);
      stage.set(piece.subarray(i, i + k), stageN);
      stageN += k;
      i += k;
    }
  }

  /** The whole of a zlib container has arrived. */
  function finishZlib() {
    pushStage(true);
    if (broken) return;
    if (outN < stated) {
      sink.skipped("BLF container smaller than stated", topAt, `unpacks to ${outN} bytes, ${stated} stated`);
    }
    const want = tailN === 4 ? ((tail[0] << 24) | (tail[1] << 16) | (tail[2] << 8) | tail[3]) >>> 0 : -1;
    const got = ((adler.b << 16) | adler.a) >>> 0;
    if (want !== got) {
      sink.skipped("BLF container check value wrong", topAt,
        `zlib check value ${tailN === 4 ? hex(want, 8) : "missing"}, unpacked data gives ${hex(got, 8)} (damaged data, or bytes after the packed data)`);
    }
  }

  let out = new Uint8Array(0);        // reused by wholeZlib

  /**
   * A zlib container that lies whole in one piece, unpacked in one call, which is much faster than in slices. Only a
   * sound one is taken: false, with nothing reported, leaves it to the sliced code, which says what is wrong with it.
   */
  function wholeZlib(piece: Uint8Array): boolean {
    if (stated === 0 || stated > WHOLE_MAX || piece.length < 6) return false;
    if (out.length < stated + 1) out = new Uint8Array(stated + 1); // one over, so that a longer result shows
    let data: Uint8Array;
    try {
      data = unzlibSync(piece, { out: out.subarray(0, stated + 1) });
    } catch {
      return false;
    }
    if (data.length !== stated) return false;
    const sums = { a: 1, b: 0 };
    adlerAdd(sums, data);
    const n = piece.length;
    const want = ((piece[n - 4] << 24) | (piece[n - 3] << 16) | (piece[n - 2] << 8) | piece[n - 1]) >>> 0;
    if (want !== ((sums.b << 16) | sums.a) >>> 0) return false;
    inner.feed(data);
    return true;
  }

  function topObject() {
    const dv = new DataView(top.buffer);
    const size = dv.getUint32(8, true);
    const type = dv.getUint32(12, true);
    if (type !== 10) {
      if (size < BASE) {
        sink.skipped("BLF bad object size", topAt, `object type ${type}, size ${size}`);
        return dropTop(4);
      }
      sink.skipped(`BLF object type ${type} outside a container`, topAt, `${size} bytes`);
      const k = Math.min(size, topN);
      top.copyWithin(0, k, topN);
      topN -= k;
      topAt += k;
      left = size - k;
      if (left > 0) state = 4;
      return;
    }
    if (topN < CONTAINER_HEAD) return;
    if (size < CONTAINER_HEAD) {
      sink.skipped("BLF bad object size", topAt, `container, size ${size}`);
      return dropTop(4);
    }
    const method = dv.getUint16(16, true);
    topN = 0;
    left = size - CONTAINER_HEAD;
    broken = false;
    inflater = null;
    if (method !== 0 && method !== 2) {
      breakStream(`BLF container compression method ${method}`, topAt, `${size} bytes`);
      state = left > 0 ? 4 : 2;
      return;
    }
    mark = { from: topAt, frames, state: inner.save() };
    inner.container(topAt);
    if (method === 2) {
      // Unpacked size u32 (24) [V LogContainer.cpp:18-27; P blf.py:57-58, 648].
      stated = dv.getUint32(24, true);
      outN = 0;
      adler.a = 1;
      adler.b = 0;
      stageN = 0;
      tailN = 0;
      inflater = new Unzlib((chunk) => unpacked(chunk));
    }
    if (left === 0) {
      if (inflater) finishZlib();
      inflater = null;
      state = 2;
      return;
    }
    state = 3;
  }

  /** Deals with what the top-level buffer holds until it needs more bytes or the state changes. */
  function settleTop() {
    for (;;) {
      while (topN >= 4 && !isSig(top, 0)) dropTop(1);
      if (topN >= 4 && topJunk > 0) {
        if (topJunk > 3 || topJunkNZ) sink.skipped("BLF unreadable bytes", topJunkAt, `${topJunk} bytes that are not a BLF object`);
        topJunk = 0;
        topJunkNZ = false;
      }
      if (state !== 2 || topN < BASE) return;
      const before = topN;
      topObject();
      if (state === 2 && topN === before) return; // a container header waiting for its last bytes
    }
  }

  /** Drops the first k bytes of the top-level buffer as unreadable and looks again for "LOBJ". */
  function dropTop(k: number) {
    if (topJunk === 0) topJunkAt = topAt;
    topJunk += k;
    if (!topJunkNZ) topJunkNZ = anyNonZero(top, 0, k);
    top.copyWithin(0, k, topN);
    topN -= k;
    topAt += k;
    state = 2;
  }

  function step(b: Uint8Array, i: number): number {
    const avail = b.length - i;
    switch (state) {
      case 0: {
        const k = Math.min(avail, HEADER_FIELDS - headN);
        head.set(b.subarray(i, i + k), headN);
        headN += k;
        if (headN === HEADER_FIELDS) readHeader();
        return k;
      }
      case 1: case 4: {
        const k = Math.min(avail, left);
        left -= k;
        if (left === 0) state = 2;
        return k;
      }
      case 2: {
        if (topN === 0) topAt = pos;
        const want = topN < BASE ? BASE : CONTAINER_HEAD;
        const k = Math.min(avail, want - topN);
        top.set(b.subarray(i, i + k), topN);
        topN += k;
        settleTop();
        return k;
      }
      case 3: {
        const k = Math.min(avail, left);
        const piece = b.subarray(i, i + k);
        left -= k;
        if (inflater) {
          // left is 0 and nothing has been staged: the piece is the whole of the packed data.
          if (!(useFast && left === 0 && tailN === 0 && wholeZlib(piece))) {
            stageIn(piece);
            if (left === 0) finishZlib();
          }
        } else inner.feed(piece);
        if (left === 0) { inflater = null; state = 2; }
        return k;
      }
      default:
        return avail;
    }
  }

  return {
    save: () => mark && { from: mark.from, frames: mark.frames, state: mark },
    restore(s: unknown) {
      const m = s as NonNullable<typeof mark>;
      state = 2;
      pos = m.from;
      frames = m.frames;
      inner.restore(m.state);
    },
    push(bytes: Uint8Array) {
      let i = 0;
      while (i < bytes.length) {
        const k = step(bytes, i);
        i += k;
        pos += k;
      }
    },
    end() {
      // A cut inside a zlib container: unpack what arrived, not as the end of the zlib data (an error here is part of
      // the cut, which is reported below).
      if (state === 3 && inflater) pushStage(false, true);
      inflater = null;
      const cut = state === 5 ? null : inner.flush();
      const also = cut ? `; ${cut.what}` : "";
      let reported = false;
      if (state === 0) sink.skipped("BLF file cut short", 0, `file header: ${headN} of ${HEADER_FIELDS} bytes`);
      else if (state === 1) sink.skipped("BLF file cut short", HEADER_FIELDS, "inside the file header");
      else if (state === 3 || state === 4) {
        sink.skipped("BLF file cut short", topAt, `${left} bytes missing from the last ${state === 3 ? "container" : "object"}${also}`);
        reported = true;
      } else if (state === 2) {
        // Up to 3 zero bytes after the last object are padding; anything that starts "LOBJ" is an object cut short.
        if (topN >= 4 || isSigStart(top, 0, topN)) {
          sink.skipped("BLF file cut short", topAt, `${topN} bytes of an object header${also}`);
          reported = true;
        } else {
          if (topJunk === 0) topJunkAt = topAt;
          topJunk += topN;
          if (!topJunkNZ) topJunkNZ = anyNonZero(top, 0, topN);
        }
        if (topJunk > 3 || topJunkNZ) sink.skipped("BLF unreadable bytes", topJunkAt, `${topJunk} bytes that are not a BLF object`);
      }
      if (cut && !reported) sink.skipped("BLF object cut short", cut.where, cut.what);
      for (const [kind, e] of tally) sink.skipped(kind, e.where, e.n === 1 ? e.first : `${e.n} objects; first: ${e.first}`);
      tally.clear();
      state = 5;
      if (info && units.size === 1) {
        info = { ...info, resolutionNs: units.has(1) ? 1 : 10000 };
        sink.info(info);
      }
    },
  };
}

export const readBlf: ReaderFactory = (sink) => blfReader(sink, true);
/** Unpacking every container in slices: the reference that the fast reader is tested against. */
export const readBlfSlow: ReaderFactory = (sink) => blfReader(sink, false);
