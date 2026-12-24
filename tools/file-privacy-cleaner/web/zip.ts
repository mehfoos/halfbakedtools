// Office and OpenDocument files are zip archives of XML files and pictures. Opens them, and writes them again in the
// same order with every entry dated 1 January 1980 (the earliest a zip can hold) and no archive comments.
import { unzipSync, zipSync, type Zippable } from "fflate";
import { decodeXml, encodeXml } from "./xml.ts";
import { Refused } from "./types.ts";

export type Parts = Map<string, Uint8Array>;
export function openZip(b: Uint8Array): Parts {
  try { return new Map(Object.entries(unzipSync(b)).filter(([n]) => !n.endsWith("/"))); } catch { throw new Refused("This file is damaged, or isn't what its name says."); }
}
/** `stored` names the entries written without compression. */
export function saveZip(parts: Parts, stored: (name: string) => boolean): Uint8Array {
  const z: Zippable = {}, mtime = new Date(1980, 0, 1);
  for (const [n, b] of parts) z[n] = [b, { mtime, level: stored(n) ? 0 : 6 }];
  return zipSync(z);
}
export const xmlOf = (p: Parts, name: string) => { const b = p.get(name); return b ? decodeXml(b) : null; };
export const setXml = (p: Parts, name: string, xml: string) => { p.set(name, encodeXml(xml)); };

/** Pictures, sound, video and whole documents placed inside a document. */
export const EMBEDDED = /\.(jpe?g|png|webp|gif|tiff?|svg|heic|avif|mp4|m4v|mov|m4a|mp3|wav|docx|xlsx|pptx|docm|xlsm|pptm|odt|ods|odp|pdf)$/i;

/** Steady stand-ins for names, so a conversation still shows who answered whom. */
export class People {
  private ids = new Map<string, number>();
  alias(name: string) { if (/^Author \d+$/.test(name)) { return name; } if (!this.ids.has(name)) this.ids.set(name, this.ids.size + 1); return `Author ${this.ids.get(name)}`; }
}
