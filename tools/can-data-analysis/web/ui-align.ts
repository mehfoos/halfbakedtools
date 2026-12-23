// "Line up files": the Set-up tab's table of where each file stands on the shared time line, placing files one after
// another, and lining two files up on an event picked in the trace. The arithmetic is in align.ts.
import { $, esc } from "./ui-common.ts";
import { fmtDateTime, fmtSeconds } from "./trace.ts";
import { allStart, byName, offsetToMatch, oneAfterAnother, places, type AlignFile } from "./align.ts";

export interface AlignHost {
  /** The files that hold frames or events (those the merged view shows), in the order opened. */
  files(): (AlignFile & { utc: boolean; reading: boolean; whole: boolean })[];
  setOffsets(offsets: Map<number, number>): void;
  /** The trace must draw its detail line again (its buttons depend on the reference). */
  redraw(): void;
}

const secs = (s: number) => `${s > 0 ? "+" : ""}${String(s)} s`;

export function initAlign(host: AlignHost) {
  /** The row picked first: its file and its time on the file's own clock (ns). */
  let ref: { fileId: number; ft: number } | null = null;
  let undo: { before: Map<number, number>; text: string } | null = null;

  const nameOf = (id: number) => host.files().find((f) => f.id === id)?.name ?? "";
  const offsets = () => new Map(host.files().map((f) => [f.id, f.offset] as const));

  function apply(next: Map<number, number>, text: string): void {
    undo = { before: offsets(), text };
    ref = null;
    host.setOffsets(next);
    update();
    host.redraw();
  }

  function bar(): void {
    const el = $("alignBar");
    el.hidden = !ref && !undo;
    if (ref) {
      el.innerHTML = `Lining up files: the reference is ${esc(fmtSeconds(ref.ft))} s in ${esc(nameOf(ref.fileId))} (that file's own time). Now select the row in another file where the same thing happens, and press "Same moment as the reference" under the trace. <button type="button" class="small" data-align="stop">Stop</button>`;
    } else if (undo) {
      el.innerHTML = `${esc(undo.text)} <button type="button" class="small" data-align="undo">Undo</button> <button type="button" class="small" data-align="close">Close</button>`;
    }
  }

  function table(): void {
    const files = host.files();
    const box = $("alignBox") as HTMLDetailsElement;
    box.hidden = files.length < 2;
    if (box.hidden) return;
    const every = allStart(files);
    const at = places(files);
    const moved = files.filter((f) => f.offset !== 0).length;
    $("alignNote").textContent = `${every ? "by the start time each file states" : "not every file states a start time"}${moved ? `, ${moved} with an offset` : ""}`;
    if (!box.open) return;
    const reading = files.some((f) => f.reading);
    const cut = files.filter((f) => !f.reading && !f.whole).length;
    $("alignTable").innerHTML = `<table class="data small"><thead><tr><th scope="col">File</th><th scope="col">Start stated in the file</th><th scope="col" class="num">Offset</th><th scope="col" class="num">First time, merged (s)</th><th scope="col" class="num">Last time, merged (s)</th></tr></thead><tbody>${
      files.map((f, k) => `<tr><td>${esc(f.name)}</td><td>${f.startMs === null ? "NA (not stated)" : esc(fmtDateTime(f.startMs, 0, f.utc)) + (f.utc ? "" : " (no time zone)")}</td><td class="num">${esc(secs(f.offset))}</td><td class="num">${at ? esc(fmtSeconds(at[k].from)) : "NA"}</td><td class="num">${at ? esc(fmtSeconds(at[k].to)) : "NA"}</td></tr>`).join("")}</tbody></table>`;
    const chain = $("alignChain") as HTMLButtonElement;
    chain.disabled = every || reading;
    $("alignChainNote").textContent = every
      ? "Not needed: every file states its start time."
      : reading ? "Available once every file has been read."
      : `Puts each file's first time at the last time of the file before it, in the order of their names (log 2 before log 10). This is an assumption: the real pause between the recordings is not in the files, so times across a join are not measured.${cut ? " A file that was not read to its end counts up to where reading stopped." : ""}`;
    ($("alignClear") as HTMLButtonElement).disabled = !moved;
  }

  function update(): void {
    const ids = new Set(host.files().map((f) => f.id));
    if (ref && !ids.has(ref.fileId)) ref = null;
    if (undo && [...undo.before.keys()].some((id) => !ids.has(id))) undo = null;
    bar();
    table();
  }

  $("alignBox").addEventListener("toggle", table);
  $("alignChain").addEventListener("click", () => {
    const files = host.files();
    if (allStart(files) || files.some((f) => f.reading)) return;
    // Where only some files state a start, those starts are not used either (the trace's rule).
    apply(oneAfterAnother(byName(files)), "Files placed one after another, in the order of their names. The pauses between them are not known.");
  });
  $("alignClear").addEventListener("click", () => apply(new Map(host.files().map((f) => [f.id, 0])), "All time offsets set to 0."));
  $("alignBar").addEventListener("click", (e) => {
    const what = ((e.target as HTMLElement).closest("button[data-align]") as HTMLElement | null)?.dataset.align;
    if (what === "undo" && undo) { const { before } = undo; undo = null; host.setOffsets(before); }
    else if (what === "stop") ref = null;
    else if (what === "close") undo = null;
    else return;
    update();
    host.redraw();
  });

  return {
    /** Files, their times or their offsets changed. */
    update,
    /** The buttons under the trace for a selected row; "" while there is only one file. */
    buttons(fileId: number): string {
      if (host.files().length < 2) return "";
      if (ref && ref.fileId !== fileId) return `<button type="button" class="small" data-align="match">Same moment as the reference</button>`;
      return ref ? "" : `<button type="button" class="small" data-align="ref">Line up another file with this row…</button>`;
    },
    press(what: string, fileId: number, ft: number): void {
      if (what === "ref") { ref = { fileId, ft }; undo = null; update(); host.redraw(); return; }
      if (what !== "match" || !ref || ref.fileId === fileId) return;
      const files = host.files();
      const a = files.find((f) => f.id === ref!.fileId), b = files.find((f) => f.id === fileId);
      if (!a || !b) return;
      const v = offsetToMatch(files, a, ref.ft, b, ft);
      apply(new Map([[b.id, v]]), `${b.name} now has a time offset of ${secs(v)} (it was ${secs(b.offset)}), so the two rows stand at the same time. Only that file moved.`);
    },
  };
}
