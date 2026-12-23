// The frame store: every frame of one log file in compact typed arrays, in chunks, plus what the trace and the
// Files panel need to know about the file without walking all its frames. Pure: no browser objects except Blob in
// readBlob, which Node also has, so all of it runs in tests.
//
// One FrameStore per open file. It is the ReadSink a reader writes to (frames.ts), so it receives frames, events,
// skipped lines and header facts in file order.
//
// Memory: all stores share one Budget. A full chunk is packed (Chunk.pack): times as 32-bit steps from a base every 256
// frames, and identifier, channel, flags and lengths as one number naming their combination, so a frame takes about 6
// bytes plus its data bytes, and nothing is lost. When the budget is full, the data bytes of the chunks used longest
// ago are let go; the rest of those chunks stays. When something asks for such bytes, that part of the file is read
// again (Pager), from the state the reader had there (LogReader.save, restore). Only when even that is not enough does
// the store stop taking frames and say where it stopped; what was read stays usable.

import { F_EXT, F_ERR } from "./frames.ts";
import type { FileInfo, LogEvent, LogReader, ReadSink, ReaderFactory } from "./frames.ts";
import type { TpSession } from "./j1939types.ts";

/** Frames per chunk. Must be a power of two. */
export const CHUNK_FRAMES = 65536;
/** Bytes per frame while a chunk fills: time 8, combination 4, data offset 4. The data bytes come on top. */
export const FRAME_BYTES = 16;
/** Frames that share a time base and a data offset base in a packed chunk. Must be a power of two. */
const BLOCK = 256;
/** Chunks whose data bytes are kept whatever the budget: at least this many, and more with many files (keepFor). */
const KEEP_PAGES = 4;
/** Default memory budget for frames and events, in bytes (1 GB, stated on the page). */
export const DEFAULT_BUDGET = 1024 * 1024 * 1024;
/** Samples kept per kind of skipped line or object. */
export const SKIP_SAMPLES = 5;

/**
 * Memory shared by every open file. Counts what the stores allocate; `limit` is set by the user. It also keeps the
 * list of packed chunks whose data bytes can be let go and read again, the one used longest ago first.
 */
export class Budget {
  limit: number;
  used = 0;
  /** Chunks that hold data bytes which can be read again, in order of last use. */
  readonly pages = new Map<Chunk, FrameStore>();
  /** Chunks whose data bytes stay whatever the limit. */
  keep = KEEP_PAGES;
  /** A merged view goes from file to file at nearly every row, so each open file needs a chunk of its own in memory. */
  keepFor(files: number): void { this.keep = Math.max(KEEP_PAGES, files + 2); }
  constructor(limit = DEFAULT_BUDGET) { this.limit = limit; }
  /** Counts n bytes, letting go of data bytes that can be read again if that makes room. False: there is no room. */
  take(n: number): boolean {
    if (this.used + n > this.limit) this.makeRoom(n);
    if (this.used + n > this.limit) return false;
    this.used += n;
    return true;
  }
  give(n: number): void { this.used = Math.max(0, this.used - n); }
  makeRoom(n: number): void {
    for (const [c, s] of this.pages) {
      if (this.used + n <= this.limit || this.pages.size <= this.keep) return;
      s.drop(c);
    }
  }
  /** Marks a chunk as the one used last. */
  touch(c: Chunk, s: FrameStore): void { this.pages.delete(c); this.pages.set(c, s); }
}

const NONE = new Uint8Array(0);

/** Where a reader can start again: the file offset, the frames it had reported by then, and its state (null: afresh). */
export interface Mark { from: number; frames: number; state: unknown }

