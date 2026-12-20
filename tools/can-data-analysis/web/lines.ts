// Splits a text log fed in pieces into whole lines. Pure.
// Bytes are read one byte = one character (Latin-1), so nothing is lost or changed: the log formats read here are
// ASCII apart from free text such as comments, which is shown as it was written. Line ends may be \n, \r\n or \r.

export class LineSplitter {
  private rest = "";
  private lineNo = 0;
  private pendingCR = false;
  private onLine: (line: string, lineNo: number) => void;
  constructor(onLine: (line: string, lineNo: number) => void) { this.onLine = onLine; }

  push(bytes: Uint8Array): void {
    let s = "";
    // String.fromCharCode on slices keeps memory flat for large pieces.
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000) as unknown as number[]);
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

  /** Emits the last line if the file did not end with a line break. */
  end(): void {
    if (this.rest.length) this.onLine(this.rest, ++this.lineNo);
    this.rest = "";
  }
}
