// The Diagnostics tab: fault code periods from DM1 and DM2, lamps, DM1 silences, bus health, and the visitor's fault
// text table. The worker computes (diag.ts: faults.ts, health.ts); this file shows the results and keeps the fault
// text table, which it applies with faulttext.ts in the lookup order written there. Browser only.
import type { FromWorker, DiagRequest } from "./worker.ts";
import type { FileDiag } from "./diag.ts";
import type { FaultCode, ActivePeriod, SaTrack } from "./faults.ts";
import { periodEndText } from "./faults.ts";
import { FaultTextTable, faultWords } from "./faulttext.ts";
import type { SpnName, FaultTextProblem } from "./faulttext.ts";
import type { RateRow, BusLoad } from "./health.ts";
import type { App } from "./ui-common.ts";
import { $, esc, nf } from "./ui-common.ts";
import type { DmLamps } from "./j1939types.ts";
import { timeLink } from "./toast.ts";
import type { DiagState } from "./config.ts";

export interface DiagUi {
  onMessage(m: FromWorker): void;
  shown(): void;
  hidden(): void;
  dataChanged(): void;
  /** The settings, the open parts and the fault text table, for the configuration file (config.ts). */
  getState(): DiagState;
  /** The settings as the worker takes them (the Overview uses the same), or words when one cannot be used. */
  options(): DiagRequest | string;
  setState(s: DiagState): void;
}

const ROWS_SHOWN = 500;
const plural = (n: number, one: string, many = one + "s") => `${nf(n)} ${n === 1 ? one : many}`;
const hex2 = (b: number) => (b < 16 ? "0" : "") + b.toString(16).toUpperCase();
const sa = (a: number) => `0x${hex2(a)} (${a})`;
const sec = (ns: number) => (ns / 1e9).toLocaleString("en-GB", { minimumFractionDigits: 3, maximumFractionDigits: 6, useGrouping: false });
const tl = (ns: number) => timeLink(ns, `${sec(ns)} s`);
const dur = (ns: number | null) => (ns === null ? "NA" : `${(ns / 1e9).toLocaleString("en-GB", { maximumFractionDigits: 6, useGrouping: false })} s`);
const idText = (r: RateRow) => (r.kind === "pgn-sa" ? `PGN ${r.pgn} (0x${r.pgn!.toString(16).toUpperCase().padStart(4, "0")}) from ${sa(r.sa!)}` : `0x${r.id.toString(16).toUpperCase().padStart(r.ext ? 8 : 3, "0")}`);

