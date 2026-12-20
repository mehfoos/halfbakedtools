// The shared contract for phase 4, J1939. Pure types. The rules behind them come from open descriptions (Linux kernel
// J1939 documentation, CSS Electronics' J1939 pages, pretty_j1939), not from the SAE standards, which this project
// has not read: every rule is shown as "Not yet checked against the SAE standard" until the owner checks it by hand.

/** Fields of a 29-bit J1939 identifier. */
export interface J1939Id {
  priority: number;   // bits 28-26
  edp: number;        // bit 25 (extended data page; "reserved" in older descriptions)
  dp: number;         // bit 24 (data page)
  pf: number;         // bits 23-16, PDU format
  ps: number;         // bits 15-8, PDU specific: destination address (PDU1, pf < 240) or group extension (PDU2)
  sa: number;         // bits 7-0, source address
  /** Parameter group number: PDU1 -> (edp, dp, pf, 0); PDU2 -> (edp, dp, pf, ps). */
  pgn: number;
  /** Destination address for PDU1 (0xFF = global), null for PDU2 (broadcast by definition). */
  da: number | null;
}

/** How a frame is matched to a database message on a channel (plan R7). */
export type MatchMode = "id" | "pgn" | "pgn-sa" | "pgn-sa-da";

/** One transport protocol session (TP.CM + TP.DT), reassembled. */
export interface TpSession {
  ch: number;
  sa: number;
  /** 0xFF for a broadcast announce (BAM); otherwise the destination of RTS/CTS. */
  da: number;
  /** The PGN being transported, from the TP.CM message. */
  pgn: number;
  kind: "bam" | "rts";
  /** Total size and packet count announced in TP.CM. */
  size: number;
  packets: number;
  /** Time of the TP.CM that opened it and of the last frame that belongs to it (ns, file time). */
  start: number;
  end: number;
  status: "complete" | "incomplete at end of file" | "aborted" | "out of sequence" | "replaced by a new announce" | "timed out";
  /** The reassembled bytes (first `size` bytes), only when complete; never padded or guessed. */
  data: Uint8Array | null;
  /** File indices (frame numbers in the store) of every TP.CM and TP.DT frame of this session, in file order. */
  frames: number[];
  /** Words for the trace: abort reason (raw value), which packet was missing or repeated, and so on. */
  note?: string;
}

/** Diagnostic lamps from bytes 1-2 of DM1/DM2: each a raw 2-bit value as sent (0-3), never interpreted beyond it. */
export interface DmLamps {
  mil: number; rsl: number; awl: number; pl: number;                 // status: malfunction, red stop, amber warning, protect
  milFlash: number; rslFlash: number; awlFlash: number; plFlash: number;
}

export interface Dtc {
  /** Suspect parameter number, or null when the conversion method bit is 1 or all four bytes are 0xFF (not known). */
  spn: number | null;
  /** Failure mode identifier, or null in the same cases as spn: no source read gives its place when CM = 1. */
  fmi: number | null;
  cm: number;          // conversion method bit, 0 or 1
  /** Occurrence count, 0-127 (127 = not available, per the sources; shown as given); null in the same cases as fmi. */
  oc: number | null;
  /** The 4 bytes as hex, as sent. */
  raw: string;
  note?: string;
}

export interface DmResult {
  lamps: DmLamps | null;
  dtcs: Dtc[];
  /** "no active fault codes" (DM2: "no previously active fault codes") when the code bytes are all zero; problems
   *  such as a length that isn't 2 + 4n. */
  note?: string;
}

/** Fields of a 64-bit J1939 NAME from an address claim (PGN 0xEE00), raw numbers as sent. */
export interface J1939Name {
  identity: number; manufacturer: number; ecuInstance: number; functionInstance: number; func: number;
  vehicleSystem: number; vehicleSystemInstance: number; industryGroup: number; arbitraryAddressCapable: number;
  /** The 8 bytes as hex, most significant first. */
  hex: string;
}
