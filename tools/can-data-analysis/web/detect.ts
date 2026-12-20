// Works out which log format a file is from its first 4 kB and its name. Pure. Returns null when not sure.
//
// Evidence used (all read from the sample files and specs, none from memory):
//  - BLF: the file starts with the four bytes "LOGG", then the header size as a 32-bit little-endian number
//    (python-can can/io/blf.py:43-46 FILE_HEADER_STRUCT, 144 in every sample test/data/*.blf: bytes 90 00 00 00).
//    So a file that starts "LOGG" but whose next four bytes are all printable text is not taken for BLF.
//  - TRC: every PEAK TRC file is made of ";" comment lines at the top. Versions 1.1 to 3.0 have a ";$FILEVERSION="
//    line (PEAK "CAN TRC File Format", 2025-08-04, p.6); version 1.0 has none: it starts with a ";####" banner
//    (python-can test/data/test_CanMessage_V1_0_BUS1.trc) and its rows start "<number>)" then the time (spec p.3).
//    A leading ";" and a 1.0 row are each only a hint (INI files and assembler sources start with ";"): the two
//    together are TRC; either alone lets the file name decide.
//  - ASC: Vector ASC files have "date ...", "base hex|dec timestamps absolute|relative", "internal events logged",
//    "// version n.n.n" and "Begin Triggerblock ..." lines (python-can test/data/*.asc). "date" and "//" lines, and
//    frame lines "<time> <channel> <id> Rx|Tx" or "<time> CANFD" (python-can asc.py:30-33, 289-298), are only hints:
//    the file name decides.
//  - candump: lines "(seconds.fraction) interface ID#..." with 6 or 9 fraction digits (can-utils candump.c:234-244,
//    264-283, 864-870) and an identifier of 3 or 8 hex digits, or a CAN XL head of 5 digits (lib.h:140-181).
// A UTF-8 byte-order mark at the start is ignored. A file name's extension is used only to choose between formats
// the content suggests.
import type { FormatId } from "./frames.ts";

const EXT: Record<string, FormatId> = { blf: "blf", trc: "trc", asc: "asc", log: "candump" };
const BOM = "\u00ef\u00bb\u00bf"; // UTF-8 byte-order mark, read one byte per character

const isText = (c: number) => !(c < 9 || (c > 13 && c < 32) || c === 127);

export function detectFormat(head: Uint8Array, fileName: string): FormatId | null {
  if (head.length >= 8 && head[0] === 0x4c && head[1] === 0x4f && head[2] === 0x47 && head[3] === 0x47 &&
    !(isText(head[4]) && isText(head[5]) && isText(head[6]) && isText(head[7]))) return "blf";

  // Text only: no control characters other than tab, line feed, carriage return.
  let text = "";
  for (let i = 0; i < head.length; i++) {
    if (!isText(head[i])) return null;
    text += String.fromCharCode(head[i]);
  }
  if (text.startsWith(BOM)) text = text.slice(BOM.length);
  const lines = text.split(/\r\n|\n|\r/);
  // The head can end in the middle of a line; that line is not judged.
  if (head.length >= 4096) lines.pop();
  const content = lines.map((l) => l.trim()).filter((l) => l !== "");
  if (content.length === 0) return null;

  const strong = new Set<FormatId>();
  const weak = new Set<FormatId>();
  if (content[0].startsWith(";")) weak.add("trc");
  for (const l of content) {
    if (/^;\$FILEVERSION\s*=/i.test(l)) strong.add("trc");
    else if (/^\d+\)\s+\d/.test(l)) (content[0].startsWith(";") ? strong : weak).add("trc");
    if (/^base\s+(hex|dec)\s+timestamps\s+(absolute|relative)\b/i.test(l) || /^begin\s+triggerblock\b/i.test(l)) strong.add("asc");
    else if (/^date\s/i.test(l) || /^\/\/(?!\/)/.test(l)) weak.add("asc");
    else if (/^\d+\.\d+\s+(?:\d+\s+\S+\s+(?:Rx|Tx)\b|CANFD\s)/.test(l)) weak.add("asc");
    if (/^\((?:\d+)\.(?:\d{6}|\d{9})\)\s+\S+\s+(?:[0-9A-Fa-f]{3}#|[0-9A-Fa-f]{8}#|[0-9A-Fa-f]{5}#[0-9A-Fa-f]{2}:)/.test(l)) strong.add("candump");
  }

  // One format clearly shown, and no hint of another: that format.
  if (strong.size === 1 && [...weak].every((f) => strong.has(f))) return [...strong][0];
  // Otherwise the extension chooses among the formats the content suggests.
  const dot = fileName.lastIndexOf(".");
  const ext = dot >= 0 ? EXT[fileName.slice(dot + 1).toLowerCase()] : undefined;
  return ext && (strong.has(ext) || weak.has(ext)) ? ext : null;
}
