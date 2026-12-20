// J1939 identifier fields, NAME and request decoding, and the protocol numbers the tool needs. Pure functions.
//
// Sources (none of them is the SAE standard, which this project has not read; every rule here is "Not yet checked
// against the SAE standard"):
// - [kernel] Linux kernel, Documentation/networking/j1939.rst, commit 1e61db4 (master on 20 Dec 2026), sha256
//   2e48c57d...: identifier and PGN layout (lines 156-210), NAME sent little-endian in the address claim
//   (lines 927 and 936), PGN 0x0EE00 for the address claim (line 887).
// - [css] CSS Electronics, "J1939 Explained - A Simple Intro", read 20 Dec 2026: 3-bit priority, 18-bit PGN, 8-bit
//   source address; PDU2 when PF >= 240; masks 0x3FFFF00 (PDU2) and 0x3FF0000 (PDU1); TP.CM 0xEC00 (60416),
//   TP.DT 0xEB00 (60160); request PGN 59904 with 3 data bytes, requested PGN "in Intel byte order".
// - [css73] CSS Electronics, "J1939-73 Diagnostics Explained", read 20 Dec 2026: DM1 = PGN 65226 (0xFECA).
// - [pj] pretty_j1939 (Apache-2.0, Copyright (c) 2019-2026 National Motor Freight Traffic Association Inc.), commit
//   8dcd955: parse.py lines 33-54 (identifier split, with the EDP bit as bit 25), describe.py lines 1444-1488 (NAME
//   field positions), lines 1019-1027 (request), line 1048 (DM1 65226 and DM2 65227). The NAME field positions below
//   follow describe.py closely (changed: ported to TypeScript). Its licence, the Apache License 2.0, is shipped in full in tools/can-data-analysis/public/licenses/pretty_j1939-LICENSE.txt
//   (served at /tools/can-data-analysis/licenses/pretty_j1939-LICENSE.txt).

import type { J1939Id, J1939Name } from "./j1939types.ts";

/** Request (PGN 59904 = 0xEA00) [css]; PDU1, so the destination address is not part of it. */
export const PGN_REQUEST = 0xea00;
/** Address claim (PGN 0x0EE00 = 60928) [kernel]. */
export const PGN_ADDRESS_CLAIM = 0xee00;
/** Transport protocol, connection management (TP.CM, PGN 0xEC00 = 60416) [css]. */
export const PGN_TP_CM = 0xec00;
/** Transport protocol, data transfer (TP.DT, PGN 0xEB00 = 60160) [css]. */
export const PGN_TP_DT = 0xeb00;
/** DM1, active diagnostic trouble codes (PGN 65226 = 0xFECA) [css73], [pj]. */
export const PGN_DM1 = 65226;
/** DM2, previously active diagnostic trouble codes (PGN 65227 = 0xFECB) [pj] describe.py line 1048. */
export const PGN_DM2 = 65227;
/** The global (broadcast) destination address. */
export const GLOBAL_ADDRESS = 0xff;
/** The largest PGN: 18 bits ([css] "18-bit PGN"; [kernel] lines 156-210). A requested value above it is not a PGN. */
export const MAX_PGN = 0x3ffff;
/**
 * Bit 25 of the identifier: "R (Reserved)" in [kernel] and reserved in [css]; only [pj] calls it EDP and puts it in
 * the PGN. No source read says how a frame with it set is to be read, so such frames are marked with this note.
 */
export const RESERVED_BIT_NOTE = "reserved bit (bit 25) set; J1939 reading not confirmed";
/** True when bit 25 (reserved / EDP) of a 29-bit identifier is set. */
export function reservedBitSet(id: number): boolean {
  return ((id >>> 25) & 1) === 1;
}
/** Words for a requested value above MAX_PGN, or null when it is within the PGN range. */
export function requestNote(pgn: number): string | null {
  return pgn > MAX_PGN ? `the value asked for, ${pgn} (0x${pgn.toString(16).toUpperCase()}), is above 0x3FFFF, the largest 18-bit PGN, so it is not a PGN` : null;
}