/** One chunk of up to `cap` frames. It fills in plain arrays, and is packed when full or at the end of the file. */
export class Chunk {
  n = 0;
  /** Times as they are, while the chunk fills or when they can't be packed; otherwise null, and tBase and tOff hold them. */
  private tf: Float64Array | null;
  private tBase: Float64Array | null = null;
  private tOff: Uint32Array | null = null;
  /** The frame's combination of identifier, channel, flags, length code and length (FrameStore.combo*). */
  k: Uint32Array | Uint16Array;
  private off: Uint32Array | null;
  private offBase: Uint32Array | null = null;
  private offIn: Uint16Array | null = null;
  /** Data bytes of every frame when they are all the same length, else -1. */
  private one = -1;
  /** The data bytes; empty while `gone`. */
  data: Uint8Array;
  dataUsed = 0;
  /** The data bytes were let go: the file is read again when they are needed. */
  gone = false;
  packed = false;
  tMin = Infinity;
  tMax = -Infinity;
  /**
   * File bytes this chunk's frames came from. Every frame in it was reported while the reader was fed the bytes
   * [byteFrom, byteTo) of the file, so each frame ends inside that range. A frame can begin before byteFrom when the
   * reader carried an incomplete line or object over from the previous piece: `mark` says where to start again.
   */
  byteFrom = -1;
  byteTo = -1;
  /** A place at or before this chunk's first frame from which the reader can start again (null: not known). */
  mark: Mark | null = null;
  /** One bit per frame: set when the frame is a TP.CM or TP.DT frame of a J1939 transport session (null: none). */
  tp: Uint8Array | null = null;
  constructor(cap: number, dataBytes: number) {
    this.tf = new Float64Array(cap);
    this.k = new Uint32Array(cap);
    this.off = new Uint32Array(cap);
    this.data = new Uint8Array(dataBytes);
  }
  /** Bytes besides the data bytes. */
  fixedBytes(): number {
    return (this.tf?.byteLength ?? 0) + (this.tBase?.byteLength ?? 0) + (this.tOff?.byteLength ?? 0) + this.k.byteLength +
      (this.off?.byteLength ?? 0) + (this.offBase?.byteLength ?? 0) + (this.offIn?.byteLength ?? 0);
  }
  bytes(): number { return this.fixedBytes() + this.data.length; }

  t(i: number): number { return this.tf !== null ? this.tf[i] : this.tBase![i >>> 8] + this.tOff![i]; }
  /** Where frame i's data bytes start in `data`. */
  start(i: number): number {
    return this.off !== null ? this.off[i] : this.one >= 0 ? this.one * i : this.offBase![i >>> 8] + this.offIn![i];
  }
  /** Fills one frame's place (the caller has made room for the data bytes). */
  put(t: number, combo: number, data: Uint8Array, off: number, len: number): void {
    const i = this.n++;
    this.tf![i] = t;
    this.k[i] = combo;
    this.off![i] = this.dataUsed;
    for (let j = 0; j < len; j++) this.data[this.dataUsed + j] = data[off + j];
    this.dataUsed += len;
    if (t < this.tMin) this.tMin = t;
    if (t > this.tMax) this.tMax = t;
  }

  /** Packs the filled frames into arrays of just their size. `len`: a frame's data length by its combination. */
  pack(combos: number, len: ArrayLike<number>): void {
    const n = this.n, blocks = Math.ceil(n / BLOCK), t = this.tf!, k = this.k, off = this.off!;
    const base = new Float64Array(blocks), step = new Uint32Array(n);
    let exact = true;
    for (let b = 0; b < blocks && exact; b++) {
      const end = Math.min(n, (b + 1) * BLOCK);
      let lo = Infinity;
      for (let i = b * BLOCK; i < end; i++) if (t[i] < lo) lo = t[i];
      base[b] = lo;
      for (let i = b * BLOCK; i < end; i++) {
        step[i] = t[i] - lo;
        // A block longer than about 4.3 s, or a time that is not whole nanoseconds, doesn't fit: the times stay as they are.
        if (lo + step[i] !== t[i]) { exact = false; break; }
      }
    }
    if (exact) { this.tBase = base; this.tOff = step; this.tf = null; } else this.tf = t.slice(0, n);
    this.k = combos <= 65536 ? Uint16Array.from(k.subarray(0, n)) : k.slice(0, n);
    const one = n ? len[k[0]] : 0;
    let same = true;
    for (let i = 1; i < n; i++) if (len[k[i]] !== one) { same = false; break; }
    if (same) this.one = one;
    else {
      // At most 256 frames of 64 bytes in a block (255 where a file gives more): below 65,536 in any case.
      const ob = (this.offBase = new Uint32Array(blocks)), oi = (this.offIn = new Uint16Array(n));
      for (let i = 0; i < n; i++) { if ((i & (BLOCK - 1)) === 0) ob[i >>> 8] = off[i]; oi[i] = off[i] - ob[i >>> 8]; }
    }
    this.off = null;
    this.data = this.data.slice(0, this.dataUsed);
    this.packed = true;
  }
}

