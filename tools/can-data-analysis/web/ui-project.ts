// The Configuration panel: saves the set-up and every tab's settings as a .json file the visitor downloads (a link to
// data held in the page; nothing goes over the network), and loads one back. Loading puts back at once what names no
// file, lists the files it needs, helps open them again (choose several at once, choose their folder, drop them, or
// open the files remembered on this computer where the visitor chose that: ui-remember.ts), and puts back the rest once
// they are open and read. Whatever cannot be put back is listed. Code names keep the older word "project".
import { $, esc, nf, size } from "./ui-common.ts";
import type { App } from "./ui-common.ts";
import {
  PROJECT_KIND, PROJECT_VERSION, serialiseProject, parseProject, matchFiles, toBase64, fromBase64, sha256Hex,
} from "./project.ts";
import type { Project, ProjectChannel, NeedState } from "./project.ts";
import { dbKey } from "./dbset.ts";
import { refMap } from "./config.ts";
import type { RefMap, TabName } from "./config.ts";
import { rememberSupported, hasRemembered, remember, rememberedAll, forgetAll, pickWithHandles, fileOf } from "./ui-remember.ts";
import type { Handle, Remembered } from "./ui-remember.ts";

export interface ProjectPanel {
  load(file: File): void;
  /** Files, databases or checksums changed: match a loaded configuration's needs again. */
  update(): void;
}

const isDbName = (n: string) => /\.(dbc|xlsx|xls)$/i.test(n);
const plural = (n: number, one: string, many = one + "s") => `${nf(n)} ${n === 1 ? one : many}`;

interface Pending {
  p: Project;
  name: string;
  errors: string[];
  /** Needs (indices into the file and database lists) whose per-file settings have been put back. */
  files: Set<number>;
  dbs: Set<number>;
  /** The settings that need files: not yet put back, being put back (waiting for the signal list), or put back. */
  applied: "no" | "waiting" | "done";
  /** What could not be put back. */
  problems: string[];
  /** What the last files offered gave: opened, not opened and why. */
  notes: string[];
  /** Log files this panel opened (page number -> need index): closed again if their SHA-256 turns out different. */
  opened: Map<number, number>;
  /** Remembered files whose SHA-256 the configuration names and that are not open. */
  remembered: Remembered[];
}

