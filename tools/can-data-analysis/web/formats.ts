// The log formats the tool reads: one reader per format, and the format detector. The worker imports this file.
import type { FormatId, ReaderFactory } from "./frames.ts";
import { readAsc } from "./fmt-asc.ts";
import { readTrc } from "./fmt-trc.ts";
import { readBlf } from "./fmt-blf.ts";
import { readCandump } from "./fmt-candump.ts";
export { detectFormat } from "./detect.ts";

export interface FormatEntry { id: FormatId; label: string; read: ReaderFactory }

/** In the order the format choice lists them. */
export const FORMATS: FormatEntry[] = [
  { id: "asc", label: "Vector ASC (text)", read: readAsc },
  { id: "blf", label: "Vector BLF (binary)", read: readBlf },
  { id: "trc", label: "PEAK TRC (text)", read: readTrc },
  { id: "candump", label: "candump log (text)", read: readCandump },
];

export function formatById(id: FormatId): FormatEntry | undefined {
  return FORMATS.find((f) => f.id === id);
}
