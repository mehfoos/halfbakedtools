// The Databases panel (DBC files and the visitor's J1939 Digital Annex), the Channels table (which databases apply to
// each channel, and how frames are matched to them) and the clash dialog. Databases are read and checked in the
// worker; this file only shows what it reports and sends the visitor's choices.
import { $, esc, nf, size } from "./ui-common.ts";
import { toast } from "./toast.ts";
import type { App } from "./ui-common.ts";
import type { DbSummary, GroupReport, FromWorker } from "./worker.ts";
import { fmtId } from "./trace.ts";
import { MATCH_MODES, MODE_WORD } from "./dbset.ts";
import type { MatchMode } from "./dbset.ts";
import { icon } from "./icons.ts";

const isAnnexName = (name: string) => /\.xlsx?$/i.test(name);
const pgnText = (p: number) => `${p} (0x${p.toString(16).toUpperCase().padStart(4, "0")})`;
const hex2 = (b: number) => (b < 16 ? "0" : "") + b.toString(16).toUpperCase();

const PROBLEMS_SHOWN = 300;

export interface DbPanel {
  onDb(s: DbSummary): void;
  onDbRemoved(dbId: number): void;
  onDbSet(groups: GroupReport[], unresolved: number): void;
  addFiles(files: File[]): void;
  addBytes(name: string, bytes: Uint8Array, encoding: string): number;
  /** The list of channels may have changed (files read, opened or removed). */
  channelsChanged(): void;
  openDialog(): void;
  /** Counts for the Setup tab's status line: databases, being read, failed, with lines not used, clashes to choose. */
  facts(): { databases: number; dbsReading: number; dbsFailed: number; dbsUnread: number; clashes: number };
  /** The worker wrote a database as DBC ("Save as DBC"). */
  onDbcWritten(m: Extract<FromWorker, { type: "dbcWritten" }>): void;
}