/** Reads part of the file again, at once (in a worker: FileReaderSync). */
export type ReadAgain = (from: number, to: number) => Uint8Array;

/**
 * Reads a store's data bytes again from the file. It keeps the reader where it stopped, so chunks asked for in order
 * (plots, export) are read in one go; asked for in another order, the reader starts again from the chunk's mark.
 */
class Pager {
  private readonly store: FrameStore;
  private readonly factory: ReaderFactory;
  private readonly read: ReadAgain;
  private readonly piece: number;
  private reader: LogReader | null = null;
  private pos = 0;
  private at = 0;              // index of the next frame the reader reports
  private filling = -1;        // chunk being filled, its bytes and how many frames of it have come
  private buf: Uint8Array = NONE;
  private got = 0;
  private ready = new Map<number, Uint8Array>();
  constructor(store: FrameStore, factory: ReaderFactory, read: ReadAgain, piece: number) {
    this.store = store; this.factory = factory; this.read = read; this.piece = piece;
  }

  private frame(id: number, ch: number, flags: number, data: Uint8Array, off: number, len: number): void {
    const s = this.store, i = this.at++;
    const ci = Math.floor(i / s.chunkFrames), k = i % s.chunkFrames;
    if (ci >= s.chunks.length) return;
    const c = s.chunks[ci];
    // A chunk that still fills (the file is being read) has no final size yet: it is read when it is asked for.
    if (!c.packed || k >= c.n) return;
    if (k === 0) { this.filling = ci; this.buf = new Uint8Array(c.dataUsed); this.got = 0; }
    if (this.filling !== ci) return;
    const q = c.k[k];
    if (s.comboId[q] !== id || s.comboCh[q] !== ch || s.comboFlags[q] !== flags || s.comboLen[q] !== len) throw new Error("its frames are no longer the same");
    const o = c.start(k);
    for (let j = 0; j < len; j++) this.buf[o + j] = data[off + j];
    if (++this.got === c.n) { this.ready.set(ci, this.buf); this.filling = -1; this.buf = NONE; }
  }

  /** The data bytes of chunk ci, read from the file. Throws when the file can't be read or has changed. */
  load(ci: number): Uint8Array {
    const s = this.store, c = s.chunks[ci], first = ci * s.chunkFrames;
    // One piece can hold several chunks: later ones are kept for a caller that goes through them in order.
    for (const k of this.ready.keys()) if (k < ci) this.ready.delete(k);
    const done = this.ready.get(ci);
    if (done) { this.ready.delete(ci); return done; }
    // Go on from where the reader is when it stands in this chunk already or not far before it, else from the mark.
    if (!this.reader || !(this.filling === ci || (this.at <= first && this.at >= c.mark!.frames))) this.restart(c.mark!);
    while (!this.ready.has(ci)) {
      const end = Math.min(s.readTo, this.pos + this.piece);
      try {
        if (!this.reader) throw new Error("it is shorter than before");
        if (this.pos < end) this.reader.push(this.read(this.pos, end));
        else {
          // The last frames can come only once the reader is told that the file ends (no line break at the end).
          const r = this.reader;
          this.reader = null;
          r.end();
        }
      } catch (e) {
        this.reader = null;
        throw new Error(`The file has to be read again for these bytes, and that failed: ${(e as Error).message}. If it was moved, changed or deleted, open it again.`);
      }
      this.pos = end;
    }
    const out = this.ready.get(ci)!;
    this.ready.delete(ci);
    return out;
  }

  private restart(m: Mark): void {
    const none = () => {};
    this.reader = this.factory({
      info: none, event: none, skipped: none,
      frame: (_t, id, ch, flags, _dlc, data, off, len) => this.frame(id >>> 0, ch & 0xffff, flags & 0xff, data, off, len),
    });
    if (m.state !== null) this.reader.restore!(m.state);
    this.pos = m.from;
    this.at = m.frames;
    this.filling = -1;
    this.ready.clear();
  }
}

/** What is known about one identifier on one channel, over the whole file (as far as it was read). */
export interface IdSummary {
  key: number;
  ch: number;
  id: number;
  ext: boolean;
  err: boolean;
  count: number;
  first: number;   // ns
  last: number;    // ns
  /** Gaps between consecutive occurrences, in file order (a gap is negative if the file's times go backwards). */
  gapMin: number;
  gapMax: number;
  gapSum: number;
}