export function initProjectPanel(app: App): ProjectPanel {
  let pending: Pending | null = null;
  let saveWhenReady = false;
  let busy = false;
  const status = (t: string) => { $("projStatus").textContent = t; };

  // ---------------------------------------------------------------- remembering files (optional)

  const canRemember = rememberSupported();
  let rememberOn = false;
  /** Logs opened through a file handle while remembering is on: stored once their SHA-256 is known. */
  const handles = new Map<number, Handle>();
  const remBox = $("projRemember"), remOn = $("projRememberOn") as HTMLInputElement;
  async function remNote(): Promise<void> {
    const all = rememberOn ? await rememberedAll() : [];
    $("projRememberNote").textContent = rememberOn ? (all.length ? `${plural(all.length, "file")} remembered on this computer.` : "Nothing is stored yet: open files with the button, or through a loaded configuration's list.") : "";
    $("projForget").hidden = !all.length;
    $("projRememberPick").hidden = !rememberOn;
  }
  async function storeHandle(sha256: string, file: { name: string; size: number }, handle: Handle): Promise<void> {
    if (!rememberOn) return;
    try { await remember({ sha256, name: file.name, size: file.size, handle, saved: new Date().toISOString() }); }
    catch (e) { $("projRememberNote").textContent = `This browser did not store the file handle: ${(e as Error).message}`; return; }
    void remNote();
  }
  if (canRemember) {
    remBox.hidden = false;
    void hasRemembered().then((has) => { rememberOn = has; remOn.checked = has; void remNote(); });
    remOn.addEventListener("change", async () => {
      rememberOn = remOn.checked;
      if (!rememberOn) { handles.clear(); await forgetAll(); }
      await remNote();
      if (pending) { pending.remembered = []; render(); }
    });
    $("projForget").addEventListener("click", async () => {
      await forgetAll();
      handles.clear();
      rememberOn = false;
      remOn.checked = false;
      await remNote();
      $("projRememberNote").textContent = "Everything remembered on this computer has been deleted.";
      if (pending) { pending.remembered = []; render(); }
    });
    $("projRememberPick").addEventListener("click", () => void pickAndOffer());
  }

  /** The browser's picker (with file handles, so the files can be remembered), then the files as offered. */
  async function pickAndOffer(): Promise<void> {
    let got: { file: File; handle: Handle }[];
    try { got = await pickWithHandles(); } catch (e) { status(`The file picker failed: ${(e as Error).message}`); return; }
    if (!got.length) return;
    const map = new Map(got.map((g) => [g.file, g.handle]));
    if (pending && !allFound()) { await offer(got.map((g) => g.file), "files", map); return; }
    // No configuration waiting: open them as the Files and Databases panels would, remembering each.
    for (const g of got) {
      if (/\.json$/i.test(g.file.name)) { void load(g.file); continue; }
      if (isDbName(g.file.name)) {
        const bytes = new Uint8Array(await g.file.arrayBuffer());
        app.addDbBytes(g.file.name, bytes, "windows-1252");
        await storeHandle(await sha256Hex(bytes), g.file, g.handle);
      } else {
        const [id] = app.addLogs([g.file]);
        if (id !== undefined) handles.set(id, g.handle);
      }
    }
  }

  // ---------------------------------------------------------------- saving

  function build(): Project | string {
    const logs = app.logs();
    const waiting = logs.filter((l) => !l.sha256);
    if (waiting.length) return `Still working out the SHA-256 of ${plural(waiting.length, "file")} (${waiting.map((l) => l.name).join(", ")}). The configuration is saved as soon as that is done.`;
    const dbs = app.dbs().filter((d) => d.s.key && d.s.status === "done");
    const embed = ($("projEmbed") as HTMLInputElement).checked;
    const fileIdx = new Map(logs.map((l, i) => [l.id, i]));
    const dbIdx = new Map(dbs.map((d, i) => [d.s.key, i]));
    const channels: ProjectChannel[] = [];
    for (const key of new Set([...Object.keys(app.assign), ...Object.keys(app.modes), ...Object.keys(app.dbModes)])) {
      const [f, ch] = key.split(":").map(Number);
      const file = fileIdx.get(f);
      if (file === undefined) continue;
      const e: ProjectChannel = { file, ch };
      const list = app.assign[key];
      if (list) e.databases = list.filter((k) => dbIdx.has(k)).map((k) => dbIdx.get(k)!);
      if (app.modes[key]) e.mode = app.modes[key];
      const dm = Object.entries(app.dbModes[key] ?? {}).filter(([k]) => dbIdx.has(k)).map(([k, mode]) => ({ db: dbIdx.get(k)!, mode }));
      if (dm.length) e.dbModes = dm;
      if (e.databases || e.mode || e.dbModes) channels.push(e);
    }
    const v = app.getView();
    const map = refMap(logs.map((l) => l.id), logs.map((l) => l.name));
    return {
      kind: PROJECT_KIND, version: PROJECT_VERSION, saved: new Date().toISOString(),
      files: logs.map((l) => ({ name: l.name, size: l.size, sha256: l.sha256, format: l.format, offset: l.offset })),
      // The Digital Annex is never embedded, whatever the tick box says: it is the visitor's licensed copy.
      databases: dbs.map((d) => (d.s.kind === "annex"
        ? { name: d.s.name, size: d.s.size, sha256: d.s.sha256, encoding: d.s.encoding, kind: "annex" as const }
        : { name: d.s.name, size: d.s.size, sha256: d.s.sha256, encoding: d.s.encoding, ...(embed ? { base64: toBase64(d.bytes) } : {}) })),
      channels,
      choices: JSON.parse(JSON.stringify(app.choices)),
      filter: app.getFilter(),
      view: { mode: v.mode, timeMode: v.timeMode, show: v.show === "all" ? "all" : fileIdx.get(v.show) ?? "all", j1939: v.j1939, hideTp: v.hideTp, ...(v.compact ? { compact: true } : {}) },
      ...(app.getCalc().length ? { calculated: app.getCalc() } : {}),
      settings: app.getSettings(map, dbs.map((d) => d.s.dbId)),
    };
  }

  function save(): void {
    const p = build();
    if (typeof p === "string") { saveWhenReady = true; status(p); return; }
    saveWhenReady = false;
    const blob = new Blob([serialiseProject(p)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `can-configuration-${p.saved.slice(0, 10)}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
    const plots = p.settings?.plots?.panels.length ?? 0;
    status(`Saved ${a.download}: ${plural(p.files.length, "log file")} and ${plural(p.databases.length, "database")} named${p.calculated ? `, ${plural(p.calculated.length, "calculated signal")}` : ""}${plots ? `, ${plural(plots, "plot")}` : ""}, and the settings of every tab${p.databases.some((d) => d.base64) ? "; database text included" : ""}${p.databases.some((d) => d.kind === "annex") ? " (the Digital Annex by name and checksum only)" : ""}. The log files themselves are not in it.`);
  }

  // ---------------------------------------------------------------- loading

  async function load(file: File): Promise<void> {
    let text: string;
    try { text = await file.text(); } catch (e) { status(`${file.name} could not be read: ${(e as Error).message}`); return; }
    const { project, errors } = parseProject(text);
    if (!project) { status(`${file.name}: ${errors.join(" ")}`); return; }
    const me: Pending = { p: project, files: new Set(), dbs: new Set(), errors, name: file.name, applied: "no", problems: [], notes: [], opened: new Map(), remembered: [] };
    pending = me;
    // Settings that name no file apply at once; choices are keyed by database name and SHA-256 already.
    Object.assign(app.choices.messages, project.choices.messages);
    Object.assign(app.choices.priority, project.choices.priority);
    app.setFilter(project.filter);
    app.setView({ mode: project.view.mode, timeMode: project.view.timeMode, j1939: project.view.j1939, hideTp: project.view.hideTp, compact: project.view.compact === true });
    if (project.calculated) app.setCalc(project.calculated);
    if (project.settings) app.setSettings(project.settings, currentMap(me), "early", reporter(me));
    ($("projEmbed") as HTMLInputElement).checked = project.databases.some((d) => !!d.base64);
    // Databases whose text is in the file: checked against their SHA-256, then opened.
    const open = new Set(app.dbs().map((d) => d.s.key));
    for (const d of project.databases) {
      if (!d.base64) continue;
      let bytes: Uint8Array;
      try { bytes = fromBase64(d.base64); } catch { errors.push(`The text of ${d.name} in the configuration is damaged and was not used.`); continue; }
      const hex = await sha256Hex(bytes);
      if (hex !== d.sha256) { errors.push(`The text of ${d.name} in the configuration does not match its SHA-256 and was not used.`); continue; }
      if (!open.has(dbKey(d.name, hex))) app.addDbBytes(d.name, bytes, d.encoding);
    }
    app.configChanged();
    status(`Loaded ${file.name} (version ${project.version}, saved ${project.saved ? project.saved.replace("T", " ").slice(0, 19) + " UTC" : "at a time not stated"}).${project.version < 3 ? " This older file holds no tab settings (plots, cursors, find, Diagnostics and Convert settings): only the set-up, filters and view." : ""}`);
    if (rememberOn) await findRemembered(me);
    update();
  }

  /** The page's numbers of the files the configuration names, as far as they are open now. */
  function currentMap(me: Pending): RefMap {
    const logs = app.logs();
    const st = matchFiles(me.p.files, logs.map((l) => ({ name: l.name, size: l.size, sha256: l.sha256 })));
    return refMap(st.map((x) => (x.state === "found" ? logs[x.offered].id : null)), me.p.files.map((f) => f.name));
  }
  const reporter = (me: Pending) => (text: string) => { if (pending !== me) return; if (!me.problems.includes(text)) me.problems.push(text); render(); };

  function states(me: Pending): { f: NeedState[]; d: NeedState[] } {
    return {
      f: matchFiles(me.p.files, app.logs().map((l) => ({ name: l.name, size: l.size, sha256: l.sha256 }))),
      d: matchFiles(me.p.databases, app.dbs().map((d) => ({ name: d.s.name, size: d.s.size, sha256: d.s.sha256 }))),
    };
  }
  /** Every file and database the configuration names (holes left by damaged entries aside) is open. */
  function allFound(): boolean {
    if (!pending) return true;
    const { f, d } = states(pending);
    return f.every((s, i) => s.state === "found" || !pending!.p.files[i].sha256) && d.every((s, i) => s.state === "found" || !pending!.p.databases[i].sha256);
  }

  /** Puts back the settings that need files (plots, Convert, the selected row and the open tab); can be done again. */
  function applyFiles(me: Pending): void {
    me.applied = "waiting";
    me.problems = [];
    const { f, d } = states(me);
    me.p.files.forEach((x, i) => { if (x.sha256 && f[i].state !== "found") me.problems.push(`${x.name} is not open, so its settings (time offset, channels, its signals in plots and exports) were not put back.`); });
    me.p.databases.forEach((x, i) => { if (x.sha256 && d[i].state !== "found") me.problems.push(`${x.name} is not open, so the signals it defines are not in the plots or exports.`); });
    render();
    app.configChanged();
    app.whenCatalogue(() => {
      if (pending !== me) return;
      if (me.p.settings) app.setSettings(me.p.settings, currentMap(me), "files", reporter(me));
      me.applied = "done";
      render();
    });
  }

  // ---------------------------------------------------------------- offering files again

  /**
   * Opens those of the offered files that the configuration names and that are not open yet. Databases are read and
   * checked by SHA-256 first. Log files are matched by name and size (any order) and opened in the configuration's
   * order; their SHA-256 is worked out while they are read, and a file whose content differs is closed again. From a
   * folder only files with a needed name are looked at; from a list of chosen files, a file with another name but
   * the right size (or, for a database, the right SHA-256) is used too. Everything not opened is listed with why.
   */
  async function offer(list: File[], how: "files" | "folder" | "remembered", handleOf?: Map<File, Handle>): Promise<void> {
    const me = pending;
    if (!me || busy) return;
    busy = true;
    try {
      const { p } = me;
      const st = states(me);
      const needLog = p.files.map((x, i) => (x.sha256 && st.f[i].state !== "found" ? i : -1)).filter((i) => i >= 0);
      const needDb = p.databases.map((x, i) => (x.sha256 && st.d[i].state !== "found" ? i : -1)).filter((i) => i >= 0);
      const names = new Set([...needLog.map((i) => p.files[i].name), ...needDb.map((i) => p.databases[i].name)]);
      const allNames = new Set([...p.files.map((x) => x.name), ...p.databases.map((x) => x.name)]);
      const notes: string[] = [];
      const claimedLog = new Set<number>(), claimedDb = new Set<number>();
      const toOpen: { i: number; file: File }[] = [];
      const where = (f: File) => (f.webkitRelativePath ? f.webkitRelativePath : f.name);
      let looked = 0;
      for (const f of list) {
        if (how === "folder" && !names.has(f.name)) continue;
        looked++;
        if (isDbName(f.name)) {
          let bytes: Uint8Array;
          try { bytes = new Uint8Array(await f.arrayBuffer()); } catch (e) { notes.push(`${where(f)} could not be read: ${(e as Error).message}`); continue; }
          const hex = await sha256Hex(bytes);
          const free = needDb.filter((i) => !claimedDb.has(i));
          const i = free.find((k) => p.databases[k].sha256 === hex && p.databases[k].name === f.name) ?? (how === "folder" ? undefined : free.find((k) => p.databases[k].sha256 === hex));
          if (i !== undefined) {
            claimedDb.add(i);
            app.addDbBytes(f.name, bytes, p.databases[i].encoding);
            notes.push(`${where(f)}: opened (${p.databases[i].name === f.name ? "" : `as ${p.databases[i].name}, `}SHA-256 matches).`);
            const h = handleOf?.get(f);
            if (h) void storeHandle(hex, f, h);
          } else if (names.has(f.name)) notes.push(`${where(f)}: its content differs from the file the configuration names (SHA-256 ${hex.slice(0, 12)}…): not opened.`);
          else notes.push(`${where(f)}: ${allNames.has(f.name) ? "already open" : "not named in the configuration"}; not opened.`);
          continue;
        }
        if (/\.json$/i.test(f.name)) { notes.push(`${where(f)}: a .json file is not a log or database; not opened (use "Load configuration" for a configuration).`); continue; }
        const free = needLog.filter((i) => !claimedLog.has(i));
        const i = free.find((k) => p.files[k].name === f.name && p.files[k].size === f.size) ?? (how === "folder" ? undefined : free.find((k) => p.files[k].size === f.size));
        if (i !== undefined) {
          claimedLog.add(i);
          toOpen.push({ i, file: f });
          notes.push(`${where(f)}: opened${p.files[i].name === f.name ? "" : ` as ${p.files[i].name} (same size)`}; its SHA-256 is checked while it is read.`);
        } else if (names.has(f.name)) {
          const want = p.files.find((x) => x.name === f.name);
          const taken = needLog.some((k) => claimedLog.has(k) && p.files[k].name === f.name);
          notes.push(taken ? `${where(f)}: another file of this name was opened for it; not opened.` : `${where(f)}: ${size(f.size)}, but the file the configuration names is ${want ? size(want.size) : "of another size"}: not the same file, not opened.`);
        } else notes.push(`${where(f)}: ${allNames.has(f.name) ? "already open" : "not named in the configuration"}; not opened.`);
      }
      if (how === "folder") {
        const missing = [...names].filter((n) => !list.some((f) => f.name === n));
        if (missing.length) notes.push(`Not in the folder (or its subfolders): ${missing.join(", ")}.`);
        if (!looked && !missing.length) notes.push("The folder holds none of the files still needed.");
      }
      toOpen.sort((a, b) => a.i - b.i);
      const ids = app.addLogs(toOpen.map((x) => x.file));
      ids.forEach((id, k) => {
        me.opened.set(id, toOpen[k].i);
        const h = handleOf?.get(toOpen[k].file);
        if (h) handles.set(id, h);
      });
      me.notes = notes;
    } finally { busy = false; }
    update();
  }

  async function findRemembered(me: Pending): Promise<void> {
    const all = await rememberedAll().catch(() => [] as Remembered[]);
    const st = states(me);
    const want = new Set([...me.p.files.filter((_, i) => st.f[i].state !== "found").map((f) => f.sha256), ...me.p.databases.filter((_, i) => st.d[i].state !== "found").map((d) => d.sha256)]);
    me.remembered = all.filter((r) => want.has(r.sha256));
  }

  async function openRemembered(): Promise<void> {
    const me = pending;
    if (!me) return;
    const files: File[] = [];
    const map = new Map<File, Handle>();
    const notes: string[] = [];
    for (const r of me.remembered) {
      const f = await fileOf(r.handle);
      if ("why" in f) { notes.push(`${r.name}: not opened: ${f.why}.`); if (/another click/.test(f.why)) break; continue; }
      if (f.size !== r.size) { notes.push(`${r.name}: its size is now ${size(f.size)}, not ${size(r.size)} as remembered: the file has changed; not opened.`); continue; }
      files.push(f);
      map.set(f, r.handle);
    }
    if (files.length) await offer(files, "remembered", map);
    if (pending === me) { me.notes = [...notes, ...me.notes]; await findRemembered(me); render(); }
  }

  // ---------------------------------------------------------------- matching and the list

  function stateText(st: NeedState, offeredName: (k: number) => string, where: string): string {
    if (st.state === "found") return `<span class="ok">open</span>${offeredName(st.offered) ? ` as ${esc(offeredName(st.offered))}` : ""}`;
    if (st.state === "wrong") return `<span class="bad">a file with this name is open, but its content differs (SHA-256 ${esc(st.sha256.slice(0, 12))}…): not used</span>`;
    return `<span class="muted">waiting: open it below, or in ${where}</span>`;
  }

  let closing = false;
  function update(): void {
    if (saveWhenReady && !app.logs().some((l) => !l.sha256)) save();
    const logs = app.logs();
    // Remember log files opened through a handle, once their SHA-256 is known.
    for (const [id, h] of handles) {
      const l = logs.find((x) => x.id === id);
      if (!l) { handles.delete(id); continue; }
      if (l.sha256) { handles.delete(id); void storeHandle(l.sha256, l, h); }
    }
    const me = pending;
    if (!me) { $("projNeeds").innerHTML = ""; return; }
    const { p } = me;
    // A log file this panel opened whose SHA-256 differs from the one named is closed again.
    if (!closing) {
      const wrong: number[] = [];
      for (const [id, i] of me.opened) {
        const l = logs.find((x) => x.id === id);
        if (!l) { me.opened.delete(id); continue; }
        if (!l.sha256) continue;
        me.opened.delete(id);
        if (l.sha256 !== p.files[i].sha256) {
          wrong.push(id);
          me.notes.push(`${l.name}: same name and size as the file the configuration names, but other content (SHA-256 ${l.sha256.slice(0, 12)}…, not ${p.files[i].sha256.slice(0, 12)}…): closed again.`);
        }
      }
      if (wrong.length) { closing = true; for (const id of wrong) app.removeLog(id); closing = false; }
    }
    const { f: fstates, d: dstates } = states(me);
    const setup = p.settings?.setup;
    const now = app.logs();
    let changed = false;
    fstates.forEach((st, i) => {
      if (st.state !== "found" || me.files.has(i)) return;
      me.files.add(i);
      const l = now[st.offered], want = p.files[i];
      if (want.offset) app.setOffset(l.id, want.offset);
      if (want.format && l.format !== want.format) app.rereadAs(l.id, want.format);
      if (setup) app.setFolded("log", l.id, setup.foldedFiles.includes(i));
      for (const c of p.channels) {
        if (c.file !== i) continue;
        const key = `${l.id}:${c.ch}`;
        const dk = (d: number) => dbKey(p.databases[d].name, p.databases[d].sha256);
        if (c.databases) app.assign[key] = c.databases.map(dk);
        if (c.mode) app.modes[key] = c.mode;
        if (c.dbModes) app.dbModes[key] = Object.fromEntries(c.dbModes.map((x) => [dk(x.db), x.mode]));
      }
      if (p.view.show === i) app.setView({ show: l.id });
      changed = true;
    });
    const dbs = app.dbs();
    dstates.forEach((st, i) => {
      if (st.state !== "found" || me.dbs.has(i)) return;
      me.dbs.add(i);
      const d = dbs[st.offered];
      if (d.s.encoding !== p.databases[i].encoding) app.send({ type: "dbEncoding", dbId: d.s.dbId, encoding: p.databases[i].encoding });
      if (setup) { app.setFolded("db", d.s.dbId, setup.foldedDbs.includes(i)); app.setDbcUtf8(d.s.dbId, setup.dbcUtf8.includes(i)); }
    });
    if (changed) app.configChanged();
    // Once every named file is open and read, the rest of the settings go back by themselves (once).
    const read = fstates.every((st) => st.state !== "found" || !now[st.offered].reading) && dstates.every((st) => st.state !== "found" || dbs[st.offered].s.status !== "reading");
    if (me.applied === "no" && allFound() && read) applyFiles(me);
    render();
  }

  function render(): void {
    const me = pending;
    if (!me) { $("projNeeds").innerHTML = ""; return; }
    const { p } = me;
    const logs = app.logs(), dbs = app.dbs();
    const { f: fstates, d: dstates } = states(me);
    const all = allFound();
    const row = (kind: string, name: string, sz: number, sha: string, st: string) =>
      `<tr><td>${kind}</td><td>${esc(name)}</td><td class="num">${sz >= 0 ? size(sz) : "NA"}</td><td class="mono small" title="${esc(sha)}">${esc(sha.slice(0, 12))}…</td><td>${st}</td></tr>`;
    const needed = fstates.filter((s, i) => p.files[i].sha256 && s.state !== "found").length + dstates.filter((s, i) => p.databases[i].sha256 && s.state !== "found").length;
    const pick = all ? "" : `
      <div class="projpick" id="projDrop">
        ${rememberOn && canRemember ? `<button type="button" class="primary" data-act="pickHandles">Choose these files</button>` : `<label class="button primary">Choose these files<input type="file" multiple data-act="pickFiles" class="sr-only" /></label>`}
        <label class="button">Choose the folder they are in<input type="file" webkitdirectory multiple data-act="pickDir" class="sr-only" /></label>
        ${me.remembered.length ? `<button type="button" data-act="remembered">Open the ${plural(me.remembered.length, "file")} remembered on this computer</button>` : ""}
        <span class="muted">or drop them here. Several at once, in any order: files are matched by name and size, databases by SHA-256; each log file's SHA-256 is checked while it is read.</span>
      </div>`;
    const applyBtn = me.applied === "no" && !all ? `<button type="button" data-act="apply">Put the settings back now, without the missing ${needed === 1 ? "file" : "files"}</button> `
      : me.applied === "done" ? `<button type="button" data-act="apply">Put the settings back again</button> ` : "";
    const outcome = me.applied === "waiting" ? `<p>Putting the settings back…</p>`
      : me.applied === "done" ? (me.problems.length ? `<p><strong>Not put back:</strong></p><ul class="bad">${me.problems.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : `<p class="ok">Every setting in the configuration has been put back.</p>`)
      : !all ? `<p class="muted">The settings that need these files (plots, cursors and zoom, the selected row, Convert's choices) are put back once every file is open and read.</p>` : `<p class="muted">Waiting for the files to be read…</p>`;
    const TAB_WORD: Record<string, string> = { overview: "Overview", trace: "Trace", plots: "Plots", diag: "Diagnostics", convert: "Convert", calc: "Calculated" };
    const tab = p.settings?.trace?.tab;
    const goBtn = me.applied === "done" && tab && tab !== "setup" ? `<button type="button" class="primary" data-act="tab" data-tab="${tab}">Open ${TAB_WORD[tab]}, the tab last used</button> ` : "";
    $("projNeeds").innerHTML = `
      <p>${all ? `Every file <strong>${esc(me.name)}</strong> names is open.` : `<strong>${esc(me.name)}</strong> names these files. Open them again: a web page is not told where a file is on your computer (only its name), so it cannot open them by itself.`}</p>
      ${me.errors.length ? `<ul class="small bad">${me.errors.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>` : ""}
      <div class="twrap"><table class="ctable"><thead><tr><th scope="col">Kind</th><th scope="col">Name</th><th scope="col">Size</th><th scope="col">SHA-256</th><th scope="col">State</th></tr></thead><tbody>
      ${p.files.map((f, i) => (f.sha256 ? row("Log", f.name, f.size, f.sha256, stateText(fstates[i], (k) => (logs[k].name !== f.name ? logs[k].name : ""), "Files")) : "")).join("")}
      ${p.databases.map((d, i) => (d.sha256 ? row(d.kind === "annex" ? "Digital Annex" : "Database", d.name, d.size, d.sha256, stateText(dstates[i], (k) => (dbs[k].s.name !== d.name ? dbs[k].s.name : ""), "Databases")) : "")).join("")}
      </tbody></table></div>
      ${pick}
      ${me.notes.length ? `<ul class="small">${me.notes.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
      ${outcome}
      <p>${goBtn}${applyBtn}<button type="button" data-act="done">Close this list</button></p>`;
  }

  // ---------------------------------------------------------------- controls

  $("projSave").addEventListener("click", save);
  $("projLoad").addEventListener("change", (e) => {
    const inp = e.target as HTMLInputElement;
    if (inp.files?.[0]) void load(inp.files[0]);
    inp.value = "";
  });
  const needs = $("projNeeds");
  needs.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("button[data-act]");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "done") { pending = null; update(); }
    else if (act === "apply" && pending) applyFiles(pending);
    else if (act === "pickHandles") void pickAndOffer();
    else if (act === "remembered") void openRemembered();
    else if (act === "tab") app.openTab(b.dataset.tab as TabName);
  });
  needs.addEventListener("change", (e) => {
    const inp = e.target as HTMLInputElement;
    if (inp.type !== "file" || !inp.files?.length) return;
    const list = [...inp.files];
    inp.value = "";
    void offer(list, inp.dataset.act === "pickDir" ? "folder" : "files");
  });
  // Files dropped on the list are offered to it (not to the Files panel); with remembering on, with their handles.
  needs.addEventListener("dragover", (e) => { if (pending) { e.preventDefault(); $("projDrop")?.classList.add("over"); } });
  needs.addEventListener("dragleave", () => $("projDrop")?.classList.remove("over"));
  needs.addEventListener("drop", (e) => {
    if (!pending || !e.dataTransfer?.files.length) return;
    e.preventDefault();
    e.stopPropagation();
    $("projDrop")?.classList.remove("over");
    const files = [...e.dataTransfer.files];
    // Handles must be asked for during the drop event itself.
    type WithHandle = DataTransferItem & { getAsFileSystemHandle?: () => Promise<Handle | null> };
    const asks = rememberOn ? [...e.dataTransfer.items].map((it) => (it.kind === "file" ? (it as WithHandle).getAsFileSystemHandle?.() : undefined)) : [];
    void (async () => {
      const map = new Map<File, Handle>();
      const hs = await Promise.all(asks.map((p) => p?.catch(() => null)));
      hs.forEach((h) => { if (h && h.kind === "file") { const f = files.find((x) => x.name === h.name); if (f) map.set(f, h); } });
      await offer(files, "files", map);
    })();
  });
  return { load: (f) => void load(f), update };
}
