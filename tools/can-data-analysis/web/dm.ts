// DM1 / DM2 diagnostic message decoding (lamps and diagnostic trouble codes). Pure.
//
// Sources (none is the SAE standard J1939-73, which this project has not read; every rule is "Not yet checked
// against the SAE standard"):
// - [css73] CSS Electronics, "J1939-73 Diagnostics Explained - A Simple Intro [DM1, DTCs]", read 20 Dec 2026:
//   the first lamp byte holds the 2-bit status of the 4 lamps and the second byte "the matching flash signals",
//   "with the MIL in the 2 most significant bits of each byte"; each DTC takes 4 bytes; "The 19-bit SPN is split into
//   SPN Low (bytes 2-3) and SPN High (top 3 bits of byte 4)" (CSS counts the DTC's bytes from 1, after the lamps),
//   which shares the byte with the 5-bit FMI; a 1-bit CM and a 7-bit OC; "If CM = 1, the SPN uses a legacy encoding,
//   so standard decoding may yield incorrect SPN numbers"; "when no DTCs are active, all bits of the 1st DTC equal 0";
//   a single frame with 0 or 1 DTC has "2 unused 0xFF bytes" (the example with no DTC) / "the remaining 2 bytes are
//   padded" (one DTC; the page shows no value); "The max value 127 is interpreted as the OC not being available";
//   worked example: DTC bytes E7 0A 0D 02 = SPN 2791, FMI 13, OC 2; lamp byte 0xC7 = 0b11000111.
// - [pj] pretty_j1939 (Apache-2.0, Copyright (c) 2019-2026 National Motor Freight Traffic Association Inc.), commit
//   8dcd955, describe.py lines 935-996: lamp status bits MIL 7-6, red stop 5-4, amber warning 3-2, protect 1-0;
//   SPN = byte 3 | byte 4 << 8 | (byte 5 & 0xE0) << 11; FMI = byte 5 & 0x1F; CM = byte 6 bit 7; OC = byte 6 & 0x7F
//   (bytes counted from 1 in the message). [pj] does not decode the flash byte.
// The flash byte is read in the same order as the status byte: [css73] says "matching flash signals" with the MIL
// on top; the order of the other three flash fields is taken from that word "matching" (no source gives it as a table).
//
// Bytes are numbered from 1 in the comments below: byte 1 = data[0].

import type { DmLamps, Dtc, DmResult } from "./j1939types.ts";

function hex2(b: number): string {
  return (b < 16 ? "0" : "") + b.toString(16).toUpperCase();
}

/** Decodes a DM1 or DM2 payload of `len` bytes (a single frame or a reassembled transport message). */
export function decodeDm(data: Uint8Array, len: number): DmResult {
  const n = Math.min(len, data.length);
  if (n < 2) return { lamps: null, dtcs: [], note: `${n} byte${n === 1 ? "" : "s"}: too short for the two lamp bytes` };
  const s = data[0], f = data[1];
  const lamps: DmLamps = {
    mil: (s >> 6) & 3, rsl: (s >> 4) & 3, awl: (s >> 2) & 3, pl: s & 3,
    milFlash: (f >> 6) & 3, rslFlash: (f >> 4) & 3, awlFlash: (f >> 2) & 3, plFlash: f & 3,
  };
  const notes: string[] = [];
  let codeBytes = n - 2;
  if (codeBytes % 4 !== 0) {
    const extra = codeBytes % 4;
    const tail: number[] = [];
    for (let k = n - extra; k < n; k++) tail.push(data[k]);
    if (n === 8 && tail.every((b) => b === 0xff)) {
      // A single frame: lamps, one DTC and 2 unused 0xFF bytes [css73]. Nothing to say.
    } else if (n === 8) {
      notes.push(`the last 2 bytes of the single frame are ${tail.map(hex2).join(" ")}, not the 0xFF padding the sources show`);
    } else {
      notes.push(`${n} bytes is not 2 + 4 × a whole number; the last ${extra} byte${extra > 1 ? "s" : ""} (${tail.map(hex2).join(" ")}) ${extra > 1 ? "are" : "is"} not decoded`);
    }
    codeBytes -= extra;
  }
  let allZero = true;
  for (let k = 2; k < 2 + codeBytes; k++) if (data[k] !== 0) allZero = false;
  if (codeBytes === 0) {
    notes.push("no fault code bytes");
    return { lamps, dtcs: [], note: notes.join("; ") };
  }
  if (allZero) {
    // [css73]: "when no DTCs are active, all bits of the 1st DTC equal 0".
    notes.unshift("no active fault codes");
    return { lamps, dtcs: [], note: notes.join("; ") };
  }
  const dtcs: Dtc[] = [];
  for (let k = 2; k + 4 <= 2 + codeBytes; k += 4) {
    const b3 = data[k], b4 = data[k + 1], b5 = data[k + 2], b6 = data[k + 3];
    const cm = (b6 >> 7) & 1;
    const dtc: Dtc = {
      spn: cm === 1 ? null : b3 | (b4 << 8) | ((b5 & 0xe0) << 11),
      fmi: b5 & 0x1f,
      cm,
      oc: b6 & 0x7f,
      raw: [b3, b4, b5, b6].map(hex2).join(" "),
    };
    const dn: string[] = [];
    if (cm === 1) {
      dn.push("conversion method 1: an older SPN layout is in use, which the message does not identify, so the SPN " +
        "cannot be determined (FMI and occurrence count are read from their usual places)");
    }
    if (b3 === 0 && b4 === 0 && b5 === 0 && b6 === 0) dn.push("all four bytes are zero (the no-fault filler) among other codes");
    if (b3 === 0xff && b4 === 0xff && b5 === 0xff && b6 === 0xff) dn.push("all four bytes are 0xFF");
    if (dn.length) dtc.note = dn.join("; ");
    dtcs.push(dtc);
  }
  return notes.length ? { lamps, dtcs, note: notes.join("; ") } : { lamps, dtcs };
}
