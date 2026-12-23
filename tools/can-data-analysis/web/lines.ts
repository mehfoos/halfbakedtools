// Splits a text log fed in pieces into whole lines. Pure.
// Bytes are read one byte = one character (Latin-1), so nothing is lost or changed: the log formats read here are
// ASCII apart from free text such as comments, which is shown as it was written. Line ends may be \n, \r\n or \r.
// A reader may also give a byte-level fast path: it is offered each line that lies whole inside one piece, and a line
// it declines (returns false, having reported nothing) is turned into a string and handled as usual.

/** Handles the line b[start..end) without making a string, or returns false to leave it to onLine. */
export type FastLine = (b: Uint8Array, start: number, end: number) => boolean;

// With more declined lines than this in one piece, converting the whole piece once is cheaper than line by line.
const WHOLE_AFTER = 32;

/** One byte to one character; on slices to keep memory flat for large pieces. */
function latin1(b: Uint8Array, start: number, end: number): string {
  let s = "";
  for (let i = start; i < end; i += 0x8000) {
    s += String.fromCharCode.apply(null, b.subarray(i, Math.min(end, i + 0x8000)) as unknown as number[]);
  }
  return s;
}

export class LineSplitter {
  private rest = "";
  private lineNo = 0;
  private pendingCR = false;
  private onLine: (line: string, lineNo: number) => void;
  private fast: FastLine | null;
  constructor(onLine: (line: string, lineNo: number) => void, fast: FastLine | null = null) {
    this.onLine = onLine;
    this.fast = fast;
  }

  push(bytes: Uint8Array): void {
    if (this.fast) return this.pushBytes(bytes, this.fast);
    let s = latin1(bytes, 0, bytes.length);
    if (this.pendingCR && s.startsWith("\n")) s = s.slice(1);
    this.pendingCR = false;
    const text = this.rest + s;
    let from = 0;
    for (let i = 0; i < text.length; i++) {
      const c = text.charCodeAt(i);
      if (c === 10 || c === 13) {
        this.onLine(text.slice(from, i), ++this.lineNo);
        if (c === 13) {
          if (i + 1 < text.length) { if (text.charCodeAt(i + 1) === 10) i++; }
          else this.pendingCR = true;
        }
        from = i + 1;
      }
    }
    this.rest = text.slice(from);
  }

  /** The same splitting as push, on the bytes, so that lines the fast path takes are never made into strings. */
  private pushBytes(b: Uint8Array, fast: FastLine): void {
    const n = b.length;
    let from = this.pendingCR && n > 0 && b[0] === 10 ? 1 : 0;
    this.pendingCR = false;
    let whole: string | null = null;
    let declined = 0;
    for (let i = from; i < n; i++) {
      const c = b[i];
      if (c !== 10 && c !== 13) continue;
      const lineNo = ++this.lineNo;
      if (this.rest.length) { // began in an earlier piece
        const line = this.rest + latin1(b, from, i);
        this.rest = "";
        this.onLine(line, lineNo);
      } else if (!fast(b, from, i)) {
        if (whole === null && ++declined > WHOLE_AFTER) whole = latin1(b, 0, n);
        this.onLine(whole === null ? latin1(b, from, i) : whole.slice(from, i), lineNo);
      }
      if (c === 13) {
        if (i + 1 < n) { if (b[i + 1] === 10) i++; }
        else this.pendingCR = true;
      }
      from = i + 1;
    }
    if (from < n) this.rest += latin1(b, from, n);
  }

  /** What is carried from one piece to the next, and how to take it up again. */
  save(): unknown { return [this.rest, this.lineNo, this.pendingCR]; }
  restore(state: unknown): void { [this.rest, this.lineNo, this.pendingCR] = state as [string, number, boolean]; }

  /** Emits the last line if the file did not end with a line break. */
  end(): void {
    if (this.rest.length) this.onLine(this.rest, ++this.lineNo);
    this.rest = "";
  }
}
