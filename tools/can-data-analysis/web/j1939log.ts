// What the tool gathers about J1939 while a log file is read: transport sessions (tp.ts, kept in the frame store so the
// trace can show them) and address claims (PGN 0xEE00, one table of source address against NAME over time). Pure.
//
// It runs on every file, whatever the channel's matching mode: the mode can change after reading, and the page shows
// sessions and claims only on channels read as J1939. The rules come from j1939.ts and tp.ts (none checked against
// the SAE standard yet).

import { TpAssembler } from "./tp.ts";
import type { TpOrphan } from "./tp.ts";
import { decodeName, PGN_ADDRESS_CLAIM } from "./j1939.ts";
import { F_EXT, F_RTR, F_ERR, F_FD } from "./frames.ts";
import type { J1939Name, TpSession } from "./j1939types.ts";
import type { FrameStore } from "./store.ts";

/** One stretch of time in which a source address claimed the same NAME. */
export interface ClaimSeg { name: J1939Name; first: number; last: number; count: number }

/** The claims of one source address on one channel, in file order. */
export interface ClaimTrack { ch: number; sa: number; segs: ClaimSeg[] }

/** Most NAME stretches kept per file; any more are counted, not kept. */
export const MAX_CLAIM_SEGS = 2000;

export class J1939Log {
  readonly tp: TpAssembler;
  /** Key ch * 256 + sa. */
  readonly claims = new Map<number, ClaimTrack>();
  segs = 0;
  segsDropped = 0;
  /** Address claim frames with fewer than 8 data bytes (no NAME to read). */
  shortClaims = 0;
  sessions = 0;
  byStatus = new Map<TpSession["status"], number>();
  ended = false;

  constructor(store: FrameStore) {
    this.tp = new TpAssembler((s) => {
      this.sessions++;
      this.byStatus.set(s.status, (this.byStatus.get(s.status) ?? 0) + 1);
      store.addSession(s);
    });
  }

  /** One frame, as stored (index in the store). */
  frame(i: number, t: number, ch: number, id: number, flags: number, data: Uint8Array, off: number, len: number): void {
    // Every frame goes to the assembler: it uses only TP.CM / TP.DT frames, but every frame's time counts for its
    // end-of-file time rule (tp.ts, "TIMING").
    this.tp.frame(i, t, ch, id, flags, data, off, len);
    if (!(flags & F_EXT) || flags & (F_RTR | F_ERR | F_FD)) return;
    // Address claim: PF 0xEE with EDP and DP 0 (PDU1: the PS byte is the destination, usually global).
    if (((id >>> 16) & 0x3ff) === PGN_ADDRESS_CLAIM >>> 8) {
      if (len < 8) { this.shortClaims++; return; }
      const name = decodeName(data, off);
      const sa = id & 0xff;
      const key = ch * 256 + sa;
      let tr = this.claims.get(key);
      if (!tr) this.claims.set(key, (tr = { ch, sa, segs: [] }));
      const last = tr.segs[tr.segs.length - 1];
      if (last && last.name.hex === name.hex) { last.last = t; last.count++; }
      else if (this.segs < MAX_CLAIM_SEGS) { tr.segs.push({ name, first: t, last: t, count: 1 }); this.segs++; }
      else this.segsDropped++;
    }
  }

  /** End of the file (or of what was read): open sessions are reported (incomplete, out of sequence or timed out). */
  end(): void {
    if (this.ended) return;
    this.ended = true;
    this.tp.end();
  }

  orphans(): TpOrphan[] { return this.tp.orphans(); }
}
