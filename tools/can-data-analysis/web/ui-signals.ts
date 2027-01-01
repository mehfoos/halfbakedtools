// The list of signals the open files can give (from the worker's catalogue), shared by Plots, Convert and Calculated,
// and a searchable picker over it: signals grouped by message, each signal's name first. Browser only.
import type { Catalogue, CatMessage, CatSignal, SigRef } from "./signals.ts";
import { msgLabel, refKey } from "./signals.ts";
import type { Timeline } from "./worker.ts";
import { esc, nf } from "./ui-common.ts";
import { icon } from "./icons.ts";

export interface SigEntry { ref: SigRef; rk: string; msg: CatMessage; sig: CatSignal; label: string; hay: string }

let cat: Catalogue = { messages: [], waiting: 0 };
let entries: SigEntry[] = [];
let tl: Timeline = { zeroMs: null, utc: false, byStart: false, ownZero: false, files: [] };
const listeners: (() => void)[] = [];

export function onCatalogue(fn: () => void): void { listeners.push(fn); }
export function catalogueOf(): Catalogue { return cat; }
export function entriesOf(): SigEntry[] { return entries; }
export function timelineOf(): Timeline { return tl; }
export function setTimeline(t: Timeline): void { tl = t; }

const hexId = (m: CatMessage) => (m.id === null ? "" : m.id.toString(16).toUpperCase().padStart(m.ext ? 8 : 3, "0"));

