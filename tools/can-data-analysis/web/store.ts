// The frame store: every frame of one log file in compact typed arrays, in chunks, plus what the trace and the
// Files panel need to know about the file without walking all its frames. Pure: no browser objects except Blob in
// readBlob, which Node also has, so all of it runs in tests.
//
// One FrameStore per open file. It is the ReadSink a reader writes to (frames.ts), so it receives frames, events,
// skipped lines and header facts in file order.
//
// Memory: all stores share one Budget. When the next chunk (or the growth of a chunk's data bytes) would go over it,
// the store stops taking frames and says where it stopped; the reading loop then stops reading the file. What was
// read stays usable. Reading the rest of a file on demand, chunk by chunk from its byte range, comes in a later
// phase (plan, "Store" and phase 9); the byte ranges recorded per chunk are there for it.

import { F_EXT, F_ERR } from "./frames.ts";
import type { FileInfo, LogEvent, ReadSink, ReaderFactory } from "./frames.ts";
import type { TpSession } from "./j1939types.ts";

/** Frames per chunk. Must be a power of two. */
export const CHUNK_FRAMES = 65536;
/** Bytes per frame in a chunk's fixed arrays: time 8, identifier 4, channel 2, flags 1, length code 1, length 1, data offset 4. */
export const FRAME_BYTES = 21;
/** Default memory budget for frames and events, in bytes (1 GB, stated on the page). */
export const DEFAULT_BUDGET = 1024 * 1024 * 1024;
/** Samples kept per kind of skipped line or object. */
export const SKIP_SAMPLES = 5;

/** Memory shared by every open file. Counts what the stores allocate; `limit` is set by the user. */
export class Budget {
  limit: number;
  used = 0;
  constructor(limit = DEFAULT_BUDGET) { this.limit = limit; }
  take(n: number): boolean {
    if (this.used + n > this.limit) return false;
    this.used += n;
    return true;
  }
  give(n: number): void { this.used = Math.max(0, this.used - n); }
}

