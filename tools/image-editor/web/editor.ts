// The "Edit a photo" page: open one picture, then crop and rotate, adjust, filters, text, draw, more tools (curves,
// colour, details, frame), and save in any format. Edits are kept as a description (web/render.ts, Edits) and drawn
// again from the original each time, so nothing is lost until the picture is saved. Undo and redo step through them.
import { ACCEPT, WRITABLE, formatById, outName, type FormatId } from "./formats.ts";
import { SLIDERS, NO_ADJUST, neutralise, type Adjust } from "./adjust.ts";
import { NO_LOOK, BANDS, BAND_HUE, curveTable, parseCube, type Band, type BwFilter, type Lut } from "./look.ts";
import { NO_GEOMETRY, FULL, RATIOS, drag, fitRatio, turnedSize, clampRect, resizeTo, type Handle, type Rect } from "./geometry.ts";
import { render, renderPicture, addOver, croppedSize, finishedSize, textBox, drawText, FONT_LABEL, type Edits, type TextItem } from "./render.ts";
import { drawLine, drawMark, areaPx, MARK_LABEL, isArea, type Mark, type MarkKind } from "./marks.ts";
import { NO_FRAME } from "./frame.ts";
import { NO_LENS, NO_BLEND, LOCAL_SLIDERS, type Blend, type Local, type LocalAdj, type LensBlur } from "./local.ts";
import { FILTERS, applyFilter } from "./filters.ts";
import { open, save, download, scaled, Unsupported, MAX_PIXELS } from "./codec.ts";
import { ENGINE_SIZE, decodeFrames, encodeFrames } from "./engine.ts";
import { isAnimated, type Frames } from "./magick.ts";
import { forScreen, forSaving } from "./offpage.ts";
import { here } from "./pixels.ts";
import { size } from "./target.ts";
import { warnIfUnsaved } from "@site/lib/unsaved.ts";

type Mode = "crop" | "adjust" | "filters" | "retouch" | "text" | "draw" | "more" | "save";
type Retouch = "heal" | "brush" | "point" | "blur";
type More = "curves" | "colour" | "details" | "frame" | "double";

const PREVIEW_LONG = 1400;   // longest side of the on-screen preview, in pixels
const blank = (): Edits => ({ geo: structuredClone(NO_GEOMETRY), adj: { ...NO_ADJUST }, look: structuredClone(NO_LOOK), marks: [], texts: [], frame: { ...NO_FRAME }, local: [], lens: { ...NO_LENS }, blend: { ...NO_BLEND } });
/** A copy of the edits. A colour table is never changed once read, so copies share it (it can be many megabytes). */
const clone = (e: Edits): Edits => { const { lut } = e.look, n = structuredClone({ ...e, look: { ...e.look, lut: null } }) as Edits; n.look.lut = lut; return n; };
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {}, ...kids: (Node | string)[]) => {
  const n = document.createElement(tag);
  const { class: cls, ...rest } = props as { class?: string };
  if (cls) n.className = cls;
  Object.assign(n, rest);
  n.append(...kids);
  return n;
};
const btn = (label: string, on: () => void, cls = "") => { const b = el("button", { type: "button", class: cls, textContent: label }); b.addEventListener("click", on); return b; };
const chip = (label: string, on: boolean, act: () => void) => { const b = btn(label, act, "chip"); b.setAttribute("aria-pressed", String(on)); return b; };