export function initDbPanel(app: App, db: Map<number, { s: DbSummary; bytes: Uint8Array; el: HTMLLIElement }>): DbPanel {
  let nextDbId = 1;
  let saveJob = 0;
  let groups: GroupReport[] = [];
  let unresolved = 0;
  let sums = { databases: 0, dbsReading: 0, dbsFailed: 0, dbsUnread: 0, clashes: 0 };
  const dlg = $("clashDlg") as HTMLDialogElement;

  function addBytes(name: string, bytes: Uint8Array, encoding: string): number {
    const dbId = nextDbId++;
    const annex = isAnnexName(name);
    const el = document.createElement("li");
    el.className = `file db${annex ? " annex" : ""}`;
    el.innerHTML = `
      <div class="fhead"><button type="button" class="ftoggle" aria-expanded="true" aria-controls="dbody-${dbId}" data-tip="Show or hide this database's details"><span class="tri" aria-hidden="true">${icon("chevron")}</span><span class="fname"></span></button><span class="muted small fsize"></span><span class="small fbrief"></span><span class="grow"></span>
        <button type="button" class="ibtn dremove" data-tip="Remove this database">${icon("close")}</button></div>
      <div class="fbody" id="dbody-${dbId}">
      ${annex ? `<p class="small muted">Your J1939 Digital Annex: read here only, never put in a configuration file.</p>` : `<div class="frow"><label>Text encoding <select class="denc"><option value="windows-1252">Windows-1252 (usual for DBC files)</option><option value="utf-8">UTF-8</option></select></label></div>`}
      <p class="status"></p>
      <dl class="facts"></dl>
      <div class="dannex"></div>
      <div class="dprob"></div>
      <div class="dsave">
        ${annex ? `<h4 class="dsaveh">Convert this Digital Annex to a DBC</h4>
        <p class="small">Writes the PGNs and SPNs this tool decodes from your sheet as a DBC file, made here in the page and saved only to your computer. <strong>The DBC file holds content from your own copy of the SAE J1939 Digital Annex, so it is covered by your SAE licence terms</strong>, like the spreadsheet itself. Rows the tool does not decode are not in it: the report counts them by reason, and the list "Not decodable from this sheet" above names them with the reason (an SPN listed twice with the same cells is in the file once).</p>` : ""}
        <div class="frow"><button type="button" class="dsavebtn tb" disabled>${icon("download")}<span>Save as DBC</span></button>
          <label class="small">Encoding of the saved file <select class="dsaveenc"><option value="windows-1252">Windows-1252 (as cantools writes DBC files)</option><option value="utf-8">UTF-8 (then open it as UTF-8: the file does not say so itself)</option></select></label></div>
        <div class="dsaveout" aria-live="polite"></div>
      </div>
      </div>`;
    const q = (sel: string) => el.querySelector(sel) as HTMLElement;
    q(".fname").textContent = name;
    q(".fsize").textContent = size(bytes.length);
    q(".fbrief").textContent = "reading";
    q(".dremove").setAttribute("aria-label", `Remove ${name}`);
    if (!annex) {
      (q(".denc") as HTMLSelectElement).value = encoding;
      q(".denc").addEventListener("change", (e) => app.send({ type: "dbEncoding", dbId, encoding: (e.target as HTMLSelectElement).value }));
    }
    q(".dsavebtn").addEventListener("click", () => {
      const b = q(".dsavebtn") as HTMLButtonElement;
      b.disabled = true;
      q(".dsaveout").innerHTML = `<p class="small">Writing…</p>`;
      app.send({ type: "dbcWrite", job: ++saveJob, dbId, encoding: (q(".dsaveenc") as HTMLSelectElement).value as "windows-1252" | "utf-8" });
    });
    q(".dremove").addEventListener("click", () => {
      const was = db.get(dbId), utf8 = app.dbcUtf8(dbId), folded = app.folded("db", dbId);
      if (was) toast(`${name} removed.`, [["Undo", () => { const id = addBytes(name, bytes, was.s.encoding); app.setDbcUtf8(id, utf8); app.setFolded("db", id, folded); }]]);
      app.send({ type: "dbRemove", dbId }); db.delete(dbId); el.remove(); refreshSummary(); renderChannels(); });
    $("dbList").append(el);
    // The page keeps a DBC file's bytes for "include the database text"; an Annex is never included, so not kept.
    db.set(dbId, { s: { dbId, name, size: bytes.length, key: "", sha256: "", encoding, status: "reading", message: "", messages: 0, signals: 0, nodes: 0, problems: [], kind: annex ? "annex" : "dbc" }, bytes: annex ? new Uint8Array(0) : bytes, el });
    app.send({ type: "dbAdd", dbId, name, bytes: bytes.slice(), encoding });
    refreshSummary();
    return dbId;
  }

  function addFiles(files: File[]): void {
    for (const f of files) f.arrayBuffer().then((buf) => addBytes(f.name, new Uint8Array(buf), "windows-1252"))
      .catch((e) => { $("dbStatus").textContent = `${f.name} could not be read: ${(e as Error).message}`; });
  }

  function onDb(s: DbSummary): void {
    const d = db.get(s.dbId);
    if (!d) return;
    d.s = s;
    const q = (sel: string) => d.el.querySelector(sel) as HTMLElement;
    // The same file (same name and content) twice: the second copy adds nothing and is taken away again.
    if (s.key && [...db.values()].some((o) => o !== d && o.s.key === s.key)) {
      app.send({ type: "dbRemove", dbId: s.dbId });
      db.delete(s.dbId);
      d.el.remove();
      $("dbStatus").textContent = `${s.name} is already open (same name and SHA-256), so it was not added again.`;
      refreshSummary();
      return;
    }
    const st = q(".status");
    st.textContent = s.status === "reading" ? "Reading…" : s.message;
    st.className = `status${s.status === "error" ? " notice bad" : ""}`;
    const facts: [string, string][] = [];
    const a = s.annex;
    if (s.status === "done" && a) {
      facts.push(["Sheet", `"${a.sheet}", header on row ${nf(a.headerRow)}`], ["PGNs", `${nf(a.pgns)} (${nf(a.pgnsWithSignals)} with at least one SPN that can be decoded)`],
        ["SPNs that can be decoded", nf(a.spns)], ["Not decodable from this sheet", nf(a.notDecodable.length)]);
    } else if (s.status === "done") {
      facts.push(["Messages", nf(s.messages)], ["Signals", nf(s.signals)], ["Nodes", nf(s.nodes)]);
    }
    if (s.sha256) facts.push(["SHA-256", s.sha256]);
    q(".facts").innerHTML = facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd${k === "SHA-256" ? ' class="mono small"' : ""}>${esc(v)}</dd>`).join("");
    const abox = q(".dannex");
    if (a && s.status === "done") {
      const openCols = abox.querySelector("details.acols")?.hasAttribute("open") ?? false;
      const openNd = abox.querySelector("details.and")?.hasAttribute("open") ?? false;
      const nd = a.notDecodable.slice(0, PROBLEMS_SHOWN);
      abox.innerHTML = `<details class="acols"${openCols ? " open" : ""}><summary>Columns matched: ${nf(a.columns.filter(([, h]) => h).length)} of ${nf(a.columns.length)}</summary><div class="details-body">
        <p class="small">Column names differ between revisions of the Digital Annex, so they are found by name. A field with no column is not read.</p>
        <table class="ptable"><thead><tr><th>Used for</th><th>Column found in the sheet</th></tr></thead><tbody>${a.columns.map(([what, h]) => `<tr><td>${esc(what)}</td><td>${h ? esc(h) : `<span class="muted">none</span>`}</td></tr>`).join("")}</tbody></table></div></details>` +
        (a.notDecodable.length ? `<details class="and"${openNd ? " open" : ""}><summary>Not decodable from this sheet: ${nf(a.notDecodable.length)}</summary><div class="details-body">
        <p class="small">Each of these is listed rather than guessed: the sheet does not give its place, length or scaling in a form the tool reads exactly.${a.notDecodable.length > nd.length ? ` The first ${nf(nd.length)} are listed.` : ""}</p>
        <table class="ptable"><thead><tr><th>Row</th><th>PGN</th><th>SPN</th><th>Reason</th></tr></thead><tbody>${nd.map((x) => `<tr><td class="num">${x.row ? nf(x.row) : "NA"}</td><td class="num">${x.pgn === null ? "NA" : x.pgn}</td><td class="num">${x.spn === null ? "NA" : x.spn}</td><td>${esc(x.reason)}</td></tr>`).join("")}</tbody></table></div></details>` : "");
    } else abox.innerHTML = "";
    const box = q(".dprob");
    const open = box.querySelector("details")?.open ?? false;
    if (s.status !== "done" || a) box.innerHTML = "";
    else if (!s.problems.length) box.innerHTML = `<p class="small">Lines the reader could not use: none</p>`;
    else {
      const shown = s.problems.slice(0, PROBLEMS_SHOWN);
      box.innerHTML = `<details${open ? " open" : ""}><summary>Lines the reader could not use or that refer to something missing: ${nf(s.problems.length)}</summary><div class="details-body">${
        s.problems.length > shown.length ? `<p class="small">The first ${nf(shown.length)} are listed.</p>` : ""}<table class="ptable"><thead><tr><th>Line</th><th>Kind</th><th>Text</th></tr></thead><tbody>${
        shown.map((p) => `<tr><td class="num">${p.line ? nf(p.line) : "NA"}</td><td>${esc(p.kind)}</td><td><code>${esc(p.text)}</code></td></tr>`).join("")}</tbody></table></div></details>`;
    }
    const warn = s.status === "error" || (!s.annex && s.problems.length > 0);
    q(".fbrief").innerHTML = warn ? `<span class="warnmark">${icon("warn")}<span class="sr-only">Needs attention: </span></span>${esc(dbBrief(s))}` : esc(dbBrief(s));
    (q(".dsavebtn") as HTMLButtonElement).disabled = s.status !== "done";
    refreshSummary();
    renderChannels();
  }

  /** One line for a database's collapsed entry. */
  function dbBrief(s: DbSummary): string {
    if (s.status === "reading") return "reading";
    if (s.status === "error") return "could not be read";
    if (s.annex) return `J1939 Digital Annex, ${nf(s.annex.pgns)} PGNs, ${nf(s.annex.spns)} SPNs that can be decoded, ${nf(s.annex.notDecodable.length)} not decodable`;
    return `DBC, ${nf(s.messages)} messages, ${nf(s.signals)} signals${s.problems.length ? `, ${nf(s.problems.length)} lines not used` : ""}`;
  }

  function onDbRemoved(dbId: number): void {
    const d = db.get(dbId);
    if (d) { d.el.remove(); db.delete(dbId); }
    refreshSummary();
    renderChannels();
  }

  function refreshSummary(): void {
    const ready = [...db.values()].filter((d) => d.s.status === "done");
    const identical = groups.reduce((n, g) => n + g.identical.length, 0);
    const names = groups.reduce((n, g) => n + g.names.length, 0);
    const different = groups.reduce((n, g) => n + g.different.length, 0);
    const line = $("clashLine");
    line.hidden = ready.length < 2 && !different && !names;
    const btn = $("clashBtn");
    btn.textContent = unresolved ? `Clashes: ${nf(unresolved)} to choose` : different || identical || names ? "Clashes: none to choose" : "No clashes";
    btn.classList.toggle("bad", unresolved > 0);
    $("clashNote").textContent = [
      different ? `${nf(different)} identifiers defined differently` : "",
      identical ? `${nf(identical)} defined the same way in more than one database` : "",
      names ? `${nf(names)} message names used for more than one identifier` : "",
    ].filter(Boolean).join("; ");
    const all = db.size, failed = [...db.values()].filter((d) => d.s.status === "error").length, reading = all - ready.length - failed;
    // Anything that needs attention (a database not read, lines not used, clashes to choose) has a warning mark, so the
    // section can be collapsed without hiding it.
    const unread = [...db.values()].filter((d) => d.s.status === "done" && !d.s.annex && d.s.problems.length > 0).length;
    const warn = [failed ? `${nf(failed)} could not be read` : "", unread ? `${nf(unread)} with lines not used` : "",
      unresolved ? `${nf(unresolved)} clash${unresolved > 1 ? "es" : ""} to choose` : ""].filter(Boolean).join(", ");
    $("dbPanelNote").innerHTML = all ? esc([`${nf(all)} database${all > 1 ? "s" : ""}`, reading ? `${nf(reading)} being read` : ""].filter(Boolean).join(", "))
      + (warn ? `, <span class="warnmark">${icon("warn")}${esc(warn)}</span>` : "") : "";
    $("dbListBar").hidden = all < 2;
    sums = { databases: all, dbsReading: reading, dbsFailed: failed, dbsUnread: unread, clashes: unresolved };
    app.setupChanged();
  }

  // ---------------------------------------------------------------- channels

  function renderChannels(): void {
    const logs = app.logs();
    const dbs = [...db.values()].filter((d) => d.s.key);
    const body = $("chanBody");
    const overrides = Object.keys(app.assign).length;
    const jCount = [...app.chanModes.values()].filter((c) => c.mode !== "id").length;
    $("chanNote").textContent = [overrides ? `databases changed on ${nf(overrides)} channels` : "every database on every channel", jCount ? `J1939 matching on ${nf(jCount)} channel${jCount > 1 ? "s" : ""}` : ""].filter(Boolean).join("; ");
    if (!logs.some((l) => l.channels.length)) {
      body.innerHTML = `<p class="small muted">Open a log file to choose, for each channel, which databases apply and how frames are matched to them. Until you change it, every database applies to every channel.</p>`;
      return;
    }
    const act = document.activeElement as HTMLElement | null;
    const focus = act && (act instanceof HTMLInputElement || act instanceof HTMLSelectElement) ? act.dataset.cell : undefined;
    const modeOpts = (cur: string, first: string) => first + MATCH_MODES.map((m) => `<option value="${m}" ${cur === m ? "selected" : ""}>${esc(MODE_WORD[m])}</option>`).join("");
    const why: [string[], string][] = [];
    body.innerHTML = `<p class="small">Choose how frames on each channel are matched to database messages, and tick the databases that apply. A channel you have not changed uses every database, including ones opened later. Whole identifier: all bits equal. The J1939 modes compare the parameter group number (PGN) and, if chosen, the source and destination addresses; priority is ignored. A database's own mode, set beside its tick box, wins over the channel's. A J1939 Digital Annex is always matched by PGN, as it names no source addresses.</p>
      <div class="twrap"><table class="ctable chantable"><thead><tr><th scope="col">File</th><th scope="col">Channel</th><th scope="col">Matching mode</th>${dbs.map((d) => `<th scope="col">${esc(d.s.name)}</th>`).join("")}</tr></thead><tbody>${
      logs.flatMap((l) => l.channels.map((ch) => {
        const key = `${l.id}:${ch}`;
        const list = app.assign[key];
        const r = app.chanModes.get(key);
        const chosen = app.modes[key];
        if (r?.why && r.auto) { const w = why.find((x) => x[1] === r.why); if (w) w[0].push(`${l.name} channel ${ch}`); else why.push([[`${l.name} channel ${ch}`], r.why]); }
        const sel = `<select data-mode="${key}" data-cell="${esc(key + "|mode")}" aria-label="${esc(`Matching mode on ${l.name} channel ${ch}`)}">${modeOpts(chosen ?? "", `<option value="">Automatic: ${r?.why ? `${esc(MODE_WORD.pgn)} (proposed)` : esc(MODE_WORD.id)}</option>`)}</select>`;
        return `<tr><td>${esc(l.name)}</td><td class="num">${ch}${list ? ` <span class="small muted">(changed)</span>` : ""}</td><td>${sel}</td>${dbs.map((d) => {
          const on = !list || list.includes(d.s.key);
          const own = app.dbModes[key]?.[d.s.key];
          const dsel = d.s.kind === "annex" ? `<span class="small muted">PGN</span>`
            : on ? `<select class="small" data-dbmode="${key}" data-db="${esc(d.s.key)}" data-cell="${esc(key + "|m|" + d.s.key)}" aria-label="${esc(`Matching mode for ${d.s.name} on ${l.name} channel ${ch}`)}">${modeOpts(own ?? "", `<option value="">as the channel</option>`)}</select>` : "";
          return `<td><label class="dbcell"><input type="checkbox" data-chan="${key}" data-db="${esc(d.s.key)}" data-cell="${esc(key + "|" + d.s.key)}" aria-label="${esc(`${d.s.name} on ${l.name} channel ${ch}`)}" ${on ? "checked" : ""} /></label> ${dsel}</td>`;
        }).join("")}</tr>`;
      })).join("")}</tbody></table></div>
      ${why.length ? `<p class="small">${why.map(([chs, w]) => `PGN matching is proposed for ${esc(chs.join(", "))} because ${esc(w)}.`).join("<br>")} Choose another mode in the list to change it.</p>` : ""}
      ${dbs.length ? "" : `<p class="small muted">No database is open yet: open a DBC file or a J1939 Digital Annex under Databases to decode signals.</p>`}
      <p><button type="button" id="chanReset" ${overrides || Object.keys(app.modes).length || Object.keys(app.dbModes).length ? "" : "disabled"}>Every database on every channel, modes automatic</button></p>`;
    if (focus) (body.querySelector(`[data-cell="${CSS.escape(focus)}"]`) as HTMLElement | null)?.focus();
  }

  $("chanBody").addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement;
    if (t.dataset.mode) {
      const v = t.value as MatchMode | "";
      if (v) app.modes[t.dataset.mode] = v; else delete app.modes[t.dataset.mode];
      app.configChanged();
      return;
    }
    if (t.dataset.dbmode) {
      const key = t.dataset.dbmode, v = t.value as MatchMode | "";
      const m = (app.dbModes[key] ??= {});
      if (v) m[t.dataset.db!] = v; else delete m[t.dataset.db!];
      if (!Object.keys(m).length) delete app.dbModes[key];
      app.configChanged();
      return;
    }
    if (!t.dataset.chan) return;
    const key = t.dataset.chan;
    const all = [...db.values()].filter((d) => d.s.key).map((d) => d.s.key);
    const boxes = [...$("chanBody").querySelectorAll<HTMLInputElement>(`input[data-chan="${CSS.escape(key)}"]`)];
    const list = boxes.filter((b) => b.checked).map((b) => b.dataset.db!);
    if (list.length === all.length) delete app.assign[key]; else app.assign[key] = list;
    app.configChanged();
    renderChannels();
  });
  $("chanBody").addEventListener("click", (e) => {
    if ((e.target as HTMLElement).id !== "chanReset") return;
    for (const k of Object.keys(app.assign)) delete app.assign[k];
    for (const k of Object.keys(app.modes)) delete app.modes[k];
    for (const k of Object.keys(app.dbModes)) delete app.dbModes[k];
    app.configChanged();
    renderChannels();
  });

  // ---------------------------------------------------------------- clash dialog

  function chanText(keys: string[]): string {
    const logs = new Map(app.logs().map((l) => [l.id, l.name]));
    const byFile = new Map<string, number[]>();
    for (const k of keys) {
      const [f, ch] = k.split(":").map(Number);
      const name = logs.get(f) ?? `file ${f}`;
      if (!byFile.has(name)) byFile.set(name, []);
      byFile.get(name)!.push(ch);
    }
    return [...byFile].map(([n, chs]) => `${n}: channel${chs.length > 1 ? "s" : ""} ${chs.join(", ")}`).join("; ");
  }

  function renderDialog(): void {
    const body = $("clashBody");
    const focusKey = (document.activeElement as HTMLElement | null)?.dataset?.fkey;
    const shown = groups.filter((g) => g.different.length || g.identical.length || g.names.length);
    if (!shown.length) {
      body.innerHTML = `<p>No clashes: no frame on any channel is matched by more than one definition, and no message name is used for two identifiers.</p>`;
    } else body.innerHTML = shown.map((g, gi) => {
      const prio = g.priority;
      const order = prio ?? g.dbs.map((d) => d.key);
      const nameOf = new Map(g.dbs.map((d) => [d.key, d.name]));
      const diff = g.different.length ? `
        <h4>Same identifier (or PGN), different definition: ${nf(g.different.length)}${g.unresolved ? `, ${nf(g.unresolved)} waiting for a choice` : ""}</h4>
        <p class="small">Frames with these identifiers are not decoded until you choose. You can set an order of databases for these channels, choose for each identifier (that wins over the order), or decode with every definition; signal names then get the database name in front.</p>
        <fieldset class="prio"><legend>Order of databases for these channels</legend>
          <ol>${order.map((k, i) => `<li><span>${esc(nameOf.get(k) ?? k)}</span>
            <button type="button" class="small" data-act="up" data-g="${gi}" data-i="${i}" data-fkey="up${gi}-${i}" ${i ? "" : "disabled"} aria-label="Move ${esc(nameOf.get(k) ?? k)} up">Up</button>
            <button type="button" class="small" data-act="down" data-g="${gi}" data-i="${i}" data-fkey="down${gi}-${i}" ${i < order.length - 1 ? "" : "disabled"} aria-label="Move ${esc(nameOf.get(k) ?? k)} down">Down</button></li>`).join("")}</ol>
          <label><input type="checkbox" data-act="prio" data-g="${gi}" data-fkey="prio${gi}" ${prio ? "checked" : ""} /> Use this order for every identifier below that has no choice of its own (the first database in the list that defines it wins)</label>
        </fieldset>
        <div class="twrap"><table class="ctable"><thead><tr><th scope="col">Identifier or PGN</th><th scope="col">Definitions</th><th scope="col">Choice</th><th scope="col">Now</th></tr></thead><tbody>${
          g.different.map((c, ci) => {
            const what = c.kind === "sa" && c.pgn !== null ? `PGN ${pgnText(c.pgn)}` : `${fmtId(c.id, c.ext)}${c.ext ? " (29-bit)" : ""}`;
            return `<tr><td><span class="mono">${what}</span>${c.kind === "sa" ? `<br><span class="small">Same PGN from different source addresses: the matching mode ignores the source address.</span>` : ""}</td><td>${c.parties.map((p) => `${esc(p.name)} <span class="small muted">in ${esc(p.dbName)}, line ${nf(p.line)}${p.ext && p.mode !== "id" ? `: identifier ${fmtId(p.id, true)}, source 0x${hex2(p.id & 0xff)}, matched by ${esc(MODE_WORD[p.mode])}` : ""}; ${nf(p.signals)} signals, ${nf(p.length)} bytes</span>`).join("<br>")}</td>
            <td><select data-act="pick" data-g="${gi}" data-c="${ci}" data-fkey="pick${gi}-${ci}" aria-label="Choice for ${esc(what)}">
              <option value="">No choice${prio ? " (the order decides)" : ""}</option>
              ${c.kind === "sa" ? `<option value="bySa" ${c.choice === "bySa" ? "selected" : ""}>Keep every definition and match these on the source address</option>` : ""}
              ${c.parties.map((p) => `<option value="${esc(p.pid)}" ${c.choice === p.pid ? "selected" : ""}>Use ${esc(p.dbName)}, line ${nf(p.line)} (${esc(p.name)})${c.kind === "sa" ? " for every source" : ""}</option>`).join("")}
              <option value="both" ${c.choice === "both" ? "selected" : ""}>Decode with every definition (names prefixed)</option>
            </select></td><td class="${c.state === "waiting" ? "bad" : ""}">${c.state === "waiting" ? "waiting: nothing decoded" : esc(c.state)}</td></tr>`;
          }).join("")}</tbody></table></div>` : "";
      const same = g.identical.length ? `<details><summary>Same identifier, identical definition: ${nf(g.identical.length)} (nothing to choose)</summary><div class="details-body"><ul class="small">${
        g.identical.map((s) => `<li><span class="mono">${fmtId(s.id, s.ext)}</span>${s.pgn !== null && g.mode !== "id" ? ` (PGN ${pgnText(s.pgn)})` : ""} ${esc(s.name)}: ${s.dbNames.map(esc).join(", ")}</li>`).join("")}</ul></div></details>` : "";
      const names = g.names.length ? `<details><summary>Same message name, different identifier: ${nf(g.names.length)} (both kept; the trace shows the database name)</summary><div class="details-body"><ul class="small">${
        g.names.map((n) => `<li>${esc(n.name)}: ${n.where.map((w) => `<span class="mono">${fmtId(w.id, w.ext)}</span> in ${esc(w.dbName)}`).join(", ")}</li>`).join("")}</ul></div></details>` : "";
      return `<section class="cgroup"><h3>${esc(chanText(g.channels))}</h3><p class="small">Databases: ${g.dbs.map((d) => `${esc(d.name)} (matched by ${esc(MODE_WORD[d.mode])})`).join(", ")}</p>${diff}${same}${names}</section>`;
    }).join("");
    if (focusKey) (body.querySelector(`[data-fkey="${CSS.escape(focusKey)}"]`) as HTMLElement | null)?.focus();
  }

  function groupOrder(g: GroupReport): string[] { return g.priority ?? g.dbs.map((d) => d.key); }

  $("clashBody").addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement | HTMLSelectElement;
    const g = groups.filter((x) => x.different.length || x.identical.length || x.names.length)[Number(t.dataset.g)];
    if (!g) return;
    if (t.dataset.act === "prio") {
      if ((t as HTMLInputElement).checked) app.choices.priority[g.key] = groupOrder(g);
      else delete app.choices.priority[g.key];
    } else if (t.dataset.act === "pick") {
      const c = g.different[Number(t.dataset.c)];
      if (!t.value) delete app.choices.messages[c.key];
      else app.choices.messages[c.key] = t.value === "both" ? { both: true } : t.value === "bySa" ? { bySa: true } : { pick: t.value };
    } else return;
    app.configChanged();
  });
  $("clashBody").addEventListener("click", (e) => {
    const t = (e.target as HTMLElement).closest("button[data-act]") as HTMLButtonElement | null;
    if (!t) return;
    const g = groups.filter((x) => x.different.length || x.identical.length || x.names.length)[Number(t.dataset.g)];
    if (!g) return;
    const order = groupOrder(g).slice();
    const i = Number(t.dataset.i), j = t.dataset.act === "up" ? i - 1 : i + 1;
    if (j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    app.choices.priority[g.key] = order;   // moving a database turns the order on
    t.dataset.fkey = `${t.dataset.act}${t.dataset.g}-${j}`;
    app.configChanged();
  });
  $("clashClose").addEventListener("click", () => dlg.close());
  $("clashBtn").addEventListener("click", () => openDialog());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  function openDialog(): void {
    renderDialog();
    if (!dlg.open) dlg.showModal();
    ($("clashClose") as HTMLButtonElement).focus();
  }

  function onDbSet(g: GroupReport[], n: number): void {
    groups = g;
    unresolved = n;
    refreshSummary();
    renderChannels();
    if (dlg.open) renderDialog();
  }

  // ---------------------------------------------------------------- drop zone

  const drop = $("dbDrop");
  $("dbPick").addEventListener("change", (e) => {
    const inp = e.target as HTMLInputElement;
    if (inp.files) addFiles([...inp.files]);
    inp.value = "";
  });
  drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
  drop.addEventListener("dragleave", () => drop.classList.remove("over"));
  drop.addEventListener("drop", (e) => {
    e.preventDefault();
    e.stopPropagation();
    drop.classList.remove("over");
    if (e.dataTransfer?.files.length) addFiles([...e.dataTransfer.files]);
  });

  function onDbcWritten(m: Extract<FromWorker, { type: "dbcWritten" }>): void {
    const d = db.get(m.dbId);
    if (!d) return;
    const out = d.el.querySelector(".dsaveout") as HTMLElement;
    (d.el.querySelector(".dsavebtn") as HTMLButtonElement).disabled = d.s.status !== "done";
    const old = out.querySelector<HTMLAnchorElement>("a[download]");
    if (old) URL.revokeObjectURL(old.href);
    if (!m.blob || !m.report) {
      out.innerHTML = `<p class="notice bad">The DBC file could not be written: ${esc(m.error ?? "unknown error")}</p>`;
      return;
    }
    const r = m.report;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(m.blob);
    a.download = m.name;
    a.className = "button";
    a.textContent = `Save ${m.name} again (${size(m.blob.size)})`;
    const lost = r.notHeld.reduce((n, x) => n + x.count, 0);
    out.innerHTML = `<p class="small">Written: ${nf(r.messages)} messages, ${nf(r.signals)} signals. ${r.renamed.length ? `${nf(r.renamed.length)} names changed to fit DBC names (the name before is kept as the long name). ` : ""}${lost ? `<strong>Not in the file, or written differently: ${nf(lost)}</strong> (see the report).` : "Everything the tool read is in the file."}</p>
      <p class="dsavelink"></p>
      <details class="dsaverep"><summary>Report (also the first comment in the file)</summary><div class="details-body">
        ${r.notHeld.length ? `<table class="ptable"><thead><tr><th>What</th><th>How many</th><th>What was done</th><th>Examples</th></tr></thead><tbody>${r.notHeld.map((x) => `<tr><td>${esc(x.what)}</td><td class="num">${nf(x.count)}</td><td>${esc(x.outcome)}</td><td class="small">${x.examples.map(esc).join("<br>")}</td></tr>`).join("")}</tbody></table>` : ""}
        ${r.renamed.length ? `<details><summary>Names changed: ${nf(r.renamed.length)}</summary><div class="details-body"><table class="ptable"><thead><tr><th>Kind</th><th>Name before</th><th>Name in the file</th></tr></thead><tbody>${r.renamed.slice(0, PROBLEMS_SHOWN).map((x) => `<tr><td>${esc(x.kind)}</td><td>${esc(x.from)}</td><td class="mono">${esc(x.to)}</td></tr>`).join("")}</tbody></table>${r.renamed.length > PROBLEMS_SHOWN ? `<p class="small">The first ${nf(PROBLEMS_SHOWN)} are listed.</p>` : ""}</div></details>` : ""}
        <pre class="small dsavetext"></pre>
      </div></details>`;
    (out.querySelector(".dsavelink") as HTMLElement).append(a);
    (out.querySelector(".dsavetext") as HTMLElement).textContent = m.text;
    // The file is offered at once; the link stays for saving it again.
    a.click();
  }

  return { onDb, onDbRemoved, onDbSet, addFiles, addBytes, channelsChanged: renderChannels, openDialog, onDbcWritten, facts: () => ({ ...sums }) };
}
