// The shared contract between the log readers, the frame store and the views. Pure types and constants.
//
// Every reader is incremental: it is fed the file in pieces (any size, split anywhere, even inside a line or an
// object) and reports what it finds to a ReadSink as it goes. So a file of any size can be read in a background
// worker without ever holding the whole file in memory, and a reader never needs to look back.
//
// Times: `t` is nanoseconds from the file's own time zero, as a 64-bit float (exact to 2^53 ns, about 104 days).
// The time zero is whatever the file counts from (ASC and TRC: start of measurement; BLF: the time stamps' origin;
// candump: the whole second of the first frame, so that nanoseconds stay exact; FileInfo.start gives that second;
// a candump -tz file, whose times count from candump's first frame, keeps them as written).
// FileInfo.start says how that zero maps to a calendar time, when the file says.
// Error frames: when the format records no identifier for an error frame, `id` is 0 and the views show no identifier.

/** Frame flag bits. Several can be set at once. */
export const F_EXT = 1;      // 29-bit identifier (otherwise 11-bit)
export const F_FD = 2;       // CAN FD frame
export const F_BRS = 4;      // CAN FD: bit rate switch
export const F_ESI = 8;      // CAN FD: error state indicator
export const F_RTR = 16;     // remote frame (request): no data bytes are carried, dlc is the requested length code
export const F_ERR = 32;     // error frame record; details, if the file gives any, are in an event with the same time
export const F_TX = 64;      // transmitted by the logging interface (otherwise received, or the file doesn't say)
export const F_DIR_KNOWN = 128; // the file states the direction (Rx or Tx) for this frame

/** CAN FD length code to byte count (can-utils lib.c, dlc2len). */
export const DLC_TO_LEN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 16, 20, 24, 32, 48, 64] as const;

/** Byte count to the smallest CAN FD length code that holds it (can-utils lib.c, len2dlc). */
export function lenToDlc(len: number): number {
  for (let i = 0; i < 16; i++) if (DLC_TO_LEN[i] >= len) return i;
  return 15;
}

export type FormatId = "asc" | "trc" | "blf" | "candump";

export interface FileInfo {
  format: FormatId;
  /** Format version as the file states it, for example "2.1" for TRC. Empty when the file gives none. */
  version: string;
  /**
   * Calendar time of the file's time zero, as the file states it, with no time zone (none of these formats records
   * one, except candump, which counts from the Unix epoch in UTC). Null when the file gives no start time.
   * `text` is the file's own wording; `ms` is that wall-clock time read as if it were UTC, for display and alignment.
   */
  start: { text: string; ms: number | null; utc: boolean } | null;
  /** Smallest time step the file can express, in ns (TRC 1.0: 1 ms; BLF: 10 µs or 1 ns per object). 0 = varies. */
  resolutionNs: number;
  /** Other header facts worth showing (key, value), in file order. */
  notes: [string, string][];
}

/** A record that is not a data frame: error details, controller state, statistics, markers, comments. */
export interface LogEvent {
  t: number | null;        // ns, or null if the record has no time
  ch: number | null;       // channel as numbered in the file (1-based for ASC, TRC and BLF), or null
  kind: "error" | "status" | "stats" | "marker" | "comment" | "j1939tp" | "other";
  text: string;            // the record in words, for the trace; raw values are shown as given, never interpreted
  fields?: Record<string, string | number>;
}

export interface ReadSink {
  /** Called once the header has been read (possibly again if later lines add to it). */
  info(info: FileInfo): void;
  /**
   * One frame. `data` holds `len` bytes starting at `off`; the sink must copy them before returning.
   * `dlc` is the length code as the file gives it (0 to 15), or -1 when the file gives none (for example an old
   * ASC remote frame line with no length): never 0 for a missing value (AGENTS.md principle 2). `len` is the number of data bytes actually present
   * (0 for remote frames). `ch` is the channel number as the file numbers it (candump: index of the interface name,
   * starting at 1, in order of first appearance; the names are in FileInfo.notes as "Channel n" = name).
   */
  frame(t: number, id: number, ch: number, flags: number, dlc: number, data: Uint8Array, off: number, len: number): void;
  event(e: LogEvent): void;
  /**
   * Something the reader could not use. `where` is a 1-based line number (text formats) or byte offset (binary),
   * `kind` a short stable label for counting ("unknown line", "BLF object type 4", ...), `sample` up to 120
   * characters of the original so the user can see it.
   */
  skipped(kind: string, where: number, sample: string): void;
}

export interface LogReader {
  /** Feed the next piece of the file. Pieces arrive in order and can be split anywhere. */
  push(bytes: Uint8Array): void;
  /**
   * Between two pushes: where a new reader could start so as to report the frames that come after. `from` is a byte
   * offset in the file, `frames` the frames reported before that place, `state` what restore() needs. Null: only from
   * the start of the file. Restored readers are used for frames alone: what they say of the header, events and skipped
   * lines may be incomplete.
   */
  save?(): { from: number; frames: number; state: unknown } | null;
  /** On a new reader, before the first push: goes on from a saved place. */
  restore?(state: unknown): void;
  /** No more data. Reports anything left over (an incomplete last line or object) through `skipped`. */
  end(): void;
}

export type ReaderFactory = (sink: ReadSink) => LogReader;
