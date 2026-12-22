// The J1939 parts of the page: the trace's priority, PGN, destination and source columns, transport session rows and
// their sub-rows, DM1/DM2 lamps and fault codes, requests, the Address claims table and the J1939 lines of a file's
// entry. Only shows what the worker reports (j1939.ts, tp.ts, dm.ts, j1939log.ts did the work). Browser only.
// None of the J1939 rules has been checked against the SAE standard yet; the page says so beside the columns.
import { esc, nf } from "./ui-common.ts";
import type { FileSummary, J1939Out, SessOut, DecodeOut } from "./worker.ts";
import type { Dtc } from "./j1939types.ts";
import { fmtSeconds } from "./trace.ts";
import { requestNote, reservedBitSet, RESERVED_BIT_NOTE } from "./j1939.ts";

/** The trace's type word for a transport session row. */
export const SESSION_TYPE = "J1939 TP";

const hex2 = (b: number) => (b < 16 ? "0" : "") + b.toString(16).toUpperCase();
const addr = (a: number) => `0x${hex2(a)}`;
const pgnHex = (p: number) => p.toString(16).toUpperCase().padStart(4, "0");
export const pgnWords = (p: number) => `${p} (0x${pgnHex(p)})`;
const cell = (c: string, html: string, title?: string) => `<span role="gridcell" class="${c}"${title ? ` title="${esc(title)}"` : ""}>${html}</span>`;

function daCell(da: number | null, pdu2: boolean): string {
  if (pdu2 || da === null) return cell("c-da", "–", "PDU2: no destination address (sent to all)");
  if (da === 0xff) return cell("c-da", "FF", "0xFF, the global address (sent to all)");
  return cell("c-da", hex2(da), `Destination address 0x${hex2(da)} = ${da}`);
}

/** Priority, PGN, destination and source cells of a frame; blank for 11-bit frames, error frames and other channels. */
export function jCellsFrame(id: number, ext: boolean, isJ: boolean): string {
  if (!ext || !isJ) return cell("c-pri num", "") + cell("c-pgn", "") + cell("c-da", "") + cell("c-sa", "");
  const pf = (id >>> 16) & 0xff;
  const pdu2 = pf >= 240;
  let pgn = (id >>> 8) & 0x3ffff;
  if (!pdu2) pgn &= 0x3ff00;
  const sa = id & 0xff;
  const r = reservedBitSet(id);
  return cell("c-pri num", String((id >>> 26) & 7)) + cell("c-pgn", pgnHex(pgn) + (r ? "*" : ""), `PGN 0x${pgnHex(pgn)} = ${pgn}${r ? `. * ${RESERVED_BIT_NOTE}` : ""}`) +
    daCell(pdu2 ? null : (id >>> 8) & 0xff, pdu2) + cell("c-sa", hex2(sa), `Source address 0x${hex2(sa)} = ${sa}`);
}

/** The same cells for a transport session: the PGN it carries, its source, and its destination (global for BAM). */
export function jCellsSession(s: SessOut): string {
  const pdu2 = ((s.pgn >>> 8) & 0xff) >= 240;
  return cell("c-pri num", "–", "A message rebuilt from transport packets has no priority of its own") +
    cell("c-pgn", pgnHex(s.pgn), `PGN carried: 0x${pgnHex(s.pgn)} = ${s.pgn}`) + daCell(s.da, pdu2) + cell("c-sa", hex2(s.sa), `Source address 0x${hex2(s.sa)} = ${s.sa}`);
}

const KIND_WORD = { bam: "broadcast announce (BAM)", rts: "request to send / clear to send (RTS/CTS)" };

/** One line of words for a session row's data column. */
export function sessSummary(s: SessOut): string {
  return `${s.kind === "bam" ? "BAM" : "RTS/CTS"}, ${s.status}, ${nf(s.size)} bytes in ${nf(s.packets)} packets:`;
}

