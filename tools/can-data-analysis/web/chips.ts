// The trace's active filters as chips beside the Filters heading (review proposal 18): one chip per part of the
// filter that differs from the default, each removable on its own. Pure: main.ts draws them and applies the result.
import type { FilterSpec } from "./trace.ts";
import { defaultFilter } from "./trace.ts";

export type ChipKey = "ids" | "name" | "pgns" | "sas" | "das" | "channels" | "types" | "dirs" | "time";

export interface Chip {
  key: ChipKey;
  /** Short text on the chip. */
  label: string;
  /** The whole filter part in words, for the remove button's name and tooltip. */
  full: string;
}

/** The form's words for the row types and directions, in the form's order. */
const TYPE_WORDS: [keyof FilterSpec["types"], string][] = [
  ["data", "data"], ["remote", "remote"], ["fd", "FD"], ["fdbrs", "FD+BRS"], ["error", "error frames"], ["event", "events"], ["session", "J1939 transport sessions"],
];
const DIR_WORDS: [keyof FilterSpec["dirs"], string][] = [["rx", "Rx"], ["tx", "Tx"], ["unknown", "direction not stated"]];

/** Chips for a filter, in the form's order; none for the default filter. */
export function filterChips(f: FilterSpec): Chip[] {
  const out: Chip[] = [];
  const list = (key: ChipKey, short: string, long: string, text: string, mode: "include" | "exclude") => {
    if (!text.trim()) return;
    out.push(mode === "include"
      ? { key, label: `${short} ${text.trim()}`, full: `Show only ${long} ${text.trim()}` }
      : { key, label: `Not ${short} ${text.trim()}`, full: `Hide ${long} ${text.trim()}` });
  };
  list("ids", "ID", "identifiers", f.ids, f.idMode);
  if (f.name.trim()) out.push({ key: "name", label: `Name “${f.name.trim()}”`, full: `Message name contains “${f.name.trim()}”` });
  list("pgns", "PGN", "PGN", f.pgns, f.pgnMode);
  list("sas", "SA", "source addresses", f.sas, f.saMode);
  list("das", "DA", "destination addresses", f.das, f.daMode);
  if (f.channels) {
    const chs = f.channels.join(", ");
    out.push(f.channels.length
      ? { key: "channels", label: `Ch ${chs}`, full: `Only channel${f.channels.length > 1 ? "s" : ""} ${chs}` }
      : { key: "channels", label: "No channels", full: "No channel shown" });
  }
  const types = TYPE_WORDS.filter(([k]) => f.types[k] === false).map(([, w]) => w);
  if (types.length) out.push({ key: "types", label: `Hidden: ${types.join(", ")}`, full: `Hidden types: ${types.join(", ")}` });
  const dirs = DIR_WORDS.filter(([k]) => !f.dirs[k]).map(([, w]) => w);
  if (dirs.length) out.push({ key: "dirs", label: `Hidden: ${dirs.join(", ")}`, full: `Hidden directions: ${dirs.join(", ")}` });
  if (f.from !== null || f.to !== null) {
    const t = f.from !== null && f.to !== null ? `${f.from} to ${f.to} s` : f.from !== null ? `from ${f.from} s` : `to ${f.to} s`;
    out.push({ key: "time", label: `Time ${t}`, full: `Time ${t} from the start of recording` });
  }
  return out;
}

/** The filter with one chip's part set back to the default (a new object; the given one is not changed). */
export function withoutChip(f: FilterSpec, key: ChipKey): FilterSpec {
  const g: FilterSpec = JSON.parse(JSON.stringify(f));
  const d = defaultFilter();
  switch (key) {
    case "ids": g.ids = d.ids; g.idMode = d.idMode; break;
    case "name": g.name = d.name; break;
    case "pgns": g.pgns = d.pgns; g.pgnMode = d.pgnMode; break;
    case "sas": g.sas = d.sas; g.saMode = d.saMode; break;
    case "das": g.das = d.das; g.daMode = d.daMode; break;
    case "channels": g.channels = d.channels; break;
    case "types": g.types = d.types; break;
    case "dirs": g.dirs = d.dirs; break;
    case "time": g.from = d.from; g.to = d.to; break;
  }
  return g;
}
