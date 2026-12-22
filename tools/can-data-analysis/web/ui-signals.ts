// The list of signals the open files can give (from the worker's catalogue), shared by Plots and Convert, and a
// searchable picker over it. Browser only.
import type { Catalogue, CatMessage, CatSignal, SigRef } from "./signals.ts";
import { msgLabel, refKey } from "./signals.ts";
import type { Timeline } from "./worker.ts";
import { esc, nf } from "./ui-common.ts";

export interface SigEntry { ref: SigRef; rk: string; msg: CatMessage; sig: CatSignal; label: string; hay: string }

let cat: Catalogue = { messages: [], waiting: 0 };
let entries: SigEntry[] = [];
let tl: Timeline = { zeroMs: null, utc: false, byStart: false, files: [] };
const listeners: (() => void)[] = [];

export function onCatalogue(fn: () => void): void { listeners.push(fn); }
export function catalogueOf(): Catalogue { return cat; }
export function entriesOf(): SigEntry[] { return entries; }
export function timelineOf(): Timeline { return tl; }
export function setTimeline(t: Timeline): void { tl = t; }

export function setCatalogue(c: Catalogue, t: Timeline): void {
  cat = c;
  tl = t;
  entries = [];
  const several = new Set(c.messages.map((m) => m.file)).size > 1;
  for (const m of c.messages) {
    for (const g of m.signals) {
      const ref: SigRef = { file: m.file, ch: m.ch, pid: m.pid, sa: m.sa, id: m.id, ext: m.ext, signal: g.name };
      const label = `${msgLabel(m)} · ${g.longName ?? g.name}`;
      entries.push({
        ref, rk: refKey(ref), msg: m, sig: g, label: (several ? `${m.fileName} ` : "") + label,
        hay: `${m.fileName} ${m.msgName} ${g.name} ${g.longName ?? ""} ${m.dbName}`.toLowerCase(),
      });
    }
  }
  for (const fn of listeners) fn();
}

/** The entries whose text holds every word of the search (any case). */
export function search(q: string): SigEntry[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return words.length ? entries.filter((e) => words.every((w) => e.hay.includes(w))) : entries;
}

const SHOWN = 200;

/**
 * Fills a list element with the matching signals: each a button (Enter or click calls `pick`; draggable, carrying
 * its ref key as text). Returns the words for the note line.
 */
export function renderPicker(list: HTMLElement, q: string, pick: (e: SigEntry) => void, chosen: (rk: string) => boolean): string {
  const hits = search(q);
  list.innerHTML = hits.slice(0, SHOWN).map((e, k) => {
    const g = e.sig;
    const meta = e.msg.file === -1 ? `calculated: ${g.comment ?? ""}`
      : [`ch ${e.msg.ch}`, e.msg.dbName, `${nf(e.msg.frames + e.msg.sessions)} ${e.msg.frames + e.msg.sessions === 1 ? "message" : "messages"}`, g.states ? "states" : "", g.mux ? "multiplexed" : ""].filter(Boolean).join(", ");
    return `<li><button type="button" class="sigitem${chosen(e.rk) ? " on" : ""}" draggable="true" data-k="${k}" title="${esc(g.comment ?? "")}"><span class="sname">${esc(e.label)}${g.unit ? ` <span class="muted">(${esc(g.unit)})</span>` : ""}</span><span class="smeta muted">${esc(meta)}</span></button></li>`;
  }).join("");
  list.querySelectorAll<HTMLButtonElement>("button.sigitem").forEach((b) => {
    const e = hits[Number(b.dataset.k)];
    b.addEventListener("click", () => pick(e));
    b.addEventListener("dragstart", (ev) => { ev.dataTransfer?.setData("text/plain", e.rk); if (ev.dataTransfer) ev.dataTransfer.effectAllowed = "copy"; });
  });
  if (!entries.length) {
    return cat.waiting ? `No signals yet: ${nf(cat.waiting)} identifiers wait for a database clash choice (Databases).` : "No signals: open a log and a database whose messages its frames match.";
  }
  const more = hits.length > SHOWN ? ` The first ${SHOWN} are listed; type more of a name to narrow the list.` : "";
  const wait = cat.waiting ? ` ${nf(cat.waiting)} identifiers wait for a database clash choice and give no signals.` : "";
  return `${nf(hits.length)} of ${nf(entries.length)} signals.${more}${wait}`;
}

/** The entry for a ref key, if the catalogue still has it. */
export function entryOf(rk: string): SigEntry | undefined { return entries.find((e) => e.rk === rk); }