function sessText(s: SessOut): string {
  return `J1939 transport session, ${KIND_WORD[s.kind]} from ${addr(s.sa)} to ${s.da === 0xff ? "0xFF (global)" : addr(s.da)}, carrying PGN ${pgnWords(s.pgn)}: ` +
    `${nf(s.size)} bytes announced in ${nf(s.packets)} packets, ${nf(s.frames)} frames from ${fmtSeconds(s.start)} s to ${fmtSeconds(s.end)} s. Status: ${s.status}.`;
}

/** Sub-rows at the top of an expanded session row. */
export function sessLines(s: NonNullable<DecodeOut["sess"]>, subAll: (html: string) => string): string[] {
  const out = [subAll(`<strong>${esc(sessText(s))}</strong>`)];
  if (s.note) out.push(subAll(`Note: ${esc(s.note)}`));
  if (s.data !== null) {
    const shown = s.data.length > 48 * 3 ? s.data.slice(0, 48 * 3 - 1) + " …" : s.data;
    out.push(subAll(`Reassembled bytes (${nf(s.size)}): <span class="mono">${shown}</span>${shown !== s.data ? " (all of them in the box below the trace when this row is selected)" : ""}`));
  }
  return out;
}

/** The detail box for a selected session row. */
export function sessDetail(s: SessOut, msg: string | null, clash: boolean): string {
  return `<p>${esc(sessText(s))}${clash ? " The databases define this PGN differently: nothing is decoded until you choose." : msg ? ` Message: ${esc(msg)}.` : ""}</p>` +
    (s.note ? `<p>Note: ${esc(s.note)}</p>` : "") +
    (s.data !== null ? `<p>Reassembled bytes (${nf(s.size)}): <code>${s.data}</code></p>` : `<p>The session did not complete, so it is not decoded and no bytes are shown as a message.</p>`) +
    `<p class="small muted">A message rebuilt from transport packets has no priority of its own, so a database's priority is not tested when it is looked up.</p>`;
}

function dtcLine(d: Dtc): string {
  const g = (html: string, cls = "") => `<span role="gridcell"${cls ? ` class="${cls}"` : ""}>${html}</span>`;
  const na = d.raw === "FF FF FF FF" ? "NA" : `NA <span class="small">(CM = 1)</span>`;
  return g(d.spn === null ? na : String(d.spn), "s-name") + g(d.fmi === null ? "NA" : String(d.fmi), "num") + g(String(d.cm), "num") + g(d.oc === null ? "NA" : String(d.oc), "num") +
    g(`<span class="mono">${d.raw}</span>`) + `<span role="gridcell" class="s-note" title="${esc(d.note ?? "")}">${esc(d.note ?? "")}</span>`;
}

