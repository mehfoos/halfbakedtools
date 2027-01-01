// Beside the trace: the selected frame's signals with their values, a Plot button for each, and a button that shows
// only its identifier. The words about the row (main.ts showDetail) stay below them in the same panel. Browser only.
import type { App } from "./ui-common.ts";
import { $, esc } from "./ui-common.ts";
import type { LayoutOut } from "./worker.ts";
import { fmtId } from "./trace.ts";
import { entriesOf } from "./ui-signals.ts";
import type { SigEntry } from "./ui-signals.ts";
import { toast } from "./toast.ts";

/** The frame selected in the trace: its row in the view, and what it is. */
export interface Picked { row: number; fileId: number; ch: number; id: number; ext: boolean }
export interface InspectUi {
  /** The selected frame, or null (nothing, an event, an error frame, a transport session). `v` changes with the view. */
  select(p: Picked | null, v: number): void;
  onLayout(r: number, out: LayoutOut): void;
}

export function initInspect(app: App, h: { ask(r: number): void; only(id: number, ext: boolean, ch: number): void; addSignal(e: SigEntry): void }): InspectUi {
  const el = $("inspect");
  let cur: Picked | null = null, key = "", out: LayoutOut | null = null, catalogued = false;

  const entryOf = (pid: string, name: string) => entriesOf().find((e) => cur && e.ref.file === cur.fileId && e.ref.ch === cur.ch && e.ref.pid === pid && e.ref.signal === name && (e.ref.id !== null ? e.ref.id === cur.id && e.ref.ext === cur.ext : e.ref.sa === (cur.id & 0xff)));

  function draw(): void {
    el.hidden = !cur;
    if (!cur) { el.innerHTML = ""; return; }
    const only = `<p class="iact"><button type="button" class="small" data-a="only">Show only ${fmtId(cur.id, cur.ext)}</button></p>`;
    if (!out) { el.innerHTML = `<h3>Signals</h3><p class="muted">Decoding…</p>${only}`; return; }
    const several = out.defs.length > 1;
    const tables = out.defs.map((d) => {
      const sig = d.signals.filter((g) => g.present), away = d.signals.length - sig.length;
      return `<h3>${esc(d.longName ?? d.name)}${several ? ` <span class="muted">(${esc(d.dbName)})</span>` : ""}</h3>${sig.length ? `<table class="isig"><thead><tr><th scope="col">Signal</th><th scope="col" class="num">Value</th><th scope="col"><span class="sr-only">Plot</span></th></tr></thead><tbody>${sig.map((g) => {
        const v = g.value, name = esc(g.longName ?? g.name);
        // As in the trace: 15 significant digits with trailing zeros dropped; the full value is in the tooltip.
        const val = v && v.phys !== null ? `<span title="${v.phys}">${Number(v.phys.toPrecision(15))}</span> ${esc(g.unit)}` : "NA";
        return `<tr><th scope="row">${name}</th><td class="num">${val}${v?.text ? `<br><span class="itext">${esc(v.text)}</span>` : ""}${v?.note ? `<br><span class="itext muted">${esc(v.note)}</span>` : ""}</td><td>${entryOf(d.pid, g.name) ? `<button type="button" class="small" data-pid="${esc(d.pid)}" data-sig="${esc(g.name)}" aria-label="Plot ${name}">Plot</button>` : ""}</td></tr>`;
      }).join("")}</tbody></table>` : `<p class="muted">No signal is present in this frame.</p>`}${away && sig.length ? `<p class="muted">${away} more ${away === 1 ? "is" : "are"} not present in this frame (multiplexed).</p>` : ""}`;
    }).join("");
    el.innerHTML = (tables || `<h3>Signals</h3><p class="muted">${out.state === "clash" ? "Databases define this identifier differently: choose one under Set-up." : "No open database names this identifier."}</p>`) + only;
  }

  el.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest("button");
    if (!b || !cur) return;
    if (b.dataset.a === "only") { h.only(cur.id, cur.ext, cur.ch); return; }
    const en = b.dataset.sig ? entryOf(b.dataset.pid!, b.dataset.sig) : undefined;
    if (en) { h.addSignal(en); toast(`${en.sig.longName ?? en.sig.name} is plotted.`, [["Open Plots", () => app.openTab("plots")]]); }
  });

  return {
    select(p, v) {
      const k = p ? `${v}/${p.row}` : "";
      if (k === key) return;
      key = k; cur = p; out = null;
      draw();
      if (!p) return;
      h.ask(p.row);
      if (!catalogued) { catalogued = true; app.whenCatalogue(() => { if (cur && out) draw(); }); }
    },
    onLayout(r, o) { if (cur && r === cur.row) { out = o; draw(); } },
  };
}
