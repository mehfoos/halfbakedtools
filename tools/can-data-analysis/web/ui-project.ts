// The Project panel: saves the set-up as a .json file the visitor downloads (a link to data held in the page; nothing
// goes over the network), and loads one back, listing the files it needs until the visitor has opened them again.
import { $, esc, nf, size } from "./ui-common.ts";
import type { App } from "./ui-common.ts";
import {
  PROJECT_KIND, PROJECT_VERSION, serialiseProject, parseProject, matchFiles, toBase64, fromBase64, sha256Hex,
} from "./project.ts";
import type { Project, ProjectChannel, NeedState } from "./project.ts";
import { dbKey } from "./dbset.ts";

export interface ProjectPanel {
  load(file: File): void;
  /** Files, databases or checksums changed: match a loaded project's needs again. */
  update(): void;
}

export function initProjectPanel(app: App): ProjectPanel {
  let pending: { p: Project; files: Set<number>; dbs: Set<number>; errors: string[]; name: string } | null = null;
  let saveWhenReady = false;
  const status = (t: string) => { $("projStatus").textContent = t; };

  function build(): Project | string {
    const logs = app.logs();
    const waiting = logs.filter((l) => !l.sha256);
    if (waiting.length) return `Still working out the SHA-256 of ${nf(waiting.length)} file${waiting.length > 1 ? "s" : ""} (${waiting.map((l) => l.name).join(", ")}). The project is saved as soon as that is done.`;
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
    };
  }

  function save(): void {
    const p = build();
    if (typeof p === "string") { saveWhenReady = true; status(p); return; }
    saveWhenReady = false;
    const blob = new Blob([serialiseProject(p)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `can-project-${p.saved.slice(0, 10)}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
    status(`Saved ${a.download}: ${nf(p.files.length)} log file${p.files.length === 1 ? "" : "s"} and ${nf(p.databases.length)} database${p.databases.length === 1 ? "" : "s"} named${p.calculated ? `, ${nf(p.calculated.length)} calculated signal${p.calculated.length === 1 ? "" : "s"}` : ""}${p.databases.some((d) => d.base64) ? ", database text included" : ""}${p.databases.some((d) => d.kind === "annex") ? " (the Digital Annex by name and checksum only)" : ""}. The log files themselves are not in it.`);
  }

  async function load(file: File): Promise<void> {
    let text: string;
    try { text = await file.text(); } catch (e) { status(`${file.name} could not be read: ${(e as Error).message}`); return; }
    const { project, errors } = parseProject(text);
    if (!project) { status(`${file.name}: ${errors.join(" ")}`); return; }
    pending = { p: project, files: new Set(), dbs: new Set(), errors, name: file.name };
    // Settings that name no file apply at once; choices are keyed by database name and SHA-256 already.
    Object.assign(app.choices.messages, project.choices.messages);
    Object.assign(app.choices.priority, project.choices.priority);
    app.setFilter(project.filter);
    app.setView({ mode: project.view.mode, timeMode: project.view.timeMode, j1939: project.view.j1939, hideTp: project.view.hideTp, compact: project.view.compact === true });
    if (project.calculated) app.setCalc(project.calculated);
    // Databases whose text is in the file: checked against their SHA-256, then opened.
    const open = new Set(app.dbs().map((d) => d.s.key));
    for (const d of project.databases) {
      if (!d.base64) continue;
      let bytes: Uint8Array;
      try { bytes = fromBase64(d.base64); } catch { errors.push(`The text of ${d.name} in the project file is damaged and was not used.`); continue; }
      const hex = await sha256Hex(bytes);
      if (hex !== d.sha256) { errors.push(`The text of ${d.name} in the project file does not match its SHA-256 and was not used.`); continue; }
      if (!open.has(dbKey(d.name, hex))) app.addDbBytes(d.name, bytes, d.encoding);
    }
    app.configChanged();
    status(`Loaded ${file.name} (saved ${project.saved ? project.saved.replace("T", " ").slice(0, 19) + " UTC" : "at a time not stated"}).`);
    update();
  }

  function stateText(st: NeedState, offeredName: (k: number) => string, where: string): string {
    if (st.state === "found") return `<span class="ok">open</span>${offeredName(st.offered) ? ` as ${esc(offeredName(st.offered))}` : ""}`;
    if (st.state === "wrong") return `<span class="bad">a file with this name is open, but its content differs (SHA-256 ${esc(st.sha256.slice(0, 12))}…): not used</span>`;
    return `<span class="muted">waiting: open it in ${where}</span>`;
  }

  function update(): void {
    if (saveWhenReady && !app.logs().some((l) => !l.sha256)) save();
    if (!pending) { $("projNeeds").innerHTML = ""; return; }
    const { p } = pending;
    const logs = app.logs();
    const fstates = matchFiles(p.files, logs.map((l) => ({ name: l.name, size: l.size, sha256: l.sha256 })));
    let changed = false;
    fstates.forEach((st, i) => {
      if (st.state !== "found" || pending!.files.has(i)) return;
      pending!.files.add(i);
      const l = logs[st.offered], want = p.files[i];
      if (want.offset) app.setOffset(l.id, want.offset);
      if (want.format && l.format !== want.format) app.rereadAs(l.id, want.format);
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
    const dstates = matchFiles(p.databases, dbs.map((d) => ({ name: d.s.name, size: d.s.size, sha256: d.s.sha256 })));
    dstates.forEach((st, i) => {
      if (st.state !== "found" || pending!.dbs.has(i)) return;
      pending!.dbs.add(i);
      const d = dbs[st.offered];
      if (d.s.encoding !== p.databases[i].encoding) app.send({ type: "dbEncoding", dbId: d.s.dbId, encoding: p.databases[i].encoding });
    });
    if (changed) app.configChanged();
    const all = fstates.every((s) => s.state === "found") && dstates.every((s) => s.state === "found");
    const row = (kind: string, name: string, sz: number, sha: string, st: string) =>
      `<tr><td>${kind}</td><td>${esc(name)}</td><td class="num">${sz >= 0 ? size(sz) : "NA"}</td><td class="mono small" title="${esc(sha)}">${esc(sha.slice(0, 12))}…</td><td>${st}</td></tr>`;
    $("projNeeds").innerHTML = `
      <p>${all ? "Every file the project names is open." : `The project <strong>${esc(pending.name)}</strong> names these files. Open them again (drop them on the Files or Databases panel); they are matched by content (SHA-256), whatever their name.`}</p>
      ${pending.errors.length ? `<ul class="small bad">${pending.errors.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>` : ""}
      <div class="twrap"><table class="ctable"><thead><tr><th scope="col">Kind</th><th scope="col">Name</th><th scope="col">Size</th><th scope="col">SHA-256</th><th scope="col">State</th></tr></thead><tbody>
      ${p.files.map((f, i) => (f.sha256 ? row("Log", f.name, f.size, f.sha256, stateText(fstates[i], (k) => (logs[k].name !== f.name ? logs[k].name : ""), "Files")) : "")).join("")}
      ${p.databases.map((d, i) => (d.sha256 ? row("Database", d.name, d.size, d.sha256, stateText(dstates[i], (k) => (dbs[k].s.name !== d.name ? dbs[k].s.name : ""), "Databases")) : "")).join("")}
      </tbody></table></div>
      <p><button type="button" id="projDone">${all ? "Close this list" : "Stop waiting for these files"}</button></p>`;
  }

  $("projSave").addEventListener("click", save);
  $("projLoad").addEventListener("change", (e) => {
    const inp = e.target as HTMLInputElement;
    if (inp.files?.[0]) void load(inp.files[0]);
    inp.value = "";
  });
  $("projNeeds").addEventListener("click", (e) => {
    if ((e.target as HTMLElement).id === "projDone") { pending = null; update(); }
  });
  return { load: (f) => void load(f), update };
}