export interface SkipKind { kind: string; count: number; samples: { where: number; sample: string }[] }

/**
 * An event as stored: the reader's event plus `seq`, the number of frames that came before it in the file, and
 * `attached`: the index of the error frame it describes (-1 when it is a row of its own, see FrameStore.event).
 */
export interface StoredEvent extends LogEvent { seq: number; attached: number }

/** A J1939 transport session as stored: `after` is the index of its last frame (the trace shows it right after). */
export interface StoredSession extends TpSession { after: number }

/** Bytes a stored session is counted as: its data, its list of frames and a fixed part for the rest. */
export function sessionBytes(s: TpSession): number { return 200 + (s.data ? s.data.length : 0) + 8 * s.frames.length + 2 * (s.note?.length ?? 0); }

const ID_SPAN = 0x20000000; // 2^29

/**
 * A number that names one identifier on one channel: channel, 29-bit flag, error-frame flag and identifier.
 * At most 65535 * 4 * 2^29, well inside the exact range of a 64-bit float.
 */
export function idKey(ch: number, id: number, flags: number): number {
  return (ch * 4 + (flags & F_EXT ? 1 : 0) + (flags & F_ERR ? 2 : 0)) * ID_SPAN + (id & 0x1fffffff);
}

export function splitKey(key: number): { ch: number; id: number; ext: boolean; err: boolean } {
  const id = key % ID_SPAN;
  const rest = Math.floor(key / ID_SPAN);
  return { ch: Math.floor(rest / 4), id, ext: (rest & 1) === 1, err: (rest & 2) === 2 };
}

export interface StoreOptions { chunkFrames?: number; budget?: Budget }

export class FrameStore implements ReadSink {
  readonly chunkFrames: number;
  private readonly shift: number;
  private readonly mask: number;
  readonly budget: Budget;
  fileInfo: FileInfo | null = null;
  chunks: Chunk[] = [];
  count = 0;
  events: StoredEvent[] = [];
  eventCounts = new Map<string, number>();
  /** Error frame index to the index (in `events`) of the error event that describes it. */
  errorEventOf = new Map<number, number>();
  skips = new Map<string, SkipKind>();
  skippedTotal = 0;
  ids = new Map<number, IdSummary>();
  /** Each distinct combination of identifier, channel, flags, length code (255: none given) and length, by number. */
  readonly comboId: number[] = [];
  readonly comboCh: number[] = [];
  readonly comboFlags: number[] = [];
  readonly comboDlc: number[] = [];
  readonly comboLen: number[] = [];
  private readonly comboSum: IdSummary[] = [];
  private readonly comboNext: number[] = [];               // the next combination with the same identifier key, or -1
  private readonly comboFirst = new Map<number, number>(); // identifier key to its latest combination
  private readonly comboSeen = new Int32Array(4096).fill(-1); // the last combination found per hash, to skip the map
  channels = new Set<number>();
  tMin = Infinity;
  tMax = -Infinity;
  /** Frames whose time is earlier than the frame before them in the file. */
  backwards = 0;
  /** True once the memory budget stopped the store taking more frames. */
  full = false;
  stoppedAt: { t: number | null; frames: number } | null = null;
  /** J1939 transport sessions, ordered by their last frame (`after`). */
  sessions: StoredSession[] = [];
  /** Called with each frame once it is stored (index, then the reader's arguments): the J1939 collector listens here. */
  tap: ((i: number, t: number, ch: number, id: number, flags: number, data: Uint8Array, off: number, len: number) => void) | null = null;
  /** The piece of the file being fed to the reader now; set by the reading loop. */
  pieceFrom = 0;
  pieceTo = 0;
  private lastT = -Infinity;
  /** True while the last thing reported was a frame (an error event can attach only to a frame just before it). */
  private frameJustBefore = false;
  private allocated = 0;
  private pager: Pager | null = null;
  private lastPage: Chunk | null = null;
  /** Bytes of the file fed to the reader so far; reading again never goes past them. */
  readTo = 0;
  /** The latest place the reader can start again from; set by the reading loop. */
  mark: Mark | null = null;
  /** Chunks whose data bytes were read again from the file. */
  loads = 0;