/**
 * Splits a 29-bit identifier into J1939 fields [kernel] lines 156-210, [pj] parse.py lines 33-54.
 * Bits 28-26 priority, 25 EDP ("R (Reserved)" in [kernel]), 24 DP, 23-16 PF, 15-8 PS, 7-0 SA.
 * PF < 240 is PDU1: PS is the destination address and the PGN carries zero in its low byte.
 * PF >= 240 is PDU2: PS is a group extension and is part of the PGN; there is no destination address.
 */
export function splitId(id: number): J1939Id {
  const v = id & 0x1fffffff;
  const priority = (v >>> 26) & 7;
  const edp = (v >>> 25) & 1;
  const dp = (v >>> 24) & 1;
  const pf = (v >>> 16) & 0xff;
  const ps = (v >>> 8) & 0xff;
  const sa = v & 0xff;
  const pdu1 = pf < 240;
  const pgn = (edp << 17) | (dp << 16) | (pf << 8) | (pdu1 ? 0 : ps);
  return { priority, edp, dp, pf, ps, sa, pgn, da: pdu1 ? ps : null };
}

function hex2(b: number): string {
  return (b < 16 ? "0" : "") + b.toString(16).toUpperCase();
}

/**
 * Decodes the 64-bit NAME in an address claim: 8 bytes from `off`, least significant byte first, as the address
 * claim carries it ([kernel] lines 927 and 936: "data set to the NAME (Little Endian)").
 * Field positions (bit 0 = least significant) from [pj] describe.py lines 1451-1488 (NAME read as a little-endian 64-bit integer, line 1451):
 * identity 0-20 (21 bits), manufacturer 21-31 (11), ECU instance 32-34 (3), function instance 35-39 (5),
 * function 40-47 (8), reserved 48 (1, not reported), vehicle system 49-55 (7), vehicle system instance 56-59 (4),
 * industry group 60-62 (3), arbitrary address capable 63 (1).
 * The caller must pass at least 8 bytes from `off` ([pj] decodes only an 8-byte payload); otherwise a RangeError.
 */
export function decodeName(data: Uint8Array, off: number): J1939Name {
  if (off < 0 || off + 8 > data.length) throw new RangeError("a J1939 NAME needs 8 bytes");
  // Low 32 bits = bytes off..off+3, high 32 bits = bytes off+4..off+7 (little-endian).
  const lo = (data[off] | (data[off + 1] << 8) | (data[off + 2] << 16) | (data[off + 3] << 24)) >>> 0;
  const hi = (data[off + 4] | (data[off + 5] << 8) | (data[off + 6] << 16) | (data[off + 7] << 24)) >>> 0;
  let hex = "";
  for (let k = 7; k >= 0; k--) hex += hex2(data[off + k]);
  return {
    identity: lo & 0x1fffff,
    manufacturer: (lo >>> 21) & 0x7ff,
    ecuInstance: hi & 7,                      // bits 32-34
    functionInstance: (hi >>> 3) & 0x1f,      // bits 35-39
    func: (hi >>> 8) & 0xff,                  // bits 40-47
    vehicleSystem: (hi >>> 17) & 0x7f,        // bits 49-55
    vehicleSystemInstance: (hi >>> 24) & 0xf, // bits 56-59
    industryGroup: (hi >>> 28) & 7,           // bits 60-62
    arbitraryAddressCapable: (hi >>> 31) & 1, // bit 63
    hex,
  };
}

/**
 * The PGN asked for by a request (PGN 59904): data bytes 1-3, least significant first ([css]: "the requested PGN in
 * Intel byte order"; [pj] describe.py lines 1020-1025). Returns the 24-bit value as sent. Null when fewer than 3
 * bytes are present. [pj] also reads requests longer than 3 bytes this way; extra bytes are ignored here too.
 * The value is returned as sent even when above MAX_PGN: the caller marks it (requestNote).
 */
export function decodeRequest(data: Uint8Array, len: number): number | null {
  if (len < 3 || data.length < 3) return null;
  return data[0] | (data[1] << 8) | (data[2] << 16);
}
