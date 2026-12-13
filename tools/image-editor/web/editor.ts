// The "Edit a photo" page: open one picture, crop and rotate, adjust, add text, then save in any format.
// Edits are kept as a small description (web/render.ts, Edits) and drawn again from the original each time, so
// nothing is lost until the picture is saved. Undo and redo step through those descriptions.
import { ACCEPT, WRITABLE, formatById, outName, type FormatId } from "./formats.ts";
import { SLIDERS, NO_ADJUST, type Adjust } from "./adjust.ts";
import { NO_GEOMETRY, FULL, RATIOS, drag, fitRatio, turnedSize, clampRect, resizeTo, type Handle, type Rect } from "./geometry.ts";
import { render, finishedSize, textBox, drawText, FONT_LABEL, type Edits, type TextItem } from "./render.ts";
import { open, save, download, scaled, Unsupported, MAX_PIXELS } from "./codec.ts";
import { ENGINE_SIZE } from "./engine.ts";
import { size } from "./target.ts";

type Mode = "crop" | "adjust" | "text" | "save";

const PREVIEW_LONG = 1400;   // longest side of the on-screen preview, in pixels
const clone = (e: Edits): Edits => JSON.parse(JSON.stringify(e));
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {}, ...kids: (Node | string)[]) => {
  const n = document.createElement(tag);
  const { class: cls, ...rest } = props as { class?: string };
  if (cls) n.className = cls;
  Object.assign(n, rest);
  n.append(...kids);
  return n;
};
const btn = (label: string, on: () => void, cls = "") => { const b = el("button", { type: "button", class: cls, textContent: label }); b.addEventListener("click", on); return b; };