/** Sub-rows for the J1939 meaning of a frame or a reassembled message. */
export function jLines(j: J1939Out, subAll: (html: string) => string): string[] {
  const out: string[] = [];
  if (j.dm) {
    const { which, res } = j.dm;
    const name = which === 1 ? "DM1 (active fault codes)" : "DM2 (previously active fault codes)";
    const l = res.lamps;
    out.push(subAll(`<strong>${name}</strong>${l ? `. Lamp status, raw 2-bit values as sent: malfunction indicator ${l.mil}, red stop ${l.rsl}, amber warning ${l.awl}, protect ${l.pl}; flash: malfunction indicator ${l.milFlash}, red stop ${l.rslFlash}, amber warning ${l.awlFlash}, protect ${l.plFlash}.` : "."}`));
    if (res.note) out.push(subAll(esc(res.note.charAt(0).toUpperCase() + res.note.slice(1)) + "."));
    if (res.dtcs.length) {
      out.push(`<span role="columnheader" class="s-h">SPN</span><span role="columnheader" class="s-h num">FMI</span><span role="columnheader" class="s-h num">CM</span><span role="columnheader" class="s-h num">OC</span><span role="columnheader" class="s-h">Bytes as sent</span><span role="columnheader" class="s-h">Note</span>`);
      for (const d of res.dtcs) out.push(dtcLine(d));
      if (res.dtcs.some((d) => d.cm === 1 && d.raw !== "FF FF FF FF")) out.push(subAll(`<span class="small">CM = 1: the fault code uses one of the older SPN layouts, which the message does not say; the SPN is not shown rather than guessed, and neither are the FMI and occurrence count, whose places under CM = 1 no source read gives. NA = not available, not zero.</span>`));
    }
  }
  if (j.request !== undefined) {
    const rn = j.request === null ? null : requestNote(j.request);
    out.push(subAll(j.request === null ? "Request (PGN 59904) with fewer than 3 data bytes: no PGN to read."
      : rn ? `<strong>Request</strong> (PGN 59904): ${esc(rn)}.` : `<strong>Request</strong> (PGN 59904) for PGN ${pgnWords(j.request)}.`));
  }
  if (j.claim !== undefined) {
    const c = j.claim;
    out.push(subAll(c ? `<strong>Address claim</strong>, NAME 0x${c.hex}: identity number ${c.identity}, manufacturer code ${c.manufacturer}, ECU instance ${c.ecuInstance}, function instance ${c.functionInstance}, function ${c.func}, vehicle system ${c.vehicleSystem}, vehicle system instance ${c.vehicleSystemInstance}, industry group ${c.industryGroup}, arbitrary address capable ${c.arbitraryAddressCapable}. Raw numbers as sent.`
      : "Address claim with fewer than 8 data bytes: no NAME to read."));
  }
  if (j.tp) out.push(subAll(esc(j.tp) + "."));
  return out;
}

// ---------------------------------------------------------------- file entry

export function fileJ1939Facts(s: FileSummary): [string, string][] {
  const j = s.j1939;
  const out: [string, string][] = [];
  const tpEvents = s.events.find(([k]) => k === "j1939tp")?.[1] ?? 0;
  if (j.sessions || j.orphans) {
    out.push(["J1939 transport", `${nf(j.sessions)} session${j.sessions === 1 ? "" : "s"}${j.byStatus.length ? ` (${j.byStatus.map(([k, n]) => `${k} ${nf(n)}`).join(", ")})` : ""}; ` +
      `${nf(j.orphans)} TP.CM or TP.DT frame${j.orphans === 1 ? "" : "s"} in no session. Sessions are shown in the trace on channels read as J1939.` +
      (s.status === "budget" ? " Reading stopped at the memory budget: sessions still open then are not shown." : !j.ended && s.status === "reading" ? " Sessions still open are shown when reading ends." : "")]);
  }
  if (tpEvents) {
    out.push(["J1939 transport in the file", j.sessions
      ? `The file also holds its own reassembled transport messages (${nf(tpEvents)}, shown as events). The tool reassembles the raw frames itself (rows of type ${SESSION_TYPE}); the file's version is shown only for comparison, so nothing is counted twice.`
      : `${nf(tpEvents)} reassembled transport messages as the file gives them (shown as events). The file holds no raw transport frames for the tool to reassemble.`]);
  }
  if (j.claims.length) {
    const chans = [...new Set(j.claims.map((c) => c.ch))];
    out.push(["J1939 address claims", `${nf(j.claims.length)} source address${j.claims.length === 1 ? "" : "es"} on channel${chans.length > 1 ? "s" : ""} ${chans.join(", ")}; listed under Address claims below the trace (channels read as J1939).`]);
  }
  return out;
}

export function fileOrphansHtml(s: FileSummary): string {
  const j = s.j1939;
  if (!j.orphans) return "";
  return `<details><summary>J1939 transport frames in no session: ${nf(j.orphans)}</summary><div class="details-body">` +
    `<p class="small">TP.CM and TP.DT frames the tool could not place in a transport session, with the reason. They stay in the trace as frames.${j.orphans > j.orphanList.length ? ` The first ${nf(j.orphanList.length)} are listed.` : ""}</p>` +
    `<ul class="samples">${j.orphanList.map((o) => `<li>frame ${nf(o.index + 1)}, ${fmtSeconds(o.t)} s, channel ${o.ch}: ${esc(o.reason)}</li>`).join("")}</ul></div></details>`;
}