export function setCatalogue(c: Catalogue, t: Timeline): void {
  cat = c;
  tl = t;
  entries = [];
  const several = new Set(c.messages.map((m) => m.file)).size > 1;
  for (const m of c.messages) {
    const id = hexId(m);
    const sa = m.sa === null ? "" : `sa ${m.sa.toString(16).toUpperCase().padStart(2, "0")} sa${m.sa}`;
    for (const g of m.signals) {
      const ref: SigRef = { file: m.file, ch: m.ch, pid: m.pid, sa: m.sa, id: m.id, ext: m.ext, signal: g.name };
      const label = `${msgLabel(m)} · ${g.longName ?? g.name}`;
      entries.push({
        ref, rk: refKey(ref), msg: m, sig: g, label: (several ? `${m.fileName} ` : "") + label,
        // Searched: signal (and long name), message (and short name), identifier in hexadecimal (with or without
        // 0x), J1939 source address, SPN, database and file names.
        hay: `${g.name} ${g.longName ?? ""} ${m.msgName} ${m.msgShort ?? ""} ${id ? `${id} 0x${id}` : ""} ${sa} ${g.spn !== undefined ? `spn ${g.spn} spn${g.spn}` : ""} ${m.dbName} ${m.fileName}`.toLowerCase(),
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

const SHOWN = 300;

/** Per list: the messages the visitor opened or closed (message key -> open), and how to draw the list again. */
const listState = new WeakMap<HTMLElement, { open: Map<string, boolean>; redraw: () => void }>();

/**
 * Fills a list element with the matching signals, grouped by message (the message's header opens and closes its
 * group). Each signal is a button showing its name first: Enter or click calls `pick`; it can be dragged, carrying its
 * ref key as text. Up and down arrows move between the buttons, left and right close and open a group. Groups start
 * open while searching or when the list is short. Returns the words for the note line.
 */
export function renderPicker(list: HTMLElement, q: string, pick: (e: SigEntry) => void, chosen: (rk: string) => boolean, disabled?: (e: SigEntry) => boolean): string {
  const hits = search(q);
  const groups = new Map<string, SigEntry[]>();
  for (const e of hits) { const g = groups.get(e.msg.key); if (g) g.push(e); else groups.set(e.msg.key, [e]); }
  const several = new Set(cat.messages.filter((m) => m.file >= 0).map((m) => m.file)).size > 1;
  const auto = q.trim() !== "" || hits.length <= 40 || groups.size <= 1;
  let state = listState.get(list);
  if (!state) {
    state = { open: new Map(), redraw: () => {} };
    listState.set(list, state);
    list.addEventListener("keydown", (ev) => arrowKeys(list, ev));
  }
  const st = state;
  st.redraw = () => renderPicker(list, q, pick, chosen, disabled);
  let shown = 0, k = 0;
  const flat: SigEntry[] = [];
  const html: string[] = [];
  for (const [key, g] of groups) {
    const m = g[0].msg;
    const open = st.open.get(key) ?? auto;
    const calc = m.file === -1;
    const meta = calc ? "worked out with formulas"
      : [`ch ${m.ch}`, several ? m.fileName : "", m.dbName, `${nf(m.frames + m.sessions)} ${m.frames + m.sessions === 1 ? "message" : "messages"}`].filter(Boolean).join(" · ");
    let items = "";
    if (open) {
      for (const e of g) {
        if (shown >= SHOWN) break;
        shown++;
        const s = e.sig;
        const sm = [calc ? s.comment ?? "" : "", s.longName ? `name in the file: ${s.name}` : "", s.spn !== undefined ? `SPN ${s.spn}` : "", s.states ? "states" : "", s.mux ? "multiplexed" : ""].filter(Boolean).join(", ");
        flat.push(e);
        items += `<li><button type="button" class="sigitem${chosen(e.rk) ? " on" : ""}" draggable="true" data-k="${k++}" data-rk="${esc(e.rk)}"${disabled?.(e) ? " disabled" : ""}${!calc && s.comment ? ` title="${esc(s.comment)}"` : ""} aria-label="${esc(`${s.longName ?? s.name}${s.unit ? ` (${s.unit})` : ""}, ${msgLabel(m)}${chosen(e.rk) ? ", chosen" : ""}`)}"><span class="sname">${esc(s.longName ?? s.name)}${s.unit ? ` <span class="unit muted">(${esc(s.unit)})</span>` : ""}</span>${sm ? `<span class="smeta muted">${esc(sm)}</span>` : ""}</button></li>`;
      }
    }
    html.push(`<div class="sgroup"><button type="button" class="ghead" data-g="${esc(key)}" aria-expanded="${open}"><span class="tri" aria-hidden="true">${icon("chevron")}</span><span class="gname">${esc(calc ? "Calculated" : msgLabel(m))}</span><span class="gmeta">${esc(meta)} · ${nf(g.length)} ${g.length === 1 ? "signal" : "signals"}</span></button>${open && items ? `<ul>${items}</ul>` : ""}</div>`);
  }
  const act = document.activeElement as HTMLElement | null;
  const focusSel = act && list.contains(act) ? (act.classList.contains("ghead") ? `button.ghead[data-g="${CSS.escape(act.dataset.g ?? "")}"]` : act.dataset.rk ? `button.sigitem[data-rk="${CSS.escape(act.dataset.rk)}"]` : null) : null;
  list.innerHTML = html.join("");
  list.querySelectorAll<HTMLButtonElement>("button.sigitem").forEach((b) => {
    const e = flat[Number(b.dataset.k)];
    b.addEventListener("click", () => pick(e));
    b.addEventListener("dragstart", (ev) => { ev.dataTransfer?.setData("text/plain", e.rk); if (ev.dataTransfer) ev.dataTransfer.effectAllowed = "copy"; });
  });
  list.querySelectorAll<HTMLButtonElement>("button.ghead").forEach((b) => {
    b.addEventListener("click", () => {
      const key = b.dataset.g!;
      st.open.set(key, b.getAttribute("aria-expanded") !== "true");
      st.redraw();
      (list.querySelector(`button.ghead[data-g="${CSS.escape(key)}"]`) as HTMLElement | null)?.focus();
    });
  });
  if (focusSel && !list.contains(document.activeElement)) (list.querySelector(focusSel) as HTMLElement | null)?.focus({ preventScroll: true });
  if (!entries.length) {
    return cat.waiting ? `No signals yet: ${nf(cat.waiting)} identifiers wait for a database clash choice (Databases).` : "No signals: open a log and a database whose messages its frames match.";
  }
  const more = shown >= SHOWN && hits.length > SHOWN ? ` The first ${SHOWN} of the open groups are listed; type more of a name to narrow the list.` : "";
  const wait = cat.waiting ? ` ${nf(cat.waiting)} identifiers wait for a database clash choice and give no signals.` : "";
  return `${nf(hits.length)} of ${nf(entries.length)} signals, in ${nf(groups.size)} ${groups.size === 1 ? "message" : "messages"}.${more}${wait}`;
}

/** Up and down move between the list's buttons; left closes a group (or goes to its header), right opens it. */
function arrowKeys(list: HTMLElement, ev: KeyboardEvent): void {
  const a = document.activeElement as HTMLElement | null;
  if (!a || !list.contains(a) || ev.altKey || ev.ctrlKey || ev.metaKey) return;
  const all = [...list.querySelectorAll<HTMLButtonElement>("button.ghead, button.sigitem:not([disabled])")];
  const i = all.indexOf(a as HTMLButtonElement);
  if (i < 0) return;
  const head = a.classList.contains("ghead") ? a : (a.closest(".sgroup")?.querySelector("button.ghead") as HTMLElement | null);
  if (ev.key === "ArrowDown" && i + 1 < all.length) { ev.preventDefault(); all[i + 1].focus(); }
  else if (ev.key === "ArrowUp" && i > 0) { ev.preventDefault(); all[i - 1].focus(); }
  else if (ev.key === "ArrowLeft" && head) {
    ev.preventDefault();
    if (a === head && head.getAttribute("aria-expanded") === "true") head.click(); else head.focus();
  } else if (ev.key === "ArrowRight" && a === head && head.getAttribute("aria-expanded") === "false") { ev.preventDefault(); head.click(); }
}

/** The entry for a ref key, if the catalogue still has it. */
export function entryOf(rk: string): SigEntry | undefined { return entries.find((e) => e.rk === rk); }
