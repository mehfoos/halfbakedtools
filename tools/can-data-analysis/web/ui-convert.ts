// The Convert tab, in two parts (sub-tabs, each with a short summary on its tab): log files to another log format,
// and decoded signals to CSV or Excel. "Export…" on the Plots toolbar opens the second with the plotted signals
// chosen (the "can-export-plotted" event). The worker does the work (convert.ts, export.ts) and hands back a Blob;
// this file offers it as a download link with the report beside it. Browser only.
import type { FromWorker, SigExportSpec } from "./worker.ts";
import type { SigRef } from "./signals.ts";
import type { FormatId } from "./frames.ts";
import type { App } from "./ui-common.ts";
import { $, esc, nf, size } from "./ui-common.ts";
import { parseIdRules } from "./trace.ts";
import { renderPicker, onCatalogue, entryOf } from "./ui-signals.ts";
import type { SigEntry } from "./ui-signals.ts";
import { refKey } from "./signals.ts";
import type { RefMap, ConvertState, ConvertChannel } from "./config.ts";

export interface ConvertUi {
  onMessage(m: FromWorker): void;
  shown(): void;
  hidden(): void;
  dataChanged(): void;
  /** The time line was laid out anew: empties the time range, which names times on the old one. True if there was one. */
  clearTimes(): boolean;
  /** Everything set in the tab, for the configuration file (config.ts). */
  getState(map: RefMap): ConvertState;
  /** Puts saved settings back; files and signals not open now are passed to `report`. */
  setState(s: ConvertState, map: RefMap, report: (text: string) => void): void;
}

const EVENT_WORDS: Record<string, string> = { error: "error details", status: "controller states", stats: "statistics", marker: "markers", comment: "comments", j1939tp: "J1939 transport notes", other: "other records" };

/** A download link for a Blob; the previous link's address is given back to the browser. */
function downloadLink(box: HTMLElement, blob: Blob, name: string): HTMLAnchorElement {
  const old = box.querySelector<HTMLAnchorElement>("a[download]");
  if (old) URL.revokeObjectURL(old.href);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.className = "button primary";
  a.textContent = `Save ${name} (${size(blob.size)})`;
  return a;
}