export function start(root: HTMLElement) {
  let file: File | null = null, source: HTMLCanvasElement | null = null, preview: HTMLCanvasElement | null = null;
  let format: FormatId = "jpeg";
  let edits = blank();
  // Double exposure: the second picture, full size and preview size (kept out of the undo history). Animation: all
  // frames of an animated GIF or WebP, each edited the same way when saved as GIF or WebP.
  let second: HTMLCanvasElement | null = null, secondPreview: HTMLCanvasElement | null = null, anim: Frames | null = null;
  let savedAt = 0;   // the history step last saved; edits after it are unsaved
  let history: Edits[] = [], at = -1, mode: Mode = "crop", more: More = "curves", ratioId = "free", selected = -1, comparing = false;
  let band: Band = "red", markKind: MarkKind = "pen", markColour = "#ff2d2d", markWidth = 0.008, picking = false;
  let retouch: Retouch = "heal", healSize = 0.03, brushSize = 0.06, brushAdj: LocalAdj = { brightness: 30 }, chosenPoint = -1;
  warnIfUnsaved(() => at > 0 && at !== savedAt);
  const view = () => preview!.width / source!.width;

  const input = el("input", { type: "file", accept: ACCEPT, hidden: true });
  const status = el("p", { class: "status sans", role: "status" });
  const drop = el("div", { class: "drop sans" },
    el("p", { class: "big" }, "Choose a picture, or drop it here"),
    btn("Choose a picture", () => input.click(), "primary"),
    el("p", { class: "small muted", textContent: "JPEG, PNG, WebP, AVIF, HEIC, GIF, TIFF, JPEG XL, PSD and more. It stays on your device." }));
  const undoB = btn("Undo", () => step(-1)), redoB = btn("Redo", () => step(1));
  const compareB = btn("Hold to compare", () => {}, "compare");
  const resetB = btn("Reset all", () => { commit(blank()); ratioId = "free"; selected = -1; show(); });
  const openB = btn("Open another", () => input.click());
  const info = el("p", { class: "info small sans muted" });
  const canvasBox = el("div", { class: "canvasbox" });
  const stage = el("div", { class: "stage" }, canvasBox);
  const panel = el("div", { class: "panel sans" });
  const modes = el("nav", { class: "modes sans", ariaLabel: "Editing tools" });
  const MODES: [Mode, string, string][] = [["crop", "Crop & rotate", "⟲"], ["adjust", "Adjust", "☀"], ["filters", "Filters", "▦"], ["retouch", "Retouch", "✦"], ["text", "Text", "T"], ["draw", "Draw", "✎"], ["more", "More tools", "⋯"], ["save", "Save", "⤓"]];
  for (const [m, label, icon] of MODES) {
    const b = el("button", { type: "button", class: "mode" }, el("span", { class: "mi", ariaHidden: "true", textContent: icon }), el("span", { textContent: label }));
    b.dataset.mode = m;
    b.addEventListener("click", () => { mode = m; if (mode !== "text") selected = -1; if (mode !== "retouch") chosenPoint = -1; picking = false; show(); });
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

  let loads = 0;   // counts pictures opened, so one still opening gives way to a later choice
  async function load(f: File) {
    const n = ++loads;
    status.textContent = `Opening ${f.name}…`;
    try {
      const o = await open(f, () => { status.textContent = `Opening ${f.name} (loading the format reader, about ${ENGINE_SIZE}, once)…`; });
      let pic = o.canvas, moving: Frames | null = null;
      if ((o.format === "gif" || o.format === "webp") && isAnimated(new Uint8Array(await f.slice(0, 4 << 20).arrayBuffer()))) {
        status.textContent = `Opening the frames of ${f.name}…`;
        const a = await decodeFrames(new Uint8Array(await f.arrayBuffer()), MAX_PIXELS);
        if (a.frames.length > 1) {
          moving = a;
          const c = document.createElement("canvas"); c.width = a.width; c.height = a.height;
          c.getContext("2d")!.putImageData(new ImageData(new Uint8ClampedArray(a.frames[0].data), a.width, a.height), 0, 0);
          pic = c;
        }
      }
      if (n !== loads) return;
      file = f; source = pic; format = o.format; anim = moving; setSecond(null); picture++;
      preview = scaled(source, Math.min(1, PREVIEW_LONG / Math.max(source.width, source.height)));
      history = []; at = -1; savedAt = 0; ratioId = "free"; selected = -1;
      commit(blank());
      saveName.value = outName(f.name, defaultOut(), "edited");
      drop.hidden = true; work.hidden = false; mode = "crop";
      status.textContent = anim
        ? `Animated: ${anim.frames.length} frames${anim.reducedFrom ? `, reduced from ${anim.reducedFrom[0]} × ${anim.reducedFrom[1]} to ${anim.width} × ${anim.height} to stay within ${(MAX_PIXELS / 1e6).toFixed(1)} megapixels in all` : ""}. You see the first frame; every edit is applied to each frame when you save as GIF or WebP (other formats keep the first frame only).`
        : o.reduced
        ? `Opened. This picture (${o.reduced.from[0]} × ${o.reduced.from[1]} pixels) was reduced to ${source.width} × ${source.height}, the largest this tool handles (${(MAX_PIXELS / 1e6).toFixed(1)} megapixels).`
        : "";
      show();
    } catch (e) {
      if (n === loads) status.textContent = e instanceof Unsupported ? e.message : `Couldn't open ${f.name}: ${(e as Error).message}`;
    }
  }
  const defaultOut = (): FormatId => (formatById(format).engineWrite || formatById(format).browserWrite ? format : "jpeg");

  // --- History ---------------------------------------------------------------------------------------------------
  // A cheap fingerprint of edits, for spotting a commit that changes nothing and a drawing already made (a colour table
  // counts by a number given to each one read).
  const lutNo = new WeakMap<Lut, number>();
  let luts = 0;
  const lutId = (l: Lut) => { if (!lutNo.has(l)) lutNo.set(l, ++luts); return lutNo.get(l)!; };
  const key = (e: Edits) => JSON.stringify({ ...e, look: { ...e.look, lut: e.look.lut && lutId(e.look.lut) } });
  function commit(next: Edits) {
    if (at >= 0 && key(history[at]) === key(next)) { edits = clone(next); return; }   // e.g. a text box losing focus after Undo
    history = history.slice(0, at + 1);
    history.push(clone(next)); at = history.length - 1;
    edits = clone(next);
    undoB.disabled = at <= 0; redoB.disabled = true;
  }
  function step(d: number) {
    if (at + d < 0 || at + d >= history.length) return;
    at += d; edits = clone(history[at]); selected = Math.min(selected, edits.texts.length - 1); show();
  }
  /** Live change (while dragging a slider): drawn but not yet a step in the history. */
  function live(next: Edits) { edits = next; draw(); }
  const set = <K extends keyof Edits>(k: K, v: Edits[K], final = false) => { const n = { ...edits, [k]: v }; if (final) { commit(n); draw(); } else live(n); };

  compareB.addEventListener("pointerdown", () => { comparing = true; draw(); });
  for (const ev of ["pointerup", "pointerleave", "pointercancel"]) compareB.addEventListener(ev, () => { if (comparing) { comparing = false; draw(); } });

  // --- Drawing ---------------------------------------------------------------------------------------------------
  // The heavy work is done in the background (web/offpage.ts), one drawing at a time: while one is being made, later
  // changes wait and only the newest is drawn next. The last few drawings are kept, so changing screens, comparing or
  // undoing usually shows at once.
  let raf = 0, picture = 0, seconds = 0, drawing = false, touching = false, held = false, shownScreen = "";
  const setSecond = (c: HTMLCanvasElement | null) => { second = c; secondPreview = c && scaled(c, Math.min(1, PREVIEW_LONG / Math.max(c.width, c.height))); seconds++; };
  const keeper = () => {
    const kept = new Map<string, HTMLCanvasElement>();
    return async (k: string, make: () => Promise<HTMLCanvasElement>) => {
      const c = kept.get(k) ?? await make();
      kept.delete(k); kept.set(k, c);
      if (kept.size > 3) kept.delete(kept.keys().next().value!);
      return c;
    };
  };
  const pictures = keeper();
  const finished = new Map<string, HTMLCanvasElement>();

  /** What should be on screen now. Each screen leaves out what it draws on top itself, or what isn't placed yet. */
  function wanted() {
    const all = comparing ? blank() : edits, on = (m: Mode) => mode === m && !comparing, over = on("text") || on("draw") || on("retouch");
    const e: Edits = on("crop")
      ? { ...blank(), geo: { ...all.geo, crop: FULL }, adj: all.adj, look: all.look }   // retouching is placed on the cropped picture
      : { ...all, texts: on("text") ? [] : all.texts, frame: over ? NO_FRAME : all.frame };
    const base = `${picture} ${seconds} ${key({ ...e, marks: [], texts: [], frame: NO_FRAME })}`;
    const screen = `${picture} ${mode} ${comparing}`;
    return { e: clone(e), base, key: base + JSON.stringify([e.marks, e.texts, e.frame]), screen, place: screen + JSON.stringify(e.geo) };
  }
  type Wanted = ReturnType<typeof wanted>;
  async function make(w: Wanted): Promise<HTMLCanvasElement> {
    const src = preview!, sec = secondPreview, v = view(), { marks, texts, frame } = w.e;
    const pic = await pictures(w.base, () => renderPicture(src, src.width, src.height, w.e, { second: sec, view: v, run: forScreen }));
    if (!marks.length && !texts.length && !frame.space && !frame.ratio) return pic;
    const copy = el("canvas", { width: pic.width, height: pic.height });
    copy.getContext("2d", { willReadFrequently: true })!.drawImage(pic, 0, 0);
    return addOver(copy, w.e, forScreen);
  }

  function draw() { cancelAnimationFrame(raf); raf = requestAnimationFrame(drawNow); }
  async function drawNow() {
    if (!preview || !source) return;
    const out = finishedSize(source.width, source.height, edits);
    info.textContent = `${file?.name ?? ""} · ${formatById(format).label} · ${size(file?.size ?? 0)} · ${source.width} × ${source.height}${out.w !== source.width || out.h !== source.height ? ` → ${out.w} × ${out.h}` : ""}`;
    undoB.disabled = at <= 0; redoB.disabled = at >= history.length - 1;
    let w = wanted();
    const ready = finished.get(w.key);
    if (ready) return put(ready, w);
    // Until the new drawing is there, handles of another screen or shape of picture must not be used.
    canvasBox.classList.toggle("waiting", w.place !== shownScreen);
    if (!shownScreen.startsWith(w.screen)) [...canvasBox.children].forEach((n) => { if (!n.classList.contains("pic")) n.remove(); });
    if (drawing) return;
    drawing = true; canvasBox.classList.add("working");
    try {
      for (;;) {
        const c = finished.get(w.key) ?? await make(w);
        finished.delete(w.key); finished.set(w.key, c);
        if (finished.size > 3) finished.delete(finished.keys().next().value!);
        const now = wanted();
        if (now.screen === w.screen && (now.key === w.key || !finished.has(now.key))) { put(c, w); canvasBox.classList.toggle("waiting", now.place !== w.place); }
        if (now.key === w.key && now.screen === w.screen) break;
        w = now;
      }
    } catch (e) { status.textContent = `Couldn't draw the picture: ${(e as Error).message}`; }
    finally { drawing = false; canvasBox.classList.remove("working"); }
  }
  /** Shows a drawing and the handles of the current screen. Not while something on the picture is being dragged:
   *  replacing the element under the finger would end the drag. It is shown on letting go. */
  function put(c: HTMLCanvasElement, w: Wanted) {
    if (touching) { held = true; return; }
    c.className = "pic"; c.style.cursor = picking ? "crosshair" : "";
    canvasBox.replaceChildren(c);
    canvasBox.classList.remove("waiting");
    shownScreen = w.place;
    if (comparing) return;
    if (mode === "crop") cropOverlay(c);
    if (mode === "text") textOverlay(c);
    if (mode === "draw") drawOverlay(c, w.e.marks);
    if (mode === "retouch") retouchOverlay(c);
  }
  canvasBox.addEventListener("pointerdown", () => { touching = true; }, true);
  for (const ev of ["pointerup", "pointercancel"]) window.addEventListener(ev, () => { touching = false; if (held) { held = false; draw(); } });

  // White balance: the next tap on the picture sets warmth and tint so that spot (5 x 5 pixels, before the sliders)
  // becomes neutral grey.
  canvasBox.addEventListener("pointerdown", async (ev) => {
    if (!picking || !preview) return;
    picking = false;
    const c = canvasBox.querySelector<HTMLCanvasElement>("canvas.pic")!, r = c.getBoundingClientRect();
    const plain = await render(preview, preview.width, preview.height, { ...edits, adj: { ...NO_ADJUST }, look: structuredClone(NO_LOOK), marks: [], texts: [], frame: { ...NO_FRAME }, local: [], lens: { ...NO_LENS }, blend: { ...NO_BLEND } }, { run: forScreen });
    const x = Math.round((ev.clientX - r.left) / r.width * plain.width), y = Math.round((ev.clientY - r.top) / r.height * plain.height);
    const d = plain.getContext("2d")!.getImageData(Math.max(0, x - 2), Math.max(0, y - 2), 5, 5).data;
    let sr = 0, sg = 0, sb = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { sr += d[i]; sg += d[i + 1]; sb += d[i + 2]; n++; }
    const wb = neutralise(sr / n / 255, sg / n / 255, sb / n / 255);
    commit({ ...edits, adj: { ...edits.adj, ...wb } });
    status.textContent = `White balance set from that spot: warmth ${wb.warmth}, tint ${wb.tint}.`;
    show();
  });

  // --- Crop overlay ----------------------------------------------------------------------------------------------
  function cropOverlay(c: HTMLCanvasElement) {
    const box = el("div", { class: "cropbox" });
    for (const h of ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as Handle[]) { const d = el("div", { class: `h h-${h}` }); d.dataset.h = h; box.append(d); }
    box.dataset.h = "move";
    const place = (r: Rect) => Object.assign(box.style, { left: `${r.x * 100}%`, top: `${r.y * 100}%`, width: `${r.w * 100}%`, height: `${r.h * 100}%` });
    place(edits.geo.crop);
    canvasBox.append(box);
    box.addEventListener("pointerdown", (ev) => {
      const h = ((ev.target as HTMLElement).dataset.h ?? "move") as Handle;
      ev.preventDefault();
      box.setPointerCapture(ev.pointerId);
      const rect = c.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY, start = { ...edits.geo.crop };
      const t = turnedSize(source!.width, source!.height, edits.geo.turns), ratio = currentRatio();
      const move = (e: PointerEvent) => { const r = drag(start, h, (e.clientX - x0) / rect.width, (e.clientY - y0) / rect.height, t.w, t.h, ratio); edits.geo.crop = r; place(r); updateCropInfo(); };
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
  function updateCropInfo() { const o = croppedSize(source!.width, source!.height, edits.geo); cropInfo.textContent = `${o.w} × ${o.h} pixels`; }

  // --- Text overlay ----------------------------------------------------------------------------------------------
  let repaintText = () => {};
  function textOverlay(c: HTMLCanvasElement) {
    const layer = el("canvas", { class: "textlayer" });
    layer.width = c.width; layer.height = c.height;
    canvasBox.append(layer);
    const ctx = layer.getContext("2d")!;
    let boxes: HTMLDivElement[] = [];
    // Draw the texts and move their outlines. Outlines are made again only when the number of texts or the chosen
    // one changes, never during a drag: removing the element being dragged would end the drag (it did, 13-18 Dec).
    const place = () => {
      edits.texts.forEach((t, i) => {
        const b = textBox(ctx, t, layer.width, layer.height), d = boxes[i];
        Object.assign(d.style, { left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%`, transform: t.angle ? `rotate(${t.angle}deg)` : "" });
        d.className = `textbox${i === selected ? " on" : ""}`;
      });
    };
    const build = () => {
      boxes.forEach((d) => d.remove());
      boxes = edits.texts.map((_, i) => {
        const d = el("div", { class: "textbox", title: "Drag to move" });
        d.addEventListener("pointerdown", (ev) => {
          ev.preventDefault(); ev.stopPropagation(); d.setPointerCapture(ev.pointerId);
          if (selected !== i) { selected = i; textPanel(); place(); }
          const rect = layer.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY, sx = edits.texts[i].x, sy = edits.texts[i].y;
          let moved = false;
          const move = (e: PointerEvent) => {
            const t = edits.texts[i]; if (!t) return;
            moved = true;
            t.x = Math.min(1, Math.max(0, sx + (e.clientX - x0) / rect.width)); t.y = Math.min(1, Math.max(0, sy + (e.clientY - y0) / rect.height));
            paint();
          };
          const up = () => {
            d.removeEventListener("pointermove", move); d.removeEventListener("pointerup", up); d.removeEventListener("pointercancel", up);
            if (moved) commit(edits);
          };
          d.addEventListener("pointermove", move); d.addEventListener("pointerup", up); d.addEventListener("pointercancel", up);
        });
        canvasBox.append(d);
        return d;
      });
    };
    const paint = () => {
      ctx.clearRect(0, 0, layer.width, layer.height);
      edits.texts.forEach((t) => drawText(ctx, t, layer.width, layer.height));
      if (boxes.length !== edits.texts.length) build();
      place();
    };
    paint();
    repaintText = paint;
  }

  // --- Draw overlay ----------------------------------------------------------------------------------------------
  // `shown`: the marks already in the picture `c`. Marks added since are drawn on top until the picture has them too.
  function drawOverlay(c: HTMLCanvasElement, shown: Mark[]) {
    const layer = el("canvas", { class: "drawlayer" });
    layer.width = c.width; layer.height = c.height;
    canvasBox.append(layer);
    const ctx = layer.getContext("2d")!;
    const paint = (extra?: Mark) => {
      ctx.clearRect(0, 0, layer.width, layer.height);
      for (const m of [...edits.marks.slice(shown.length), ...(extra ? [extra] : [])]) {
        if (m.kind !== "blur" && m.kind !== "pixelate") drawLine(ctx, m, layer.width, layer.height);
        if (!isArea(m.kind) || m.points.length < 2 || (m !== extra && m.kind !== "blur" && m.kind !== "pixelate")) continue;
        // Outline of a box being dragged, or of one whose blur is still being worked out.
        const a = areaPx(m, layer.width, layer.height);
        ctx.save(); ctx.setLineDash([6, 4]); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
        if (m.kind === "blur" || m.kind === "pixelate") { ctx.fillStyle = "rgba(128,128,128,0.6)"; ctx.fillRect(a.x, a.y, a.w, a.h); }
        ctx.strokeRect(a.x, a.y, a.w, a.h); ctx.restore();
      }
    };
    paint();
    layer.addEventListener("pointerdown", (ev) => {
      ev.preventDefault(); layer.setPointerCapture(ev.pointerId);
      const r = layer.getBoundingClientRect();
      const pt = (e: PointerEvent): [number, number] => [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))];
      const m: Mark = { kind: markKind, points: [pt(ev)], colour: markKind === "redact" ? "#000000" : markColour, width: markWidth };
      const move = (e: PointerEvent) => { if (isArea(m.kind) || m.kind === "arrow") m.points[1] = pt(e); else m.points.push(pt(e)); paint(m); };
      const up = () => {
        layer.removeEventListener("pointermove", move); layer.removeEventListener("pointerup", up); layer.removeEventListener("pointercancel", up);
        if ((isArea(m.kind) || m.kind === "arrow") && m.points.length < 2) return paint();
        commit({ ...edits, marks: [...edits.marks, m] }); drawNow();
      };
      layer.addEventListener("pointermove", move); layer.addEventListener("pointerup", up); layer.addEventListener("pointercancel", up);
    });
  }

  // --- Panels ----------------------------------------------------------------------------------------------------
  function show() {
    modes.querySelectorAll<HTMLButtonElement>(".mode").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
    ({ crop: cropPanel, adjust: adjustPanel, filters: filtersPanel, text: textPanel, draw: drawPanel, retouch: retouchPanel, more: morePanel, save: savePanel })[mode]();
    drawNow();
  }

  const slider = (label: string, min: number, max: number, value: number, onLive: (v: number) => void, onDone: () => void, help = "", stepv = 1, unit = "") => {
    const r = el("input", { type: "range", min: String(min), max: String(max), step: String(stepv), value: String(value) });
    const out = el("output", { textContent: `${value}${unit}` });
    r.addEventListener("input", () => { out.textContent = `${r.value}${unit}`; onLive(Number(r.value)); });
    r.addEventListener("change", onDone);
    const name = el("span", { textContent: label, title: help ? `${help} Double-click to reset.` : "Double-click to reset." });
    name.addEventListener("dblclick", () => { r.value = "0"; out.textContent = `0${unit}`; onLive(0); onDone(); });
    return el("label", { class: "slider" }, name, r, out);
  };

  function cropPanel() {
    const g = edits.geo;
    const turn = (d: number) => { const n = clone(edits); n.geo.turns = (g.turns + d + 4) % 4; n.geo.crop = FULL; if (ratioId !== "free") n.geo.crop = applyRatio(n); commit(n); show(); };
    // Flips act on the picture as it is shown: after a quarter turn, "left to right" is the original's up and down.
    const flip = (horizontal: boolean) => { const n = clone(edits); if (horizontal !== (g.turns % 2 === 1)) n.geo.flipH = !g.flipH; else n.geo.flipV = !g.flipV; commit(n); show(); };
    const geo = (f: (x: Edits["geo"]) => void) => { const n = clone(edits); f(n.geo); live(n); };
    const chips = el("div", { class: "chips", role: "group", ariaLabel: "Shape" });
    for (const r of RATIOS) chips.append(chip(r.label, ratioId === r.id, () => { ratioId = r.id; const n = clone(edits); n.geo.crop = r.id === "free" ? n.geo.crop : applyRatio(n); commit(n); show(); }));
    updateCropInfo();
    panel.replaceChildren(
      el("div", { class: "row" }, btn("↺ Rotate left", () => turn(-1)), btn("↻ Rotate right", () => turn(1)), btn("⇋ Flip left to right", () => flip(true)), btn("⇵ Flip upside down", () => flip(false))),
      slider("Straighten", -45, 45, g.angle, (v) => geo((x) => { x.angle = v; }), () => commit(edits), "Small rotation; the picture is enlarged just enough to leave no empty corners.", 0.5, "°"),
      slider("Perspective ↕", -100, 100, g.persp.v, (v) => geo((x) => { x.persp.v = v; }), () => commit(edits), "Straightens lines that lean in towards the top (raise) or bottom (lower)."),
      slider("Perspective ↔", -100, 100, g.persp.h, (v) => geo((x) => { x.persp.h = v; }), () => commit(edits), "The same from side to side."),
      el("p", { class: "small muted", textContent: "Shape of the crop. Drag the corners or edges of the box on the picture; drag inside it to move it." }),
      chips,
      el("div", { class: "row" }, btn("Undo crop", () => { const n = clone(edits); n.geo.crop = FULL; ratioId = "free"; commit(n); show(); }), cropInfo));
  }
  function applyRatio(n: Edits): Rect {
    const t = turnedSize(source!.width, source!.height, n.geo.turns), r = currentRatio();
    return r ? fitRatio(t.w, t.h, r, n.geo.crop) : clampRect(n.geo.crop);
  }

  function adjustPanel() {
    const rows = SLIDERS.map((s) => slider(s.label, s.min, 100, edits.adj[s.key],
      (v) => set("adj", { ...edits.adj, [s.key]: v } as Adjust), () => commit(edits), s.help));
    panel.replaceChildren(
      el("div", { class: "row" }, btn(picking ? "Tap a white or grey spot on the picture…" : "Pick a white or grey spot", () => { picking = !picking; show(); }, picking ? "primary" : ""),
        el("span", { class: "small muted", textContent: "Sets warmth and tint so that spot becomes neutral." })),
      el("div", { class: "sliders" }, ...rows),
      el("div", { class: "row" }, btn("Reset sliders", () => { commit({ ...edits, adj: { ...NO_ADJUST } }); show(); }),
        el("span", { class: "small muted", textContent: "Double-click a slider's name to reset it." })));
  }

  // Filters: small previews of each ready-made look on the current picture.
  function filtersPanel() {
    const grid = el("div", { class: "filters" });
    const tiny = scaled(preview!, Math.min(1, 110 / Math.max(preview!.width, preview!.height)));
    const sameLook = (a: Edits["adj"], b: Edits["adj"], la: Edits["look"], lb: Edits["look"]) =>
      JSON.stringify([a, { ...la, lut: la.lut?.name ?? null }]) === JSON.stringify([b, { ...lb, lut: lb.lut?.name ?? null }]);
    for (const f of FILTERS) {
      const fx = applyFilter(f);
      const c = el("canvas", { width: tiny.width, height: tiny.height });
      render(tiny, tiny.width, tiny.height, { ...edits, ...fx, marks: [], texts: [], frame: { ...NO_FRAME }, local: [], lens: { ...NO_LENS } }, { view: tiny.width / source!.width, run: here }).then((pic) => c.replaceWith(pic));
      const b = el("button", { type: "button", class: "filter" }, c, el("span", { textContent: f.label }));
      b.setAttribute("aria-pressed", String(sameLook(edits.adj, fx.adj, edits.look, fx.look)));
      b.addEventListener("click", () => { commit({ ...edits, ...applyFilter(f) }); show(); });
      grid.append(b);
    }
    const lutIn = el("input", { type: "file", accept: ".cube", hidden: true });
    lutIn.addEventListener("change", async () => {
      const f = lutIn.files?.[0]; lutIn.value = "";
      if (!f) return;
      try { const lut = parseCube(await f.text(), f.name); commit({ ...edits, look: { ...edits.look, lut, lutStrength: 100 } }); status.textContent = `Colour look ${f.name} applied (${lut.size} × ${lut.size} × ${lut.size}).`; show(); }
      catch (e) { status.textContent = `${f.name}: ${(e as Error).message}`; }
    });
    const lut = edits.look.lut;
    panel.replaceChildren(grid,
      el("p", { class: "small muted", textContent: "Each filter sets the sliders and looks (listed on the methods page); change any of them afterwards in Adjust or More tools." }),
      el("div", { class: "row" }, btn(lut ? "Load another colour look (.cube)" : "Load a colour look (.cube file)", () => lutIn.click()), lutIn,
        lut ? btn(`Remove ${lut.name}`, () => { commit({ ...edits, look: { ...edits.look, lut: null } }); show(); }) : ""),
      lut ? slider("Strength", 0, 100, edits.look.lutStrength, (v) => set("look", { ...edits.look, lutStrength: v }), () => commit(edits), "", 1, "%") : "");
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
    // Always change the text as it is now in `edits` (commit replaces edits with a copy, so a saved reference
    // would go stale after the first change).
    const upd = (f: (x: TextItem) => void, final = false) => { const cur = edits.texts[selected]; if (!cur) return; f(cur); repaintText(); if (final) commit(edits); };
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
      el("option", { value: "rgba(255,255,255,0.8)", textContent: "Light box" }), el("option", { value: "#000000", textContent: "Black box" }), el("option", { value: "#ffffff", textContent: "White box" }), el("option", { value: "custom", textContent: "Box in a colour you pick" }));
    box.value = [...box.options].some((o) => o.value === t.box) ? t.box : "custom";
    box.addEventListener("change", () => { if (box.value === "custom") { upd((x) => { x.box = boxC.value; }, true); boxC.click(); } else upd((x) => { x.box = box.value; }, true); });
    const font = el("select", { ariaLabel: "Font" }, ...(Object.keys(FONT_LABEL) as TextItem["font"][]).map((f) => el("option", { value: f, textContent: FONT_LABEL[f] })));
    font.value = t.font;
    font.addEventListener("change", () => upd((x) => { x.font = font.value as TextItem["font"]; }, true));
    const bold = el("input", { type: "checkbox", checked: t.bold });
    bold.addEventListener("change", () => upd((x) => { x.bold = bold.checked; }, true));
    const italic = el("input", { type: "checkbox", checked: !!t.italic });
    italic.addEventListener("change", () => upd((x) => { x.italic = italic.checked; }, true));
    const under = el("input", { type: "checkbox", checked: !!t.underline });
    under.addEventListener("change", () => upd((x) => { x.underline = under.checked; }, true));
    const shadow = el("input", { type: "checkbox", checked: !!t.shadow });
    shadow.addEventListener("change", () => upd((x) => { x.shadow = shadow.checked; }, true));
    const outC = el("input", { type: "color", value: t.outlineColour ?? "#000000", ariaLabel: "Outline colour" });
    outC.addEventListener("input", () => upd((x) => { x.outlineColour = outC.value; }));
    outC.addEventListener("change", () => commit(edits));
    const boxC = el("input", { type: "color", value: /^#[0-9a-f]{6}$/i.test(t.box) ? t.box : "#000000", ariaLabel: "Background colour" });
    boxC.addEventListener("input", () => { box.value = "custom"; upd((x) => { x.box = boxC.value; }); });
    boxC.addEventListener("change", () => commit(edits));
    const tslider = (label: string, min: number, max: number, val: number, set: (x: TextItem, v: number) => void, unit: string) => {
      const r = el("input", { type: "range", min: String(min), max: String(max), step: "1", value: String(val) });
      const out = el("output", { textContent: `${val}${unit}` });
      r.addEventListener("input", () => { out.textContent = `${r.value}${unit}`; upd((x) => set(x, Number(r.value))); });
      r.addEventListener("change", () => commit(edits));
      return el("label", { class: "slider" }, el("span", { textContent: label }), r, out);
    };
    const align = el("select", { ariaLabel: "Alignment" }, el("option", { value: "left", textContent: "Left" }), el("option", { value: "center", textContent: "Centre" }), el("option", { value: "right", textContent: "Right" }));
    align.value = t.align;
    align.addEventListener("change", () => upd((x) => { x.align = align.value as TextItem["align"]; }, true));
    panel.replaceChildren(
      words,
      el("label", { class: "slider" }, el("span", { textContent: "Size" }), sizeR),
      el("div", { class: "row" }, el("label", {}, "Colour ", colour), font, align),
      el("div", { class: "row" }, el("label", {}, bold, " Bold"), el("label", {}, italic, " Italic"), el("label", {}, under, " Underline"), el("label", {}, shadow, " Shadow")),
      el("div", { class: "row" }, box, el("label", {}, "Box colour ", boxC)),
      el("div", { class: "row" }, el("label", {}, "Outline colour ", outC)),
      tslider("Outline", 0, 20, t.outline ?? 0, (x, v) => { x.outline = v; }, "%"),
      tslider("Opacity", 10, 100, t.opacity ?? 100, (x, v) => { x.opacity = v; }, "%"),
      tslider("Turn", -180, 180, t.angle ?? 0, (x, v) => { x.angle = v; }, "°"),
      el("div", { class: "row" }, add, btn("Delete this text", () => { const n = clone(edits); n.texts.splice(selected, 1); selected = -1; commit(n); show(); }), btn("Done", () => { selected = -1; show(); })));
  }

  function drawPanel() {
    const kinds = el("div", { class: "chips", role: "group", ariaLabel: "Drawing tool" },
      ...(Object.keys(MARK_LABEL) as MarkKind[]).map((k) => chip(MARK_LABEL[k], markKind === k, () => { markKind = k; drawPanel(); })));
    const colour = el("input", { type: "color", value: markColour, ariaLabel: "Colour" });
    colour.addEventListener("input", () => { markColour = colour.value; });
    const width = el("input", { type: "range", min: "0.2", max: "4", step: "0.1", value: String(markWidth * 100) });
    width.addEventListener("input", () => { markWidth = Number(width.value) / 100; });
    const area = isArea(markKind), hides = markKind === "redact" || markKind === "blur" || markKind === "pixelate";
    panel.replaceChildren(kinds,
      el("p", { class: "small muted", textContent: area ? "Drag on the picture to mark a box." + (markKind === "blur" || markKind === "pixelate" ? " For anything private, \"Hide (solid)\" is safest: blurring and pixelating can sometimes be partly undone." : "") : "Draw on the picture with your finger or mouse." }),
      el("div", { class: "row" }, hides ? "" : el("label", {}, "Colour ", colour), hides ? "" : el("label", { class: "grow" }, "Thickness ", width)),
      el("div", { class: "row" }, btn("Undo last mark", () => { if (edits.marks.length) { commit({ ...edits, marks: edits.marks.slice(0, -1) }); drawNow(); } }),
        btn("Clear all marks", () => { commit({ ...edits, marks: [] }); drawNow(); })));
  }

  // --- Retouch: heal, brush, point adjustments, background blur ----------------------------------------------------
  const LOCAL_LABEL: Record<(typeof LOCAL_SLIDERS)[number], string> = { brightness: "Brightness", contrast: "Contrast", shadows: "Shadows", highlights: "Highlights", saturation: "Saturation", warmth: "Warmth" };
  // Rings drawn over the picture: where spots, strokes and points are, and the sharp area of the background blur.
  function retouchOverlay(c: HTMLCanvasElement) {
    const layer = el("canvas", { class: "drawlayer" });
    layer.width = c.width; layer.height = c.height;
    canvasBox.append(layer);
    const ctx = layer.getContext("2d")!, W = layer.width, H = layer.height, side = Math.min(W, H);
    const ring = (x: number, y: number, r: number, on = false) => {
      ctx.beginPath(); ctx.arc(x * W, y * H, r * side, 0, Math.PI * 2);
      ctx.lineWidth = on ? 3 : 1.5; ctx.strokeStyle = "rgba(0,0,0,0.6)"; ctx.stroke();
      ctx.setLineDash([5, 4]); ctx.strokeStyle = on ? "#ffd400" : "#fff"; ctx.stroke(); ctx.setLineDash([]);
    };
    const paint = (extra?: Local) => {
      ctx.clearRect(0, 0, W, H);
      if (retouch === "blur") {
        const b = edits.lens;
        if (b.shape === "circle") { ring(b.x, b.y, b.r, true); ring(b.x, b.y, b.r + b.feather); }
        if (b.shape === "band") {
          const a = b.angle * Math.PI / 180, nx = -Math.sin(a), ny = Math.cos(a), L = W + H;
          for (const [d, on] of [[b.r, true], [-b.r, true], [b.r + b.feather, false], [-(b.r + b.feather), false]] as [number, boolean][]) {
            const ox = b.x * W + nx * d * side, oy = b.y * H + ny * d * side;
            ctx.beginPath(); ctx.moveTo(ox - Math.cos(a) * L, oy - Math.sin(a) * L); ctx.lineTo(ox + Math.cos(a) * L, oy + Math.sin(a) * L);
            ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.strokeStyle = on ? "#ffd400" : "#fff"; ctx.stroke(); ctx.setLineDash([]);
          }
        }
        return;
      }
      edits.local.forEach((l, i) => {
        if (l.kind === "heal" && retouch === "heal") ring(l.x, l.y, l.r);
        if (l.kind === "point" && retouch === "point") ring(l.x, l.y, l.r, i === chosenPoint);
      });
      if (extra?.kind === "brush") {   // the stroke being painted, as a light tint
        ctx.fillStyle = "rgba(255,212,0,0.25)";
        for (const [x, y] of extra.points) { ctx.beginPath(); ctx.arc(x * W, y * H, extra.r * side * 0.7, 0, Math.PI * 2); ctx.fill(); }
      }
    };
    paint();
    layer.addEventListener("pointerdown", (ev) => {
      ev.preventDefault(); layer.setPointerCapture(ev.pointerId);
      const r = layer.getBoundingClientRect();
      const pt = (e: PointerEvent): [number, number] => [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))];
      const [x, y] = pt(ev);
      const finish = (move: (e: PointerEvent) => void, done: () => void) => {
        const up = () => { layer.removeEventListener("pointermove", move); layer.removeEventListener("pointerup", up); layer.removeEventListener("pointercancel", up); done(); };
        layer.addEventListener("pointermove", move); layer.addEventListener("pointerup", up); layer.addEventListener("pointercancel", up);
      };
      if (retouch === "heal") { commit({ ...edits, local: [...edits.local, { kind: "heal", x, y, r: healSize }] }); drawNow(); return; }
      if (retouch === "brush") {
        const stroke: Local = { kind: "brush", points: [[x, y]], r: brushSize, adj: { ...brushAdj } };
        finish((e) => { stroke.points.push(pt(e)); paint(stroke); }, () => { commit({ ...edits, local: [...edits.local, stroke] }); drawNow(); });
        return;
      }
      if (retouch === "blur") {
        const b = edits.lens; if (b.shape === "none") return;
        const x0 = b.x, y0 = b.y;
        const move = (e: PointerEvent) => { const [mx, my] = pt(e); edits.lens = { ...edits.lens, x: Math.min(1, Math.max(0, x0 + mx - x)), y: Math.min(1, Math.max(0, y0 + my - y)) }; paint(); };
        finish(move, () => { commit(edits); drawNow(); });
        return;
      }
      // Point: tap inside a ring to choose (and drag) it, elsewhere to add one.
      const hit = edits.local.findIndex((l) => l.kind === "point" && Math.hypot((l.x - x) * W, (l.y - y) * H) <= l.r * side);
      if (hit < 0) {
        commit({ ...edits, local: [...edits.local, { kind: "point", x, y, r: 0.15, adj: { brightness: 30 } }] });
        chosenPoint = edits.local.length - 1; retouchPanel(); drawNow(); return;
      }
      chosenPoint = hit; retouchPanel(); paint();
      const p = edits.local[hit] as Extract<Local, { kind: "point" }>, x0 = p.x, y0 = p.y;
      let moved = false;
      finish((e) => { const [mx, my] = pt(e); const q = edits.local[hit] as typeof p; q.x = Math.min(1, Math.max(0, x0 + mx - x)); q.y = Math.min(1, Math.max(0, y0 + my - y)); moved = true; paint(); },
        () => { if (moved) { commit(edits); drawNow(); } });
    });
  }

  function retouchPanel() {
    const tabs = el("div", { class: "chips", role: "group", ariaLabel: "Retouch tools" },
      ...([["heal", "Heal"], ["brush", "Brush"], ["point", "Point"], ["blur", "Blur"]] as [Retouch, string][]).map(([m, l]) => chip(l, retouch === m, () => { retouch = m; retouchPanel(); drawNow(); })));
    const count = (k: Local["kind"]) => edits.local.filter((l) => l.kind === k).length;
    const removeAll = (k: Local["kind"]) => btn(`Remove all (${count(k)})`, () => { commit({ ...edits, local: edits.local.filter((l) => l.kind !== k) }); chosenPoint = -1; retouchPanel(); drawNow(); });
    const plain = (label: string, min: number, max: number, v: number, on: (v: number) => void, unit = "") => {
      const r = el("input", { type: "range", min: String(min), max: String(max), step: "1", value: String(v) });
      const out = el("output", { textContent: `${v}${unit}` });
      r.addEventListener("input", () => { out.textContent = `${r.value}${unit}`; on(Number(r.value)); });
      return el("label", { class: "slider" }, el("span", { textContent: label }), r, out);
    };
    let body: HTMLElement[];
    if (retouch === "heal") {
      body = [el("p", { class: "small muted", textContent: "Tap a spot, mark or blemish to cover it with a nearby patch of the picture." }),
        plain("Spot size", 1, 15, Math.round(healSize * 100), (v) => { healSize = v / 100; }, "%"),
        el("div", { class: "row" }, removeAll("heal"))];
    } else if (retouch === "brush") {
      body = [el("p", { class: "small muted", textContent: "Set the sliders, then paint over the part of the picture to change. Each stroke keeps the settings it was painted with." }),
        plain("Brush size", 1, 30, Math.round(brushSize * 100), (v) => { brushSize = v / 100; }, "%"),
        el("div", { class: "sliders" }, ...LOCAL_SLIDERS.map((k) => plain(LOCAL_LABEL[k], -100, 100, brushAdj[k] ?? 0, (v) => { brushAdj = { ...brushAdj, [k]: v }; }))),
        el("div", { class: "row" }, btn("Undo last stroke", () => { const i = edits.local.map((l) => l.kind).lastIndexOf("brush"); if (i >= 0) { const n = clone(edits); n.local.splice(i, 1); commit(n); retouchPanel(); drawNow(); } }), removeAll("brush"))];
    } else if (retouch === "point") {
      const p = edits.local[chosenPoint];
      const upd = (f: (q: Extract<Local, { kind: "point" }>) => void) => { const q = edits.local[chosenPoint]; if (q?.kind === "point") { f(q); draw(); } };
      const done = (r: HTMLLabelElement) => { r.querySelector("input")!.addEventListener("change", () => commit(edits)); return r; };
      body = [el("p", { class: "small muted", textContent: "Tap the picture to place a point; it changes that area, fading out to its edge. Tap a ring to choose it, drag to move it." })];
      if (p?.kind === "point") body.push(
        done(plain("Size", 3, 60, Math.round(p.r * 100), (v) => upd((q) => { q.r = v / 100; }), "%")),
        el("div", { class: "sliders" }, ...LOCAL_SLIDERS.map((k) => done(plain(LOCAL_LABEL[k], -100, 100, p.adj[k] ?? 0, (v) => upd((q) => { q.adj = { ...q.adj, [k]: v }; }))))),
        el("div", { class: "row" }, btn("Delete this point", () => { const n = clone(edits); n.local.splice(chosenPoint, 1); chosenPoint = -1; commit(n); retouchPanel(); drawNow(); }), removeAll("point")));
      else if (count("point")) body.push(el("div", { class: "row" }, removeAll("point")));
    } else {
      const b = edits.lens;
      const setL = (patch: Partial<LensBlur>, final = false) => { const n = { ...edits, lens: { ...edits.lens, ...patch } }; if (final) { commit(n); drawNow(); } else { edits = n; draw(); } };
      const done = (r: HTMLLabelElement) => { r.querySelector("input")!.addEventListener("change", () => commit(edits)); return r; };
      body = [
        el("div", { class: "chips", role: "group", ariaLabel: "Where to blur" }, ...([["none", "Off"], ["circle", "Sharp circle"], ["band", "Sharp band"], ["all", "Whole picture"]] as [LensBlur["shape"], string][]).map(([v, l]) => chip(l, b.shape === v, () => { setL({ shape: v }, true); retouchPanel(); }))),
        el("p", { class: "small muted", textContent: b.shape === "all" ? "Blurs the whole picture." : "Keeps one area sharp and blurs the rest. Drag on the picture to move the sharp area." })];
      if (b.shape !== "none") body.push(
        el("div", { class: "chips", role: "group", ariaLabel: "Kind of blur" }, ...([["soft", "Soft"], ["motion", "Motion"]] as ["soft" | "motion", string][]).map(([v, l]) => chip(l, (b.type ?? "soft") === v, () => { setL({ type: v }, true); retouchPanel(); }))));
      if (b.shape === "circle" || b.shape === "band") body.push(
        done(plain("Sharp size", 0, 60, Math.round(b.r * 100), (v) => setL({ r: v / 100 }), "%")),
        done(plain("Fade", 1, 60, Math.round(b.feather * 100), (v) => setL({ feather: v / 100 }), "%")));
      if (b.shape !== "none") body.push(done(plain("Blur", 0, 100, b.strength, (v) => setL({ strength: v }))));
      if (b.shape !== "none" && b.type === "motion") body.push(done(plain("Direction", -90, 90, b.dir ?? 0, (v) => setL({ dir: v }), "°")));
      if (b.shape === "band") body.push(done(plain("Turn", -90, 90, b.angle, (v) => setL({ angle: v }), "°")));
    }
    panel.replaceChildren(tabs, ...body);
  }

  function doubleBody(): HTMLElement {
    const b = edits.blend;
    const pick = el("input", { type: "file", accept: ACCEPT, hidden: true });
    pick.addEventListener("change", async () => {
      const f = pick.files?.[0], n = loads; pick.value = "";
      if (!f) return;
      try {
        const o = await open(f, () => { status.textContent = `Opening ${f.name} (loading the format reader, about ${ENGINE_SIZE}, once)…`; });
        if (n !== loads) return;   // another picture was opened meanwhile
        setSecond(o.canvas);
        status.textContent = `Second picture: ${f.name}.`;
        commit({ ...edits, blend: { ...edits.blend, on: true } }); if (mode === "more") morePanel(); drawNow();
      } catch (e) { status.textContent = e instanceof Unsupported ? e.message : `Couldn't open ${f.name}: ${(e as Error).message}`; }
    });
    const setB = (patch: Partial<Blend>, final = false) => { const n = { ...edits, blend: { ...edits.blend, ...patch } }; if (final) { commit(n); drawNow(); } else { edits = n; draw(); } };
    const MODES: [Blend["mode"], string][] = [["screen", "Lighten (screen)"], ["multiply", "Darken (multiply)"], ["overlay", "Overlay"], ["soft-light", "Soft light"], ["lighten", "Lighter of the two"], ["darken", "Darker of the two"], ["source-over", "Normal"]];
    const how = el("select", { ariaLabel: "Blend" }, ...MODES.map(([v, l]) => el("option", { value: v, textContent: l })));
    how.value = b.mode;
    how.addEventListener("change", () => setB({ mode: how.value as Blend["mode"] }, true));
    const rows: (HTMLElement | string)[] = [
      el("p", { class: "small muted", textContent: "Lays a second picture over this one, like two photos taken on the same frame of film. The second picture stays on your device too." }),
      el("div", { class: "row" }, btn(second ? "Choose another second picture" : "Choose a second picture", () => pick.click(), second ? "" : "primary"), pick,
        second ? btn("Remove it", () => { setSecond(null); commit({ ...edits, blend: { ...NO_BLEND } }); morePanel(); drawNow(); }) : "")];
    if (second) rows.push(
      el("div", { class: "row" }, el("label", {}, "Blend ", how)),
      slider("Strength", 0, 100, b.opacity, (v) => setB({ opacity: v }), () => commit(edits), "", 1, "%"),
      slider("Size", 100, 400, b.scale, (v) => setB({ scale: v }), () => commit(edits), "Enlarges the second picture.", 1, "%"),
      slider("Across", 0, 100, Math.round(b.x * 100), (v) => setB({ x: v / 100 }), () => commit(edits), "Which part of the second picture shows, left to right.", 1, "%"),
      slider("Up and down", 0, 100, Math.round(b.y * 100), (v) => setB({ y: v / 100 }), () => commit(edits), "Which part shows, top to bottom.", 1, "%"));
    return el("div", {}, ...rows);
  }

  function morePanel() {
    const tabs = el("div", { class: "chips", role: "group", ariaLabel: "More tools" },
      ...([["curves", "Curves"], ["colour", "Colour"], ["details", "Details"], ["frame", "Frame"], ["double", "Double exposure"]] as [More, string][]).map(([m, l]) => chip(l, more === m, () => { more = m; morePanel(); drawNow(); })));
    const body = more === "curves" ? curvesBody() : more === "colour" ? colourBody() : more === "details" ? detailsBody() : more === "frame" ? frameBody() : doubleBody();
    panel.replaceChildren(tabs, body);
  }

  function curvesBody(): HTMLElement {
    const S = 260, c = el("canvas", { class: "curve", width: S, height: S, ariaLabel: "Tone curve" });
    const paint = () => {
      const x = c.getContext("2d")!;
      x.fillStyle = "#fff"; x.fillRect(0, 0, S, S);
      x.strokeStyle = "#ddd"; x.lineWidth = 1;
      for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(i * S / 4, 0); x.lineTo(i * S / 4, S); x.moveTo(0, i * S / 4); x.lineTo(S, i * S / 4); x.stroke(); }
      x.strokeStyle = "#bbb"; x.beginPath(); x.moveTo(0, S); x.lineTo(S, 0); x.stroke();
      const t = curveTable(edits.look.curve);
      x.strokeStyle = "#000080"; x.lineWidth = 2; x.beginPath();
      for (let i = 0; i < 256; i++) { const px = i / 255 * S, py = S - t[i] / 255 * S; if (i) x.lineTo(px, py); else x.moveTo(px, py); }
      x.stroke();
      for (const [px, py] of edits.look.curve) { x.fillStyle = "#fff"; x.strokeStyle = "#000080"; x.beginPath(); x.arc(px * S, S - py * S, 6, 0, 7); x.fill(); x.stroke(); }
    };
    paint();
    c.addEventListener("pointerdown", (ev) => {
      ev.preventDefault(); c.setPointerCapture(ev.pointerId);
      const r = c.getBoundingClientRect();
      const at = (e: PointerEvent): [number, number] => [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, 1 - (e.clientY - r.top) / r.height))];
      const pts = edits.look.curve.map((p) => [...p] as [number, number]);
      const [ux, uy] = at(ev);
      let i = pts.findIndex(([px, py]) => Math.hypot((px - ux) * r.width, (py - uy) * r.height) < 16);
      if (i < 0) { pts.push([ux, uy]); pts.sort((a, b) => a[0] - b[0]); i = pts.findIndex((p) => p[0] === ux && p[1] === uy); }
      const last = pts.length - 1;
      const move = (e: PointerEvent) => {
        const [x, y] = at(e);
        // End points move only up and down; others stay between their neighbours.
        pts[i] = i === 0 ? [0, y] : i === last ? [1, y] : [Math.min(pts[i + 1][0] - 0.01, Math.max(pts[i - 1][0] + 0.01, x)), y];
        set("look", { ...edits.look, curve: pts.map((p) => [...p] as [number, number]) }); paint();
      };
      const up = () => { c.removeEventListener("pointermove", move); c.removeEventListener("pointerup", up); set("look", { ...edits.look, curve: pts.map((p) => [...p] as [number, number]) }, true); paint(); };
      c.addEventListener("pointermove", move); c.addEventListener("pointerup", up);
      set("look", { ...edits.look, curve: pts.map((p) => [...p] as [number, number]) }); paint();
    });
    c.addEventListener("dblclick", (ev) => {
      const r = c.getBoundingClientRect(), ux = (ev.clientX - r.left) / r.width, uy = 1 - (ev.clientY - r.top) / r.height;
      const pts = edits.look.curve, i = pts.findIndex(([px, py], k) => k > 0 && k < pts.length - 1 && Math.hypot((px - ux) * r.width, (py - uy) * r.height) < 16);
      if (i > 0) { set("look", { ...edits.look, curve: pts.filter((_, k) => k !== i) }, true); paint(); }
    });
    return el("div", {}, c,
      el("p", { class: "small muted", textContent: "Drag the line to lighten or darken tones: left is dark, right is light. Tap to add a point, double-click a point to remove it." }),
      el("div", { class: "row" }, btn("Straight line", () => { set("look", { ...edits.look, curve: [[0, 0], [1, 1]] }, true); morePanel(); }),
        btn("Gentle S (more contrast)", () => { set("look", { ...edits.look, curve: [[0, 0], [0.25, 0.2], [0.75, 0.8], [1, 1]] }, true); morePanel(); })));
  }

  function colourBody(): HTMLElement {
    const v = edits.look.hsl[band] ?? { h: 0, s: 0, l: 0 };
    const upd = (k: "h" | "s" | "l", x: number) => set("look", { ...edits.look, hsl: { ...edits.look.hsl, [band]: { ...(edits.look.hsl[band] ?? v), [k]: x } } });
    const dots = el("div", { class: "chips", role: "group", ariaLabel: "Colour" },
      ...BANDS.map((b) => { const ch = chip(b[0].toUpperCase() + b.slice(1), band === b, () => { band = b; morePanel(); }); ch.style.borderLeft = `10px solid hsl(${BAND_HUE[b]} 85% 50%)`; return ch; }));
    const bw = el("select", { ariaLabel: "Black and white" }, el("option", { value: "", textContent: "Colour" }),
      ...([["neutral", "Black and white"], ["red", "Black and white, red filter"], ["yellow", "Black and white, yellow filter"], ["green", "Black and white, green filter"], ["blue", "Black and white, blue filter"]] as [BwFilter, string][]).map(([x, l]) => el("option", { value: x, textContent: l })));
    bw.value = edits.look.bw ?? "";
    bw.addEventListener("change", () => set("look", { ...edits.look, bw: (bw.value || null) as BwFilter | null }, true));
    return el("div", {}, dots,
      slider("Hue", -100, 100, v.h, (x) => upd("h", x), () => commit(edits), "Shifts this colour towards its neighbours (up to 30°)."),
      slider("Saturation", -100, 100, v.s, (x) => upd("s", x), () => commit(edits), "Stronger or weaker; -100 makes it grey."),
      slider("Lightness", -100, 100, v.l, (x) => upd("l", x), () => commit(edits), "Lighter or darker."),
      el("div", { class: "row" }, el("label", {}, "Picture ", bw), btn("Reset colours", () => { set("look", { ...edits.look, hsl: {} }, true); morePanel(); })));
  }

  function detailsBody(): HTMLElement {
    const s = (k: "structure" | "dehaze" | "glow" | "grain", label: string, min: number, help: string) =>
      slider(label, min, 100, edits.look[k], (x) => set("look", { ...edits.look, [k]: x }), () => commit(edits), help);
    return el("div", { class: "sliders" },
      s("structure", "Structure", -100, "Brings out texture and detail (or softens it)."),
      s("dehaze", "Dehaze", -100, "Clears haze and mist (or adds it)."),
      s("glow", "Glow", 0, "A soft glow around light areas."),
      s("grain", "Grain", 0, "Film-like grain."));
  }

  function frameBody(): HTMLElement {
    const f = edits.frame;
    const shape = el("select", { ariaLabel: "Shape" },
      ...([["0", "Same space all round"], ["1", "Square (1:1)"], ["0.8", "Portrait 4:5"], ["0.5625", "Story 9:16"], ["1.7777777777777777", "Wide 16:9"]]).map(([v, l]) => el("option", { value: v, textContent: l })));
    shape.value = String(f.ratio);
    shape.addEventListener("change", () => set("frame", { ...edits.frame, ratio: Number(shape.value) }, true));
    const fill = el("select", { ariaLabel: "Fill" }, el("option", { value: "colour", textContent: "Colour" }), el("option", { value: "blur", textContent: "Blurred picture" }));
    fill.value = f.fill;
    fill.addEventListener("change", () => { set("frame", { ...edits.frame, fill: fill.value as "colour" | "blur" }, true); morePanel(); });
    const colour = el("input", { type: "color", value: f.colour, ariaLabel: "Frame colour" });
    colour.addEventListener("input", () => set("frame", { ...edits.frame, colour: colour.value }));
    colour.addEventListener("change", () => commit(edits));
    return el("div", {},
      slider("Space", 0, 50, f.space, (x) => set("frame", { ...edits.frame, space: x }), () => commit(edits), "Border on every side, as % of the shorter side.", 1, "%"),
      el("div", { class: "row" }, el("label", {}, "Shape ", shape), el("label", {}, "Fill ", fill), f.fill === "colour" ? el("label", {}, "Colour ", colour) : ""),
      el("p", { class: "small muted", textContent: "Adds space around the picture: a border, or room to make it square or another shape without cropping." }),
      el("div", { class: "row" }, btn("No frame", () => { set("frame", { ...NO_FRAME }, true); morePanel(); })));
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
    const f = formatById(saveFmt.value as FormatId), o = finishedSize(source!.width, source!.height, edits);
    saveW.placeholder = String(o.w);
    panel.replaceChildren(
      el("div", { class: "row" }, el("label", {}, "Format ", saveFmt), f.note ? el("span", { class: "small muted", textContent: f.note }) : ""),
      f.quality ? el("label", { class: "slider" }, el("span", { textContent: "Quality" }), saveQ, saveQOut) : el("p", { class: "small muted", textContent: `${f.label} keeps every pixel exactly (no quality setting).` }),
      !f.alpha ? el("p", { class: "small muted", textContent: `${f.label} can't store transparency: see-through parts become white.` }) : "",
      el("div", { class: "row" }, el("label", {}, "Width ", saveW), el("span", { class: "small muted", textContent: `pixels (now ${o.w} × ${o.h}; leave empty to keep; the height follows)` })),
      el("div", { class: "row" }, el("label", { class: "grow" }, "Name ", saveName)),
      el("div", { class: "row" }, saveB),
      saveMsg,
      el("p", { class: "small muted", textContent: "Saving leaves out the photo's hidden details (camera, place, date)." }));
  }
  // Saving works on the edits as they were when the button was pressed; you can go on editing meanwhile.
  const saveB = btn("Save picture", doSave, "primary");
  async function doSave() {
    if (!source || !file) return;
    const id = saveFmt.value as FormatId, src = source, sec = second, moving = anim, f = file, e = clone(edits), step = at, n = picture;
    const q = Number(saveQ.value) / 100, name = saveName.value.trim() || outName(f.name, id, "edited"), opts = { second: sec, run: forSaving };
    saveB.disabled = true;
    saveMsg.textContent = "Saving…";
    await new Promise((r) => setTimeout(r, 30));
    try {
      const want = Number(saveW.value);
      const finish = (pic: HTMLCanvasElement) => {
        if (!(want > 0 && want !== pic.width)) return pic;
        const sz = resizeTo(pic.width, pic.height, { width: want });
        const c = document.createElement("canvas");
        c.width = sz.w; c.height = sz.h;
        const ctx = c.getContext("2d")!;
        ctx.imageSmoothingQuality = "high"; ctx.drawImage(pic, 0, 0, sz.w, sz.h);
        return c;
      };
      const out = finish(await render(src, src.width, src.height, e, opts));
      let blob: Blob;
      if (moving && (id === "gif" || id === "webp")) {
        // Every frame through the same edits, then written as one animation.
        const frames: Frames["frames"] = [], fc = document.createElement("canvas");
        fc.width = moving.width; fc.height = moving.height;
        for (let i = 0; i < moving.frames.length; i++) {
          saveMsg.textContent = `Saving frame ${i + 1} of ${moving.frames.length}…`;
          await new Promise((r) => setTimeout(r, 0));
          fc.getContext("2d")!.putImageData(new ImageData(new Uint8ClampedArray(moving.frames[i].data), moving.width, moving.height), 0, 0);
          const pic = i ? finish(await render(fc, fc.width, fc.height, e, opts)) : out;
          frames.push({ data: pic.getContext("2d")!.getImageData(0, 0, pic.width, pic.height).data, ms: moving.frames[i].ms });
        }
        blob = new Blob([await encodeFrames({ width: out.width, height: out.height, frames, loops: moving.loops }, id, q) as BlobPart], { type: `image/${id}` });
      } else blob = await save(out, id, q, () => { saveMsg.textContent = `Saving (loading the format writer, about ${ENGINE_SIZE}, once)…`; });
      download(blob, name);
      if (n === picture) savedAt = step;
      saveMsg.textContent = `Saved ${name}: ${size(blob.size)}, ${out.width} × ${out.height} pixels${moving && (id === "gif" || id === "webp") ? `, ${moving.frames.length} frames` : ""} (the original was ${size(f.size)}).`;
    } catch (err) { saveMsg.textContent = `Couldn't save: ${(err as Error).message}`; if (mode !== "save") status.textContent = saveMsg.textContent; }
    finally { saveB.disabled = false; }
  }
}