export function initDiag(app: App, j1939: () => { all: boolean; chans: string[] }, setJ1939All: (v: boolean) => void): DiagUi {
  let qid = 0, visible = false, stale = true;
  let result: { files: FileDiag[]; spn: Map<number, SpnName[]> } | null = null;
  let table = new FaultTextTable();
  let problems: FaultTextProblem[] = [];
  // The per-identifier tables are closed until the visitor opens one (kept open across new results); "Only rows with
  // gaps" applies to all of them.
  const openIds = new Set<string>();
  let gapsOnly = false;

  const offsets = () => { const o: Record<number, number> = {}; for (const f of app.logs()) o[f.id] = f.offset; return o; };
  const num = (id: string): number | null => { const v = ($(id) as HTMLInputElement).value.trim(); return v === "" ? null : Number(v); };

  /** The settings as the worker takes them, or words when one cannot be used. */
  function options(): DiagRequest | string {
    const gap = num("diagGap"), mult = num("diagMult"), user = num("diagUserGap"), rate = num("diagRate");
    if (!(gap !== null && gap > 0)) return "The DM1 silence must be a number of seconds above zero.";
    if (!(mult !== null && mult > 0)) return "The cycle-time multiple must be above zero.";
    if (user !== null && !(user > 0)) return "Your gap threshold must be a number of seconds above zero, or empty.";
    if (rate !== null && !(rate > 0)) return "The bit rate must be a number of kbit/s above zero, or empty.";
    return { dm1GapS: gap, cycleMultiple: mult, gapS: user, userOverCycle: ($("diagUserOver") as HTMLInputElement).checked, bitRate: rate === null ? null : rate * 1000 };
  }

  function request(): string | null {
    const opts = options();
    if (typeof opts === "string") return opts;
    const ids = app.logs().filter((f) => f.channels.length > 0).map((f) => f.id);
    if (!ids.length) return "No file with frames is open.";
    app.send({ type: "diag", qid: ++qid, fileIds: ids, offsets: offsets(), j1939: j1939(), opts });
    $("diagStatus").textContent = "Computing…";
    return null;
  }
  /** The Settings heading's summary, so the settings can stay folded. */
  function settingsNote(): void {
    const v = (id: string) => ($(id) as HTMLInputElement).value.trim();
    const parts = [`DM1 silence ${v("diagGap") || "NA"} s`, `gap cycle time × ${v("diagMult") || "NA"}`];
    if (v("diagUserGap")) parts.push(`your gap ${v("diagUserGap")} s${($("diagUserOver") as HTMLInputElement).checked ? " everywhere" : ""}`);
    parts.push(`bit rate ${v("diagRate") ? `${v("diagRate")} kbit/s` : "none"}`);
    if (jAll.checked) parts.push("every channel read as J1939");
    $("diagSetNote").textContent = parts.join(", ");
  }

  function run(): void {
    settingsNote();
    stale = false;
    const err = request();
    if (err) $("diagStatus").textContent = err;
  }
  $("diagRun").addEventListener("click", run);
  for (const id of ["diagGap", "diagMult", "diagUserGap", "diagUserOver", "diagRate"]) $(id).addEventListener("change", run);
  const jAll = $("diagJAll") as HTMLInputElement;
  jAll.addEventListener("change", () => { setJ1939All(jAll.checked); settingsNote(); });
  for (const id of ["diagGap", "diagMult", "diagUserGap", "diagRate"]) $(id).addEventListener("input", settingsNote);
  settingsNote();

  // ---------------------------------------------------------------- fault codes

  const lampWords = (l: DmLamps) => `MIL ${l.mil}/${l.milFlash}, red stop ${l.rsl}/${l.rslFlash}, amber ${l.awl}/${l.awlFlash}, protect ${l.pl}/${l.plFlash}`;

  function periodText(p: ActivePeriod, shift: number): string {
    const start = `${tl(p.start + shift)}${p.startKnown ? "" : ` <abbr title="It was already listed in the first DM1 of this address (or the first after a silence): it may have been active earlier.">possibly active earlier</abbr>`}`;
    const end = p.endKind === "not listed" ? `${tl(p.end! + shift)}, ${periodEndText(p)}` : p.endKind === "no DM1" ? `last listed ${tl(p.lastListed + shift)}, then ${periodEndText(p)}` : `${periodEndText(p)} (${sec(p.lastListed + shift)} s)`;
    return `from ${start} to ${end}`;
  }

  function wordsOf(c: FaultCode): string {
    const w = faultWords(c.sa, c.spn, c.fmi, table, result?.spn ?? null);
    if (!w) return `<span class="muted">conversion method 1: the SPN and FMI cannot be read, so no words</span>`;
    if (w.user) return `${esc(w.text)} <span class="muted">(your table${w.user.anyAddress ? ", any address" : ""}${w.user.note ? `; ${esc(w.user.note)}` : ""})</span>`;
    const src = [w.spn.length ? `SPN name from ${esc(w.spn[0].db)}${w.spn.length > 1 ? `; ${w.spn.length - 1} other database${w.spn.length > 2 ? "s" : ""} name it too` : ""}` : "no database names this SPN", w.fmi ? "the tool's own FMI words" : "no built-in FMI text"].join("; ");
    return `${esc(w.text)} <span class="muted">(${src})</span>`;
  }

  function renderFaults(): void {
    const box = $("diagFaults");
    if (!result) { box.innerHTML = ""; return; }
    const several = result.files.length > 1;
    const codes = result.files.flatMap((f) => f.codes.map((c) => ({ f, c })));
    const addrs = result.files.flatMap((f) => f.addresses.map((a) => ({ f, a })));
    const jch = result.files.reduce((n, f) => n + f.j1939Channels.length, 0);
    const dm1 = result.files.reduce((n, f) => n + f.dm1, 0), dm2 = result.files.reduce((n, f) => n + f.dm2, 0);
    let h = `<h3>Fault codes (DM1 and DM2)</h3>`;
    if (!jch) {
      h += `<p class="small">No channel is read as J1939, so DM1 and DM2 are not looked for. Tick "Read every channel as J1939" under Settings above, or open a J1939 database (Databases, Channels).</p>`;
      box.innerHTML = h;
      return;
    }
    h += `<p class="small">${nf(dm1)} DM1 and ${nf(dm2)} DM2 messages on ${nf(jch)} J1939 ${jch === 1 ? "channel" : "channels"}. A code is active from the first DM1 of its source address that lists it until the first later DM1 from that address that does not; both ends are times of DM1 messages, and the change happened at or before them. A silence longer than the DM1 silence (under Settings) ends what is known.</p>`;
    if (!codes.length) h += `<p class="small">No fault code was listed in any DM1 or DM2 message.</p>`;
    else {
      h += `<div class="tablewrap"><table class="data small"><thead><tr>${several ? "<th scope=\"col\">File</th>" : ""}<th scope="col">Ch</th><th scope="col">Source</th><th scope="col">SPN</th><th scope="col">FMI</th><th scope="col">Words</th><th scope="col">Active (DM1)</th><th scope="col">Occurrence count as sent</th><th scope="col">Previously active (DM2)</th></tr></thead><tbody>`;
      for (const { f, c } of codes) {
        const d1 = c.dm1, d2 = c.dm2;
        const periods = d1 ? `<ul class="plain">${d1.periods.map((p) => `<li>${periodText(p, f.shift)}</li>`).join("")}</ul><span class="muted">${plural(d1.count, "DM1 message")} listed it</span>` : `<span class="muted">never in a DM1</span>`;
        const oc = [...(d1?.oc ?? []).map((o) => `${o.oc} at ${sec(o.t + f.shift)} s`), ...(d2?.oc ?? []).map((o) => `DM2: ${o.oc} at ${sec(o.t + f.shift)} s`)].join("; ") || "NA";
        const prev = d2 ? `listed in ${plural(d2.count, "DM2 message")}, ${sec(d2.first + f.shift)} to ${tl(d2.last + f.shift)}` : `<span class="muted">not in a DM2</span>`;
        h += `<tr>${several ? `<td>${esc(f.name)}</td>` : ""}<td>${c.ch}</td><td>${sa(c.sa)}</td><td>${c.spn === null ? "NA" : c.spn}</td><td>${c.fmi === null ? "NA" : c.fmi}</td><td>${wordsOf(c)}${c.notes.length ? `<br><span class="muted">${c.notes.map(esc).join("; ")}</span>` : ""}${c.spn === null ? `<br><span class="mono">${esc(c.raw)}</span>` : ""}</td><td>${periods}</td><td>${esc(oc)}</td><td>${prev}</td></tr>`;
      }
      h += `</tbody></table></div>`;
    }
    // Lamps, silences, DM2 lists, unreadable messages, per source address.
    if (addrs.length) {
      h += `<h3>By source address</h3><p class="small muted">Lamps are the raw 2-bit values as sent (status/flash), not interpreted. "No DM1 for …": the address sent no DM1 for longer than the DM1 silence (under Settings), so nothing is known in between.</p>`;
      for (const { f, a } of addrs) h += addrHtml(f, a, several);
    }
    box.innerHTML = h;
  }

  function addrHtml(f: FileDiag, a: SaTrack, several: boolean): string {
    const lamps = (list: SaTrack["lamps1"], what: string) => list.length ? `<li>${what} lamps: <ul class="plain">${list.map((l) => `<li>${esc(lampWords(l.lamps))}: ${sec(l.first + f.shift)} to ${tl(l.last + f.shift)} (${plural(l.count, "message")})</li>`).join("")}</ul></li>` : "";
    const gaps = a.gaps.length ? `<li>DM1 silences: ${a.gaps.map((g) => `${sec(g.from + f.shift)} to ${tl(g.to + f.shift)} (no DM1 for ${dur(g.to - g.from)}${g.toEnd ? " until the end of the log" : ""})`).join("; ")}</li>` : "";
    const fill = a.filler.ff + a.filler.zero;
    const filler = fill ? `<li>${plural(fill, "group")} of four bytes not read as fault codes (filler): ${[a.filler.ff ? `${nf(a.filler.ff)} of four 0xFF bytes` : "", a.filler.zero ? `${nf(a.filler.zero)} of four zero bytes among other codes` : ""].filter(Boolean).join(", ")}.</li>` : "";
    const dm2 = a.dm2Lists.length ? `<li>DM2 lists: <ul class="plain">${a.dm2Lists.map((l) => `<li>${sec(l.first + f.shift)} to ${tl(l.last + f.shift)} (${plural(l.count, "message")}): ${l.codes.length ? nf(l.codes.length) + " previously active " + (l.codes.length === 1 ? "code" : "codes") : esc(l.note ?? "no previously active fault codes")}</li>`).join("")}</ul></li>` : "";
    const bad = a.unreadable.length ? `<li>${nf(a.unreadable.length)} messages too short to read: ${a.unreadable.slice(0, 5).map((u) => `DM${u.dm} at ${tl(u.t + f.shift)} (${esc(u.note)})`).join("; ")}${a.unreadable.length > 5 ? "; …" : ""}</li>` : "";
    const back = a.backwards.length ? `<li>${nf(a.backwards.length)} messages earlier than the one before from this address (times go backwards): not used.</li>` : "";
    const span = a.firstDm1 === null ? "no DM1" : `DM1 from ${sec(a.firstDm1 + f.shift)} to ${tl(a.lastDm1! + f.shift)}`;
    return `<div class="small"><h4>${several ? esc(f.name) + ", " : ""}channel ${a.ch}, source ${sa(a.sa)}</h4><ul>
      <li>${nf(a.dm1)} DM1 and ${plural(a.dm2, "DM2 message")} (${nf(a.transported)} by transport protocol); ${span}.</li>${lamps(a.lamps1, "DM1")}${lamps(a.lamps2, "DM2")}${gaps}${filler}${dm2}${bad}${back}</ul></div>`;
  }

  // ---------------------------------------------------------------- bus health

  function loadText(b: BusLoad, shift: number): string {
    if (b.method === "file") return `from the file's own statistics: ${b.file.filter((s) => s.value !== null).slice(0, 10).map((s) => `${esc(s.value!)}${s.t !== null ? ` at ${tl(s.t + shift)}` : ""}`).join("; ")}${b.file.length > 10 ? "; …" : ""}`;
    if (b.method === "at least") return b.atLeastPct === null || b.atLeastPct === undefined ? `not computed: ${esc(b.why ?? "")}` : `at least ${b.atLeastPct.toLocaleString("en-GB", { maximumFractionDigits: 2 })} % at ${nf((b.bitRate ?? 0) / 1000)} kbit/s (${nf(b.frames ?? 0)} classic frames over ${dur(b.spanNs ?? null)}; stuff bits not counted)${b.note ? `; ${esc(b.note)}` : ""}`;
    return `not computed: ${esc(b.why ?? "")}`;
  }

  function renderHealth(): void {
    const box = $("diagHealth");
    if (!result) { box.innerHTML = ""; return; }
    let h = `<h3>Bus health</h3>`;
    for (const f of result.files) {
      const hl = f.health;
      h += `<h4>${esc(f.name)}</h4>`;
      h += `<p class="small">${hl.errorWords ? `<strong>${esc(hl.errorWords.charAt(0).toUpperCase() + hl.errorWords.slice(1))}</strong> (many loggers do not record errors, so this does not mean there were none).` : `Error frames: ${hl.errorFrames.map(([c, n]) => `channel ${c}: ${nf(n)}`).join(", ") || "none"}; error records: ${nf(hl.errorEventCount)}; controller state records: ${nf(hl.stateEventCount)}.`}</p>`;
      if (hl.errorEvents.length || hl.stateEvents.length) {
        const ev = [...hl.errorEvents.map((e) => ({ ...e, k: "error" })), ...hl.stateEvents.map((e) => ({ ...e, k: "state", attachedToFrame: false }))].sort((a, b) => (a.t ?? 0) - (b.t ?? 0));
        h += `<details class="small"><summary>Error and controller state records (${nf(hl.errorEventCount + hl.stateEventCount)})</summary><ul>${ev.slice(0, ROWS_SHOWN).map((e) => `<li>${e.t === null ? "no time" : sec(e.t + f.shift) + " s"}${e.ch !== null ? `, channel ${e.ch}` : ""}: ${esc(e.text)}${e.attachedToFrame ? " (on an error frame)" : ""}</li>`).join("")}</ul>${ev.length > ROWS_SHOWN ? `<p>The first ${ROWS_SHOWN} are listed.</p>` : ""}${hl.errorEventCount + hl.stateEventCount > ev.length ? `<p>${nf(hl.errorEventCount + hl.stateEventCount - ev.length)} more are counted but not kept.</p>` : ""}</details>`;
      }
      h += `<p class="small">Bus load per channel: </p><ul class="small">${hl.busLoad.map((b) => `<li>Channel ${b.ch}: ${loadText(b, f.shift)}${b.fdLeftOut ? `; ${nf(b.fdLeftOut)} CAN FD frames: not computed for CAN FD frames` : ""}</li>`).join("")}${hl.statsNoChannel.length ? `<li>Statistics records with no channel (${nf(hl.statsNoChannel.length)}): ${hl.statsNoChannel.slice(0, 10).map((x) => `${esc(x.value ?? x.text)}${x.t !== null ? ` at ${tl(x.t + f.shift)}` : ""}`).join("; ")}${hl.statsNoChannel.length > 10 ? "; …" : ""}</li>` : ""}</ul>`;
      if (hl.incompleteSessions.length) {
        h += `<details class="small"><summary>J1939 transport sessions that did not complete (${nf(hl.incompleteSessions.length)})</summary><ul>${hl.incompleteSessions.slice(0, ROWS_SHOWN).map((s) => `<li>channel ${s.ch}, ${sa(s.sa)} to ${s.da === 0xff ? "all" : sa(s.da)}, PGN ${s.pgn}, ${s.kind === "bam" ? "BAM" : "RTS/CTS"}, ${sec(s.start + f.shift)} to ${tl(s.end + f.shift)}: ${esc(s.status)}${s.note ? ` (${esc(s.note)})` : ""}</li>`).join("")}</ul></details>`;
      } else h += `<p class="small">J1939 transport sessions: ${hl.sessionsByStatus.length ? "all complete" : "none"}.</p>`;
      if (hl.dbChecked) {
        const lenRows = hl.rows.filter((r) => r.lengthDiffers > 0);
        h += `<p class="small">Identifiers with no database entry: ${hl.noDbEntry.length ? hl.noDbEntry.slice(0, 200).map((r) => `channel ${r.ch} ${idText(r)} (${nf(r.count)})`).join(", ") + (hl.noDbEntry.length > 200 ? `, and ${nf(hl.noDbEntry.length - 200)} more` : "") : "none"}. Frames whose length differs from the database: ${lenRows.length ? lenRows.map((r) => `channel ${r.ch} ${idText(r)}: ${nf(r.lengthDiffers)} (database ${r.msg?.length} bytes; seen ${r.lengths.join(", ")})`).join("; ") : "none"}.</p>`;
      } else h += `<p class="small">No database is open, so lengths and unknown identifiers are not checked.</p>`;
      const all = hl.rows;
      const withGaps = all.filter((r) => r.threshold && r.gapCount > 0);
      const rows = gapsOnly ? withGaps : all;
      const key = `${f.name}`;
      const unchecked = all.filter((r) => !r.threshold).length;
      h += `<details class="small idtable" data-key="${esc(key)}"${openIds.has(key) ? " open" : ""}><summary>Frames per identifier, time between them, and gaps <span class="summary-note">${plural(all.length, "identifier")}, ${nf(withGaps.length)} with gaps${unchecked ? `, ${nf(unchecked)} not checked (no cycle time or threshold)` : ""}</span></summary>
        <p><label><input type="checkbox" class="gapsonly"${gapsOnly ? " checked" : ""} /> Only rows with gaps</label></p><p>Gap rule: longer than the database cycle time × ${esc(($("diagMult") as HTMLInputElement).value)}${num("diagUserGap") !== null ? `, or longer than your ${esc(($("diagUserGap") as HTMLInputElement).value)} s${($("diagUserOver") as HTMLInputElement).checked ? " (yours used everywhere)" : " where no cycle time is given"}` : "; identifiers without a cycle time get no gap check unless you set a threshold"}. Each row says which rule applied.</p>
        <div class="tablewrap"><table class="data"><thead><tr><th scope="col">Ch</th><th scope="col">Identifier</th><th scope="col">Message</th><th scope="col">Frames</th><th scope="col">Smallest</th><th scope="col">Mean</th><th scope="col">Largest</th><th scope="col">Gap threshold</th><th scope="col">Gaps</th></tr></thead><tbody>
        ${rows.slice(0, ROWS_SHOWN).map((r) => `<tr><td>${r.ch}</td><td class="mono">${idText(r)}</td><td>${esc(r.msg?.name ?? "")}</td><td>${nf(r.count)}${r.remote ? ` (${nf(r.remote)} remote)` : ""}</td><td>${dur(r.minNs)}</td><td>${dur(r.meanNs)}</td><td>${dur(r.maxNs)}</td><td>${r.threshold ? `${dur(r.threshold.ns)} (${r.threshold.from === "user" ? "yours" : `cycle time ${r.msg?.cycleTimeMs} ms`})` : "none"}</td><td>${r.threshold ? nf(r.gapCount) + (r.gaps.length ? `: ${r.gaps.slice(0, 3).map((g) => g.fromStart ? `from the start of the log to ${tl(g.to + f.shift)}` : g.toEnd ? `${tl(g.from + f.shift)} until the end of the log` : `${sec(g.from + f.shift)} to ${tl(g.to + f.shift)}`).join("; ")}${r.gapCount > 3 ? "; …" : ""}` : "") : "not checked"}</td></tr>`).join("")}
        </tbody></table></div>${rows.length > ROWS_SHOWN ? `<p>The first ${ROWS_SHOWN} rows are listed.</p>` : ""}${gapsOnly && !rows.length ? `<p>No identifier has a gap.</p>` : ""}</details>`;
    }
    box.innerHTML = h;
    box.querySelectorAll<HTMLDetailsElement>("details.idtable").forEach((d) => d.addEventListener("toggle", () => { if (d.open) openIds.add(d.dataset.key!); else openIds.delete(d.dataset.key!); }));
    box.querySelectorAll<HTMLInputElement>("input.gapsonly").forEach((b) => b.addEventListener("change", () => {
      gapsOnly = b.checked;
      const key = b.closest<HTMLElement>("details")?.dataset.key;
      renderHealth();
      (box.querySelector(`details.idtable[data-key="${CSS.escape(key ?? "")}"] input.gapsonly`) as HTMLElement | null)?.focus();
    }));
  }

  // ---------------------------------------------------------------- fault text table

  function renderTable(): void {
    const t = $("ftTable");
    $("ftNote").textContent = table.rows.length ? `${plural(table.rows.length, "row")} of yours` : "built-in FMI words only";
    t.innerHTML = `<thead><tr><th scope="col">Source address</th><th scope="col">SPN</th><th scope="col">FMI</th><th scope="col">Text</th><th scope="col">Note</th><th scope="col"></th></tr></thead><tbody>${table.rows.map((r, k) => `<tr data-k="${k}">
      <td><input data-f="sa" type="text" size="5" value="${r.sa === null ? "" : r.sa}" placeholder="any" aria-label="Source address, row ${k + 1}" /></td>
      <td><input data-f="spn" type="text" size="7" value="${r.spn}" aria-label="SPN, row ${k + 1}" /></td>
      <td><input data-f="fmi" type="text" size="3" value="${r.fmi}" aria-label="FMI, row ${k + 1}" /></td>
      <td><input data-f="text" type="text" size="30" value="${esc(r.text)}" aria-label="Text, row ${k + 1}" /></td>
      <td><input data-f="note" type="text" size="20" value="${esc(r.note)}" aria-label="Note, row ${k + 1}" /></td>
      <td><button type="button" data-del aria-label="Delete row ${k + 1}">Delete</button></td></tr>`).join("")}</tbody>`;
    t.querySelectorAll<HTMLTableRowElement>("tr[data-k]").forEach((tr) => {
      const k = Number(tr.dataset.k);
      tr.querySelector("[data-del]")!.addEventListener("click", () => { table.remove(k); renderTable(); renderFaults(); });
      tr.querySelectorAll<HTMLInputElement>("input").forEach((inp) => inp.addEventListener("change", () => {
        const v = (f: string) => (tr.querySelector(`[data-f="${f}"]`) as HTMLInputElement).value;
        const whole = (s: string) => { const x = s.trim(); return /^[0-9]+$/.test(x) ? Number(x) : /^0x[0-9a-f]+$/i.test(x) ? parseInt(x.slice(2), 16) : NaN; };
        const why = table.update(k, { sa: v("sa").trim() === "" ? null : whole(v("sa")), spn: whole(v("spn")), fmi: whole(v("fmi")), text: v("text"), note: v("note") });
        $("ftStatus").textContent = why ? `Row ${k + 1} not changed: ${why}.` : "";
        if (why) renderTable(); else renderFaults();
      }));
    });
    $("ftStatus").textContent = problems.length ? `Rows not used from the file: ${problems.map((p) => `line ${p.line}: ${p.reason}`).join("; ")}.` : $("ftStatus").textContent;
  }
  $("ftLoad").addEventListener("change", async (ev) => {
    const inp = ev.target as HTMLInputElement;
    const file = inp.files?.[0];
    inp.value = "";
    if (!file) return;
    try {
      const r = FaultTextTable.parse(await file.text());
      table = r.table; problems = r.problems;
      $("ftStatus").textContent = `${plural(table.rows.length, "row")} read from ${file.name}.`;
    } catch (e) {
      $("ftStatus").textContent = `${file.name} could not be read: ${(e as Error).message}`;
      return;
    }
    renderTable(); renderFaults();
  });
  $("ftAdd").addEventListener("click", () => {
    // A new row starts as SPN 0, FMI 0 with a placeholder text, to be edited in place.
    let spn = 0;
    while (table.indexOf(null, spn, 0) >= 0) spn++;
    const why = table.add({ sa: null, spn, fmi: 0, text: "(new row: type the text)", note: "" });
    if (why) $("ftStatus").textContent = why;
    problems = [];
    renderTable(); renderFaults();
    ($("ftTable").querySelector("tbody tr:last-child input[data-f=spn]") as HTMLInputElement | null)?.focus();
  });
  $("ftSave").addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([table.toCsv()], { type: "text/csv" }));
    a.download = "fault-texts.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  });
  renderTable();

  // ---------------------------------------------------------------- configuration file

  const inp = (id: string) => $(id) as HTMLInputElement;
  function getState(): DiagState {
    return {
      gap: inp("diagGap").value, mult: inp("diagMult").value, userGap: inp("diagUserGap").value, userOver: inp("diagUserOver").checked, rate: inp("diagRate").value,
      open: { settings: ($("diagSettings") as HTMLDetailsElement).open, faultText: ($("faultText") as HTMLDetailsElement).open },
      gapsOnly, openTables: [...openIds], faultText: table.rows.map((r) => ({ ...r })),
    };
  }
  function setState(s: DiagState): void {
    inp("diagGap").value = s.gap; inp("diagMult").value = s.mult; inp("diagUserGap").value = s.userGap; inp("diagUserOver").checked = s.userOver; inp("diagRate").value = s.rate;
    ($("diagSettings") as HTMLDetailsElement).open = s.open.settings;
    ($("faultText") as HTMLDetailsElement).open = s.open.faultText;
    gapsOnly = s.gapsOnly;
    openIds.clear();
    for (const k of s.openTables) openIds.add(k);
    table = new FaultTextTable();
    for (const r of s.faultText) {
      const why = table.add(r);
      if (why) $("ftStatus").textContent = `A fault text row from the configuration was not used: ${why}.`;
    }
    problems = [];
    settingsNote();
    renderTable();
    renderFaults();
    renderHealth();
    stale = true;
    if (visible) run();
  }

  return {
    getState,
    setState,
    onMessage(m) {
      if (m.type !== "diag" || m.qid !== qid) return;
      if (m.error === "cancelled") {
        $("diagStatus").innerHTML = `Cancelled${result?.files.length ? ": the results below are the earlier ones" : ""}. <button type="button" class="small" id="diagAgain">Compute again</button>`;
        $("diagAgain").addEventListener("click", run);
        return;
      }
      if (m.error) { $("diagStatus").textContent = `Diagnostics stopped with an error: ${m.error}`; return; }
      result = { files: m.files, spn: new Map(m.spn) };
      $("diagStatus").textContent = `Computed for ${nf(m.files.length)} ${m.files.length === 1 ? "file" : "files"}.`;
      renderFaults();
      renderHealth();
    },
    shown() { visible = true; jAll.checked = j1939().all; if (stale) run(); },
    hidden() { visible = false; },
    dataChanged() { stale = true; if (visible) run(); },
    options,
  };
}