// ---------------------------------------------------------------- address claims

/**
 * The Address claims table: per file and channel read as J1939, each source address with the NAMEs it claimed over
 * time. Returns `any` (something to show), a short note for the summary line, and the HTML.
 */
export function renderClaims(files: { id: number; name: string; s: FileSummary }[], isJ: (fileId: number, ch: number) => boolean): { any: boolean; note: string; key: string; html: string } {
  let html = "";
  let sas = 0;
  const multi = files.length > 1;
  for (const f of files) {
    const tracks = f.s.j1939.claims.filter((c) => isJ(f.id, c.ch));
    const chans = [...new Set(tracks.map((c) => c.ch))];
    for (const ch of chans) {
      const list = tracks.filter((c) => c.ch === ch);
      sas += list.length;
      const rows = list.map((c) => c.segs.map((g, k) => {
        const n = g.name;
        const head = k === 0 ? `<th scope="rowgroup" rowspan="${c.segs.length}" class="mono">${addr(c.sa)}</th><td rowspan="${c.segs.length}" class="num">${c.segs.length - 1}</td>` : "";
        return `<tr>${head}<td class="mono">${n.hex}</td><td class="num">${fmtSeconds(g.first)}</td><td class="num">${fmtSeconds(g.last)}</td><td class="num">${nf(g.count)}</td>` +
          `<td class="num">${n.identity}</td><td class="num">${n.manufacturer}</td><td class="num">${n.ecuInstance}</td><td class="num">${n.functionInstance}</td><td class="num">${n.func}</td>` +
          `<td class="num">${n.vehicleSystem}</td><td class="num">${n.vehicleSystemInstance}</td><td class="num">${n.industryGroup}</td><td class="num">${n.arbitraryAddressCapable}</td></tr>`;
      }).join("")).join("");
      html += `<h3>${multi ? `${esc(f.name)}, ` : ""}channel ${ch}</h3><div class="twrap"><table class="ctable claims"><thead><tr>` +
        `<th scope="col">Source address</th><th scope="col">NAME changes</th><th scope="col">NAME (hex)</th><th scope="col">First seen (s)</th><th scope="col">Last seen (s)</th><th scope="col">Claims</th>` +
        `<th scope="col">Identity number</th><th scope="col">Manufacturer code</th><th scope="col">ECU instance</th><th scope="col">Function instance</th><th scope="col">Function</th>` +
        `<th scope="col">Vehicle system</th><th scope="col">Vehicle system instance</th><th scope="col">Industry group</th><th scope="col">Arbitrary address capable</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    }
    const j = f.s.j1939;
    if (tracks.length && (j.claimsDropped || j.shortClaims)) {
      html += `<p class="small">${j.claimsDropped ? `${nf(j.claimsDropped)} further NAME changes in ${esc(f.name)} are counted but not listed. ` : ""}${j.shortClaims ? `${nf(j.shortClaims)} address claim frames in ${esc(f.name)} have fewer than 8 data bytes and were not read.` : ""}</p>`;
    }
  }
  if (!html) return { any: false, note: "", key: "", html: "" };
  html = `<p class="small">Each source address with the NAME it claimed (PGN 0xEE00, 8 data bytes, least significant byte first), one row per stretch of time with the same NAME. Times are seconds from the file's own start. The fields are raw numbers as sent: the words for them (manufacturers, functions, industry groups) are in SAE tables, which this tool does not have.</p>` + html;
  return { any: true, note: `${nf(sas)} source address${sas === 1 ? "" : "es"}`, key: html, html };
}