/** One chunk of up to `cap` frames. */
export class Chunk {
  n = 0;
  t: Float64Array;
  id: Uint32Array;
  ch: Uint16Array;
  flags: Uint8Array;
  dlc: Uint8Array;
  len: Uint8Array;
  off: Uint32Array;
  data: Uint8Array;
  dataUsed = 0;
  tMin = Infinity;
  tMax = -Infinity;
  /**
   * File bytes this chunk's frames came from. Every frame in it was reported while the reader was fed the bytes
   * [byteFrom, byteTo) of the file, so each frame ends inside that range. A frame can begin before byteFrom when the
   * reader carried an incomplete line or object over from the previous piece; reading a chunk again on demand must
   * therefore start at the previous chunk's byteFrom and skip to the first frame after it.
   */
  byteFrom = -1;
  byteTo = -1;
  /** One bit per frame: set when the frame is a TP.CM or TP.DT frame of a J1939 transport session (null: none). */
  tp: Uint8Array | null = null;
  constructor(cap: number, dataBytes: number) {
    this.t = new Float64Array(cap);
    this.id = new Uint32Array(cap);
    this.ch = new Uint16Array(cap);
    this.flags = new Uint8Array(cap);
    this.dlc = new Uint8Array(cap);
    this.len = new Uint8Array(cap);
    this.off = new Uint32Array(cap);
    this.data = new Uint8Array(dataBytes);
  }
  bytes(): number { return this.t.length * FRAME_BYTES + this.data.length; }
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
    this.chunks = [];
    this.sessions = [];
  }

  // ---- ReadSink ----

  info(info: FileInfo): void { this.fileInfo = info; }

  frame(t: number, id: number, ch: number, flags: number, dlc: number, data: Uint8Array, off: number, len: number): void {
    if (this.full) return;
    let c = this.chunks[this.chunks.length - 1];
    if (!c || c.n === this.chunkFrames) {
      const dataBytes = this.chunkFrames * 8;
      if (!this.budget.take(this.chunkFrames * FRAME_BYTES + dataBytes)) { this.stop(); return; }
      this.allocated += this.chunkFrames * FRAME_BYTES + dataBytes;
      c = new Chunk(this.chunkFrames, dataBytes);
      c.byteFrom = this.pieceFrom;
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
    const k = c.n++;
    c.t[k] = t; c.id[k] = id; c.ch[k] = ch; c.flags[k] = flags; c.dlc[k] = dlc; c.len[k] = len; c.off[k] = c.dataUsed;
    if (len) c.data.set(data.subarray(off, off + len), c.dataUsed);
    c.dataUsed += len;
    if (t < c.tMin) c.tMin = t;
    if (t > c.tMax) c.tMax = t;
    c.byteTo = this.pieceTo;
    if (t < this.tMin) this.tMin = t;
    if (t > this.tMax) this.tMax = t;
    if (t < this.lastT) this.backwards++;
    this.lastT = t;
    this.count++;
    this.frameJustBefore = true;
    this.channels.add(ch);
    const key = idKey(ch, id, flags);
    const s = this.ids.get(key);
    if (!s) {
      this.ids.set(key, { key, ch, id: id & 0x1fffffff, ext: (flags & F_EXT) !== 0, err: (flags & F_ERR) !== 0, count: 1, first: t, last: t, gapMin: Infinity, gapMax: -Infinity, gapSum: 0 });
    } else {
      const gap = t - s.last;
      if (gap < s.gapMin) s.gapMin = gap;
      if (gap > s.gapMax) s.gapMax = gap;
      s.gapSum += gap;
      s.count++;
      s.last = t;
    }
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
      const n = Math.ceil(c.t.length / 8);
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

  chunkOf(i: number): Chunk { return this.chunks[i >>> this.shift]; }
  slot(i: number): number { return i & this.mask; }
  t(i: number): number { return this.chunks[i >>> this.shift].t[i & this.mask]; }
  id(i: number): number { return this.chunks[i >>> this.shift].id[i & this.mask]; }
  ch(i: number): number { return this.chunks[i >>> this.shift].ch[i & this.mask]; }
  flags(i: number): number { return this.chunks[i >>> this.shift].flags[i & this.mask]; }
  /** Length code as the file gives it, or -1 when the file gives none (stored as 255). */
  dlc(i: number): number { const d = this.chunks[i >>> this.shift].dlc[i & this.mask]; return d === 255 ? -1 : d; }
  len(i: number): number { return this.chunks[i >>> this.shift].len[i & this.mask]; }
  key(i: number): number { const c = this.chunks[i >>> this.shift], k = i & this.mask; return idKey(c.ch[k], c.id[k], c.flags[k]); }
  /** The data bytes of frame i (a view into the store: copy before keeping). */
  data(i: number): Uint8Array {
    const c = this.chunks[i >>> this.shift], k = i & this.mask;
    return c.data.subarray(c.off[k], c.off[k] + c.len[k]);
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
}

/**
 * Reads a file (or any Blob) into a store with the given reader, a piece at a time, so the whole file is never
 * held in memory. Awaits between pieces, so a cancel message or a query can be handled while it runs.
 */
export async function readBlob(blob: Blob, factory: ReaderFactory, store: FrameStore, opts: ReadOptions = {}): Promise<ReadOutcome> {
  const piece = opts.piece ?? 1 << 20;
  const reader = factory(store);
  let pos = 0;
  while (pos < blob.size) {
    if (opts.isCancelled?.()) return "cancelled";
    const end = Math.min(blob.size, pos + piece);
    const bytes = new Uint8Array(await blob.slice(pos, end).arrayBuffer());
    if (opts.isCancelled?.()) return "cancelled";
    store.pieceFrom = pos;
    store.pieceTo = end;
    reader.push(bytes);
    pos = end;
    opts.onProgress?.(pos);
    if (store.full) return "budget";
  }
  reader.end();
  return store.full ? "budget" : "done";
}