export function initConvert(app: App, plotted: () => SigRef[], requestCatalogue: () => void): ConvertUi {
  let job = 0, cvJob = -1, exJob = -1;
  let visible = false, stale = true;
  /** The signals chosen for the export, in order. */
  const chosen: SigEntry[] = [];

  const offsets = () => { const o: Record<number, number> = {}; for (const f of app.logs()) o[f.id] = f.offset; return o; };
  const ready = () => app.logs().filter((f) => f.channels.length > 0);

  // ---------------------------------------------------------------- the two parts

  const parts = [{ tab: $("cvTabLog"), panel: $("cvLog") }, { tab: $("cvTabSig"), panel: $("cvSig") }];
  function showPart(k: number, focus = false): void {
    parts.forEach((p, j) => {
      p.tab.setAttribute("aria-selected", String(j === k));
      p.tab.tabIndex = j === k ? 0 : -1;
      p.panel.hidden = j !== k;
    });
    if (focus) parts[k].tab.focus();
  }
  parts.forEach((p, k) => {
    p.tab.addEventListener("click", () => showPart(k));
    p.tab.addEventListener("keydown", (ev) => {
      const to = ev.key === "ArrowRight" || ev.key === "ArrowLeft" ? 1 - k : ev.key === "Home" ? 0 : ev.key === "End" ? 1 : -1;
      if (to >= 0) { ev.preventDefault(); showPart(to, true); }
    });
  });
  /** The short summary on each part's tab: what would be written now. */
  function summaries(): void {
    const files = ready().length, on = chosenFiles().length;
    const f = OUT_FORMATS.find(([k]) => k === fmt.value);
    $("cvLogSum").textContent = files ? `${nf(on)} of ${nf(files)} ${files === 1 ? "file" : "files"}, ${f ? f[1] : fmt.value}` : "no file with frames";
    $("cvSigSum").textContent = `${nf(chosen.length)} ${chosen.length === 1 ? "signal" : "signals"} chosen`;
  }

  // ---------------------------------------------------------------- log conversion

  const fmt = $("cvFormat") as HTMLSelectElement;
  // The same names and extensions as writers.ts WRITERS (not imported here, so the writers stay in the worker only).
const OUT_FORMATS: [FormatId, string, string][] = [["asc", "Vector ASC", ".asc"], ["trc", "PEAK TRC 2.1", ".trc"], ["blf", "Vector BLF", ".blf"], ["candump", "candump log", ".log"]];
fmt.innerHTML = OUT_FORMATS.map(([k, label, ext]) => `<option value="${k}">${esc(label)} (${ext})</option>`).join("");
  const syncFmt = () => { $("cvCompressWrap").hidden = fmt.value !== "blf"; $("cvNsWrap").hidden = fmt.value !== "candump"; summaries(); };
  fmt.addEventListener("change", syncFmt);
  syncFmt();

  function renderFiles(): void {
    const box = $("cvFiles");
    const list = ready();
    const key = list.map((f) => `${f.id}:${f.channels.join(".")}`).join(",");
    if (box.dataset.key === key) return;
    const was = new Set([...box.querySelectorAll<HTMLInputElement>("input[data-file]")].filter((i) => !i.checked).map((i) => i.dataset.file));
    box.dataset.key = key;
    box.innerHTML = list.length ? list.map((f) => `<label><input type="checkbox" data-file="${f.id}"${was.has(String(f.id)) ? "" : " checked"} /> ${esc(f.name)}</label>`).join("") : `<span class="muted">No file with frames is open.</span>`;
    box.querySelectorAll("input").forEach((i) => i.addEventListener("change", renderChans));
    renderChans();
  }
  function chosenFiles(): number[] {
    return [...$("cvFiles").querySelectorAll<HTMLInputElement>("input[data-file]")].filter((i) => i.checked).map((i) => Number(i.dataset.file));
  }
  /** One row per channel of the chosen files: write it or not, and the channel number it is written as. */
  function renderChans(): void {
    const box = $("cvChans");
    const ids = new Set(chosenFiles());
    const old = new Map([...box.querySelectorAll<HTMLElement>("[data-ck]")].map((el) => [el.dataset.ck!, { on: (el.querySelector("input[type=checkbox]") as HTMLInputElement).checked, to: (el.querySelector("input[type=number]") as HTMLInputElement).value }]));
    const rows = ready().filter((f) => ids.has(f.id)).flatMap((f) => f.channels.map((c) => {
      const ck = `${f.id}:${c}`, o = old.get(ck), what = `${esc(f.name)} channel ${c}`;
      return `<tr data-ck="${ck}"><td><input type="checkbox"${!o || o.on ? " checked" : ""} aria-label="Write ${what}" /></td><td class="fname">${esc(f.name)}</td><td class="num">${c}</td><td><input type="number" min="0" step="1" value="${esc(o?.to ?? String(c))}" aria-label="Output channel for ${what}" /></td></tr>`;
    }));
    box.innerHTML = `<thead><tr><th scope="col">Write</th><th scope="col">File</th><th scope="col">Channel</th><th scope="col">Written as</th></tr></thead><tbody>${rows.join("") || `<tr><td colspan="4" class="muted">None: choose a file with frames.</td></tr>`}</tbody>`;
    summaries();
  }

  function convertSpec(): { fileIds: number[]; spec: import("./convert.ts").ConvertSpec } | string {
    const fileIds = chosenFiles();
    if (!fileIds.length) return "Choose at least one file.";
    const ids = ($("cvIds") as HTMLInputElement).value;
    const p = parseIdRules(ids);
    if (p.errors.length) return `Identifiers: ${p.errors.join("; ")}`;
    const num = (id: string) => { const v = ($(id) as HTMLInputElement).value.trim(); return v === "" ? null : Number(v); };
    const from = num("cvFrom"), to = num("cvTo");
    if ((from !== null && !Number.isFinite(from)) || (to !== null && !Number.isFinite(to))) return "The time range must be numbers of seconds.";
    if (from !== null && to !== null && to < from) return "The time range ends before it starts.";
    const channels: string[] = [];
    const channelMap: Record<string, number> = {};
    for (const el of $("cvChans").querySelectorAll<HTMLElement>("[data-ck]")) {
      const ck = el.dataset.ck!;
      if ((el.querySelector("input[type=checkbox]") as HTMLInputElement).checked) channels.push(ck);
      const to = Number((el.querySelector("input[type=number]") as HTMLInputElement).value);
      if (!Number.isInteger(to) || to < 0) return `The output channel for ${ck.split(":")[1]} must be a whole number, 0 or more.`;
      channelMap[ck] = to;
    }
    if (!channels.length) return "Choose at least one channel.";
    return {
      fileIds,
      spec: {
        format: fmt.value as FormatId, channels, channelMap, from, to, ids,
        idMode: (document.querySelector('input[name="cvIdMode"]:checked') as HTMLInputElement).value as "include" | "exclude",
        compress: ($("cvCompress") as HTMLInputElement).checked,
        candumpNs: ($("cvNs") as HTMLInputElement).checked,
      },
    };
  }

  $("cvRun").addEventListener("click", () => {
    $("cvErr").textContent = "";
    const s = convertSpec();
    if (typeof s === "string") { $("cvErr").textContent = s; return; }
    cvJob = ++job;
    $("cvResult").innerHTML = `<p>Converting…</p>`;
    ($("cvRun") as HTMLButtonElement).disabled = true;
    $("cvCancel").hidden = false;
    const pr = $("cvProg") as HTMLProgressElement;
    pr.hidden = false; pr.value = 0;
    app.send({ type: "convert", job: cvJob, fileIds: s.fileIds, spec: s.spec, offsets: offsets() });
  });
  $("cvCancel").addEventListener("click", () => { if (cvJob >= 0) app.send({ type: "cancelJob", job: cvJob }); });

  function convertDone(m: Extract<FromWorker, { type: "converted" }>): void {
    ($("cvRun") as HTMLButtonElement).disabled = false;
    $("cvCancel").hidden = true;
    ($("cvProg") as HTMLProgressElement).hidden = true;
    cvJob = -1;
    const box = $("cvResult");
    if (!m.result) { box.innerHTML = `<p class="err">The conversion failed: ${esc(m.error ?? "no reason given")}</p>`; return; }
    const r = m.result, rep = r.report;
    const reasons = (o: Record<string, number>) => Object.entries(o).map(([k, n]) => `<li>${nf(n)}: ${esc(k)}</li>`).join("");
    const nw = Object.values(rep.notWritten).reduce((a, b) => a + b, 0);
    const ch = Object.values(rep.changed).reduce((a, b) => a + b, 0);
    const ev = Object.entries(r.events);
    const evTotal = ev.reduce((a, [, n]) => a + n, 0);
    box.innerHTML = `
      ${m.error ? `<p class="err">${esc(m.error)}</p>` : ""}
      <p><strong>${esc(r.format)}</strong>: ${nf(r.chosen)} frames passed the filters; <strong>${nf(rep.written)} written</strong>${nw ? `, ${nf(nw)} left out` : ""}${ch ? `, ${nf(ch)} written with a change` : ""}.</p>
      ${nw ? `<p>Left out, by reason:</p><ul>${reasons(rep.notWritten)}</ul>` : ""}
      ${ch ? `<p>Written with a change, by reason:</p><ul>${reasons(rep.changed)}</ul>` : ""}
      ${rep.notes.length ? `<p>About the file as a whole:</p><ul>${rep.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}
      <p>Not written because they are not frames: ${evTotal ? ev.map(([k, n]) => `${nf(n)} ${esc(EVENT_WORDS[k] ?? k)}`).join(", ") : "no events in the chosen range"}; ${nf(r.sessions)} J1939 transport ${r.sessions === 1 ? "session" : "sessions"} (their TP.CM and TP.DT frames are written as frames).</p>
      <p>Time zero of the output: ${esc(r.zero)}.</p>`;
    if (m.blob) {
      const p = document.createElement("p");
      p.appendChild(downloadLink(box, m.blob, m.name));
      box.prepend(p);
    }
  }

  // ---------------------------------------------------------------- signal export

  const exSearch = $("exSearch") as HTMLInputElement;
  function renderExList(): void {
    const on = new Set(chosen.map((e) => e.rk));
    $("exNote").textContent = renderPicker($("exList"), exSearch.value, (e) => { if (!on.has(e.rk)) { chosen.push(e); renderChosen(); renderExList(); } }, (rk) => on.has(rk));
  }
  exSearch.addEventListener("input", renderExList);
  onCatalogue(() => {
    // Keep the chosen signals the catalogue still has (by their key).
    for (let k = chosen.length - 1; k >= 0; k--) { const e = entryOf(chosen[k].rk); if (e) chosen[k] = e; else chosen.splice(k, 1); }
    renderChosen();
    renderExList();
    renderFiles();
  });
  function renderChosen(): void {
    summaries();
    const ul = $("exChosen");
    ul.innerHTML = chosen.length ? chosen.map((e, k) => `<li>${esc(e.label)}${e.sig.unit ? ` (${esc(e.sig.unit)})` : ""} <button type="button" data-k="${k}" aria-label="Remove ${esc(e.label)}">Remove</button></li>`).join("") : `<li class="muted">None yet: pick signals from the list.</li>`;
    ul.querySelectorAll<HTMLButtonElement>("button").forEach((b) => b.addEventListener("click", () => { chosen.splice(Number(b.dataset.k), 1); renderChosen(); renderExList(); }));
  }
  /** Adds the plotted signals the catalogue has (not twice); gives how many were added and how many it lacks. */
  function addPlotted(): { added: number; missing: number } {
    let added = 0, missing = 0;
    for (const r of plotted()) {
      const e = entryOf(refKey(r));
      if (!e) { missing++; continue; }
      if (!chosen.some((c) => c.rk === e.rk)) { chosen.push(e); added++; }
    }
    renderChosen(); renderExList();
    return { added, missing };
  }
  $("exFromPlots").addEventListener("click", () => {
    const r = addPlotted();
    $("exStatus").textContent = `${nf(r.added)} added${r.missing ? `; ${nf(r.missing)} not decodable from the open files now` : ""}.`;
  });
  // "Export…" on the Plots toolbar: open Convert on the signal export, with exactly the plotted signals chosen.
  document.addEventListener("can-export-plotted", () => {
    ($("tab-conv") as HTMLButtonElement).click();
    showPart(1);
    chosen.length = 0;
    const r = addPlotted();
    $("exStatus").textContent = `The ${nf(r.added)} plotted ${r.added === 1 ? "signal is" : "signals are"} chosen${r.missing ? `; ${nf(r.missing)} not decodable from the open files now` : ""}.`;
    const go = $("exRun");
    $("convPanel").querySelector(".cvtabs")?.scrollIntoView({ block: "start" });
    go.focus({ preventScroll: true });
  });
  $("exClear").addEventListener("click", () => { chosen.length = 0; $("exStatus").textContent = ""; renderChosen(); renderExList(); });
  const radio = (name: string) => (document.querySelector(`input[name="${name}"]:checked`) as HTMLInputElement).value;
  document.querySelectorAll<HTMLInputElement>('input[name="exLayout"]').forEach((r) => r.addEventListener("change", () => {
    document.querySelectorAll<HTMLElement>(".exCommon").forEach((el) => { el.hidden = radio("exLayout") !== "common"; });
  }));

  function exportSpec(): SigExportSpec | string {
    if (!chosen.length) return "Choose at least one signal.";
    const age = ($("exAge") as HTMLInputElement).value.trim();
    const maxAgeS = age === "" ? null : Number(age);
    if (maxAgeS !== null && !(maxAgeS >= 0)) return "The maximum age must be a number of seconds, 0 or more.";
    const stepS = Number(($("exStep") as HTMLInputElement).value);
    const base = radio("exBase") === "step" ? { kind: "step" as const, stepS } : { kind: "updates" as const };
    if (radio("exLayout") === "common" && base.kind === "step" && !(stepS > 0)) return "The time step must be a number of seconds above zero.";
    return {
      format: radio("exFmt") as "csv" | "xlsx", layout: radio("exLayout") as "own" | "common", base,
      fill: ($("exFill") as HTMLSelectElement).value as SigExportSpec["fill"], maxAgeS, time: radio("exTime") as "seconds" | "datetime",
      tooManyRows: radio("exMany") as "split" | "stop", textColumns: ($("exText") as HTMLInputElement).checked,
    };
  }
  function startExport(type: "exportPlan" | "export"): void {
    $("exErr").textContent = "";
    const s = exportSpec();
    if (typeof s === "string") { $("exErr").textContent = s; return; }
    exJob = ++job;
    $("exResult").innerHTML = `<p>${type === "export" ? "Exporting…" : "Counting rows…"}</p>`;
    ($("exRun") as HTMLButtonElement).disabled = true;
    ($("exCheck") as HTMLButtonElement).disabled = true;
    $("exCancel").hidden = type !== "export";
    const refs = chosen.map((e) => e.ref);
    if (type === "export") app.send({ type, job: exJob, refs, spec: s, offsets: offsets(), exportedAt: new Date().toString() });
    else app.send({ type, job: exJob, refs, spec: s, offsets: offsets() });
  }
  $("exCheck").addEventListener("click", () => startExport("exportPlan"));
  $("exRun").addEventListener("click", () => startExport("export"));
  $("exCancel").addEventListener("click", () => { if (exJob >= 0) app.send({ type: "cancelJob", job: exJob }); });

  function planHtml(plan: NonNullable<Extract<FromWorker, { type: "exportPlan" }>["plan"]>, skipped: string[]): string {
    return `<table class="data small"><caption>Size check: ${nf(plan.totalRows)} data rows in all</caption><thead><tr><th scope="col">Table</th><th scope="col">Rows</th><th scope="col">Columns (time included)</th></tr></thead><tbody>${plan.tables.map((t) => `<tr><td>${esc(t.name)}</td><td>${nf(t.rows)}</td><td>${nf(t.columns)}</td></tr>`).join("")}</tbody></table>
      ${plan.sheets.length ? `<p>Excel sheets after the About sheet: ${plan.sheets.map((p) => esc(p.sheet)).join(", ")}.</p>` : ""}
      ${plan.problems.length ? `<p class="err">${plan.problems.map(esc).join(" ")}</p>` : ""}
      ${plan.warnings.length ? `<ul>${plan.warnings.map((w) => `<li>${esc(w)}</li>`).join("")}</ul>` : ""}
      ${skipped.length ? `<p>Left out (no samples or not decodable):</p><ul>${skipped.map((w) => `<li>${esc(w)}</li>`).join("")}</ul>` : ""}`;
  }
  function exportDone(): void {
    ($("exRun") as HTMLButtonElement).disabled = false;
    ($("exCheck") as HTMLButtonElement).disabled = false;
    $("exCancel").hidden = true;
    exJob = -1;
  }

  function refresh(): void {
    stale = false;
    renderFiles();
    requestCatalogue();
  }

  // ---------------------------------------------------------------- configuration file

  const setRadio = (name: string, value: string) => { const r = document.querySelector<HTMLInputElement>(`input[name="${name}"][value="${value}"]`); if (r) r.checked = true; };
  const val = (id: string) => ($(id) as HTMLInputElement).value;
  const setVal = (id: string, v: string) => { ($(id) as HTMLInputElement).value = v; };
  const ticked = (id: string) => ($(id) as HTMLInputElement).checked;
  const tick = (id: string, on: boolean) => { ($(id) as HTMLInputElement).checked = on; };

  function getState(map: RefMap): ConvertState {
    const channels: ConvertChannel[] = [];
    for (const el of $("cvChans").querySelectorAll<HTMLElement>("[data-ck]")) {
      const [fid, ch] = el.dataset.ck!.split(":").map(Number);
      const file = map.fileOut(fid);
      if (file === null) continue;
      channels.push({ file, ch, write: (el.querySelector("input[type=checkbox]") as HTMLInputElement).checked, as: (el.querySelector("input[type=number]") as HTMLInputElement).value });
    }
    return {
      part: parts[1].panel.hidden ? "log" : "signals",
      log: {
        skipFiles: [...$("cvFiles").querySelectorAll<HTMLInputElement>("input[data-file]")].filter((i) => !i.checked).map((i) => map.fileOut(Number(i.dataset.file))).filter((k): k is number => k !== null),
        format: fmt.value as ConvertState["log"]["format"], compress: ticked("cvCompress"), ns: ticked("cvNs"),
        from: val("cvFrom"), to: val("cvTo"), ids: val("cvIds"), idMode: radio("cvIdMode") === "exclude" ? "exclude" : "include", channels,
      },
      signals: {
        chosen: chosen.map((e) => map.refOut(e.ref)).filter((r): r is NonNullable<typeof r> => r !== null),
        search: exSearch.value, format: radio("exFmt") as "csv" | "xlsx", layout: radio("exLayout") as "own" | "common", base: radio("exBase") as "updates" | "step",
        step: val("exStep"), fill: ($("exFill") as HTMLSelectElement).value as ConvertState["signals"]["fill"], age: val("exAge"),
        time: radio("exTime") as "seconds" | "datetime", many: radio("exMany") as "split" | "stop", text: ticked("exText"),
      },
    };
  }

  function setState(s: ConvertState, map: RefMap, report: (text: string) => void): void {
    showPart(s.part === "signals" ? 1 : 0);
    const l = s.log;
    fmt.value = l.format;
    tick("cvCompress", l.compress);
    tick("cvNs", l.ns);
    setVal("cvFrom", l.from); setVal("cvTo", l.to); setVal("cvIds", l.ids);
    setRadio("cvIdMode", l.idMode);
    delete $("cvFiles").dataset.key;
    renderFiles();
    const skip = new Set(l.skipFiles.map((k) => map.fileIn(k)));
    for (const i of $("cvFiles").querySelectorAll<HTMLInputElement>("input[data-file]")) i.checked = !skip.has(Number(i.dataset.file));
    renderChans();
    const want = new Map<string, ConvertChannel>();
    for (const c of l.channels) {
      const fid = map.fileIn(c.file);
      if (fid === null) { report(`Convert: channel ${c.ch} of ${map.name(c.file)} is not open; its settings were left out.`); continue; }
      want.set(`${fid}:${c.ch}`, c);
    }
    for (const el of $("cvChans").querySelectorAll<HTMLElement>("[data-ck]")) {
      const c = want.get(el.dataset.ck!);
      if (!c) continue;
      (el.querySelector("input[type=checkbox]") as HTMLInputElement).checked = c.write;
      (el.querySelector("input[type=number]") as HTMLInputElement).value = c.as;
      want.delete(el.dataset.ck!);
    }
    for (const c of want.values()) report(`Convert: channel ${c.ch} of ${map.name(c.file)} is not among the channels of the chosen files; its settings were left out.`);
    syncFmt();
    const g = s.signals;
    chosen.length = 0;
    for (const r of g.chosen) {
      const ref = map.refIn(r);
      const e = ref ? entryOf(refKey(ref)) : undefined;
      if (e) { if (!chosen.some((c) => c.rk === e.rk)) chosen.push(e); }
      else report(`Convert, signal export: ${map.words(r)} is not among the signals of the open files and databases, and was left out.`);
    }
    exSearch.value = g.search;
    setRadio("exFmt", g.format); setRadio("exLayout", g.layout); setRadio("exBase", g.base);
    setVal("exStep", g.step); ($("exFill") as HTMLSelectElement).value = g.fill; setVal("exAge", g.age);
    setRadio("exTime", g.time); setRadio("exMany", g.many); tick("exText", g.text);
    document.querySelectorAll<HTMLElement>(".exCommon").forEach((el) => { el.hidden = g.layout !== "common"; });
    renderChosen();
    renderExList();
  }

  renderChosen();
  return {
    getState,
    setState,
    clearTimes() {
      const had = val("cvFrom") !== "" || val("cvTo") !== "";
      if (had) { setVal("cvFrom", ""); setVal("cvTo", ""); $("cvTo").dispatchEvent(new Event("change", { bubbles: true })); }
      return had;
    },
    onMessage(m) {
      if (m.type === "progress") {
        if (m.job === cvJob) { const pr = $("cvProg") as HTMLProgressElement; pr.max = Math.max(1, m.total); pr.value = m.done; }
        if (m.job === exJob) $("exResult").innerHTML = `<p>Writing ${nf(m.total)} rows…</p>`;
      } else if (m.type === "converted" && m.job === cvJob) convertDone(m);
      else if (m.type === "exportPlan" && m.job === exJob) {
        exportDone();
        $("exResult").innerHTML = m.error ? `<p class="err">${esc(m.error)}</p>` : m.plan ? planHtml(m.plan, m.skipped) : "";
      } else if (m.type === "exported" && m.job === exJob) {
        exportDone();
        const box = $("exResult");
        box.innerHTML = (m.error ? `<p class="err">${esc(m.error)}</p>` : "") + (m.plan ? planHtml(m.plan, m.skipped) : "");
        if (m.blob) {
          const p = document.createElement("p");
          p.appendChild(downloadLink(box, m.blob, m.name));
          p.append(" The export holds a record of what was done: source files with their SHA-256, databases, the fill method of each column and the tool version (about.csv, or the About sheet).");
          box.prepend(p);
        }
      }
    },
    shown() { visible = true; if (stale) refresh(); renderExList(); },
    hidden() { visible = false; },
    dataChanged() { stale = true; renderFiles(); if (visible) refresh(); },
  };
}