  constructor(opts: StoreOptions = {}) {
    const cf = opts.chunkFrames ?? CHUNK_FRAMES;
    if (cf < 1 || (cf & (cf - 1)) !== 0) throw new Error("chunkFrames must be a power of two");
    this.chunkFrames = cf;
    this.shift = Math.log2(cf);
    this.mask = cf - 1;
    this.budget = opts.budget ?? new Budget();
  }

  /** Bytes this store holds against the budget. */
  get bytes(): number { return this.allocated; }

  /** Gives this store's memory back to the budget (when the file is removed). */
  release(): void {
    this.budget.give(this.allocated);
    this.allocated = 0;
    for (const c of this.chunks) this.budget.pages.delete(c);
    this.chunks = [];
    this.count = 0;
    this.sessions = [];
    this.events = [];
    this.pager = null;
    this.lastPage = null;
  }

  /** Lets the store give up data bytes when memory runs short, and read them again from the file. */
  canReadAgain(factory: ReaderFactory, read: ReadAgain, piece = 1 << 20): void { this.pager = new Pager(this, factory, read, piece); }

  /** Chunks whose data bytes are not in memory now. */
  get goneChunks(): number { let n = 0; for (const c of this.chunks) if (c.gone) n++; return n; }

  /** Lets go of a chunk's data bytes (Budget.makeRoom). */
  drop(c: Chunk): void {
    this.budget.pages.delete(c);
    this.budget.give(c.data.length);
    this.allocated -= c.data.length;
    c.data = NONE;
    c.gone = true;
    if (this.lastPage === c) this.lastPage = null;
  }

  /** Packs the chunk being filled (when it is full, and at the end of reading). */
  seal(): void {
    const c = this.chunks[this.chunks.length - 1];
    if (!c || c.packed) return;
    const before = c.bytes();
    c.pack(this.comboId.length, this.comboLen);
    const saved = before - c.bytes();
    this.budget.give(saved);
    this.allocated -= saved;
    if (this.pager && c.mark && c.data.length) this.budget.touch(c, this);
  }

  /** The number of this combination; a new one is added, with its identifier's summary. */
  private combo(t: number, id: number, ch: number, flags: number, dlc: number, len: number): number {
    const h = (Math.imul(id, 0x9e3779b1) >>> 20) ^ ((ch * 31 + len * 7 + flags) & 4095);
    const seen = this.comboSeen[h];
    if (seen >= 0 && this.comboId[seen] === id && this.comboCh[seen] === ch && this.comboFlags[seen] === flags && this.comboLen[seen] === len && this.comboDlc[seen] === dlc) return seen;
    const key = idKey(ch, id, flags);
    const first = this.comboFirst.get(key) ?? -1;
    for (let q = first; q >= 0; q = this.comboNext[q]) {
      if (this.comboId[q] === id && this.comboFlags[q] === flags && this.comboLen[q] === len && this.comboDlc[q] === dlc) return (this.comboSeen[h] = q);
    }
    let s = this.ids.get(key);
    if (!s) {
      s = { key, ch, id: id & 0x1fffffff, ext: (flags & F_EXT) !== 0, err: (flags & F_ERR) !== 0, count: 0, first: t, last: t, gapMin: Infinity, gapMax: -Infinity, gapSum: 0 };
      this.ids.set(key, s);
    }
    this.channels.add(ch);
    const q = this.comboId.length;
    this.comboId.push(id); this.comboCh.push(ch); this.comboFlags.push(flags); this.comboDlc.push(dlc); this.comboLen.push(len);
    this.comboSum.push(s);
    this.comboNext.push(first);
    this.comboFirst.set(key, q);
    return (this.comboSeen[h] = q);
  }

  // ---- ReadSink ----

  info(info: FileInfo): void { this.fileInfo = info; }