export function start(root: HTMLElement) {
  let file: File | null = null, source: HTMLCanvasElement | null = null, preview: HTMLCanvasElement | null = null;
  let format: FormatId = "jpeg";
  let edits: Edits = { geo: { ...NO_GEOMETRY }, adj: { ...NO_ADJUST }, texts: [] };
  let history: Edits[] = [], at = -1, mode: Mode = "crop", ratioId = "free", selected = -1, comparing = false;

  const input = el("input", { type: "file", accept: ACCEPT, hidden: true });
  const status = el("p", { class: "status sans", role: "status" });
  const drop = el("div", { class: "drop sans" },
    el("p", { class: "big" }, "Choose a picture, or drop it here"),
    btn("Choose a picture", () => input.click(), "primary"),
    el("p", { class: "small muted", textContent: "JPEG, PNG, WebP, AVIF, HEIC, GIF, TIFF, JPEG XL, PSD and more. It stays on your device." }));
  const undoB = btn("Undo", () => step(-1)), redoB = btn("Redo", () => step(1));
  const compareB = btn("Hold to compare", () => {}, "compare");
  const resetB = btn("Reset all", () => { commit({ geo: { ...NO_GEOMETRY }, adj: { ...NO_ADJUST }, texts: [] }); ratioId = "free"; selected = -1; show(); });
  const openB = btn("Open another", () => input.click());
  const info = el("p", { class: "info small sans muted" });
  const canvasBox = el("div", { class: "canvasbox" });
  const stage = el("div", { class: "stage" }, canvasBox);
  const panel = el("div", { class: "panel sans" });
  const modes = el("nav", { class: "modes sans", ariaLabel: "Editing tools" });
  const MODES: [Mode, string, string][] = [["crop", "Crop & rotate", "⟲"], ["adjust", "Adjust", "☀"], ["text", "Text", "T"], ["save", "Save", "⤓"]];
  for (const [m, label, icon] of MODES) {
    const b = el("button", { type: "button", class: "mode" }, el("span", { class: "mi", ariaHidden: "true", textContent: icon }), el("span", { textContent: label }));
    b.dataset.mode = m;
    b.addEventListener("click", () => { mode = m; selected = mode === "text" ? selected : -1; show(); });
    modes.append(b);
  }
  const work = el("div", { class: "work", hidden: true },
    el("div", { class: "bar sans" }, undoB, redoB, compareB, resetB, openB), info, stage, modes, panel);
  root.append(drop, work, status, input);

  // --- Opening ---------------------------------------------------------------------------------------------------
  input.addEventListener("change", () => { if (input.files?.[0]) load(input.files[0]); input.value = ""; });
  for (const t of [drop, stage]) {
    t.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
    t.addEventListener("dragleave", () => drop.classList.remove("over"));
    t.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); const f = e.dataTransfer?.files[0]; if (f) load(f); });
  }

  async function load(f: File) {
    status.textContent = `Opening ${f.name}…`;
    try {
      const o = await open(f, () => { status.textContent = `Opening ${f.name} (loading the format reader, about ${ENGINE_SIZE}, once)…`; });
      file = f; source = o.canvas; format = o.format;
      const k = Math.min(1, PREVIEW_LONG / Math.max(source.width, source.height));
      preview = scaled(source, k);
      history = []; at = -1; ratioId = "free"; selected = -1;
      commit({ geo: { ...NO_GEOMETRY }, adj: { ...NO_ADJUST }, texts: [] });
      saveName.value = outName(f.name, defaultOut(), "edited");
      drop.hidden = true; work.hidden = false; mode = "crop";
      status.textContent = o.reduced
        ? `Opened. This picture (${o.reduced.from[0]} × ${o.reduced.from[1]} pixels) was reduced to ${source.width} × ${source.height}, the largest this tool handles (${(MAX_PIXELS / 1e6).toFixed(1)} megapixels).`
        : "";
      show();
    } catch (e) {
      status.textContent = e instanceof Unsupported ? e.message : `Couldn't open ${f.name}: ${(e as Error).message}`;
    }
  }

  const defaultOut = (): FormatId => (formatById(format).engineWrite || formatById(format).browserWrite ? format : "jpeg");

  // --- History ---------------------------------------------------------------------------------------------------
  function commit(next: Edits) {
    history = history.slice(0, at + 1);
    history.push(clone(next)); at = history.length - 1;
    edits = clone(next);
  }
  function step(d: number) {
    if (at + d < 0 || at + d >= history.length) return;
    at += d; edits = clone(history[at]); selected = Math.min(selected, edits.texts.length - 1); show();
  }
  /** Live change (while dragging a slider): drawn but not yet a step in the history. */
  function live(next: Edits) { edits = next; draw(); }

  compareB.addEventListener("pointerdown", () => { comparing = true; draw(); });
  for (const ev of ["pointerup", "pointerleave", "pointercancel"]) compareB.addEventListener(ev, () => { if (comparing) { comparing = false; draw(); } });

  // --- Drawing ---------------------------------------------------------------------------------------------------
  let raf = 0;
  function draw() { cancelAnimationFrame(raf); raf = requestAnimationFrame(drawNow); }
  function drawNow() {
    if (!preview || !source) return;
    const pw = preview.width, ph = preview.height;
    const e = comparing ? { geo: { ...NO_GEOMETRY }, adj: { ...NO_ADJUST }, texts: [] } : edits;
    const c = render(preview, pw, ph, e, { crop: mode !== "crop" || comparing, texts: mode !== "text" || comparing });
    c.className = "pic";
    canvasBox.replaceChildren(c);
    if (!comparing && mode === "crop") cropOverlay(c);
    if (!comparing && mode === "text") textOverlay(c);
    const out = finishedSize(source.width, source.height, edits.geo);
    info.textContent = `${file?.name ?? ""} · ${formatById(format).label} · ${size(file?.size ?? 0)} · ${source.width} × ${source.height}${out.w !== source.width || out.h !== source.height ? ` → ${out.w} × ${out.h}` : ""}`;
    undoB.disabled = at <= 0; redoB.disabled = at >= history.length - 1;
  }

  // --- Crop overlay ----------------------------------------------------------------------------------------------
  function cropOverlay(c: HTMLCanvasElement) {
    const box = el("div", { class: "cropbox" });
    const handles: Handle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
    for (const h of handles) { const d = el("div", { class: `h h-${h}` }); d.dataset.h = h; box.append(d); }
    box.dataset.h = "move";
    const place = (r: Rect) => Object.assign(box.style, { left: `${r.x * 100}%`, top: `${r.y * 100}%`, width: `${r.w * 100}%`, height: `${r.h * 100}%` });
    place(edits.geo.crop);
    canvasBox.append(box);
    box.addEventListener("pointerdown", (ev) => {
      const h = ((ev.target as HTMLElement).dataset.h ?? "move") as Handle;
      ev.preventDefault();
      box.setPointerCapture(ev.pointerId);
      const rect = c.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY, start = { ...edits.geo.crop };
      const t = turnedSize(source!.width, source!.height, edits.geo.turns);
      const ratio = currentRatio();
      const move = (e: PointerEvent) => {
        const r = drag(start, h, (e.clientX - x0) / rect.width, (e.clientY - y0) / rect.height, t.w, t.h, ratio);
        edits.geo.crop = r; place(r); updateCropInfo();
      };
      const up = () => { box.removeEventListener("pointermove", move); box.removeEventListener("pointerup", up); box.removeEventListener("pointercancel", up); commit(edits); drawNow(); };
      box.addEventListener("pointermove", move); box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
    });
  }
  function currentRatio(): number | undefined {
    if (ratioId === "free") return undefined;
    if (ratioId === "original") { const t = turnedSize(source!.width, source!.height, edits.geo.turns); return t.w / t.h; }
    return RATIOS.find((r) => r.id === ratioId)?.ratio;
  }
  const cropInfo = el("span", { class: "small muted" });
  function updateCropInfo() { const o = finishedSize(source!.width, source!.height, edits.geo); cropInfo.textContent = `${o.w} × ${o.h} pixels`; }

  // --- Text overlay ----------------------------------------------------------------------------------------------
  function textOverlay(c: HTMLCanvasElement) {
    // The picture is drawn without text; each text is drawn on its own layer so it can be moved smoothly.
    const layer = el("canvas", { class: "textlayer" });
    layer.width = c.width; layer.height = c.height;
    canvasBox.append(layer);
    const ctx = layer.getContext("2d")!;
    const paint = () => {
      ctx.clearRect(0, 0, layer.width, layer.height);
      edits.texts.forEach((t) => drawText(ctx, t, layer.width, layer.height));
      canvasBox.querySelectorAll(".textbox").forEach((n) => n.remove());
      edits.texts.forEach((t, i) => {
        const b = textBox(ctx, t, layer.width, layer.height);
        const d = el("div", { class: `textbox${i === selected ? " on" : ""}`, title: "Drag to move" });
        Object.assign(d.style, { left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` });
        d.addEventListener("pointerdown", (ev) => {
          ev.preventDefault(); d.setPointerCapture(ev.pointerId);
          if (selected !== i) { selected = i; textPanel(); }
          const rect = layer.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY, sx = t.x, sy = t.y;
          const move = (e: PointerEvent) => { t.x = Math.min(1, Math.max(0, sx + (e.clientX - x0) / rect.width)); t.y = Math.min(1, Math.max(0, sy + (e.clientY - y0) / rect.height)); paint(); };
          const up = () => { d.removeEventListener("pointermove", move); d.removeEventListener("pointerup", up); commit(edits); paint(); };
          d.addEventListener("pointermove", move); d.addEventListener("pointerup", up);
        });
        canvasBox.append(d);
      });
    };
    paint();
    repaintText = paint;
  }
  let repaintText = () => {};

  // --- Panels ----------------------------------------------------------------------------------------------------
  function show() {
    modes.querySelectorAll<HTMLButtonElement>(".mode").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
    if (mode === "crop") cropPanel();
    else if (mode === "adjust") adjustPanel();
    else if (mode === "text") textPanel();
    else savePanel();
    drawNow();
  }

  function cropPanel() {
    const g = edits.geo;
    const turn = (d: number) => { const n = clone(edits); n.geo.turns = (g.turns + d + 4) % 4; n.geo.crop = FULL; if (ratioId !== "free") n.geo.crop = applyRatio(n); commit(n); show(); };
    // Flips act on the picture as it is shown: after a quarter turn, "left to right" is the original's up and down.
    const flip = (horizontal: boolean) => { const n = clone(edits); if (horizontal !== (g.turns % 2 === 1)) n.geo.flipH = !g.flipH; else n.geo.flipV = !g.flipV; commit(n); show(); };
    const angle = el("input", { type: "range", min: "-45", max: "45", step: "0.5", value: String(g.angle) });
    const angleOut = el("output", { textContent: `${g.angle}°` });
    angle.addEventListener("input", () => { angleOut.textContent = `${angle.value}°`; live({ ...edits, geo: { ...edits.geo, angle: Number(angle.value) } }); });
    angle.addEventListener("change", () => commit(edits));
    const chips = el("div", { class: "chips", role: "group", ariaLabel: "Shape" });
    for (const r of RATIOS) {
      const b = btn(r.label, () => { ratioId = r.id; const n = clone(edits); n.geo.crop = r.id === "free" ? n.geo.crop : applyRatio(n); commit(n); show(); }, "chip");
      b.setAttribute("aria-pressed", String(ratioId === r.id));
      chips.append(b);
    }
    updateCropInfo();
    panel.replaceChildren(
      el("div", { class: "row" }, btn("↺ Rotate left", () => turn(-1)), btn("↻ Rotate right", () => turn(1)), btn("⇋ Flip left to right", () => flip(true)), btn("⇵ Flip upside down", () => flip(false))),
      el("label", { class: "slider" }, el("span", { textContent: "Straighten" }), angle, angleOut),
      el("p", { class: "small muted", textContent: "Shape of the crop. Drag the corners or edges of the box on the picture; drag inside it to move it." }),
      chips,
      el("div", { class: "row" }, btn("Undo crop", () => { const n = clone(edits); n.geo.crop = FULL; ratioId = "free"; commit(n); show(); }), cropInfo));
  }
  function applyRatio(n: Edits): Rect {
    const t = turnedSize(source!.width, source!.height, n.geo.turns), r = currentRatio();
    return r ? fitRatio(t.w, t.h, r, n.geo.crop) : clampRect(n.geo.crop);
  }

  function adjustPanel() {
    const rows = SLIDERS.map((s) => {
      const r = el("input", { type: "range", min: String(s.min), max: "100", step: "1", value: String(edits.adj[s.key]) });
      const out = el("output", { textContent: String(edits.adj[s.key]) });
      r.addEventListener("input", () => { out.textContent = r.value; live({ ...edits, adj: { ...edits.adj, [s.key]: Number(r.value) } as Adjust }); });
      r.addEventListener("change", () => commit(edits));
      // Double-click (or double-tap) a slider's name to put it back to 0.
      const name = el("span", { textContent: s.label, title: `${s.help} Double-click to reset.` });
      name.addEventListener("dblclick", () => { r.value = "0"; out.textContent = "0"; commit({ ...edits, adj: { ...edits.adj, [s.key]: 0 } }); draw(); });
      return el("label", { class: "slider" }, name, r, out);
    });
    panel.replaceChildren(el("div", { class: "sliders" }, ...rows),
      el("div", { class: "row" }, btn("Reset sliders", () => { commit({ ...edits, adj: { ...NO_ADJUST } }); show(); }),
        el("span", { class: "small muted", textContent: "Double-click a slider's name to reset it." })));
  }

  function textPanel() {
    const add = btn("Add text", () => {
      const n = clone(edits);
      n.texts.push({ text: "Your text", x: 0.5, y: 0.5, size: 0.08, colour: "#ffffff", box: "rgba(0,0,0,0.55)", font: "sans-serif", bold: true, align: "center" });
      selected = n.texts.length - 1; commit(n); show();
    }, "primary");
    const t = edits.texts[selected];
    if (!t) {
      panel.replaceChildren(el("div", { class: "row" }, add,
        el("span", { class: "small muted", textContent: edits.texts.length ? "Tap a text on the picture to change it, or drag it to move it." : "" })));
      return;
    }
    const upd = (f: (x: TextItem) => void, final = false) => { f(t); repaintText(); if (final) commit(edits); };
    const words = el("textarea", { rows: 2, value: t.text, ariaLabel: "Text" });
    words.addEventListener("input", () => upd((x) => { x.text = words.value || " "; }));
    words.addEventListener("change", () => commit(edits));
    const sizeR = el("input", { type: "range", min: "1", max: "40", step: "0.5", value: String(t.size * 100) });
    sizeR.addEventListener("input", () => upd((x) => { x.size = Number(sizeR.value) / 100; }));
    sizeR.addEventListener("change", () => commit(edits));
    const colour = el("input", { type: "color", value: t.colour, ariaLabel: "Text colour" });
    colour.addEventListener("input", () => upd((x) => { x.colour = colour.value; }));
    colour.addEventListener("change", () => commit(edits));
    const box = el("select", { ariaLabel: "Background" },
      el("option", { value: "none", textContent: "No background" }), el("option", { value: "rgba(0,0,0,0.55)", textContent: "Dark box" }),
      el("option", { value: "rgba(255,255,255,0.8)", textContent: "Light box" }), el("option", { value: "#000000", textContent: "Black box" }), el("option", { value: "#ffffff", textContent: "White box" }));
    box.value = t.box;
    box.addEventListener("change", () => upd((x) => { x.box = box.value; }, true));
    const font = el("select", { ariaLabel: "Font" }, ...(Object.keys(FONT_LABEL) as TextItem["font"][]).map((f) => el("option", { value: f, textContent: FONT_LABEL[f] })));
    font.value = t.font;
    font.addEventListener("change", () => upd((x) => { x.font = font.value as TextItem["font"]; }, true));
    const bold = el("input", { type: "checkbox", checked: t.bold });
    bold.addEventListener("change", () => upd((x) => { x.bold = bold.checked; }, true));
    const align = el("select", { ariaLabel: "Alignment" }, el("option", { value: "left", textContent: "Left" }), el("option", { value: "center", textContent: "Centre" }), el("option", { value: "right", textContent: "Right" }));
    align.value = t.align;
    align.addEventListener("change", () => upd((x) => { x.align = align.value as TextItem["align"]; }, true));
    panel.replaceChildren(
      words,
      el("label", { class: "slider" }, el("span", { textContent: "Size" }), sizeR),
      el("div", { class: "row" }, el("label", {}, "Colour ", colour), box, font, align, el("label", {}, bold, " Bold")),
      el("div", { class: "row" }, add, btn("Delete this text", () => { const n = clone(edits); n.texts.splice(selected, 1); selected = -1; commit(n); show(); }), btn("Done", () => { selected = -1; show(); })));
  }

  // Save panel: format, quality, size, name.
  const saveFmt = el("select", { ariaLabel: "Format" }, ...WRITABLE.map((f) => el("option", { value: f.id, textContent: f.label })));
  const saveQ = el("input", { type: "range", min: "10", max: "100", step: "1", value: "90" });
  const saveQOut = el("output", { textContent: "90%" });
  const saveW = el("input", { type: "number", min: "1", inputMode: "numeric", placeholder: "width" });
  const saveName = el("input", { type: "text", ariaLabel: "File name" });
  const saveMsg = el("p", { class: "small", role: "status" });
  saveQ.addEventListener("input", () => { saveQOut.textContent = `${saveQ.value}%`; });
  saveFmt.addEventListener("change", () => { saveName.value = saveName.value.replace(/\.[^.]+$/, "") + "." + formatById(saveFmt.value as FormatId).exts[0]; savePanel(); });
  function savePanel() {
    if (!saveFmt.value || !WRITABLE.some((f) => f.id === saveFmt.value)) saveFmt.value = defaultOut();
    const f = formatById(saveFmt.value as FormatId), o = finishedSize(source!.width, source!.height, edits.geo);
    saveW.placeholder = String(o.w);
    panel.replaceChildren(
      el("div", { class: "row" }, el("label", {}, "Format ", saveFmt), f.note ? el("span", { class: "small muted", textContent: f.note }) : ""),
      f.quality ? el("label", { class: "slider" }, el("span", { textContent: "Quality" }), saveQ, saveQOut) : el("p", { class: "small muted", textContent: `${f.label} keeps every pixel exactly (no quality setting).` }),
      !f.alpha ? el("p", { class: "small muted", textContent: `${f.label} can't store transparency: see-through parts become white.` }) : "",
      el("div", { class: "row" }, el("label", {}, "Width ", saveW), el("span", { class: "small muted", textContent: `pixels (now ${o.w} × ${o.h}; leave empty to keep; the height follows)` })),
      el("div", { class: "row" }, el("label", { class: "grow" }, "Name ", saveName)),
      el("div", { class: "row" }, btn("Save picture", doSave, "primary")),
      saveMsg,
      el("p", { class: "small muted", textContent: "Saving leaves out the photo's hidden details (camera, place, date)." }));
  }
  async function doSave() {
    if (!source) return;
    const id = saveFmt.value as FormatId;
    saveMsg.textContent = "Saving…";
    await new Promise((r) => setTimeout(r, 30));
    try {
      let out = render(source, source.width, source.height, edits);
      const want = Number(saveW.value);
      if (want > 0 && want !== out.width) {
        const s = resizeTo(out.width, out.height, { width: want });
        const c = document.createElement("canvas");
        c.width = s.w; c.height = s.h;
        const ctx = c.getContext("2d")!;
        ctx.imageSmoothingQuality = "high"; ctx.drawImage(out, 0, 0, s.w, s.h);
        out = c;
      }
      const blob = await save(out, id, Number(saveQ.value) / 100, () => { saveMsg.textContent = `Saving (loading the format writer, about ${ENGINE_SIZE}, once)…`; });
      const name = saveName.value.trim() || outName(file!.name, id, "edited");
      download(blob, name);
      saveMsg.textContent = `Saved ${name}: ${size(blob.size)}, ${out.width} × ${out.height} pixels (the original was ${size(file!.size)}).`;
    } catch (e) { saveMsg.textContent = `Couldn't save: ${(e as Error).message}`; }
  }
}
