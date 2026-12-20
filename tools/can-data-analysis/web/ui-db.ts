// The Databases panel (DBC files), the Channels table (which databases apply to each channel) and the clash dialog.
// Databases are read and checked in the worker; this file only shows what it reports and sends the visitor's choices.
import { $, esc, nf, size } from "./ui-common.ts";
import type { App } from "./ui-common.ts";
import type { DbSummary, GroupReport } from "./worker.ts";
import { fmtId } from "./trace.ts";

const PROBLEMS_SHOWN = 300;

export interface DbPanel {
  onDb(s: DbSummary): void;
  onDbRemoved(dbId: number): void;
  onDbSet(groups: GroupReport[], unresolved: number): void;
  addFiles(files: File[]): void;
  addBytes(name: string, bytes: Uint8Array, encoding: string): void;
  /** The list of channels may have changed (files read, opened or removed). */
  channelsChanged(): void;
  openDialog(): void;
}

export function initDbPanel(app: App, db: Map<number, { s: DbSummary; bytes: Uint8Array; el: HTMLLIElement }>): DbPanel {
  let nextDbId = 1;
  let groups: GroupReport[] = [];
  let unresolved = 0;
  const dlg = $("clashDlg") as HTMLDialogElement;

  function addBytes(name: string, bytes: Uint8Array, encoding: string): void {
    const dbId = nextDbId++;
    const el = document.createElement("li");
    el.className = "file db";
    el.innerHTML = `
      <div class="fhead"><span class="fname"></span><span class="muted small fsize"></span><span class="grow"></span>
        <button type="button" class="small dremove">Remove</button></div>
      <div class="frow"><label>Text encoding <select class="denc"><option value="windows-1252">Windows-1252 (usual for DBC files)</option><option value="utf-8">UTF-8</option></select></label></div>
      <p class="status"></p>
      <dl class="facts"></dl>
      <div class="dprob"></div>`;
    const q = (sel: string) => el.querySelector(sel) as HTMLElement;
    q(".fname").textContent = name;
    q(".fsize").textContent = size(bytes.length);
    (q(".denc") as HTMLSelectElement).value = encoding;
    q(".dremove").addEventListener("click", () => { app.send({ type: "dbRemove", dbId }); db.delete(dbId); el.remove(); refreshSummary(); });
    q(".denc").addEventListener("change", (e) => app.send({ type: "dbEncoding", dbId, encoding: (e.target as HTMLSelectElement).value }));
    $("dbList").append(el);
    db.set(dbId, { s: { dbId, name, size: bytes.length, key: "", sha256: "", encoding, status: "reading", message: "", messages: 0, signals: 0, nodes: 0, problems: [] }, bytes, el });
    app.send({ type: "dbAdd", dbId, name, bytes: bytes.slice(), encoding });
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
      return;
    }
    const st = q(".status");
    st.textContent = s.status === "reading" ? "Reading…" : s.message;
    st.className = `status${s.status === "error" ? " notice bad" : ""}`;
    const facts: [string, string][] = [];
    if (s.status === "done") {
      facts.push(["Messages", nf(s.messages)], ["Signals", nf(s.signals)], ["Nodes", nf(s.nodes)]);
    }
    if (s.sha256) facts.push(["SHA-256", s.sha256]);
    q(".facts").innerHTML = facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd${k === "SHA-256" ? ' class="mono small"' : ""}>${esc(v)}</dd>`).join("");
    const box = q(".dprob");
    const open = box.querySelector("details")?.open ?? false;
    if (s.status !== "done") box.innerHTML = "";
    else if (!s.problems.length) box.innerHTML = `<p class="small">Lines the reader could not use: none</p>`;
    else {
      const shown = s.problems.slice(0, PROBLEMS_SHOWN);
      box.innerHTML = `<details${open ? " open" : ""}><summary>Lines the reader could not use or that refer to something missing: ${nf(s.problems.length)}</summary><div class="details-body">${
        s.problems.length > shown.length ? `<p class="small">The first ${nf(shown.length)} are listed.</p>` : ""}<table class="ptable"><thead><tr><th>Line</th><th>Kind</th><th>Text</th></tr></thead><tbody>${
        shown.map((p) => `<tr><td class="num">${p.line ? nf(p.line) : "NA"}</td><td>${esc(p.kind)}</td><td><code>${esc(p.text)}</code></td></tr>`).join("")}</tbody></table></div></details>`;
    }
    refreshSummary();
    renderChannels();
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
    $("dbPanelNote").textContent = ready.length ? `${nf(ready.length)} open` : "";
  }

  // ---------------------------------------------------------------- channels

  function renderChannels(): void {
    const logs = app.logs();
    const dbs = [...db.values()].filter((d) => d.s.key);
    const body = $("chanBody");
    const overrides = Object.keys(app.assign).length;
    $("chanNote").textContent = overrides ? `changed on ${nf(overrides)} channels` : "every database on every channel";
    if (!logs.some((l) => l.channels.length) || !dbs.length) {
      body.innerHTML = `<p class="small muted">Open a log file and a database to choose which databases apply to each channel. Until you change it, every database applies to every channel.</p>`;
      return;
    }
    const focus = document.activeElement instanceof HTMLInputElement ? document.activeElement.dataset.cell : undefined;
    body.innerHTML = `<p class="small">Tick the databases that apply to each channel. A channel you have not changed uses every database, including ones opened later.</p>
      <div class="twrap"><table class="ctable"><thead><tr><th scope="col">File</th><th scope="col">Channel</th>${dbs.map((d) => `<th scope="col">${esc(d.s.name)}</th>`).join("")}</tr></thead><tbody>${
      logs.flatMap((l) => l.channels.map((ch) => {
        const key = `${l.id}:${ch}`;
        const list = app.assign[key];
        return `<tr><td>${esc(l.name)}</td><td class="num">${ch}${list ? ` <span class="small muted">(changed)</span>` : ""}</td>${dbs.map((d) => `<td><input type="checkbox" data-chan="${key}" data-db="${esc(d.s.key)}" data-cell="${esc(key + "|" + d.s.key)}" aria-label="${esc(`${d.s.name} on ${l.name} channel ${ch}`)}" ${!list || list.includes(d.s.key) ? "checked" : ""} /></td>`).join("")}</tr>`;
      })).join("")}</tbody></table></div>
      <p><button type="button" id="chanReset" ${overrides ? "" : "disabled"}>Every database on every channel</button></p>`;
    if (focus) (body.querySelector(`input[data-cell="${CSS.escape(focus)}"]`) as HTMLInputElement | null)?.focus();
  }

  $("chanBody").addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement;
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
      body.innerHTML = `<p>No clashes: no identifier is defined by more than one open database on the same channel, and no message name is used for two identifiers.</p>`;
    } else body.innerHTML = shown.map((g, gi) => {
      const prio = g.priority;
      const order = prio ?? g.dbs.map((d) => d.key);
      const nameOf = new Map(g.dbs.map((d) => [d.key, d.name]));
      const diff = g.different.length ? `
        <h4>Same identifier, different definition: ${nf(g.different.length)}${g.unresolved ? `, ${nf(g.unresolved)} waiting for a choice` : ""}</h4>
        <p class="small">Frames with these identifiers are not decoded until you choose. You can set an order of databases for these channels, choose for each identifier (that wins over the order), or decode with every definition; signal names then get the database name in front.</p>
        <fieldset class="prio"><legend>Order of databases for these channels</legend>
          <ol>${order.map((k, i) => `<li><span>${esc(nameOf.get(k) ?? k)}</span>
            <button type="button" class="small" data-act="up" data-g="${gi}" data-i="${i}" data-fkey="up${gi}-${i}" ${i ? "" : "disabled"} aria-label="Move ${esc(nameOf.get(k) ?? k)} up">Up</button>
            <button type="button" class="small" data-act="down" data-g="${gi}" data-i="${i}" data-fkey="down${gi}-${i}" ${i < order.length - 1 ? "" : "disabled"} aria-label="Move ${esc(nameOf.get(k) ?? k)} down">Down</button></li>`).join("")}</ol>
          <label><input type="checkbox" data-act="prio" data-g="${gi}" data-fkey="prio${gi}" ${prio ? "checked" : ""} /> Use this order for every identifier below that has no choice of its own (the first database in the list that defines it wins)</label>
        </fieldset>
        <div class="twrap"><table class="ctable"><thead><tr><th scope="col">Identifier</th><th scope="col">Definitions</th><th scope="col">Choice</th><th scope="col">Now</th></tr></thead><tbody>${
          g.different.map((c, ci) => `<tr><td class="mono">${fmtId(c.id, c.ext)}${c.ext ? " (29-bit)" : ""}</td><td>${c.parties.map((p) => `${esc(p.name)} <span class="small muted">in ${esc(p.dbName)}, line ${nf(p.line)}: ${nf(p.signals)} signals, ${nf(p.length)} bytes</span>`).join("<br>")}</td>
            <td><select data-act="pick" data-g="${gi}" data-c="${ci}" data-fkey="pick${gi}-${ci}" aria-label="Choice for identifier ${fmtId(c.id, c.ext)}">
              <option value="">No choice${prio ? " (the order decides)" : ""}</option>
              ${c.parties.map((p) => `<option value="${esc(p.pid)}" ${c.choice === p.pid ? "selected" : ""}>Use ${esc(p.dbName)}, line ${nf(p.line)} (${esc(p.name)})</option>`).join("")}
              <option value="both" ${c.choice === "both" ? "selected" : ""}>Decode with every definition (names prefixed)</option>
            </select></td><td class="${c.state === "waiting" ? "bad" : ""}">${c.state === "waiting" ? "waiting: nothing decoded" : esc(c.state)}</td></tr>`).join("")}</tbody></table></div>` : "";
      const same = g.identical.length ? `<details><summary>Same identifier, identical definition: ${nf(g.identical.length)} (nothing to choose)</summary><div class="details-body"><ul class="small">${
        g.identical.map((s) => `<li><span class="mono">${fmtId(s.id, s.ext)}</span> ${esc(s.name)}: ${s.dbNames.map(esc).join(", ")}</li>`).join("")}</ul></div></details>` : "";
      const names = g.names.length ? `<details><summary>Same message name, different identifier: ${nf(g.names.length)} (both kept; the trace shows the database name)</summary><div class="details-body"><ul class="small">${
        g.names.map((n) => `<li>${esc(n.name)}: ${n.where.map((w) => `<span class="mono">${fmtId(w.id, w.ext)}</span> in ${esc(w.dbName)}`).join(", ")}</li>`).join("")}</ul></div></details>` : "";
      return `<section class="cgroup"><h3>${esc(chanText(g.channels))}</h3><p class="small">Databases: ${g.dbs.map((d) => esc(d.name)).join(", ")}</p>${diff}${same}${names}</section>`;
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
      else app.choices.messages[c.key] = t.value === "both" ? { both: true } : { pick: t.value };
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

  return { onDb, onDbRemoved, onDbSet, addFiles, addBytes, channelsChanged: renderChannels, openDialog };
}