  frame(t: number, id: number, ch: number, flags: number, dlc: number, data: Uint8Array, off: number, len: number): void {
    if (this.full) return;
    let c = this.chunks[this.chunks.length - 1];
    if (!c || c.packed) {
      const size = this.chunkFrames * (FRAME_BYTES + 8);
      if (!this.budget.take(size)) { this.stop(); return; }
      this.allocated += size;
      c = new Chunk(this.chunkFrames, this.chunkFrames * 8);
      c.byteFrom = this.pieceFrom;
      c.mark = this.mark;
      this.chunks.push(c);
    }
    if (c.dataUsed + len > c.data.length) {
      let size = c.data.length * 2;
      while (size < c.dataUsed + len) size *= 2;
      if (!this.budget.take(size - c.data.length)) { this.stop(); return; }
      this.allocated += size - c.data.length;
      const grown = new Uint8Array(size);
      grown.set(c.data.subarray(0, c.dataUsed));
      c.data = grown;
    }
    const q = this.combo(t, id >>> 0, ch & 0xffff, flags & 0xff, dlc & 0xff, len);
    c.put(t, q, data, off, len);
    c.byteTo = this.pieceTo;
    if (t < this.tMin) this.tMin = t;
    if (t > this.tMax) this.tMax = t;
    if (t < this.lastT) this.backwards++;
    this.lastT = t;
    this.count++;
    this.frameJustBefore = true;
    const s = this.comboSum[q];
    if (s.count++ > 0) {
      const gap = t - s.last;
      if (gap < s.gapMin) s.gapMin = gap;
      if (gap > s.gapMax) s.gapMax = gap;
      s.gapSum += gap;
      s.last = t;
    }
    if (c.n === this.chunkFrames) this.seal();
    if (this.tap) this.tap(this.count - 1, t, ch, id, flags, data, off, len);
  }

  /**
   * Keeps a transport session (counted against the budget) and marks its frames as transport frames. Sessions can
   * close out of order (one replaced by a new announce closes later than its last frame), so each is put in place.
   */
  addSession(x: TpSession): void {
    if (this.full || !x.frames.length) return;
    const cost = sessionBytes(x);
    if (!this.budget.take(cost)) { this.stop(); return; }
    this.allocated += cost;
    for (const i of x.frames) this.markTp(i);
    const s: StoredSession = { ...x, after: x.frames[x.frames.length - 1] };
    const a = this.sessions;
    let lo = 0, hi = a.length;
    while (lo < hi) { const mid = (lo + hi) >>> 1; if (a[mid].after <= s.after) lo = mid + 1; else hi = mid; }
    a.splice(lo, 0, s);
  }

  /** Marks frame i as a frame of a transport session. */
  markTp(i: number): void {
    const c = this.chunks[i >>> this.shift];
    if (!c) return;
    if (!c.tp) {
      const n = Math.ceil(this.chunkFrames / 8);
      // 1 bit per frame (8 kB per chunk of 65,536 frames): always kept, and counted even past the budget.
      this.budget.used += n;
      this.allocated += n;
      c.tp = new Uint8Array(n);
    }
    const k = i & this.mask;
    c.tp[k >> 3] |= 1 << (k & 7);
  }

  /** Whether frame i belongs to a transport session. */
  isTp(i: number): boolean {
    const c = this.chunks[i >>> this.shift];
    if (!c || !c.tp) return false;
    const k = i & this.mask;
    return (c.tp[k >> 3] & (1 << (k & 7))) !== 0;
  }

  event(e: LogEvent): void {
    if (this.full) return;
    const cost = 160 + 2 * e.text.length;
    if (!this.budget.take(cost)) { this.stop(); return; }
    this.allocated += cost;
    // Readers report an error frame as a frame with F_ERR, then an "error" event with the same time and channel that
    // carries the details (all four readers emit them in that order). That event belongs to the frame: it is kept and
    // counted, but marked with the frame's index so the trace shows one row, not two.
    const last = this.count - 1;
    const attach = this.frameJustBefore && e.kind === "error" && e.t !== null && e.ch !== null && last >= 0 &&
      (this.flags(last) & F_ERR) !== 0 && this.t(last) === e.t && this.ch(last) === e.ch && !this.errorEventOf.has(last);
    this.frameJustBefore = false;
    if (attach) this.errorEventOf.set(last, this.events.length);
    this.events.push({ ...e, seq: this.count, attached: attach ? last : -1 });
    this.eventCounts.set(e.kind, (this.eventCounts.get(e.kind) ?? 0) + 1);
    if (e.ch !== null) this.channels.add(e.ch);
    if (e.t !== null) {
      if (e.t < this.tMin) this.tMin = e.t;
      if (e.t > this.tMax) this.tMax = e.t;
    }
  }

