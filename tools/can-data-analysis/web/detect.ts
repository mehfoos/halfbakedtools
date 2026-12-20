// Works out which log format a file is from its first 4 kB and its name. Pure. Returns null when not sure.
//
// Evidence used (all read from the sample files and specs, none from memory):
//  - BLF: the file starts with the four bytes "LOGG" (python-can can/io/blf.py FILE_HEADER_STRUCT signature; the
//    test samples test_CanMessage.blf etc. all start with it).
//  - TRC: every PEAK TRC file is made of ";" comment lines at the top. Versions 1.1 to 2.1 have a ";$FILEVERSION="
//    line (PEAK "CAN TRC File Format", 2025-08-04); version 1.0 has none and starts with a ";####" banner
//    (python-can test/data/test_CanMessage_V1_0_BUS1.trc).
//  - ASC: Vector ASC files have "date ...", "base hex|dec timestamps absolute|relative", "internal events logged",
//    "// version n.n.n" and "Begin Triggerblock ..." lines (python-can test/data/*.asc).
//  - candump: lines of the form "(seconds.fraction) interface ID#..." (can-utils candump.c:864-870, lib.c).
// A file name's extension is used only to choose between formats the content cannot tell apart.
import type { FormatId } from "./frames.ts";

const EXT: Record<string, FormatId> = { blf: "blf", trc: "trc", asc: "asc", log: "candump" };

export function detectFormat(head: Uint8Array, fileName: string): FormatId | null {
  if (head.length >= 4 && head[0] === 0x4c && head[1] === 0x4f && head[2] === 0x47 && head[3] === 0x47) return "blf";

  // Text only: no control characters other than tab, line feed, carriage return.
  let text = "";
  for (let i = 0; i < head.length; i++) {
    const c = head[i];
    if (c < 9 || (c > 13 && c < 32) || c === 127) return null;
    text += String.fromCharCode(c);
  }
  const lines = text.split(/\r\n|\n|\r/);
  // The head can end in the middle of a line; that line is not judged.
  if (head.length >= 4096) lines.pop();
  const content = lines.map((l) => l.trim()).filter((l) => l !== "");
  if (content.length === 0) return null;

  const found = new Set<FormatId>();
  let weakAsc = false;
  if (content[0].startsWith(";")) found.add("trc");
  if (content.some((l) => /^;\$FILEVERSION\s*=/i.test(l))) found.add("trc");
  for (const l of content) {
    if (/^base\s+(hex|dec)\s+timestamps\s+(absolute|relative)\b/i.test(l) || /^begin\s+triggerblock\b/i.test(l)) found.add("asc");
    else if (/^date\s/i.test(l) || /^\/\/(?!\/)/.test(l)) weakAsc = true;
    if (/^\(\d+\.\d+\)\s+\S+\s+(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{8})#/.test(l)) found.add("candump");
  }

  if (found.size === 1) return [...found][0];
  const dot = fileName.lastIndexOf(".");
  const ext = dot >= 0 ? EXT[fileName.slice(dot + 1).toLowerCase()] : undefined;
  if (found.size > 1) return ext && found.has(ext) ? ext : null;
  // Only a weak ASC hint (a "date" or "//" line) and nothing else: the extension decides.
  if (weakAsc && ext === "asc") return "asc";
  return null;
}