  skipped(kind: string, where: number, sample: string): void {
    if (this.full) return;
    this.skippedTotal++;
    let s = this.skips.get(kind);
    if (!s) this.skips.set(kind, (s = { kind, count: 0, samples: [] }));
    s.count++;
    if (s.samples.length < SKIP_SAMPLES) s.samples.push({ where, sample: sample.slice(0, 120) });
  }

  private stop(): void {
    this.full = true;
    this.stoppedAt = { t: this.count ? this.lastT : null, frames: this.count };
  }

  // ---- Reading frames back ----

  t(i: number): number { return this.chunks[i >>> this.shift].t(i & this.mask); }
  /** The number of frame i's combination (comboId and the rest). */
  comboOf(i: number): number { return this.chunks[i >>> this.shift].k[i & this.mask]; }
  id(i: number): number { return this.comboId[this.comboOf(i)]; }
  ch(i: number): number { return this.comboCh[this.comboOf(i)]; }
  flags(i: number): number { return this.comboFlags[this.comboOf(i)]; }
  /** Length code as the file gives it, or -1 when the file gives none (kept as 255). */
  dlc(i: number): number { const d = this.comboDlc[this.comboOf(i)]; return d === 255 ? -1 : d; }
  len(i: number): number { return this.comboLen[this.comboOf(i)]; }
  key(i: number): number { return this.comboSum[this.comboOf(i)].key; }
  /**
   * The data bytes of frame i (a view into the store: copy before keeping). Reads part of the file again when they are
   * not in memory; throws when that fails.
   */
  data(i: number): Uint8Array {
    const c = this.chunks[i >>> this.shift], k = i & this.mask;
    if (c !== this.lastPage) this.page(c, i >>> this.shift);
    const o = c.start(k);
    return c.data.subarray(o, o + this.comboLen[c.k[k]]);
  }

  /** Makes sure chunk c holds its data bytes, and marks it as used last. */
  private page(c: Chunk, ci: number): void {
    if (c.gone) {
      const data = this.pager!.load(ci);
      this.budget.makeRoom(data.length);
      this.budget.used += data.length;
      this.allocated += data.length;
      c.data = data;
      c.gone = false;
      this.loads++;
    }
    if (c.gone === false && this.pager && c.packed && c.mark && c.data.length) this.budget.touch(c, this);
    this.lastPage = c;
  }

  /** Time used to place event j among frames when it has none of its own: the frame before it, or 0. */
  eventTime(j: number): number {
    const e = this.events[j];
    if (e.t !== null) return e.t;
    return e.seq > 0 ? this.t(e.seq - 1) : 0;
  }
}

export type ReadOutcome = "done" | "cancelled" | "budget";

export interface ReadOptions {
  /** Bytes per piece fed to the reader (about 1 MB in the page). */
  piece?: number;
  onProgress?: (bytesRead: number) => void;
  isCancelled?: () => boolean;
  /** Reads part of the same file again at once: with it, a file larger than the memory budget can still be opened. */
  readAgain?: ReadAgain;
}

/**
 * Reads a file (or any Blob) into a store with the given reader, a piece at a time, so the whole file is never
 * held in memory. Awaits between pieces, so a cancel message or a query can be handled while it runs.
 */
export async function readBlob(blob: Blob, factory: ReaderFactory, store: FrameStore, opts: ReadOptions = {}): Promise<ReadOutcome> {
  const piece = opts.piece ?? 1 << 20;
  const reader = factory(store);
  if (opts.readAgain && reader.save && reader.restore) store.canReadAgain(factory, opts.readAgain, piece);
  let pos = 0;
  while (pos < blob.size) {
    if (opts.isCancelled?.()) { store.seal(); return "cancelled"; }
    const end = Math.min(blob.size, pos + piece);
    const bytes = new Uint8Array(await blob.slice(pos, end).arrayBuffer());
    if (opts.isCancelled?.()) { store.seal(); return "cancelled"; }
    store.pieceFrom = pos;
    store.pieceTo = end;
    store.readTo = end;
    if (opts.readAgain && reader.save) store.mark = reader.save() ?? { from: 0, frames: 0, state: null };
    reader.push(bytes);
    pos = end;
    opts.onProgress?.(pos);
    if (store.full) { store.seal(); return "budget"; }
  }
  reader.end();
  store.seal();
  return store.full ? "budget" : "done";
}
