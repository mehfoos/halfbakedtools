// The tool's browser interface. Calculations and file handling live in the other modules; this file wires
// them to the page. Nothing here sends data anywhere: files are read with the browser's File API, kept in
// memory, and results are handed back as downloads created inside the page.
import { perScreen, screenCount, clampScreen, screenRange, screenOf, pagerItems, MIN_PER_SCREEN } from "./paging.ts";
import { zipSync } from "fflate";
import { PDFDocument } from "@cantoo/pdf-lib";
import { NO_COMPRESSION, PRESETS, saving, greyInPlace, defaultTarget, ladder, fitToSize, fitBySample, type CompressOptions, type CompressStats } from "./compress-core.ts";
import { recompressImages } from "./compress.ts";
import {
  emptySession, addSource, removeSource, nudge, moveTo, duplicate, remove, rotate, setScale, planFiles, safeName, withMarks,
  serialise, parseSettings, defaultName, clashes, setMarks, usage, SCALE_MIN, SCALE_MAX, DPI_MIN, DPI_MAX,
  type Session, type PageItem, type Edit, type OutputFormat, type SplitMode, type Rotation, type SourceRef,
} from "./session.ts";
import { parsePageList, formatRanges } from "./ranges.ts";
import { makeBuilder, addMarksInPlace, inspectPdf, protect, fontSet, faceSet, type SourceData } from "./build.ts";
import { standardFace, type Face } from "./face.ts";
import { fontFaces, prepareOwnFont, embedOwnFont, type OwnFont } from "./ownfont.ts";
import { notoFace, notoLibrary, notoMissing, notoFilesFor, needsCjk, loadCjkIndex, type HanStyle, type ArabicStyle } from "./noto.ts";
import { loadNoto } from "./notoload.ts";
import { extractPictures } from "./extract.ts";
import { addGlyphlessFont } from "./glyphless.ts";
import { chosenLangs } from "./ocrlangs.ts";
import { addTextLayer, ocrScale, meanConfidence, LOW_CONFIDENCE } from "./ocr.ts";
import { listFields, fillForm, type FieldInfo, type Values, type FormFont, type FormFonts } from "./forms.ts";
import { toLines, toBlocks, toMarkdown, toHtml, type Line } from "./structure.ts";
import { comparePages, diffReport, type PageDiff } from "./diff.ts";
import { looksLikePdfBody, rewrite, repairNote, listPages } from "./repair.ts";
import { createEditor } from "./editor.ts";
import type { RedactMark } from "./marks.ts";
import { createSignPad } from "./signpad.ts";
import type { Mark, FontKey } from "./marks.ts";
import { NO_NUMBERS, NO_WATERMARK, OPACITY_MIN, MARGIN_MAX, COUNT_MAX, type NumberOptions, type WatermarkOptions } from "./stamps.ts";
import { SIZE_MIN, SIZE_MAX } from "./marks.ts";
import { encodeBmp } from "./bmp.ts";
import { pagesToText } from "./text.ts";
import { jpegOrientation, orientationToRotation } from "./exif.ts";
import { NO_IMAGE_LAYOUT, imageLayout, PAGE_MIN, PAGE_MAX, MARGIN_MAX as IMAGE_MARGIN_MAX, type ImageLayout } from "./layout.ts";
import { NO_CROP, CROP_UNITS, MARGIN_LIMIT, toPoints, fromPoints, isCropped, appliesTo, clampMargins, type CropUnit, type Margins } from "./crop.ts";
import { openSource } from "./open.ts";
import { keepOutline } from "./outline.ts";
import { taskBySlug, showsPages, type Part } from "./tasks.ts";
import { offlinePack } from "./offline.ts";
import { warnIfUnsaved } from "../../../site/src/lib/unsaved.ts";
import { openPdf, closePdf, drawPage, pageText, pageItems, pagePlaced, pixelsToPoints, pageSize, decodeImage, canvasBlob, NeedsPassword, type Handle, type PdfHandle } from "./render.ts";

// The TIFF library is only fetched (from this site) when a TIFF is read or written.
const utif = async () => { const m = await import("utif2"); return ((m as { default?: typeof m }).default ?? m); };
type Loaded = { data: SourceData; handle: Handle; usedPassword: boolean; restricted?: boolean };
const THUMB = 150; // longest side of a preview, in CSS pixels
/** A magnifying glass, for the button that shows one page larger. */
const LENS = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M15 15l6 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';

export function start(root: HTMLElement, vendor: string, taskSlug: string) {
  const task = taskBySlug(taskSlug);
  const can = (p: Part) => task.parts.includes(p);
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`#${id}`)!;
  const fresh = (): Session => { const s = emptySession(); return { ...s, output: { ...s.output, format: task.formats[0], split: can("split") ? task.split ?? "none" : "none", compress: task.slug === "compress" ? { ...NO_COMPRESSION, mode: "target", target: 0 } : { ...NO_COMPRESSION }, numbers: { ...NO_NUMBERS, on: task.slug === "page-numbers" }, watermark: { ...NO_WATERMARK, on: task.slug === "watermark" } } }; };
  type Level = "none" | "target" | keyof typeof PRESETS | "custom";
  const levelOf = (c: CompressOptions): Level => c.mode === "none" ? "none" : c.mode === "target" ? "target" : (Object.keys(PRESETS) as (keyof typeof PRESETS)[]).find((k) => JSON.stringify(PRESETS[k]) === JSON.stringify(c)) ?? "custom";
  let level: Level = task.slug === "compress" ? "target" : "none";
  /** Whether the visitor has typed a size; until then it follows the files added (about half the largest). */
  let targetTyped = false;
  let session: Session = fresh();
  const loaded = new Map<string, Loaded>();      // by SHA-256 of the file, so it survives loading a settings file
  let sel = new Set<number>();
  let anchor = -1;                               // last page ticked, for shift-click ranges
  const undo: { pages: PageItem[]; sel: number[] }[] = [];
  const thumbs = new Map<string, string>();      // "sha:page" -> preview image address (inside the page)
  let busy = false;

  const src = (id: string) => session.sources.find((s) => s.id === id)!;
  const has = (p: PageItem) => loaded.has(src(p.src).sha256);
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...kids: (Node | string)[]) => {
    const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e;
  };

  // ---------- messages ----------
  const status = $("status");
  function say(text: string, kind: "info" | "bad" | "warn" = "info") {
    status.hidden = !text; status.textContent = text;
    status.className = `notice ${kind === "warn" ? "" : kind}`;
  }
  async function work<T>(label: string, job: (progress: (t: string) => void) => Promise<T>): Promise<T | undefined> {
    if (busy) return;
    busy = true; root.querySelectorAll<HTMLButtonElement>("button").forEach((b) => (b.disabled = true));
    say(label);
    try { return await job((t) => say(t)); }
    catch (e) { console.error(e); say(e instanceof Error ? e.message : String(e), "bad"); }
    finally { busy = false; root.querySelectorAll<HTMLButtonElement>("button").forEach((b) => (b.disabled = false)); refreshButtons(); }
  }

  // ---------- adding files ----------
  const sha256 = async (b: Uint8Array) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b as BufferSource))].map((x) => x.toString(16).padStart(2, "0")).join("");
  const isPdf = (b: Uint8Array) => { for (let i = 0; i < Math.min(1024, b.length - 4); i++) if (b[i] === 0x25 && b[i + 1] === 0x50 && b[i + 2] === 0x44 && b[i + 3] === 0x46) return true; return false; };
  const isTiff = (b: Uint8Array) => (b[0] === 0x49 && b[1] === 0x49 && b[2] === 42 && b[3] === 0) || (b[0] === 0x4d && b[1] === 0x4d && b[2] === 0 && b[3] === 42);
  const isPng = (b: Uint8Array) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
  const isJpeg = (b: Uint8Array) => b[0] === 0xff && b[1] === 0xd8;

  async function loadPdf(name: string, bytes: Uint8Array): Promise<Loaded & { pages: number } | null> {
    let password: string | undefined;
    for (;;) {
      try {
        const doc = await openPdf(bytes, vendor, password);
        // The writer library must be able to open it too; a file with an owner password only opens with "".
        let pw = password;
        try { await inspectPdf(bytes, pw); }
        catch (e) { if (pw !== undefined) throw e; pw = ""; await inspectPdf(bytes, pw); }
        return { data: { kind: "pdf", bytes, password: pw }, handle: { kind: "pdf", doc }, usedPassword: password !== undefined, restricted: password === undefined && pw !== undefined, pages: doc.numPages };
      } catch (e) {
        if (!(e instanceof NeedsPassword)) throw e;
        const typed = window.prompt(`${e.wrong ? "That password didn't work. " : ""}"${name}" is protected. Type its password to open it (it stays in this browser tab and is not saved in the settings file):`);
        if (typed === null) return null;
        password = typed;
      }
    }
  }

  /** `upright`: store a sideways photo already turned (for pictures placed on a page, which have no page to turn). */
  async function loadImage(bytes: Uint8Array, type: string, upright = false): Promise<Loaded> {
    const toPng = async (c: HTMLCanvasElement) => new Uint8Array(await (await canvasBlob(c, "image/png")).arrayBuffer());
    const canvasOf = (img: CanvasImageSource, w: number, h: number) => { const c = el("canvas", { width: w, height: h }); c.getContext("2d")!.drawImage(img, 0, 0); return c; };
    if (isTiff(bytes)) {
      const UTIF = await utif();
      const buf = bytes.slice().buffer;
      const ifd = UTIF.decode(buf).find((d: { [k: string]: unknown }) => d.t256 && d.t257) ?? UTIF.decode(buf)[0];
      if (!ifd) throw new Error("no image in TIFF");
      UTIF.decodeImage(buf, ifd);
      const rgba = UTIF.toRGBA8(ifd), w = ifd.width, h = ifd.height;
      const c = el("canvas", { width: w, height: h });
      c.getContext("2d")!.putImageData(new ImageData(new Uint8ClampedArray(rgba.buffer, rgba.byteOffset, w * h * 4), w, h), 0, 0);
      return { data: { kind: "image", bytes: await toPng(c), type: "png" }, handle: { kind: "image", img: await createImageBitmap(c), width: w, height: h, turn: 0 }, usedPassword: false };
    }
    const { img, width, height } = await decodeImage(new Blob([bytes as BlobPart], { type }));
    if (isJpeg(bytes)) {
      const turn = orientationToRotation(jpegOrientation(bytes));
      // The JPEG goes into the PDF untouched (no quality loss); the page is turned to match the photo's orientation note.
      if (turn !== null && !(upright && turn !== 0)) return { data: { kind: "image", bytes, type: "jpeg", turn }, handle: { kind: "image", img, width, height, turn }, usedPassword: false };
    } else if (isPng(bytes)) {
      return { data: { kind: "image", bytes, type: "png" }, handle: { kind: "image", img, width, height, turn: 0 }, usedPassword: false };
    }
    // Other formats (and mirrored photos) are redrawn and stored as PNG, which keeps every pixel.
    return { data: { kind: "image", bytes: await toPng(canvasOf(img, width, height)), type: "png" }, handle: { kind: "image", img, width, height, turn: 0 }, usedPassword: false };
  }

  async function addFiles(files: File[]) {
    if (!files.length) return;
    clearResult();
    await work("Reading files…", async (progress) => {
      const notes: string[] = [];
      for (const f of files) {
        progress(`Reading ${f.name}…`);
        let bytes = new Uint8Array(await f.arrayBuffer()), headerAdded = false, declared: number | null = null, lost: number[] = [], cutShort = false;
        if (task.slug === "repair" && (isPdf(bytes) || looksLikePdfBody(bytes))) {
          progress(`Repairing ${f.name}…`);
          try { const r = await rewrite(bytes); bytes = r.bytes; headerAdded = r.added; declared = r.declared; lost = r.lost; cutShort = r.cutShort; }
          catch (e) { console.error(e); notes.push(`"${f.name}" could not be read at all${e instanceof Error && /encrypt/i.test(e.message) ? " because it is password-protected; use Unlock PDF first" : ", so there is nothing this tool can repair. Too little of the file's structure is left"}.`); continue; }
        }
        const sha = await sha256(bytes);
        if (loaded.has(sha)) { notes.push(`"${f.name}" is already added (to repeat pages, use Duplicate).`); continue; }
        let item: Loaded, pages = 1;
        try {
          if (isPdf(bytes) ? task.accept === "image" : task.accept === "pdf") {
            notes.push(`"${f.name}" was skipped: this page takes ${task.accept === "pdf" ? "PDF files" : "images"} only.`); continue;
          }
          if (isPdf(bytes)) {
            const r = await loadPdf(f.name, bytes);
            if (!r) { notes.push(`"${f.name}" was skipped (no password given).`); continue; }
            item = r; pages = r.pages;
            if (task.slug === "repair" && r.handle.kind === "pdf") {
              const bad: number[] = [];
              for (let i = 1; i <= r.pages; i++) {
                progress(`Checking ${f.name}: page ${i} of ${r.pages}…`);
                try { const pg = await r.handle.doc.getPage(i); await pg.getOperatorList(); pg.cleanup(); } catch { bad.push(i); }
              }
              notes.push(repairNote(f.name, r.pages, headerAdded, [...new Set([...bad, ...lost])].sort((a, b) => a - b), declared, cutShort));
            }
            if (task.slug === "unlock" && !r.restricted && !r.usedPassword) notes.push(`"${f.name}" has no password or lock, so there is nothing to unlock.`);
            if (r.restricted) notes.push(`"${f.name}" is locked by its author against some changes, though it opens without a password. Files saved from it will not carry that lock.`);
            if (r.usedPassword) notes.push(`"${f.name}" was opened with its password. Files saved from it will not be password-protected${can("lock") ? " unless you add a password when saving" : ""}.`);
          } else {
            item = await loadImage(bytes, f.type);
            if (isTiff(bytes)) notes.push(`"${f.name}": only the first image in a TIFF file is used.`);
          }
        } catch (e) {
          console.error(e);
          if (task.slug === "repair") { notes.push(`"${f.name}" could not be opened even with a lenient reader, so there is nothing this tool can repair. Too little of the file's structure is left.`); continue; }
          notes.push(`"${f.name}" couldn't be read. It may be damaged, or a kind of file this tool doesn't handle yet (it takes PDFs and images).`);
          continue;
        }
        const waiting = session.sources.find((s) => s.sha256 === sha);
        if (!waiting) {
          const stale = session.sources.find((s) => !loaded.has(s.sha256) && s.name === f.name);
          if (stale) notes.push(`"${f.name}" has the same name as a file the settings need, but its contents differ, so it was added as a new file.`);
        }
        loaded.set(sha, item);
        const before = session.pages.length;
        const r = addSource(session, { name: f.name, size: bytes.length, sha256: sha, pages, kind: item.data.kind });
        if (!r.matched) { remember(); if (!session.pages.length && session.output.name === "document") r.session.output.name = defaultName(f.name, task.suffix); }
        session = r.session;
        if (task.selectAll && showsPages(task) && !r.matched) for (let i = before; i < session.pages.length; i++) sel.add(i);
      }
      render();
      say(notes.join(" "), notes.length ? "warn" : "info");
      if ((task.slug === "edit" || task.slug === "sign") && editor && !editor.isOpen() && session.pages.length && has(session.pages[0])) editor.open(0);
    });
  }

  // ---------- page edits ----------
  function remember() { undo.push({ pages: session.pages, sel: [...sel] }); if (undo.length > 100) undo.shift(); }
  function apply(e: Edit) { remember(); session = { ...session, pages: e.pages }; sel = new Set(e.sel); render(); say(""); }
  const chosen = () => [...sel].sort((a, b) => a - b);
  const everyPage = () => session.pages.map((_, i) => i);
  function turn(by: number) {
    const keep = [...sel];
    apply(rotate(session.pages, sel.size || !task.turnAllIfNoneSelected ? chosen() : everyPage(), by));
    sel = new Set(keep); render();
  }
  const act: Record<string, () => void> = {
    earlier: () => { apply(nudge(session.pages, chosen(), -1)); if (sel.size) showPage(chosen()[0]); },
    later: () => { apply(nudge(session.pages, chosen(), 1)); if (sel.size) showPage(chosen()[0]); },
    left: () => turn(-90),
    right: () => turn(90),
    duplicate: () => apply(duplicate(session.pages, chosen())),
    remove: () => apply(remove(session.pages, chosen())),
    all: () => { sel = new Set(session.pages.map((_, i) => i)); render(); },
    none: () => { sel = new Set(); render(); },
    undo: () => { const u = undo.pop(); if (u) { session = { ...session, pages: u.pages.filter((p) => session.sources.some((s) => s.id === p.src)) }; sel = new Set(u.sel.filter((i) => i < session.pages.length)); render(); } },
    moveTo: () => {
      const n = Number($<HTMLInputElement>("movePos").value);
      if (!Number.isInteger(n) || n < 1 || n > session.pages.length + 1) return say(`Type a position from 1 to ${session.pages.length + 1}.`, "bad");
      apply(moveTo(session.pages, chosen(), n - 1)); if (sel.size) showPage(chosen()[0]);
    },
    selectRange: () => {
      const r = parsePageList($<HTMLInputElement>("selText").value, session.pages.length);
      if (!r.ok) return say(r.error, "bad");
      sel = new Set(r.pages); render(); say("");
    },
    scale: () => {
      const pct = Number($<HTMLInputElement>("scalePct").value);
      if (!(pct >= SCALE_MIN * 100 && pct <= SCALE_MAX * 100)) return say(`Type a size from ${SCALE_MIN * 100}% to ${SCALE_MAX * 100}%.`, "bad");
      apply(setScale(session.pages, sel.size ? chosen() : session.pages.map((_, i) => i), pct / 100));
    },
  };
  root.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("[data-act]");
    if (b && !busy) act[b.dataset.act!]?.();
  });

  // ---------- drawing the page list ----------
  const grid = $("grid");
  const watcher = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { watcher.unobserve(en.target); queue.push(en.target as HTMLElement); pump(); }
  }, { rootMargin: "600px" });
  const queue: HTMLElement[] = [];
  let pumping = false;
  async function pump() {
    if (pumping) return;
    pumping = true;
    while (queue.length) {
      const tile = queue.shift()!;
      if (!tile.isConnected) continue;
      const p = session.pages[Number(tile.dataset.i)];
      const s = p && src(p.src), item = s && loaded.get(s.sha256);
      if (!p || !item) continue;
      const key = `${s.sha256}:${p.page}`;
      try {
        if (!thumbs.has(key)) {
          const size = await pageSize(item.handle, p.page, 72);
          const z = (THUMB * Math.min(2, window.devicePixelRatio || 1)) / Math.max(size.w, size.h);
          const c = await drawPage(item.handle, p.page, 0, { pxPerPoint: z, pxPerImagePx: z });
          thumbs.set(key, URL.createObjectURL(await canvasBlob(c, "image/png")));
        }
        const img = tile.querySelector("img");
        if (img) img.src = thumbs.get(key)!;
      } catch (e) { console.error(e); tile.querySelector(".thumb")!.textContent = "No preview"; }
    }
    pumping = false;
  }

  // ---------- one screenful of pages at a time ----------
  const pageTask = showsPages(task);
  let screen = 0, perChoice = 0;                  // perChoice 0 = as many as fit the screen
  let fit = MIN_PER_SCREEN;                       // measured while the page list is on screen (see measure)
  const measure = () => { const w = grid.clientWidth; if (w) fit = perScreen(w, window.innerHeight); };
  const per = () => perChoice || fit;
  function drawGrid() {
    watcher.disconnect(); queue.length = 0;
    measure();
    screen = clampScreen(screen, session.pages.length, per());
    const { start, end } = screenRange(screen, session.pages.length, per());
    grid.replaceChildren(...session.pages.slice(start, end).map((p, k) => {
      const i = start + k;
      const s = src(p.src), ok = loaded.has(s.sha256);
      const box = el("input", { type: "checkbox", checked: sel.has(i) });
      box.setAttribute("aria-label", `Page ${i + 1}`);
      const img = el("img", { alt: "", draggable: false });
      img.style.transform = `rotate(${p.rotate}deg)`;
      const key = `${s.sha256}:${p.page}`;
      if (thumbs.has(key)) img.src = thumbs.get(key)!;
      const added = p.marks?.length ?? 0;
      const notes = [p.rotate ? `turned ${p.rotate}°` : "", p.scale !== 1 ? `${Math.round(p.scale * 1000) / 10}% size` : "",
        added ? (can("redact") ? `${added} ${added === 1 ? "area" : "areas"} to remove (not shown in this small preview)` : `${added} addition${added === 1 ? "" : "s"} (not shown in this small preview)`) : ""].filter(Boolean).join(", ");
      const tile = el("li", { className: `tile${sel.has(i) ? " on" : ""}`, draggable: true },
        el("label", {},
          el("span", { className: "thumb" }, ok ? img : el("span", { className: "small" }, "File not added yet")),
          el("span", { className: "cap" }, box, el("strong", {}, ` ${i + 1}`)),
          el("span", { className: "from small muted" }, `${s.name}${s.kind === "pdf" ? `, p. ${p.page + 1}` : ""}`),
          notes ? el("span", { className: "note small" }, notes) : ""));
      tile.dataset.i = String(i);
      if (ok) { const v = el("button", { type: "button", className: "view", title: `Look at page ${i + 1} larger` }); v.setAttribute("aria-label", `Look at page ${i + 1} larger`); v.innerHTML = LENS; v.dataset.view = String(i); tile.append(v); }
      if (ok && can("marks")) { const b = el("button", { type: "button", className: "small edit" }, added ? "Edit additions" : "Add text or picture"); b.dataset.edit = String(i); tile.append(b); }
      if (ok && can("redact")) { const b = el("button", { type: "button", className: "small edit" }, added ? "Check areas" : "Mark areas"); b.dataset.edit = String(i); tile.append(b); }
      if (ok && !thumbs.has(key)) watcher.observe(tile);
      return tile;
    }));
    drawPagers();
  }
  // ---------- a larger look at one page, in an overlay ----------
  const view = el("dialog", { className: "viewer sans" });
  view.setAttribute("aria-label", "Page preview");
  const viewTitle = el("span", { className: "vtitle" });
  const viewPrev = el("button", { type: "button", className: "small" }, "‹ Previous");
  const viewNext = el("button", { type: "button", className: "small" }, "Next ›");
  const viewClose = el("button", { type: "button", className: "small vclose" }, "Close ✕");
  const viewBody = el("div", { className: "vbody" });
  view.append(el("div", { className: "vbar" }, viewTitle, el("span", { className: "vbtns" }, viewPrev, viewNext, viewClose)), viewBody);
  root.append(view);
  let viewAt = -1, viewToken = 0;
  async function openView(i: number) {
    const p = session.pages[i]; if (!p) return;
    const s = src(p.src), item = loaded.get(s.sha256); if (!item) return;
    viewAt = i;
    const token = ++viewToken;
    viewTitle.textContent = `Page ${i + 1} of ${session.pages.length}: ${s.name}${s.kind === "pdf" ? `, p. ${p.page + 1}` : ""}`;
    viewPrev.disabled = i <= 0; viewNext.disabled = i >= session.pages.length - 1;
    viewBody.replaceChildren(el("p", { className: "small muted" }, "Drawing the page…"));
    if (!view.open) view.showModal();
    try {
      const size = await pageSize(item.handle, p.page, 72);
      const turned = p.rotate % 180 !== 0;
      const w = turned ? size.h : size.w, h = turned ? size.w : size.h;
      const fitCss = Math.min((window.innerWidth - 24) / w, (window.innerHeight - 80) / h);
      const z = fitCss * Math.min(2.5, window.devicePixelRatio || 1);
      const c = await drawPage(item.handle, p.page, p.rotate, { pxPerPoint: z, pxPerImagePx: z });
      if (token !== viewToken) return;
      c.style.width = `${Math.round(w * fitCss)}px`;
      c.setAttribute("role", "img"); c.setAttribute("aria-label", viewTitle.textContent);
      const added = p.marks?.length ?? 0;
      viewBody.replaceChildren(c, ...(added ? [el("p", { className: "small muted" }, `Additions and marked areas are not shown here (${added}).`)] : []));
    } catch (e) { console.error(e); if (token === viewToken) viewBody.replaceChildren(el("p", {}, "No preview for this page.")); }
  }
  viewPrev.onclick = () => openView(viewAt - 1);
  viewNext.onclick = () => openView(viewAt + 1);
  viewClose.onclick = () => view.close();
  view.addEventListener("click", (e) => { if (e.target === view || e.target === viewBody) view.close(); });   // tap outside the page
  view.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" && viewAt > 0) openView(viewAt - 1);
    else if (e.key === "ArrowRight" && viewAt < session.pages.length - 1) openView(viewAt + 1);
  });
  view.addEventListener("close", () => { viewToken++; viewBody.replaceChildren(); });

  /** Show the screen that holds page `index` (0-based), e.g. after moving it. */
  function showPage(index: number) { const s = screenOf(index, per()); if (s !== screen) { screen = s; drawGrid(); } }
  function drawPagers() {
    const total = session.pages.length, count = screenCount(total, per());
    const { start, end } = screenRange(screen, total, per());
    const make = () => {
      const box = el("span", { className: "pagebtns" });
      const go = (label: string, to: number, off: boolean, current = false) => {
        const b = el("button", { type: "button", className: `small${current ? " here" : ""}` }, label);
        b.disabled = off || current; if (current) b.setAttribute("aria-current", "page");
        b.onclick = () => { screen = to; drawGrid(); };
        return b;
      };
      box.append(go("‹ Previous", screen - 1, screen === 0));
      for (const it of pagerItems(screen, count)) {
        if (it === "gap") box.append(el("span", { className: "gap" }, "…"));
        else { const b = go(String(it + 1), it, false, it === screen); b.title = `Pages ${it * per() + 1} to ${Math.min(total, (it + 1) * per())}`; box.append(b); }
      }
      box.append(go("Next ›", screen + 1, screen >= count - 1));
      return box;
    };
    $("showing").textContent = total ? (count > 1 ? `Pages ${start + 1}–${end} of ${total}` : `${total} page${total === 1 ? "" : "s"}`) : "";
    for (const id of ["pagerTop", "pagerBottom"]) { const p = $(id); p.hidden = count <= 1; p.replaceChildren(...(count > 1 ? [make()] : [])); }
    $("perRow").hidden = total <= MIN_PER_SCREEN;
  }
  $("perScreen").addEventListener("change", () => { perChoice = Number($<HTMLSelectElement>("perScreen").value) || 0; screen = 0; drawGrid(); });
  let sizing = 0;
  window.addEventListener("resize", () => { clearTimeout(sizing); sizing = window.setTimeout(() => { if (pageTask && session.pages.length) { const first = screen * per(); measure(); drawGrid(); showPage(first); } }, 200); });

  // ---------- Fill in PDF forms ----------
  const formState = { sha: "", info: [] as FieldInfo[], values: {} as Values, token: 0, page: 0, pages: 0, focus: "", drawn: 0 };
  /** The fonts filled-in text is drawn with. `strict`: an error if "your own font" is chosen but none was given. */
  function formFonts(strict: boolean): FormFonts {
    let choice = ($<HTMLSelectElement>("formFont").value || "auto") as FormFont;
    if (choice === "own" && !ownFont) { if (strict) throw new Error("Choose your font file first, under “Fonts for other alphabets”."); choice = "auto"; }
    return { choice, faces: (doc) => { const fs = faceSet(doc, ownFont ?? undefined, loadNoto, han(), undefined, arabic()); return (k) => fs(k, false); } };
  }
  async function renderFields() {
    const box = root.querySelector<HTMLElement>("#formFields"); if (!box) return;
    closeFieldSheet();
    const first = session.sources.find((s) => loaded.get(s.sha256)?.data.kind === "pdf");
    if (!first) { formState.sha = ""; box.replaceChildren(); $("formView").hidden = true; return; }
    if (formState.sha === first.sha256) return;
    formState.sha = first.sha256; const mine = ++formState.token; box.replaceChildren(el("p", { className: "small muted" }, "Reading the form…"));
    const d = loaded.get(first.sha256)!.data; if (d.kind !== "pdf") return;
    let info: FieldInfo[]; try { info = await listFields(d.bytes, d.password); } catch { if (mine === formState.token) box.replaceChildren(el("p", { className: "small" }, "Couldn't read this file's form fields.")); return; }
    if (mine !== formState.token) return;
    formState.info = info; formState.values = Object.fromEntries(info.map((f) => [f.name, f.value])); formState.page = 0; formState.pages = first.pages; formState.focus = "";
    root.querySelectorAll<HTMLElement>(".fieldsonly").forEach((e) => (e.hidden = !info.length));
    $("formView").hidden = !info.length;
    if (!info.length) { box.replaceChildren(el("p", { className: "notice small" }, "This PDF has no fillable fields (it may be a scan, or a form made only of lines and boxes). To fill it in, open it in ", el("a", { href: offlinePack() ? "#edit" : "../edit/" }, "Edit PDF"), ", which puts text, ticks, the date, a signature, pictures or handwriting anywhere on the page, on a phone too.")); return; }
    const where = (f: FieldInfo) => (f.spots?.length ? `page ${f.spots[0].page + 1}` : "not on a page");
    box.replaceChildren(el("p", { className: "small muted" }, `${info.length} ${info.length === 1 ? "field" : "fields"} found in ${first.name}, listed in reading order.`), ...info.map((f) => {
      let input: HTMLElement;
      const changed = () => { void drawForm(400); };
      if (f.kind === "text") {
        input = f.multiline ? el("textarea", { rows: 3, dir: "auto" }) : el("input", { type: "text", dir: "auto" }); (input as HTMLInputElement).value = String(f.value); if (f.maxLength) (input as HTMLInputElement).maxLength = f.maxLength;
        input.addEventListener("input", () => { formState.values[f.name] = (input as HTMLInputElement).value; changed(); });
      } else if (f.kind === "check") {
        input = el("input", { type: "checkbox" }); (input as HTMLInputElement).checked = f.value === true; input.addEventListener("change", () => { formState.values[f.name] = (input as HTMLInputElement).checked; changed(); });
      } else if (f.kind === "radio" || f.kind === "choice" || f.kind === "list") {
        const sel1 = el("select", {}, ...(f.kind === "list" ? [] : [el("option", { value: "" }, "(none chosen)")]), ...f.options.map((o) => el("option", { value: o }, o))) as HTMLSelectElement;
        if (f.kind === "list") { sel1.multiple = true; [...sel1.options].forEach((o) => { o.selected = (f.value as string[]).includes(o.value); }); sel1.addEventListener("change", () => { formState.values[f.name] = [...sel1.selectedOptions].map((o) => o.value); changed(); }); }
        else { sel1.value = String(f.value); sel1.addEventListener("change", () => { formState.values[f.name] = sel1.value; changed(); }); }
        input = sel1;
      } else return el("p", { className: "small muted" }, el("strong", {}, f.label ?? f.name), ` (${where(f)}) — ${f.note ?? ""}`);
      if (f.readOnly) (input as HTMLInputElement).disabled = true;
      input.dataset.field = f.name;
      input.addEventListener("focus", () => showField(f.name, false));
      const title = `${f.label ?? f.name}${f.readOnly ? " (read only)" : ""}${f.kind === "radio" ? " (choose one)" : ""}`;
      const label = el("label", { className: "ff" }, el("span", {}, title, el("span", { className: "tech" }, ` · ${where(f)}${f.label ? ` · ${f.name}` : ""}`)), input);
      label.dataset.field = f.name;
      return label;
    }));
    void drawForm(0);
  }

  // The form drawn as it will be saved, with a box over each field: choosing a box goes to that field in the list.
  let formTimer = 0;
  function drawForm(wait: number) {
    clearTimeout(formTimer);
    return new Promise<void>((done) => { formTimer = window.setTimeout(() => { void drawFormNow().finally(done); }, wait); });
  }
  async function drawFormNow() {
    const s = session.sources.find((x) => x.sha256 === formState.sha), d = s && loaded.get(s.sha256)?.data;
    if (!s || !d || d.kind !== "pdf" || !formState.info.length) return;
    const mine = ++formState.drawn, stage = $("fvStage"), page = formState.page;
    $("fvWhere").textContent = `Page ${page + 1} of ${formState.pages}`;
    $<HTMLButtonElement>("fvPrev").disabled = page <= 0; $<HTMLButtonElement>("fvNext").disabled = page >= formState.pages - 1;
    try {
      const r = await fillForm(d.bytes, d.password, formState.values, false, formFonts(false));
      if (mine !== formState.drawn) return;
      const doc = await openPdf(r.bytes, vendor);
      try {
        const size = await pageSize({ kind: "pdf", doc }, page, 72), z = (stage.clientWidth * Math.min(2, window.devicePixelRatio || 1)) / size.w;
        const canvas = await drawPage({ kind: "pdf", doc }, page, 0, { pxPerPoint: z, pxPerImagePx: z });
        if (mine !== formState.drawn) return;
        stage.querySelector("canvas")?.replaceWith(canvas);
        const css = stage.clientWidth / size.w;
        $("fvLayer").replaceChildren(...formState.info.flatMap((f) => (f.spots ?? []).filter((sp) => sp.page === page).map((sp) => {
          const b = el("button", { type: "button", className: `fvfield${f.name === formState.focus ? " on" : ""}` });
          b.dataset.field = f.name; b.setAttribute("aria-label", `Fill in: ${f.label ?? f.name}`);
          Object.assign(b.style, { left: `${sp.x * css}px`, top: `${sp.y * css}px`, width: `${Math.max(sp.w * css, 6)}px`, height: `${Math.max(sp.h * css, 6)}px` });
          return b;
        })));
      } finally { closePdf(doc); }
    } catch (e) { console.error(e); if (mine === formState.drawn) say("The form couldn't be drawn here; the fields can still be filled in and saved.", "warn"); }
  }
  /** Marks field `name` as the one being filled: outlined on the page (turning to its page) and in the list. */
  function showField(name: string, goToInput: boolean) {
    const f = formState.info.find((x) => x.name === name); if (!f) return;
    formState.focus = name;
    root.querySelectorAll<HTMLElement>("#formFields label.ff").forEach((l) => l.classList.toggle("on", l.dataset.field === name));
    root.querySelectorAll<HTMLElement>(".fvfield").forEach((b) => b.classList.toggle("on", b.dataset.field === name));
    const sp = f.spots?.[0];
    if (sp && sp.page !== formState.page) { formState.page = sp.page; void drawForm(0); }
    if (!goToInput) return;
    const label = root.querySelector<HTMLElement>(`label.ff[data-field="${CSS.escape(name)}"]`);
    const input = label?.querySelector<HTMLElement>("input, textarea, select");
    if (!label || !input) return;
    if (!phone()) { input.scrollIntoView({ block: "center", behavior: "smooth" }); input.focus({ preventScroll: true }); return; }
    // On a phone the list of fields is below the drawing, so going to it lost the place on the form: the field opens
    // in a sheet at the bottom of the screen instead (as in Edit PDF), and the drawing stays where it was.
    if (fieldSheet?.label !== label) {
      closeFieldSheet();
      const mark = document.createComment("field in sheet"); label.replaceWith(mark); $("fvSlot").append(label);
      fieldSheet = { label, mark }; $("fvSheet").hidden = false; root.classList.add("sheet");
    }
    input.focus({ preventScroll: true });
    keepFieldInView();
  }
  /** The field being filled in the phone sheet: its row, and the place in the list it came from. */
  let fieldSheet: { label: HTMLElement; mark: Comment } | null = null;
  const phone = () => window.matchMedia("(max-width: 760px)").matches;
  function closeFieldSheet() {
    if (!fieldSheet) return;
    fieldSheet.mark.replaceWith(fieldSheet.label); fieldSheet = null;
    $("fvSheet").hidden = true; root.classList.remove("sheet");
  }
  /** Scrolls only as far as needed to keep the chosen field's box between the top of the screen and the sheet. */
  function keepFieldInView() {
    requestAnimationFrame(() => {
      if (!fieldSheet) return;
      const b = root.querySelector<HTMLElement>(".fvfield.on")?.getBoundingClientRect(), sheet = $("fvSheet").getBoundingClientRect();
      if (!b) return;
      if (b.bottom + 16 > sheet.top) window.scrollBy({ top: Math.min(b.bottom + 16 - sheet.top, Math.max(0, b.top - 16)) });
      else if (b.top < 8) window.scrollBy({ top: b.top - 16 });
    });
  }
  if (can("forms")) {
    $("fvLayer").addEventListener("click", (e) => { const b = (e.target as Element).closest<HTMLElement>(".fvfield"); if (b?.dataset.field) showField(b.dataset.field, true); });
    $("fvPrev").addEventListener("click", () => { if (formState.page > 0) { formState.page--; void drawForm(0); } });
    $("fvNext").addEventListener("click", () => { if (formState.page < formState.pages - 1) { formState.page++; void drawForm(0); } });
    $("formFont").addEventListener("change", () => void drawForm(0));
    $("fvDone").addEventListener("click", closeFieldSheet);
    // Where the on-screen keyboard covers the page instead of shrinking it, lift the sheet above it.
    window.visualViewport?.addEventListener("resize", () => {
      const v = window.visualViewport!; root.style.setProperty("--kb", `${Math.max(0, window.innerHeight - v.height - v.offsetTop)}px`);
      keepFieldInView();
    });
    let fvResize = 0; window.addEventListener("resize", () => { if (!phone()) closeFieldSheet(); clearTimeout(fvResize); fvResize = window.setTimeout(() => { if (formState.info.length) void drawForm(0); }, 250); });
  }
  async function saveOcr() {
    if (busy || !ask.hidden) return;
    const pdfs = session.sources.filter((s) => loaded.get(s.sha256)?.data.kind === "pdf"); if (!pdfs.length) return say("Add a PDF first.", "bad");
    const dpi = Number($<HTMLSelectElement>("ocrDpi").value) || 300, skip = $<HTMLInputElement>("ocrSkip").checked, langs = chosenLangs($<HTMLSelectElement>("ocrLang").value, $<HTMLSelectElement>("ocrLang2").value);
    const names = pdfs.map(perFileName), password = typedPassword(); if (password === null) return;
    if (!(await consent(names.length === 1 ? names : [`${safeName(session.output.name)}.zip`]))) return say("Nothing was saved. Change the file name and try again.");
    await work("Loading the text-recognition engine…", async (progress) => {
      const { startRecogniser } = await import("./tess.ts");
      let step = "";
      const engine = await startRecogniser(new URL("../tesseract/", new URL(vendor, location.href)).href, langs, (share) => progress(`${step} ${Math.round(share * 100)}%`));
      const files: { name: string; bytes: Uint8Array }[] = [], lines: string[] = [];
      let pagesRead = 0;
      try {
        for (const [k, s] of pdfs.entries()) {
          const L = loaded.get(s.sha256)!, d = L.data; if (d.kind !== "pdf" || L.handle.kind !== "pdf") continue;
          const doc = await openSource(d.bytes, d.password); let font: ReturnType<typeof addGlyphlessFont> | null = null;
          let read = 0, skipped = 0, blank = 0, words = 0, dropped = 0; const doubtful: number[] = [];
          for (let i = 0; i < s.pages; i++) {
            step = `${s.name}: page ${i + 1} of ${s.pages}…`; progress(step);
            if (skip && (await pageText(L.handle, i)).trim()) { skipped++; continue; }
            const size = await pixelsToPoints(L.handle, i, 1), scale = ocrScale(size.width, size.height, dpi), map = await pixelsToPoints(L.handle, i, scale);
            const canvas = await drawPage(L.handle, i, 0, { pxPerPoint: scale, pxPerImagePx: scale });
            const found = await engine.read(canvas); canvas.width = canvas.height = 0;
            const conf = meanConfidence(found.flat()); if (conf !== null && conf < LOW_CONFIDENCE) doubtful.push(i + 1);
            const r = addTextLayer(doc.getPage(i), (font ??= addGlyphlessFont(doc)), found, map.toPdf); read++; words += r.words; dropped += r.dropped; if (!r.words) blank++;
          }
          pagesRead += read; if (words) files.push({ name: names[k], bytes: await doc.save() });
          lines.push(`${s.name}: ${read} ${read === 1 ? "page" : "pages"} read, ${words} words added${skipped ? `, ${skipped} skipped (already had text)` : ""}${blank ? `, ${blank} with no words found` : ""}${dropped ? `, ${dropped} rare characters left out` : ""}.${doubtful.length ? ` The engine was unsure about ${doubtful.length === 1 ? "page" : "pages"} ${listPages(doubtful)}: ${doubtful.length === 1 ? "it" : "they"} may be sideways, handwritten or a poor scan (the text was still added).` : ""}`);
        }
      } finally { await engine.stop(); }
      if (!files.length) throw new Error(!pagesRead
        ? `Every page already has text, so nothing was added and no file was saved. To read them anyway, untick "Skip pages that already have text".`
        : `No words were recognised, so no file was saved. ${lines.join(" ")} Check that the language is right and the pages are upright; a clearer scan or a higher detail setting can help.`);
      await deliver(await lockAll(files, password), safeName(session.output.name));
      say(`Saved ${files.length === 1 ? files[0].name : `${files.length} PDFs in ${safeName(session.output.name)}.zip`}. ${lines.join(" ")} Recognised text can contain mistakes: check anything that matters.${lockNote(password)}`);
    });
  }
  // ---------- PDF to PDF/A ----------
  const paMode = () => root.querySelector<HTMLInputElement>('input[name="paMode"]:checked')?.value ?? "stop";
  const paOcr = root.querySelector<HTMLInputElement>("#paOcr");
  const paRows = () => {
    const pic = paMode() === "pictures", r = root.querySelector<HTMLElement>("#paPicRow"), l = root.querySelector<HTMLElement>("#paLangRow");
    if (r) r.hidden = !pic; if (l) l.hidden = !pic || !paOcr?.checked;
  };
  root.querySelectorAll('input[name="paMode"], #paOcr').forEach((e) => e.addEventListener("change", paRows)); paRows();
  async function savePdfA() {
    if (busy || !ask.hidden) return;
    const pdfs = session.sources.filter((s) => loaded.get(s.sha256)?.data.kind === "pdf"); if (!pdfs.length) return say("Add a PDF first.", "bad");
    const names = pdfs.map(perFileName), zipName = safeName(session.output.name);
    if (!(await consent(names.length === 1 ? names : [`${zipName}.zip`]))) return say("Nothing was saved. Change the file name and try again.");
    const pictures = paMode() === "pictures", read = pictures && !!paOcr?.checked, dpi = Number(root.querySelector<HTMLSelectElement>("#paDpi")?.value) || 200;
    type Report = { name: string; out?: string; how: "kept" | "pictures" | "refused"; changes: string[]; blockers: string[] };
    const reports: Report[] = [], files: { name: string; bytes: Uint8Array }[] = [];
    const done = await work("Converting…", async (progress) => {
      const { convertToPdfA, picturesToPdfA } = await import("./pdfaconvert.ts");
      const { loadSubstitute } = await import("./pdfafontload.ts");
      let engine: Awaited<ReturnType<typeof import("./tess.ts").startRecogniser>> | null = null;
      try {
        for (const [k, s] of pdfs.entries()) {
          const L = loaded.get(s.sha256)!, d = L.data; if (d.kind !== "pdf") continue;
          progress(`${s.name}: checking and converting…`);
          let r: { bytes: Uint8Array | null; changes: string[]; blockers: string[] };
          try { r = await convertToPdfA(d.bytes, d.password, loadSubstitute); }
          catch (e) { console.error(e); r = { bytes: null, changes: [], blockers: [`The file's structure couldn't be read for conversion (${e instanceof Error ? e.message : String(e)}). Repair PDF may help.`] }; }
          if (r.bytes) { files.push({ name: names[k], bytes: r.bytes }); reports.push({ name: s.name, out: names[k], how: "kept", changes: r.changes, blockers: [] }); continue; }
          if (!pictures || L.handle.kind !== "pdf") { reports.push({ name: s.name, how: "refused", changes: [], blockers: r.blockers }); continue; }
          if (read && !engine) { const { startRecogniser } = await import("./tess.ts"); engine = await startRecogniser(new URL("../tesseract/", new URL(vendor, location.href)).href, chosenLangs(root.querySelector<HTMLSelectElement>("#paLang")!.value, ""), (share) => progress(`Loading the text-recognition engine… ${Math.round(share * 100)}%`)); }
          const ui = await import("./redactui.ts"), h = L.handle as PdfHandle;
          const bytes = await picturesToPdfA(d.bytes, d.password, s.pages, async (i) => {
            progress(`${s.name}: rebuilding page ${i + 1} of ${s.pages}${read ? " and reading it back" : ""}…`);
            return ui.redactedPage(h, i, [], dpi, engine ? (c) => engine!.read(c) : undefined);
          });
          files.push({ name: names[k], bytes }); reports.push({ name: s.name, out: names[k], how: "pictures", changes: [], blockers: r.blockers });
        }
      } finally { await engine?.stop(); }
      return true;
    });
    if (!done) return;
    if (files.length) await deliver(files, zipName);
    // what happened to each file
    result.replaceChildren(); result.className = "result sans"; result.hidden = false;
    for (const r of reports) {
      const head = r.how === "kept" ? `${r.name} → ${r.out}: converted, content kept` : r.how === "pictures" ? `${r.name} → ${r.out}: pages rebuilt as pictures` : `${r.name}: not converted`;
      result.append(el("p", {}, el("strong", {}, head)));
      if (r.how === "kept") result.append(r.changes.length ? el("ul", { className: "small" }, ...r.changes.map((c) => el("li", {}, c))) : el("p", { className: "small" }, "Nothing needed changing apart from the PDF/A markings (colour profile, metadata, file identifier)."));
      else {
        result.append(el("p", { className: "small" }, r.how === "pictures" ? "Its content couldn't be kept as it is, because:" : "Its content can't be kept as it is, because:"), el("ul", { className: "small" }, ...r.blockers.map((b) => el("li", {}, b))));
        if (r.how === "refused") result.append(el("p", { className: "small muted" }, "To convert it anyway, choose “Rebuild its pages as pictures” and convert again."));
      }
    }
    result.scrollIntoView({ block: "nearest", behavior: "smooth" });
    const kept = reports.filter((r) => r.how === "kept").length, pics = reports.filter((r) => r.how === "pictures").length, refused = reports.length - kept - pics;
    say(files.length
      ? `Saved ${files.length === 1 ? files[0].name : `${files.length} PDFs in ${zipName}.zip`}${pics ? ` (${pics === files.length ? "" : `${pics} of them `}with pages rebuilt as pictures)` : ""}.${refused ? ` ${refused === 1 ? "One file was" : `${refused} files were`} not converted.` : ""} The details are below.`
      : `Nothing was saved: ${reports.length === 1 ? "the file" : "no file"} could be converted with its content kept. The reasons are below.`, files.length ? (refused ? "warn" : "info") : "bad");
  }
  // ---------- Redact PDF ----------
  const rdTerms = () => (root.querySelector<HTMLTextAreaElement>("#rdTerms")?.value ?? "").split(/\r?\n/).map((t) => t.trim()).filter(Boolean);
  const rdWhole = () => !!root.querySelector<HTMLInputElement>("#rdWhole")?.checked;
  const near = (a: RedactMark, b: RedactMark) => Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1 && Math.abs(a.w - b.w) < 1 && Math.abs(a.h - b.h) < 1;
  root.querySelector("#rdFind")?.addEventListener("click", async () => {
    const terms = rdTerms(); if (!terms.length) return say("Type a word or phrase to find first, one per line.", "bad");
    await work("Finding…", async (progress) => {
      const { findAreas } = await import("./redactui.ts");
      let added = 0, hit = 0, blank = 0; const pages = [...session.pages];
      for (const [i, p] of pages.entries()) {
        if (!has(p)) continue;
        progress(`Finding: page ${i + 1} of ${pages.length}…`);
        const r = await findAreas(loaded.get(src(p.src).sha256)!.handle as PdfHandle, p.page, terms, rdWhole());
        if (!r.text) { blank++; continue; }
        const fresh = r.marks.filter((m) => !areasOf(p).some((e) => near(e, m)));
        if (fresh.length) { pages[i] = withMarks(p, [...(p.marks ?? []), ...fresh]); added += fresh.length; hit++; }
      }
      if (added) { remember(); session = { ...session, pages }; render(); if (editor?.isOpen()) editor.refresh(); }
      const scans = blank ? ` ${blank === 1 ? "One page has" : `${blank} pages have`} no text to search (a scan, perhaps): check ${blank === 1 ? "it" : "them"} by hand.` : "";
      say(added ? `Marked ${added} ${added === 1 ? "place" : "places"} on ${hit} ${hit === 1 ? "page" : "pages"}.${scans} Open each page to check the areas before saving.` : `Nothing new found.${scans}`, added ? "info" : "warn");
    });
  });
  root.querySelector("#rdClear")?.addEventListener("click", () => {
    if (busy || !session.pages.some((p) => areasOf(p).length)) return;
    remember(); session = { ...session, pages: session.pages.map((p) => withMarks(p, (p.marks ?? []).filter((m) => m.type !== "redact"))) }; render(); if (editor?.isOpen()) editor.refresh();
    say("All areas removed. Undo brings them back.");
  });
  const rdOcr = root.querySelector<HTMLInputElement>("#rdOcr"), rdLangRow = root.querySelector<HTMLElement>("#rdOcrLangRow");
  const showLang = () => { if (rdLangRow) rdLangRow.hidden = !rdOcr?.checked; }; rdOcr?.addEventListener("change", showLang); showLang();

  /** Asks before handing over a file the check found words in. */
  function stillSave(lines: string[], heading = "Some of the words you searched for are still in the redacted file."): Promise<boolean> {
    return new Promise((done) => {
      const answer = (ok: boolean) => { ask.hidden = true; ask.replaceChildren(); done(ok); };
      const yes = el("button", { type: "button", className: "small" }, "Save it anyway");
      const no = el("button", { type: "button", className: "small primary" }, "Don't save; I'll add areas");
      yes.addEventListener("click", () => answer(true)); no.addEventListener("click", () => answer(false));
      ask.replaceChildren(el("p", {}, el("strong", {}, heading)), ...lines.map((l) => el("p", { className: "small" }, l)), el("p", { className: "row" }, no, yes));
      ask.hidden = false; say(""); ask.scrollIntoView({ block: "nearest", behavior: "smooth" }); no.focus();
    });
  }
  async function saveRedact() {
    if (busy || !ask.hidden) return;
    const o = session.output, pages = session.pages, total = pages.filter((p) => areasOf(p).length).length;
    if (!total) return say("Mark at least one area first: find words, or open a page and drag over what to remove.", "bad");
    const password = typedPassword(); if (password === null) return;
    const missing = [...new Set(pages.filter((p) => !has(p)).map((p) => src(p.src).name))];
    if (missing.length) return say(`Add ${missing.join(", ")} first: some of these pages come from ${missing.length === 1 ? "it" : "them"}.`, "bad");
    if (!(await consent(outputNames(pages)))) return say("Nothing was saved. Change the file name and try again.");
    const dpi = Number(root.querySelector<HTMLSelectElement>("#rdDpi")?.value) || 200, read = !!rdOcr?.checked, strip = !!root.querySelector<HTMLInputElement>("#rdStrip")?.checked;
    const terms = [...new Set([...rdTerms(), ...pages.flatMap((p) => areasOf(p).flatMap((m) => (m.term ? [m.term] : [])))])];
    let files: { name: string; bytes: Uint8Array }[] = [], issues: string[] = [], hints: string[] = [];
    // First, on the original pages: every place a searched word occurs should be under an area. On a rebuilt page an
    // uncovered one would stay visible in the picture, where the check after saving can't read it.
    if (terms.length) {
      const open = await work("Checking that every match is covered…", async (progress) => {
        const ui = await import("./redactui.ts"), exact = new Map<string, number[]>(), loose: string[] = [];
        for (const [i, p] of pages.entries()) {
          progress(`Checking page ${i + 1} of ${pages.length}…`);
          for (const n of await ui.notCovered(loaded.get(src(p.src).sha256)!.handle as PdfHandle, p.page, areasOf(p), terms, rdWhole())) {
            if (n.exact) exact.set(n.term, [...new Set([...(exact.get(n.term) ?? []), i + 1])]); else loose.push(`\u201c${n.seen}\u201d on page ${i + 1}`);
          }
        }
        return { exact, loose: [...new Set(loose)] };
      });
      if (!open) return;
      const lines = [...open.exact].map(([t, pp]) => `\u201c${t}\u201d on ${pp.length === 1 ? "page" : "pages"} ${listPages(pp)} is not under an area (one was not placed there, or was removed).`);
      if (lines.length && !(await stillSave(lines, "Some places where the words occur are not covered."))) return say("Nothing was saved. Press \u201cFind and mark\u201d again, or draw areas over them, then save.", "warn");
      issues.push(...lines); hints.push(...open.loose);
    }
    const preSave = issues.length;
    const ok = await work("Rebuilding pages…", async (progress) => {
      const ui = await import("./redactui.ts");
      let engine: Awaited<ReturnType<typeof import("./tess.ts").startRecogniser>> | null = null;
      if (read) { const { startRecogniser } = await import("./tess.ts"); engine = await startRecogniser(new URL("../tesseract/", new URL(vendor, location.href)).href, chosenLangs(root.querySelector<HTMLSelectElement>("#rdLang")!.value, ""), (share) => progress(`Loading the text-recognition engine… ${Math.round(share * 100)}%`)); }
      try {
        let n = 0;
        const build = makeBuilder(dataMap(), { imageDpi: o.imageDpi, stripOthers: strip, redact: async (p) => {
          progress(`Rebuilding page ${++n} of ${total}${read ? " and reading it back" : ""}…`);
          return ui.redactedPage(loaded.get(src(p.src).sha256)!.handle as PdfHandle, p.page, areasOf(p), dpi, engine ? (c) => engine!.read(c) : undefined);
        } });
        for (const f of planFiles(pages, o)) files.push({ name: f.name, bytes: await build(f.pages) });
      } finally { await engine?.stop(); }
      progress("Checking the saved file for the searched words…");
      for (const f of files) {
        const c = await ui.checkSaved(f.bytes, vendor, terms, rdWhole());
        const byTerm = new Map<string, number[]>(); for (const x of c.pages) byTerm.set(x.term, [...(byTerm.get(x.term) ?? []), x.page]);
        for (const [t, pp] of byTerm) issues.push(`\u201c${t}\u201d is still in the text of ${pp.length === 1 ? "page" : "pages"} ${listPages(pp)}${files.length > 1 ? ` of ${f.name}` : ""} (an area was not placed there, or was removed).`);
        const elsewhere = [...new Set(c.objects.map((x) => x.term))].filter((t) => !byTerm.has(t));
        for (const v of c.variants) hints.push(`\u201c${v.seen}\u201d on page ${v.page}${files.length > 1 ? ` of ${f.name}` : ""}`);
        hints = [...new Set(hints)];
        for (const t of elsewhere) issues.push(`\u201c${t}\u201d is still in the file's data${files.length > 1 ? ` (${f.name})` : ""}, outside the page text (${c.objects.filter((x) => x.term === t).slice(0, 3).map((x) => x.where).join("; ")}). If you kept comments or form fields, it may be in one of them.`);
      }
      return true;
    });
    if (!ok) return;
    const after = issues.slice(preSave);
    if (after.length && !(await stillSave(after))) return say("Nothing was saved. Add areas where the words remain, then save again.", "warn");
    const ready = password ? await work("Adding the password…", () => lockAll(files, password)) : files; if (!ready) return;
    await deliver(ready, safeName(o.name));
    const what = `${total} ${total === 1 ? "page" : "pages"} rebuilt without the marked areas${read ? ", with their text read back" : ""}`;
    const checked = !terms.length ? "" : issues.length ? ` Saved although some searched words remain: ${issues.join(" ")}` : terms.length === 1 ? " Checked: the searched word is no longer in the saved file." : ` Checked: none of the ${terms.length} searched words is left in the saved file.`;
    const near = hints.length ? ` Close variants of the searched words are still there: ${hints.slice(0, 6).join(", ")}${hints.length > 6 ? " and more" : ""}. If they should go too, search for them as written and save again.` : "";
    say(`Saved ${files.length === 1 ? files[0].name : `${files.length} PDFs in ${safeName(o.name)}.zip`}: ${what}.${checked}${near} Look through the pages before you share it.${lockNote(password)}`, issues.length || hints.length ? "warn" : "info");
  }

  async function saveForms() {
    if (busy || !ask.hidden) return;
    const s = session.sources.find((x) => loaded.get(x.sha256)?.data.kind === "pdf"); if (!s) return say("Add a PDF form first.", "bad");
    await renderFields(); if (!formState.info.length) return say("This PDF has no fillable fields to save.", "bad");
    const d = loaded.get(s.sha256)!.data; if (d.kind !== "pdf") return;
    const password = typedPassword(); if (password === null) return;
    await work("Filling the form…", async () => {
      const r = await fillForm(d.bytes, d.password, formState.values, $<HTMLInputElement>("formFlatten").checked, formFonts(true)), name = perFileName(s);
      if (!r.changed && !$<HTMLInputElement>("formFlatten").checked) throw new Error(`You haven't changed any field yet.${r.problems.length ? ` ${r.problems.join("; ")}.` : ""}`);
      if (!(await consent([name]))) return say("Nothing was saved. Change the file name and try again.");
      await deliver(await lockAll([{ name, bytes: r.bytes }], password), name);
      say(`Saved ${name}: ${r.changed} ${r.changed === 1 ? "field" : "fields"} changed${$<HTMLInputElement>("formFlatten").checked ? ", then made permanent" : ""}.${r.problems.length ? ` Not set: ${r.problems.join("; ")}.` : ""}${session.sources.length > 1 ? " Only the first PDF was used." : ""}${lockNote(password)}`, r.problems.length ? "warn" : "info");
    });
  }

  function render() {
    void renderFields();
    sel = new Set([...sel].filter((i) => i < session.pages.length));
    // files
    const files = $("files");
    files.replaceChildren(...session.sources.map((s) => {
      const ok = loaded.has(s.sha256);
      const n = usage(session, s.id);
      return el("li", { className: ok ? "" : "missing" },
        el("span", {}, `${s.name} `, el("span", { className: "muted small" }, `${s.kind === "pdf" ? `${s.pages} page${s.pages === 1 ? "" : "s"}` : "image"}, ${fmtSize(s.size)}; ${n} in use${ok ? "" : ""}`)),
        ok ? "" : el("strong", { className: "badge-missing" }, " Not added yet: add this file to carry on"),
        " ", Object.assign(el("button", { type: "button", className: "link small" }, "Remove"), { onclick: () => { if (busy) return; remember(); session = removeSource(session, s.id); render(); } }));
    }));
    $("filesBox").hidden = !session.sources.length;
    $("hero").hidden = !!session.sources.length; $("work").hidden = !session.sources.length;
    drawGrid();
    $("gridPart").hidden = !pageTask;
    $("undo").hidden = !pageTask; $("pagerHead").hidden = !pageTask;
    const fb = $<HTMLDetailsElement>("filesBox"); if (!pageTask) { fb.open = true; fb.classList.add("main-list"); }
    $("hero").hidden = !!session.sources.length; $("work").hidden = !session.sources.length;
    // outputs
    const o = session.output;
    $<HTMLInputElement>("outName").value = o.name; $<HTMLSelectElement>("format").value = o.format;
    const put = (id: string, v: string) => { const e = root.querySelector<HTMLInputElement>(`#${id}`); if (e) e.value = v; };
    put("split", o.split); put("every", String(o.every)); put("ranges", o.ranges); put("dpi", String(o.dpi));
    put("quality", String(Math.round(o.quality * 100))); put("imageDpi", String(o.imageDpi));
    const nb = o.numbers;
    put("nPos", nb.position); put("nStyle", nb.style); put("nStart", String(nb.start)); put("nFrom", String(nb.from));
    put("nSize", String(nb.size)); put("nMargin", String(nb.margin)); put("nFont", nb.font); put("nColor", nb.color);
    const tick = (id: string, on: boolean) => { const e = root.querySelector<HTMLInputElement>(`#${id}`); if (e) e.checked = on; };
    tick("nOn", nb.on); tick("nBold", nb.bold);
    if (can("crop")) {
      const c = o.crop, dp = c.unit === "in" ? 3 : c.unit === "mm" ? 1 : 0, show = (x: number) => String(Math.round(fromPoints(x, c.unit) * 10 ** dp) / 10 ** dp);
      put("crUnit", c.unit); put("crTop", show(c.top)); put("crBottom", show(c.bottom)); put("crLeft", show(c.left)); put("crRight", show(c.right));
      if (c.pages.trim()) put("crWhich", "some"); put("crPages", c.pages);
    }
    if (can("imagePage")) {
      const c = o.images, dp = c.unit === "in" ? 3 : c.unit === "mm" ? 1 : 0, show = (x: number) => String(Math.round(fromPoints(x, c.unit) * 10 ** dp) / 10 ** dp);
      put("imUnit", c.unit); put("imSize", c.size); put("imW", show(c.width)); put("imH", show(c.height)); put("imOrient", c.orientation); put("imMargin", show(c.margin));
    }
    const wm = o.watermark;
    put("wText", wm.text); put("wLayout", wm.layout); put("wAngle", String(wm.angle)); put("wOpacity", String(Math.round(wm.opacity * 100)));
    put("wSize", String(wm.size)); put("wFont", wm.font); put("wColor", wm.color); tick("wOn", wm.on); tick("wBold", wm.bold);
    put("cLevel", level); put("cDpi", String(o.compress.dpi)); showTarget(o.compress.target ?? 0); put("cQuality", String(Math.round(o.compress.quality * 100)));
    if (o.compress.mode !== "none") put("cMode", o.compress.mode);
    const grey = root.querySelector<HTMLInputElement>("#cGrey"); if (grey) grey.checked = o.compress.grey;
    showOptions(); refreshButtons();
    if (editor?.isOpen()) editor.refresh();
    schedulePreview();
    if (can("crop")) { if (!firstFile()) { $("cropper").hidden = true; cropKey = ""; cropShown = false; } else if (!cropShown || cropKey !== firstFile()!.sha256) { cropKey = firstFile()!.sha256; cropAt = 0; drawCropper(); } else cropOverlay(); }
  }
  const fmtSize = (n: number) => n < 1e5 ? `${(n / 1e3).toFixed(1)} kB` : n < 1e6 ? `${Math.round(n / 1e3)} kB` : `${(n / 1e6).toFixed(n < 1e7 ? 2 : 1)} MB`;
  /** Puts a size in the target box, in MB from 1 MB up, otherwise kB. Empty until a file gives a size. */
  function showTarget(bytes: number) {
    const box = root.querySelector<HTMLInputElement>("#cTarget"), unit = root.querySelector<HTMLSelectElement>("#cUnit");
    if (!box || !unit) return;
    if (!bytes) { box.value = ""; return; }
    const mb = bytes >= 1e6; unit.value = mb ? "MB" : "kB";
    box.value = String(Math.round((bytes / (mb ? 1e6 : 1e3)) * 1000) / 1000);
  }

  function refreshButtons() {
    const n = sel.size, total = session.pages.length;
    $("selNote").textContent = !pageTask ? (total ? `${session.sources.length} file${session.sources.length === 1 ? "" : "s"}, ${total} page${total === 1 ? "" : "s"}` : "") : total ? (n ? `${n} of ${total} selected (${formatRanges(chosen())})` : `${total} page${total === 1 ? "" : "s"}; none selected`) : "";
    root.querySelectorAll<HTMLButtonElement>("[data-needs-sel]").forEach((b) => (b.disabled = busy || (!n && !(task.turnAllIfNoneSelected && (b.dataset.act === "left" || b.dataset.act === "right")))));
    const allBtn = root.querySelector<HTMLElement>('[data-act="all"]'); if (allBtn) allBtn.textContent = `Select all (${total})`;
    if (task.which === "selected") $<HTMLButtonElement>("saveAll").disabled = busy || !n;
    $<HTMLButtonElement>("undo").disabled = busy || !undo.length;
    const saveSel = root.querySelector<HTMLButtonElement>("#saveSel"); if (saveSel) saveSel.textContent = `Save the ${n || ""} selected page${n === 1 ? "" : "s"}`;
    const who = root.querySelector<HTMLElement>("#scaleWho"); if (who) who.textContent = n ? `the ${n} selected page${n === 1 ? "" : "s"}` : "all pages";
    const waiting = session.sources.filter((s) => !loaded.has(s.sha256));
    $("waiting").hidden = !waiting.length;
    $("waiting").textContent = waiting.length ? `These settings need ${waiting.length === 1 ? "a file that hasn't" : `${waiting.length} files that haven't`} been added yet: ${waiting.map((s) => s.name).join(", ")}. Add ${waiting.length === 1 ? "it" : "them"} above to carry on. Files are matched by their contents, so a renamed copy is fine.` : "";
  }

  // selection: click, shift-click for a range
  grid.addEventListener("click", (e) => {
    const viewBtn = (e.target as Element).closest<HTMLElement>("[data-view]");
    if (viewBtn) return void openView(Number(viewBtn.dataset.view));
    const editBtn = (e.target as Element).closest<HTMLElement>("[data-edit]");
    if (editBtn && !busy) return void editor?.open(Number(editBtn.dataset.edit));
    const tile = (e.target as Element).closest<HTMLElement>(".tile");
    if (!tile || !(e.target instanceof HTMLInputElement)) return;
    const i = Number(tile.dataset.i);
    if (e.shiftKey && anchor >= 0) { const [a, b] = [Math.min(anchor, i), Math.max(anchor, i)]; for (let k = a; k <= b; k++) sel.add(k); }
    else if (e.target.checked) sel.add(i); else sel.delete(i);
    anchor = i;
    grid.querySelectorAll<HTMLElement>(".tile").forEach((t) => {
      const on = sel.has(Number(t.dataset.i)); t.classList.toggle("on", on); t.querySelector<HTMLInputElement>("input")!.checked = on;
    });
    refreshButtons();
  });
  // drag a page (or the whole selection, if the dragged page is in it) to a new place
  let dragging: number[] = [];
  grid.addEventListener("dragstart", (e) => {
    const tile = (e.target as Element).closest<HTMLElement>(".tile"); if (!tile || busy) return;
    const i = Number(tile.dataset.i);
    dragging = sel.has(i) ? chosen() : [i];
    e.dataTransfer!.effectAllowed = "move"; e.dataTransfer!.setData("text/plain", "pages");
  });
  const dropSpot = (e: DragEvent) => {
    const tile = (e.target as Element).closest<HTMLElement>(".tile"); if (!tile) return null;
    const r = tile.getBoundingClientRect(), after = e.clientX > r.left + r.width / 2;
    return { tile, after, before: Number(tile.dataset.i) + (after ? 1 : 0) };
  };
  const clearMarks = () => grid.querySelectorAll(".drop-before, .drop-after").forEach((t) => t.classList.remove("drop-before", "drop-after"));
  grid.addEventListener("dragover", (e) => {
    if (!dragging.length) return;
    e.preventDefault(); clearMarks();
    const d = dropSpot(e); if (d) d.tile.classList.add(d.after ? "drop-after" : "drop-before");
  });
  grid.addEventListener("dragleave", clearMarks);
  grid.addEventListener("dragend", () => { dragging = []; clearMarks(); });
  grid.addEventListener("drop", (e) => {
    if (!dragging.length) return;
    e.preventDefault(); e.stopPropagation();
    const d = dropSpot(e), moving = dragging; dragging = []; clearMarks();
    if (d) apply(moveTo(session.pages, moving, d.before));
  });

  // ---------- adding: button, and dropping files anywhere on the tool ----------
  const picker = $<HTMLInputElement>("picker");
  picker.addEventListener("change", () => { const f = [...(picker.files ?? [])]; picker.value = ""; addFiles(f); });
  root.addEventListener("dragover", (e) => { if (e.dataTransfer?.types.includes("Files")) { e.preventDefault(); $("drop").classList.add("over"); } });
  root.addEventListener("dragleave", () => $("drop").classList.remove("over"));
  root.addEventListener("drop", (e) => {
    $("drop").classList.remove("over");
    if (!e.dataTransfer?.files.length) return;
    e.preventDefault(); addFiles([...e.dataTransfer.files]);
  });

  // ---------- pages with additions, and the editor ----------
  const dataMap = () => new Map(session.sources.filter((s) => loaded.has(s.sha256)).map((s) => [s.id, loaded.get(s.sha256)!.data]));
  const buildOne = (p: PageItem) => makeBuilder(dataMap(), { imageDpi: session.output.imageDpi, images: session.output.images, ...(ownFont ? { ownFont } : {}), ...(ownBold ? { ownBold } : {}), noto: loadNoto, han: han(), arabic: arabic() })([{ ...p, scale: 1 }]);
  /** What to draw or read for a page. A page with additions is first built as it will be saved, so pictures and
   *  text made from it include them. Call `done` afterwards. */
  async function drawable(p: PageItem): Promise<{ handle: Handle; page: number; rotate: Rotation; done: () => void }> {
    if (!p.marks?.length) return { handle: loaded.get(src(p.src).sha256)!.handle, page: p.page, rotate: p.rotate, done: () => {} };
    const doc = await openPdf(await buildOne(p), vendor);
    return { handle: { kind: "pdf", doc }, page: 0, rotate: 0, done: () => closePdf(doc) };
  }
  let fonts: ReturnType<typeof fontSet> | null = null;
  PDFDocument.create().then((d) => { fonts = fontSet(d); });   // only used to measure text for the editor's handles

  // ---------- your own font (a font file from this device; kept only while the page is open) ----------
  let ownFont: OwnFont | null = null, ownMeasure: Face | null = null, ownBytes: Uint8Array | null = null;
  let ownBold: OwnFont | null = null, ownBoldMeasure: Face | null = null;   // bold: the bold file added, or else a simulated bold
  const ownBox = root.querySelector<HTMLDetailsElement>("#ownFontBox");
  // Noto: a scratch copy for measuring on screen; the alphabets a text needs are loaded on first use, then the editor redraws.
  const notoLib = notoLibrary(loadNoto); let notoMeasure: Face | null = null, notoBoldMeasure: Face | null = null; const notoAsked = new Set<string>();
  const hanSel = root.querySelector<HTMLSelectElement>("#hanStyle"), han = (): HanStyle => (hanSel?.value as HanStyle) || "auto";
  const arabSel = root.querySelector<HTMLSelectElement>("#arabicStyle"), arabic = (): ArabicStyle => (arabSel?.value as ArabicStyle) || "auto";
  const newMeasure = () => PDFDocument.create().then((d) => { notoMeasure = notoFace(d, notoLib, han(), false, arabic()); notoBoldMeasure = notoFace(d, notoLib, han(), true, arabic()); notoAsked.clear(); editor?.refresh(); render(); });
  void newMeasure();
  hanSel?.addEventListener("change", () => { void newMeasure(); });
  arabSel?.addEventListener("change", () => { void newMeasure(); });
  let cjkAsked = false;
  function notoReady(text: string, bold: boolean) {
    if (needsCjk(text) && !cjkAsked) { cjkAsked = true; loadCjkIndex().then(() => { editor?.refresh(); render(); }, (e) => console.error(e)); }
    const face = bold ? notoBoldMeasure : notoMeasure;
    const need = notoFilesFor(text, han(), arabic()).map((f) => `${f.family}-${f.subset}@${bold}`).filter((id) => !notoAsked.has(id));
    if (!need.length || !face) return;
    need.forEach((id) => notoAsked.add(id));
    face.prepare!(text).then(() => { editor?.refresh(); render(); }, (e) => { console.error(e); say("Couldn't load a Noto font file.", "bad"); });
  }
  const faceFor = (m: { font: FontKey; bold: boolean; text?: string }): Face => {
    if (m.font === "own" && ownMeasure) return m.bold && ownBoldMeasure ? ownBoldMeasure : ownMeasure;
    if (m.font === "noto" && notoMeasure && notoBoldMeasure) { notoReady(m.text ?? "", m.bold); return m.bold ? notoBoldMeasure : notoMeasure; }
    return standardFace(fonts!(m.font, m.bold));
  };
  function ownSay(text: string, kind: "info" | "bad" | "warn" = "info") { const n = root.querySelector<HTMLElement>("#ownNote"); if (n) { n.textContent = text; n.className = `small notice ${kind}`; } }
  function ownLabels() {
    for (const id of ["mFont", "nFont", "wFont"]) { const o = root.querySelector<HTMLOptionElement>(`#${id} option[value="own"]`); if (o) o.textContent = ownFont ? `Your font: ${ownFont.name}` : "Your own font…"; }
  }
  async function useFace(postscriptName?: string) {
    if (!ownBytes) return;
    const r = await prepareOwnFont(ownBytes, postscriptName);
    if ("reason" in r) { ownFont = null; ownMeasure = null; ownLabels(); ownSay(`This font can't be used: ${r.reason}.`, "bad"); render(); return; }
    ownFont = r; ownMeasure = await embedOwnFont(await PDFDocument.create(), r);   // a scratch copy, for measuring text on screen
    ownBoldMeasure = await embedOwnFont(await PDFDocument.create(), ownBold ?? r, !ownBold);
    ownLabels(); ownSay(`Using “${r.name}”.${r.note ? ` Note: ${r.note}.` : ""} Choose “Your font” in a Font or Typeface list to use it.`, r.note ? "warn" : "info");
    editor?.refresh(); render();
  }
  root.querySelector("#ownPick")?.addEventListener("click", () => root.querySelector<HTMLInputElement>("#ownFile")?.click());
  root.querySelector("#ownFile")?.addEventListener("change", async (e) => {
    const f = (e.target as HTMLInputElement).files?.[0]; (e.target as HTMLInputElement).value = ""; if (!f) return;
    ownSay(`Reading ${f.name}…`);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer()), faces = await fontFaces(bytes);
      ownBytes = bytes;
      const row = root.querySelector<HTMLElement>("#ownFaceRow"), sel1 = root.querySelector<HTMLSelectElement>("#ownFace");
      if (row && sel1) { sel1.replaceChildren(...faces.map((x) => el("option", { value: x.postscriptName }, x.name))); row.hidden = faces.length < 2; }
      await useFace(faces.length > 1 ? faces[0].postscriptName : undefined);
    } catch (err) { console.error(err); ownSay(err instanceof Error ? err.message : "Couldn't read this font file.", "bad"); }
  });
  root.querySelector("#ownFace")?.addEventListener("change", (e) => { void useFace((e.target as HTMLSelectElement).value); });
  // an optional bold version of the same font; without it, bold is simulated
  root.querySelector("#ownBoldPick")?.addEventListener("click", () => root.querySelector<HTMLInputElement>("#ownBoldFile")?.click());
  root.querySelector("#ownBoldFile")?.addEventListener("change", async (e) => {
    const f = (e.target as HTMLInputElement).files?.[0]; (e.target as HTMLInputElement).value = ""; if (!f) return;
    const note = root.querySelector<HTMLElement>("#ownBoldNote");
    try {
      const bytes = new Uint8Array(await f.arrayBuffer()), faces = await fontFaces(bytes);
      const pick = faces.length > 1 ? (faces.find((x) => /bold/i.test(x.name)) ?? faces[0]).postscriptName : undefined;
      const r = await prepareOwnFont(bytes, pick);
      if ("reason" in r) throw new Error(`This font can't be used: ${r.reason}.`);
      ownBold = r; if (ownFont) ownBoldMeasure = await embedOwnFont(await PDFDocument.create(), r);
      if (note) { note.textContent = `Bold: “${r.name}”.${r.note ? ` Note: ${r.note}.` : ""}`; note.className = "small"; }
      editor?.refresh(); render();
    } catch (err) { if (note) { note.textContent = err instanceof Error ? err.message : "Couldn't read this font file."; note.className = "small notice bad"; } }
  });
  for (const id of ["mFont", "nFont", "wFont"]) root.querySelector(`#${id}`)?.addEventListener("change", (e) => {
    if ((e.target as HTMLSelectElement).value === "own" && !ownFont) { if (ownBox) ownBox.open = true; root.querySelector<HTMLInputElement>("#ownFile")?.click(); }
  });
  const areasOf = (p: PageItem) => (p.marks ?? []).filter((m): m is RedactMark => m.type === "redact");
  const editor = can("marks") || can("redact") ? createEditor({
    root, say,
    page: (i) => session.pages[i], count: () => session.pages.length,
    baseSize: async (p) => {
      const h = loaded.get(src(p.src).sha256)!.handle, o = session.output;
      if (h.kind !== "image") return pageSize(h, p.page, o.imageDpi);
      // a picture's page follows the page size and margin chosen for pictures (the handle holds the upright picture)
      const vw = (h.width * 72) / o.imageDpi, vh = (h.height * 72) / o.imageDpi, side = h.turn % 180 !== 0;
      const L = imageLayout(side ? vh : vw, side ? vw : vh, h.turn, o.images);
      return side ? { w: L.pageH, h: L.pageW } : { w: L.pageW, h: L.pageH };
    },
    async draw(p, pxPerPoint) {
      if (can("redact")) {   // the page with its areas painted see-through; the saved page is built only when saving
        const { paintedPage } = await import("./redactui.ts");
        return paintedPage(loaded.get(src(p.src).sha256)!.handle as PdfHandle, p.page, areasOf(p), pxPerPoint, p.rotate, "see-through");
      }
      const doc = await openPdf(await buildOne(p), vendor);
      try { return await drawPage({ kind: "pdf", doc }, 0, 0, { pxPerPoint, pxPerImagePx: pxPerPoint }); } finally { closePdf(doc); }
    },
    font: (m) => faceFor(m),
    cantDraw: (m) => (m.font === "own" && !ownMeasure ? [] : m.font === "noto" ? notoMissing(m.text) : faceFor(m).missing(m.text.replace(/\n/g, ""))),
    setMarks(i, marks: Mark[], quiet) { if (!quiet) remember(); session = { ...session, pages: setMarks(session.pages, i, marks).pages }; render(); },
    async addPicture(file) {
      try {
        const bytes = new Uint8Array(await file.arrayBuffer()), sha = await sha256(bytes);
        if (isPdf(bytes)) { say("Choose a picture (PNG, JPEG, and so on), not a PDF.", "bad"); return null; }
        let item = loaded.get(sha);
        if (item && item.data.kind === "image" && item.data.turn) item = undefined;   // added earlier as a sideways photo page: needs an upright copy
        if (!item) item = await loadImage(bytes, file.type, true);
        if (item.handle.kind !== "image") return null;
        const known = session.sources.find((s) => s.sha256 === sha);
        if (known && loaded.get(sha) !== item) { say("That photo is already added as a page; to place it on a page too, save a copy of it under another name first.", "bad"); return null; }
        loaded.set(sha, item);
        const r = addSource(session, { name: file.name, size: bytes.length, sha256: sha, pages: 1, kind: "image" }, false);
        session = r.session;
        return { id: r.id, width: item.handle.width, height: item.handle.height };
      } catch (e) { console.error(e); say(`"${file.name}" couldn't be read as a picture.`, "bad"); return null; }
    },
    pictureRatio(id) {
      const s = session.sources.find((x) => x.id === id), h = s && loaded.get(s.sha256)?.handle;
      return h && h.kind === "image" && h.width > 0 ? h.height / h.width : null;
    },
    onClose: () => render(),
  }) : null;

  const pad = (can("sign") || can("fill")) && editor ? createSignPad(root, (png) => { void editor.placePicture(new File([png], "signature.png", { type: "image/png" }), 1 / 4); }, say) : null;
  root.querySelector("#edSign")?.addEventListener("click", () => pad?.open());

  // ---------- output options ----------
  function readOptions() {
    const o = session.output;
    const fallback: Record<string, string> = { split: o.split, every: String(o.every), ranges: o.ranges, imageDpi: String(o.imageDpi) };
    const v = (id: string) => root.querySelector<HTMLInputElement>(`#${id}`)?.value ?? fallback[id] ?? "";
    const clamp = (x: number, lo: number, hi: number, d: number) => (Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d);
    let compress = o.compress;
    const lv = root.querySelector<HTMLSelectElement>("#cLevel");
    if (lv) {
      level = lv.value as Level;
      const tv = Number(v("cTarget")), unit = v("cUnit") === "MB" ? 1e6 : 1e3;
      compress = level === "none" ? { ...NO_COMPRESSION } : level === "target" ? { ...NO_COMPRESSION, mode: "target", target: Number.isFinite(tv) && tv > 0 ? Math.max(1_000, Math.round(tv * unit)) : o.compress.target ?? 0 } : level !== "custom" ? { ...PRESETS[level] } : {
        mode: v("cMode") as CompressOptions["mode"], dpi: clamp(Number(v("cDpi")), DPI_MIN, DPI_MAX, o.compress.dpi),
        quality: clamp(Number(v("cQuality")) / 100, 0.1, 1, o.compress.quality), grey: !!root.querySelector<HTMLInputElement>("#cGrey")?.checked,
      };
    }
    let crop = o.crop;
    if (root.querySelector("#crTop")) {
      const unit = (CROP_UNITS.find((u) => u === v("crUnit")) ?? o.crop.unit) as CropUnit;
      const pt = (id: string, d: number) => { const x = Number(v(id)); return v(id) !== "" && Number.isFinite(x) ? Math.min(MARGIN_LIMIT, Math.max(0, toPoints(x, unit))) : d; };
      // Margins typed in a unit are kept in points; if the unit was only just changed, keep the same margins and show them in the new unit.
      const pages = v("crWhich") === "some" ? v("crPages") : "";
      crop = unit !== o.crop.unit ? { ...o.crop, unit, pages } : { top: pt("crTop", o.crop.top), bottom: pt("crBottom", o.crop.bottom), left: pt("crLeft", o.crop.left), right: pt("crRight", o.crop.right), unit, pages };
    }
    let images = o.images;
    if (root.querySelector("#imSize")) {
      const unit = (CROP_UNITS.find((u) => u === v("imUnit")) ?? o.images.unit) as CropUnit;
      const pt = (id: string, lo: number, hi: number, d: number) => { const x = Number(v(id)); return v(id) !== "" && Number.isFinite(x) ? Math.min(hi, Math.max(lo, toPoints(x, unit))) : d; };
      const same = { size: (v("imSize") === "custom" ? "custom" : "picture") as ImageLayout["size"], orientation: v("imOrient") as ImageLayout["orientation"], unit };
      images = unit !== o.images.unit ? { ...o.images, ...same } : { ...same, width: pt("imW", PAGE_MIN, PAGE_MAX, o.images.width), height: pt("imH", PAGE_MIN, PAGE_MAX, o.images.height), margin: pt("imMargin", 0, IMAGE_MARGIN_MAX, o.images.margin) };
    }
    let numbers = o.numbers;
    if (root.querySelector("#nPos")) {
      const ticked = (id: string) => !!root.querySelector<HTMLInputElement>(`#${id}`)?.checked;
      const int = (id: string, lo: number, d: number) => { const x = Math.round(Number(v(id))); return Number.isFinite(x) && v(id) !== "" ? Math.min(COUNT_MAX, Math.max(lo, x)) : d; };
      numbers = {
        on: task.slug === "page-numbers" || ticked("nOn"),
        position: v("nPos") as NumberOptions["position"], style: v("nStyle") as NumberOptions["style"],
        start: int("nStart", 0, o.numbers.start), from: int("nFrom", 1, o.numbers.from),
        size: clamp(Number(v("nSize")), SIZE_MIN, SIZE_MAX, o.numbers.size), margin: clamp(Number(v("nMargin")), 0, MARGIN_MAX, o.numbers.margin),
        font: v("nFont") as NumberOptions["font"], bold: ticked("nBold"), color: v("nColor") || o.numbers.color,
      };
    }
    let watermark = o.watermark;
    if (root.querySelector("#wText")) {
      const ticked = (id: string) => !!root.querySelector<HTMLInputElement>(`#${id}`)?.checked;
      watermark = {
        on: task.slug === "watermark" || ticked("wOn"), text: v("wText"), layout: v("wLayout") as WatermarkOptions["layout"],
        angle: clamp(Number(v("wAngle")), -360, 360, o.watermark.angle), opacity: clamp(Number(v("wOpacity")) / 100, OPACITY_MIN, 1, o.watermark.opacity),
        size: clamp(Number(v("wSize")), SIZE_MIN, SIZE_MAX, o.watermark.size), font: v("wFont") as WatermarkOptions["font"], bold: ticked("wBold"), color: v("wColor") || o.watermark.color,
      };
    }
    session = { ...session, output: {
      compress, numbers, watermark, crop, images,
      name: safeName(v("outName")), format: v("format") as OutputFormat, split: v("split") as SplitMode,
      every: Math.max(1, Math.round(Number(v("every")) || 1)), ranges: v("ranges"),
      dpi: clamp(Number(v("dpi")), DPI_MIN, DPI_MAX, o.dpi), quality: clamp(Number(v("quality")) / 100, 0.1, 1, o.quality),
      imageDpi: clamp(Number(v("imageDpi")), DPI_MIN, DPI_MAX, o.imageDpi),
    } };
  }
  function showOptions() {
    const f = $<HTMLSelectElement>("format").value, s = session.output.split;
    const hide = (id: string, off: boolean) => { const e = root.querySelector<HTMLElement>(`#${id}`); if (e) e.hidden = off; };
    hide("optPdf", f !== "pdf"); hide("optEvery", f !== "pdf" || s !== "every"); hide("optRanges", f !== "pdf" || s !== "ranges");
    hide("optImage", f === "pdf" || f === "txt" || f === "md" || f === "html" || f === "docx" || f === "xlsx"); hide("optQuality", f !== "jpeg" && f !== "webp" && f !== "pptx"); hide("optText", f !== "txt");
    const c = session.output.compress;
    hide("optWatermark", f !== "pdf"); hide("wFields", !session.output.watermark.on); hide("wOnRow", task.slug === "watermark");
    const wNote = root.querySelector<HTMLElement>("#wOpacityNote"); if (wNote) wNote.textContent = `${Math.round(session.output.watermark.opacity * 100)}%`;
    hide("imCustom", session.output.images.size !== "custom");
    const cw = root.querySelector<HTMLSelectElement>("#crWhich"); if (cw) hide("crPagesRow", cw.value !== "some");
    hide("optNumbers", f !== "pdf"); hide("nFields", !session.output.numbers.on); hide("nOnRow", task.slug === "page-numbers");
    hide("optLock", f !== "pdf"); hide("optCompress", f !== "pdf"); hide("cCustom", level !== "custom"); hide("cTargetRow", level !== "target");
    if (level === "target" && !targetTyped && session.sources.length) {   // follow the files until a size is typed
      const t = defaultTarget(Math.max(...session.sources.map((x) => x.size)));
      if (t !== c.target) { c.target = t; showTarget(t); }
    }
    hide("cDpiRow", c.mode === "tidy"); hide("cQualityRow", c.mode === "tidy"); hide("cGreyRow", c.mode === "tidy"); hide("cFlattenWarn", c.mode !== "flatten");
    const sum = root.querySelector<HTMLElement>("#cSummary");
    if (sum) sum.textContent = level === "none" ? "Pictures are kept exactly as they are." : level === "custom" ? "" :
      level === "target" ? "The tool tries settings from mildest to strongest and keeps the best-looking result at or under this size (1 MB = 1,000,000 bytes). Pictures are shrunk as needed; text and line drawings are not changed. A file already small enough is only tidied, without any loss." :
      c.mode === "flatten" ? `Every page is redrawn as one picture at ${c.dpi} dots per inch and ${Math.round(c.quality * 100)}% quality. Text is lost. This can come out larger than the original for pages that are mostly text.` :
      `Pictures are kept at up to ${c.dpi} dots per inch, at ${Math.round(c.quality * 100)}% quality.${level === "extreme" ? " Expect visibly rough pictures." : ""} Text and line drawings are not changed.`;
    const dpiBox = root.querySelector<HTMLElement>("#optImageDpi"); if (dpiBox) dpiBox.hidden = f === "txt" || f === "md" || f === "html" || f === "docx" || f === "pptx" || f === "xlsx" || !session.sources.some((x) => x.kind === "image");
  }
  $("savePanel").addEventListener("change", () => { readOptions(); showOptions(); if (task.perFile) clearResult(); schedulePreview(); });
  root.querySelectorAll("#cTarget, #cUnit").forEach((e) => e.addEventListener("input", () => { targetTyped = true; }));
  $("savePanel").addEventListener("input", (e) => { if ((e.target as HTMLElement).closest("#optNumbers, #optWatermark")) { readOptions(); showOptions(); schedulePreview(); } });
  $("savePanel").addEventListener("input", (e) => { if (e.target instanceof HTMLInputElement && e.target.closest("#optImages")) { readOptions(); clearResult(); } });
  $("savePanel").addEventListener("change", (e) => { if ((e.target as HTMLElement).id === "imUnit") render(); });
  $("savePanel").addEventListener("input", (e) => { if (e.target instanceof HTMLInputElement && e.target.closest("#optCrop")) { readOptions(); showOptions(); cropOverlay(); clearResult(); } });
  // (the general change handler above has already read the options, including a new unit)
  $("savePanel").addEventListener("change", (e) => { if ((e.target as HTMLElement).closest("#optCrop")) { if ((e.target as HTMLElement).id === "crUnit") render(); else showOptions(); cropOverlay(); } });

  // ---------- preview of a page with everything that is added when saving (page numbers) ----------
  let previewTimer = 0, previewRun = 0;
  function schedulePreview() { if (!can("preview") && !can("scan")) return; clearTimeout(previewTimer); previewTimer = window.setTimeout(can("scan") ? drawScanPreview : drawPreview, 250); }
  // ---------- Make PDF look scanned: the options, a preview of one page exactly as saved, and saving ----------
  let scanSeed = 1 + Math.floor(Math.random() * 1e6), scanAt = 0, scanKey = "";
  const scanOpts = async () => {
    const { scanOptions } = await import("./scan.ts"), v = (id: string) => root.querySelector<HTMLInputElement | HTMLSelectElement>(`#${id}`)?.value;
    return scanOptions({ strength: Number(v("scStrength")), colour: v("scColour") as "grey", darkness: Number(v("scDark")), tilt: Number(v("scTilt")), edge: v("scEdge") as "grey", vary: !!root.querySelector<HTMLInputElement>("#scVary")?.checked, dpi: Number(v("scDpi")), seed: scanSeed });
  };
  const scanNotes = () => {
    const s = Number($<HTMLInputElement>("scStrength").value), d = Number($<HTMLInputElement>("scDark").value);
    $("scStrengthNote").textContent = s === 0 ? "none" : `${s}%`;
    $("scDarkNote").textContent = d === 0 ? "as it is" : d < 0 ? "lighter" : "darker";
  };
  if (can("scan")) {
    scanNotes();
    $("optScan").addEventListener("input", () => { scanNotes(); clearResult(); schedulePreview(); });
    $("scSeed").addEventListener("click", () => { scanSeed = 1 + Math.floor(Math.random() * 1e9); clearResult(); schedulePreview(); });
    $("scPrev").addEventListener("click", () => { if (scanAt > 0) { scanAt--; schedulePreview(); } });
    $("scNext").addEventListener("click", () => { scanAt++; schedulePreview(); });
    $("scZoom").addEventListener("click", () => { const z = $("scanPreview").classList.toggle("zoomed"); $("scZoom").setAttribute("aria-pressed", String(z)); });
  }
  async function drawScanPreview() {
    const box = $("scanPreview"), mine = ++previewRun;
    const first = session.sources.find((s) => loaded.get(s.sha256)?.handle.kind === "pdf" && session.pages.some((p) => p.src === s.id));
    if (!first || busy) { box.hidden = !first; return; }
    const pp = session.pages.filter((p) => p.src === first.id);
    if (scanKey !== first.sha256) { scanKey = first.sha256; scanAt = 0; }
    scanAt = Math.min(pp.length - 1, Math.max(0, scanAt));
    $("scNote").textContent = `Drawing page ${scanAt + 1}…`; box.hidden = false;
    try {
      const o = await scanOpts(), { scannedCanvas } = await import("./scanui.ts"), p = pp[scanAt];
      let canvas: HTMLCanvasElement;
      if (p.marks?.length) {   // with additions: this page alone, rebuilt with them, then scanned with its own look
        const doc = await openPdf(await buildOne(p), vendor);
        try { canvas = (await scannedCanvas({ kind: "pdf", doc }, 0, o, scanAt)).canvas; } finally { closePdf(doc); }
      } else canvas = (await scannedCanvas(loaded.get(first.sha256)!.handle as PdfHandle, p.page, o, scanAt)).canvas;
      if (mine !== previewRun) { canvas.width = canvas.height = 0; return; }
      const old = box.querySelector("canvas")!; old.replaceWith(canvas); old.width = old.height = 0;
      $("scNote").textContent = `Preview: page ${scanAt + 1} of ${pp.length}${session.sources.length > 1 ? ` in ${first.name}` : ""}, exactly as it will be saved.`;
      $<HTMLButtonElement>("scPrev").disabled = scanAt === 0; $<HTMLButtonElement>("scNext").disabled = scanAt >= pp.length - 1;
    } catch (e) { console.error(e); if (mine === previewRun) { box.hidden = true; say(e instanceof Error ? e.message : String(e), "bad"); } }
  }
  async function saveScan() {
    if (busy || !ask.hidden) return;
    const pdfs = session.sources.filter((s) => loaded.get(s.sha256)?.handle.kind === "pdf"); if (!pdfs.length) return say("Add a PDF first.", "bad");
    const names = pdfs.map(perFileName), zipName = safeName(session.output.name), password = typedPassword(); if (password === null) return;
    if (!(await consent(names.length === 1 ? names : [`${zipName}.zip`]))) return say("Nothing was saved. Change the file name and try again.");
    const o = await scanOpts();
    await work("Working…", async (progress) => {
      const { scannedPage } = await import("./scanui.ts"), { scannedPdf } = await import("./scan.ts");
      const files: { name: string; bytes: Uint8Array }[] = [];
      for (const [k, s] of pdfs.entries()) {
        const pp = session.pages.filter((p) => p.src === s.id), pages = [];
        // with additions, the file's pages are first rebuilt with them drawn in (as Edit PDF saves them), then scanned
        const doc = pp.some((p) => p.marks?.length) ? await openPdf(await makeBuilder(dataMap(), { imageDpi: session.output.imageDpi, images: session.output.images, ...(ownFont ? { ownFont } : {}), ...(ownBold ? { ownBold } : {}), noto: loadNoto, han: han(), arabic: arabic() })(pp.map((p) => ({ ...p, scale: 1 }))), vendor) : null;
        try {
          const h: PdfHandle = doc ? { kind: "pdf", doc } : (loaded.get(s.sha256)!.handle as PdfHandle);
          for (const [i, p] of pp.entries()) { progress(`${s.name}: page ${i + 1} of ${pp.length}…`); pages.push(await scannedPage(h, doc ? i : p.page, o, i)); }
        } finally { if (doc) closePdf(doc); }
        files.push({ name: names[k], bytes: await scannedPdf(pages) });
      }
      const ready = await lockAll(files, password); await deliver(ready, zipName);
      say(`Saved ${files.length === 1 ? `${files[0].name} (${fmtSize(ready[0].bytes.length)})` : `${files.length} PDFs in ${zipName}.zip`}. The pages are pictures now: keep the original if you need its text.${lockNote(password)}`);
    });
  }
  async function drawPreview() {
    const box = $("preview"), o = session.output, mine = ++previewRun;
    const first = session.sources.find((s) => loaded.has(s.sha256) && session.pages.some((p) => p.src === s.id));
    if (!first || busy) { box.hidden = !first; return; }
    const pp = task.perFile ? session.pages.filter((p) => p.src === first.id) : session.pages.filter(has);
    const index = Math.min(pp.length - 1, Math.max(0, o.numbers.on ? o.numbers.from - 1 : 0));
    try {
      const bytes = await makeBuilder(dataMap(), { imageDpi: o.imageDpi, images: o.images, numbers: o.numbers, watermark: o.watermark, ...(ownFont ? { ownFont } : {}), ...(ownBold ? { ownBold } : {}), noto: loadNoto, han: han(), arabic: arabic() })([pp[index]], { index, total: pp.length });
      const doc = await openPdf(bytes, vendor);
      let canvas: HTMLCanvasElement;
      try {
        const size = await pageSize({ kind: "pdf", doc }, 0, 72), z = (440 * Math.min(2, window.devicePixelRatio || 1)) / size.w;
        canvas = await drawPage({ kind: "pdf", doc }, 0, 0, { pxPerPoint: z, pxPerImagePx: z });
      } finally { closePdf(doc); }
      if (mine !== previewRun) return;
      box.querySelector("canvas")!.replaceWith(canvas);
      $("previewNote").textContent = `Preview: page ${index + 1} of ${pp.length}${task.perFile && session.sources.length > 1 ? ` in ${first.name}` : ""}, as it will be saved.`;
      box.hidden = false;
    } catch (e) { console.error(e); if (mine === previewRun) { box.hidden = true; say(e instanceof Error ? e.message : String(e), "bad"); } }
  }

  // ---------- crop: the page with a box to drag ----------
  let cropKey = "", cropAt = 0, cropSize = { w: 0, h: 0 }, cropRun = 0, cropShown = false;
  const firstFile = () => session.sources.find((s) => loaded.has(s.sha256) && s.kind === "pdf" && session.pages.some((p) => p.src === s.id));
  async function drawCropper() {
    if (!can("crop")) return;
    const box = $("cropper"), first = firstFile(), mine = ++cropRun;
    if (!first) { box.hidden = true; return; }
    const item = loaded.get(first.sha256)!, mine_pages = session.pages.filter((p) => p.src === first.id);
    cropAt = Math.max(0, Math.min(mine_pages.length - 1, cropAt));
    try {
      const page = mine_pages[cropAt].page, size = await pageSize(item.handle, page, 72);
      const z = (500 * Math.min(2, window.devicePixelRatio || 1)) / size.w;
      const canvas = await drawPage(item.handle, page, 0, { pxPerPoint: z, pxPerImagePx: z });
      if (mine !== cropRun) return;
      cropSize = size;
      $("crStage").querySelector("canvas")!.replaceWith(canvas);
      $("crWhere").textContent = `Page ${cropAt + 1} of ${mine_pages.length}${session.sources.length > 1 ? ` in ${first.name}` : ""}`;
      $<HTMLButtonElement>("crPrev").disabled = cropAt === 0; $<HTMLButtonElement>("crNext").disabled = cropAt >= mine_pages.length - 1;
      box.hidden = false; cropShown = true; cropOverlay();
    } catch (e) { console.error(e); if (mine === cropRun) { box.hidden = true; say(e instanceof Error ? e.message : String(e), "bad"); } }
  }
  /** Places the box (and the note under it) from the margins in the options. */
  function cropOverlay() {
    if (!can("crop") || !cropShown || !cropSize.w) return;
    const c = session.output.crop, m = clampMargins(cropSize, c), bx = $("crBox"), total = session.pages.filter((p) => p.src === firstFile()?.id).length;
    let applies = true, why = "";
    try { applies = appliesTo(c, cropAt, total); } catch (e) { applies = true; why = e instanceof Error ? e.message : ""; }
    const pct = (x: number, whole: number) => `${(x / whole) * 100}%`;
    bx.style.left = pct(m.left, cropSize.w); bx.style.top = pct(m.top, cropSize.h);
    bx.style.right = pct(m.right, cropSize.w); bx.style.bottom = pct(m.bottom, cropSize.h);
    bx.hidden = !applies;
    $("crNote").textContent = why ? why : !applies ? "This page is not one of the pages you chose, so it is not cropped."
      : isCropped(c) ? "The darker area is hidden when the PDF is saved. Drag the box's edges or corners, or move the whole box." : "Drag the box's edges or corners to choose what to keep, or type the margins.";
  }
  let dragFrom: { h: string; x: number; y: number; m: Margins } | null = null;
  $("crStage").addEventListener("pointerdown", (e) => {
    const t = e.target as HTMLElement; if (busy || !t.closest("#crBox")) return;
    e.preventDefault(); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragFrom = { h: t.dataset.h ?? "move", x: e.clientX, y: e.clientY, m: clampMargins(cropSize, session.output.crop) };
  });
  $("crStage").addEventListener("pointermove", (e) => {
    if (!dragFrom) return;
    const k = $("crStage").getBoundingClientRect().width / cropSize.w, dx = (e.clientX - dragFrom.x) / k, dy = (e.clientY - dragFrom.y) / k, f = dragFrom, h = f.h;
    let { top, right, bottom, left } = f.m;
    if (h === "move") { const mx = Math.min(Math.max(dx, -left), right), my = Math.min(Math.max(dy, -top), bottom); left += mx; right -= mx; top += my; bottom -= my; }
    else { if (h.includes("w")) left += dx; if (h.includes("e")) right -= dx; if (h.includes("n")) top += dy; if (h.includes("s")) bottom -= dy; }
    const m = clampMargins(cropSize, { top, right, bottom, left });
    session = { ...session, output: { ...session.output, crop: { ...session.output.crop, ...m } } };
    const c = session.output.crop, dp = c.unit === "in" ? 3 : c.unit === "mm" ? 1 : 0, show = (x: number) => String(Math.round(fromPoints(x, c.unit) * 10 ** dp) / 10 ** dp);
    $<HTMLInputElement>("crTop").value = show(c.top); $<HTMLInputElement>("crBottom").value = show(c.bottom); $<HTMLInputElement>("crLeft").value = show(c.left); $<HTMLInputElement>("crRight").value = show(c.right);
    cropOverlay();
  });
  const endDrag = () => { if (dragFrom) { dragFrom = null; clearResult(); } };
  $("crStage").addEventListener("pointerup", endDrag); $("crStage").addEventListener("pointercancel", endDrag);
  root.querySelector("#crPrev")?.addEventListener("click", () => { cropAt--; drawCropper(); });
  root.querySelector("#crNext")?.addEventListener("click", () => { cropAt++; drawCropper(); });
  root.querySelector("#crReset")?.addEventListener("click", () => { session = { ...session, output: { ...session.output, crop: { ...NO_CROP, unit: session.output.crop.unit } } }; clearResult(); render(); });

  // ---------- this page's task: show only its controls ----------
  root.querySelectorAll<HTMLElement>("[data-part]").forEach((e) => { if (!e.dataset.part!.split(" ").some((p) => can(p as Part))) e.remove(); });   // a panel can serve several tasks
  if (task.slug === "compress") root.querySelector("#cLevel option[value=none]")?.remove();
  if (task.perFile) $("outName").closest("p")!.hidden = true;
  root.querySelector<HTMLInputElement>("#pwShow")?.addEventListener("change", (e) => { for (const id of ["pw1", "pw2"]) $<HTMLInputElement>(id).type = (e.target as HTMLInputElement).checked ? "text" : "password"; });
  root.querySelector("#optLock")?.addEventListener("input", () => { $("lockOn").hidden = !$<HTMLInputElement>("pw1").value; });
  const fmt = $<HTMLSelectElement>("format");
  [...fmt.options].forEach((o) => { if (!task.formats.includes(o.value as OutputFormat)) o.remove(); });
  $("formatField").hidden = task.formats.length < 2;
  $("saveAll").textContent = task.action;
  if (task.slug !== "workspace") $("saveSel").remove();
  const more = $("more"); if (!more.querySelector("[data-part]")) more.remove();

  // ---------- saving ----------
  function download(name: string, blob: Blob) {
    markSaved();
    const a = el("a", { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
  }
  /** The password to put on the saved PDFs: "" for none; null (with a message) if it isn't typed the same twice. */
  function typedPassword(): string | null {
    const a = root.querySelector<HTMLInputElement>("#pw1")?.value ?? "", b = root.querySelector<HTMLInputElement>("#pw2")?.value ?? "";
    if (can("protect") && !a) { say("Type a password first.", "bad"); return null; }
    if (session.output.format !== "pdf" || a === b) return session.output.format === "pdf" ? a : "";
    const box = root.querySelector<HTMLDetailsElement>("#optLock"); if (box) box.open = true;
    say("The two passwords don't match. Type them again.", "bad"); return null;
  }
  /** The files locked with `password`, or as they are without one. Always the last step before saving. */
  const lockAll = async (files: { name: string; bytes: Uint8Array }[], password: string) => {
    if (!password) return files;
    const out = []; for (const f of files) out.push({ name: f.name, bytes: await protect(f.bytes, password) }); return out;
  };
  const lockNote = (password: string) => (password ? " Check that it opens with your password before you delete the original." : "");

  async function deliver(files: { name: string; bytes: Uint8Array }[], zipName: string) {
    if (files.length === 1) return download(files[0].name, new Blob([files[0].bytes as BlobPart]));
    // level 0 = store without compressing again: PDFs and images are already compressed
    const zip = zipSync(Object.fromEntries(files.map((f) => [f.name, f.bytes])), { level: 0 });
    download(`${zipName}.zip`, new Blob([zip as BlobPart], { type: "application/zip" }));
  }

  // ---------- never replace an original without being told to ----------
  // A web page can't look in the visitor's folders, so it can't know what is already there. What it can check is
  // whether a file it is about to hand over has the same name as one the visitor added: saved next to the
  // original, that could replace it. Default names carry a suffix so this only happens if the visitor chooses it.
  const ask = $("ask");
  function consent(names: string[]): Promise<boolean> {
    const hit = clashes(names, session.sources.map((s) => s.name));
    if (!hit.length) return Promise.resolve(true);
    return new Promise((done) => {
      const answer = (ok: boolean) => { ask.hidden = true; ask.replaceChildren(); done(ok); };
      const yes = el("button", { type: "button", className: "small" }, "Save with this name anyway");
      const no = el("button", { type: "button", className: "small primary" }, "Cancel, I'll change the name");
      yes.addEventListener("click", () => answer(true)); no.addEventListener("click", () => { answer(false); $<HTMLInputElement>("outName").closest("p")!.hidden = false; $<HTMLInputElement>("outName").focus(); });
      ask.replaceChildren(
        el("p", {}, el("strong", {}, `${hit.length === 1 ? `"${hit[0]}" has` : `${hit.map((h) => `"${h}"`).join(", ")} have`} the same name as ${hit.length === 1 ? "a file" : "files"} you added.`)),
        el("p", { className: "small" }, "If you save into the same folder as the original, the original could be replaced. Your browser may or may not warn you."),
        el("p", { className: "row" }, no, yes));
      ask.hidden = false; say(""); ask.scrollIntoView({ block: "nearest", behavior: "smooth" }); no.focus();
    });
  }
  /** Name for a file saved on its own (Compress PDF). There is no name box there, so steer clear of the names of added files. */
  function perFileName(s: SourceRef): string {
    let name = defaultName(s.name, task.suffix);
    while (clashes([`${name}.pdf`], session.sources.map((x) => x.name)).length) name += "-new";
    return `${name}.pdf`;
  }
  /** The names of the files a save would produce, including those inside a .zip. */
  function outputNames(pages: PageItem[]): string[] {
    const o = session.output;
    try {
      if (o.format === "pdf") return task.perFile ? session.sources.filter((s) => pages.some((p) => p.src === s.id)).map(perFileName) : planFiles(pages, o).map((f) => f.name);
      if (o.format === "txt" || o.format === "md" || o.format === "html" || o.format === "docx" || o.format === "pptx" || o.format === "xlsx") return [`${o.name}.${o.format}`];
      const width = String(pages.length).length;
      return pages.map((_, i) => (pages.length === 1 ? `${o.name}.${ext(o.format)}` : `${o.name}-${String(i + 1).padStart(width, "0")}.${ext(o.format)}`));
    } catch { return []; }   // a bad split range etc.: the save itself reports it
  }

  /** Compare PDF: the text of the first two files, page against page, shown on the page. */
  async function saveCompare() {
    if (busy || !ask.hidden) return;
    const [A, B] = session.sources.filter((s) => loaded.get(s.sha256)?.data.kind === "pdf");
    if (!A || !B) return say("Add two PDF files first: the original, then the changed version.", "bad");
    await work("Reading text…", async (progress) => {
      const texts = async (s: SourceRef) => { const h = loaded.get(s.sha256)!.handle, out: string[] = []; for (let i = 0; i < s.pages; i++) { progress(`Reading ${s.name}: page ${i + 1} of ${s.pages}…`); out.push(await pageText(h, i)); } return out; };
      const ta = await texts(A), tb = await texts(B), diffs = comparePages(ta, tb);
      const changed = diffs.filter((d) => d.state !== "same"), empty = diffs.filter((d) => !ta[d.page - 1]?.trim() && !tb[d.page - 1]?.trim()).length;
      result.replaceChildren(); result.className = `result sans${changed.length ? "" : " same"}`; result.hidden = false;
      result.append(el("p", { className: "big-number" }, changed.length ? `${changed.length} of ${diffs.length} pages differ` : "No differences found in the text"),
        el("p", {}, `${A.name} (${A.pages} pages) against ${B.name} (${B.pages} pages).`));
      if (empty) result.append(el("p", { className: "small" }, `${empty} ${empty === 1 ? "page has" : "pages have"} no text in either file (scans or pictures), so ${empty === 1 ? "it" : "they"} can't be compared this way.`));
      if (A.pages !== B.pages) result.append(el("p", { className: "small" }, "The files have different page counts. Pages are matched by position, so an inserted or removed page makes every later page differ."));
      const side = async (d: PageDiff, holder: HTMLElement) => {
        for (const [s, k] of [[A, d.state === "onlyB"], [B, d.state === "onlyA"]] as [SourceRef, boolean][]) {
          if (k) { holder.append(el("p", { className: "small muted" }, "No such page here.")); continue; }
          const c = await drawPage(loaded.get(s.sha256)!.handle, d.page - 1, 0, { pxPerPoint: 0.7, pxPerImagePx: 1 }); c.style.cssText = "max-width:100%;border:1px solid #ccc;background:#fff"; holder.append(c);
        }
      };
      for (const d of changed) {
        const text = el("div", { className: "cmp" }), pair = el("div", { className: "pair" }), det = el("details", {}, el("summary", {}, `Show page ${d.page} side by side`), pair);
        text.append(...d.ops.map((o) => o.t === "same" ? document.createTextNode(`${o.text} `) : o.t === "del" ? el("del", {}, `${o.text} `) : el("ins", {}, `${o.text} `)));
        let drawn = false; det.addEventListener("toggle", () => { if (det.open && !drawn) { drawn = true; side(d, pair).catch(() => pair.append(el("p", { className: "small" }, "Couldn't draw this page."))); } });
        result.append(el("h3", {}, `Page ${d.page}: ${d.removed} removed, ${d.added} added${d.state === "onlyA" ? " (only in the original)" : d.state === "onlyB" ? " (only in the changed file)" : ""}`), d.coarse ? el("p", { className: "small" }, "This page is too long to match word by word, so it is shown as replaced.") : document.createTextNode(""), text, det);
      }
      const dl = el("button", { type: "button", className: "small" }, "Save the differences as a text file");
      dl.addEventListener("click", () => download(`${safeName(session.output.name)}.txt`, new Blob([diffReport(A.name, B.name, diffs)], { type: "text/plain;charset=utf-8" })));
      result.append(el("p", {}, dl)); result.scrollIntoView({ block: "nearest", behavior: "smooth" });
      say(session.sources.length > 2 ? "Only the first two files were compared." : "", session.sources.length > 2 ? "warn" : "info");
    });
  }

  /** Extract pictures: every picture stored in every added PDF, as files. */
  async function saveExtracted() {
    if (busy || !ask.hidden) return;
    const min = Math.min(2000, Math.max(1, Math.round(Number($<HTMLInputElement>("exMin").value) || 32)));
    const pdfs = session.sources.filter((s) => loaded.get(s.sha256)?.data.kind === "pdf");
    if (!pdfs.length) return say("Add a PDF first.", "bad");
    await work("Looking for pictures…", async (progress) => {
      const files: { name: string; bytes: Uint8Array }[] = [], left = new Map<string, number>(), counts = { jpeg: 0, png: 0, jp2: 0 }, notes = new Set<string>();
      let tiny = 0;
      for (const s of pdfs) {
        progress(`Looking in ${s.name}…`);
        const d = loaded.get(s.sha256)!.data; if (d.kind !== "pdf") continue;
        const r = await extractPictures(d.bytes, d.password, min), base = s.name.replace(/\.pdf$/i, "") || "document";
        tiny += r.tiny; for (const k of r.skipped) left.set(k.reason, (left.get(k.reason) ?? 0) + k.count);
        r.pictures.forEach((p, i) => {
          counts[p.kind]++; if (p.note) notes.add(p.note);
          files.push({ name: `${session.sources.length > 1 ? `${safeName(base)}-` : ""}page${String(p.page).padStart(3, "0")}-${i + 1}.${p.kind === "jpeg" ? "jpg" : p.kind}`, bytes: p.bytes });
        });
      }
      const why = [...left].map(([r, n]) => `${n} left out (${r})`).concat(tiny ? [`${tiny} skipped for being under ${min} pixels`] : []);
      if (!files.length) throw new Error(`No pictures could be extracted.${why.length ? ` ${why.join("; ")}.` : " This PDF may hold only text and drawings, or pages that are scans stored in a way this tool doesn't read yet."}`);
      const zipName = safeName(session.output.name);
      if (!(await consent(files.length === 1 ? [files[0].name] : [`${zipName}.zip`]))) return say("Nothing was saved. Change the file name and try again.");
      await deliver(files, zipName);
      const kinds = [counts.jpeg ? `${counts.jpeg} JPEG as stored` : "", counts.png ? `${counts.png} PNG` : "", counts.jp2 ? `${counts.jp2} JPEG 2000` : ""].filter(Boolean).join(", ");
      say(`Saved ${files.length === 1 ? files[0].name : `${files.length} pictures in ${zipName}.zip`} (${kinds}).${why.length ? ` ${why.join("; ")}.` : ""}${notes.size ? ` ${[...notes].join(". ")}.` : ""}`);
    });
  }

  /**
   * Edit PDF and Sign PDF: when the pages to save are all the pages of one PDF, in order and otherwise unchanged,
   * the additions are drawn onto that PDF itself rather than onto copied pages, so everything else it holds (form
   * fields, bookmarks, links, its title) is kept. Null when that is not the case.
   */
  function inPlace(pp: PageItem[]) {
    if (!can("marks") || can("redact") || !pp.length) return null;
    const o = session.output, s = src(pp[0].src), d = loaded.get(s.sha256)?.data;
    if (!d || d.kind !== "pdf" || pp.length !== s.pages || isCropped(o.crop) || o.numbers.on || o.watermark.on) return null;
    if (!pp.every((p, i) => p.src === s.id && p.page === i && !p.rotate && p.scale === 1)) return null;
    const marks = new Map<number, Mark[]>();
    pp.forEach((p, i) => { if (p.marks?.length) marks.set(i, p.marks); });
    return { bytes: d.bytes, password: d.password, marks };
  }

  async function save(which: "all" | "selected") {
    readOptions(); clearResult(); if (task.slug === "extract-images") return saveExtracted();
    if (task.slug === "compare") return saveCompare();
    if (task.slug === "fill-forms") return saveForms();
    if (task.slug === "ocr") return saveOcr();
    if (task.slug === "look-scanned") return saveScan();
    if (task.slug === "redact") return saveRedact();
    if (task.slug === "pdf-to-pdfa") return savePdfA();
    if (busy || !ask.hidden) return;
    const o = session.output;
    const pages = which === "all" ? session.pages : chosen().map((i) => session.pages[i]);
    if (can("crop") && !isCropped(o.crop)) return say("Set at least one margin first: drag the box on the page, or type how much to cut off.", "bad");
    const password = typedPassword(); if (password === null) return;
    if (!(await consent(outputNames(pages)))) return say("Nothing was saved. Change the file name and try again.");
    await work("Working…", async (progress) => {
      if (!pages.length) throw new Error("There are no pages to save.");
      const missing = [...new Set(pages.filter((p) => !has(p)).map((p) => src(p.src).name))];
      if (missing.length) throw new Error(`Add ${missing.join(", ")} first: some of these pages come from ${missing.length === 1 ? "it" : "them"}.`);
      const width = String(pages.length).length, numbered = (i: number, ext: string) => `${o.name}-${String(i + 1).padStart(width, "0")}.${ext}`;
      let note = "";

      if (o.format === "pdf") {
        const data = new Map(session.sources.filter((s) => loaded.has(s.sha256)).map((s) => [s.id, loaded.get(s.sha256)!.data]));
        if (o.watermark.on && !o.watermark.text.trim()) throw new Error("Type the words for the watermark first.");
        const build = makeBuilder(data, { imageDpi: o.imageDpi, images: o.images, crop: o.crop, numbers: o.numbers, watermark: o.watermark, ...(ownFont ? { ownFont } : {}), ...(ownBold ? { ownBold } : {}), noto: loadNoto, han: han(), arabic: arabic(), outline: true });
        const c = o.compress, seal = (b: Uint8Array) => (password ? protect(b, password) : Promise.resolve(b));   // the password is always the last step
        // pictures the browser can't decode (print colours, palettes, JPEG 2000...) are drawn by PDF.js
        const reader = async (pdf: Uint8Array) => { const d = await openPdf(pdf, vendor); try { return await drawPage({ kind: "pdf", doc: d }, 0, 0, { pxPerPoint: 1, pxPerImagePx: 1 }); } finally { closePdf(d); } };
        const make = async (pp: PageItem[], label: string): Promise<{ bytes: Uint8Array; plain: Uint8Array; stats?: CompressStats; fit?: Fit }> => {   // plain: before the password
          if (c.mode === "flatten") { const plain = await flatten(pp, c, (i) => progress(`${label}: drawing page ${i + 1} of ${pp.length}…`)); return { bytes: await seal(plain), plain }; }
          const same = inPlace(pp);
          const built = same ? await addMarksInPlace(same.bytes, same.password, same.marks, data, { ...(ownFont ? { ownFont } : {}), ...(ownBold ? { ownBold } : {}), noto: loadNoto, han: han(), arabic: arabic() }) : await build(pp);
          if (c.mode === "none") return { bytes: await seal(built), plain: built };
          if (c.mode === "target") {
            const target = c.target || defaultTarget(built.length);
            let n = 0;
            const { decodedCache, releaseCache, eligibleImages } = await import("./compress.ts"), cache = decodedCache();
            const make1 = async (t: number | "lossless") => {
              n++;
              const opts: CompressOptions = t === "lossless" ? { ...c, mode: "tidy" } : { ...c, mode: "images", ...ladder(t) };
              const what = t === "lossless" ? "tidying without loss" : `pictures at ${opts.dpi} dots per inch, ${Math.round(opts.quality * 100)}% quality`;
              const x = await recompressImages(built, opts, (i, k) => progress(`${label}: try ${n} (${what}): ${i} of ${k} pictures done…`), reader, cache);
              const bytes = await seal(x.bytes);   // the size that counts is the saved file's, password included
              progress(`${label}: try ${n} came to ${fmtSize(bytes.length)}; the limit is ${fmtSize(target)}.`);
              return { ...x, bytes, plain: x.bytes, size: bytes.length, opts, t };
            };
            try {
              // many pictures: search on a sample of eight (spread from smallest to largest), then make the answer in full
              const list = await eligibleImages(built, reader);
              if (list.length > 8) {
                const sorted = [...list].sort((a, b) => a.bytes - b.bytes), sample = new Set(Array.from({ length: 8 }, (_, i) => sorted[Math.round((i * (sorted.length - 1)) / 7)].key));
                const total = list.reduce((s, x) => s + x.bytes, 0);
                let losslessSize = 0, k = 0;
                const lossless = await make1("lossless"); losslessSize = lossless.size;
                const r = await fitBySample(target, Math.max(0, losslessSize - total), async () => lossless, make1, async (t) => {
                  const m = { only: sample, old: 0, now: 0 }, o = ladder(t);
                  progress(`${label}: estimating from 8 of ${list.length} pictures (${++k}): ${o.dpi} dots per inch, ${Math.round(o.quality * 100)}% quality…`);
                  await recompressImages(built, { ...c, mode: "images", ...o }, undefined, reader, cache, m);
                  return m.old ? losslessSize - total + total * (m.now / m.old) : losslessSize;
                });
                const pick = r.best ?? r.smallest;
                return { bytes: pick.bytes, plain: pick.plain, stats: pick.stats, fit: { target, met: !!r.best, lossless: pick.t === "lossless", dpi: pick.opts.dpi, quality: pick.opts.quality, tries: r.tries, estimates: r.estimates } };
              }
              const r = await fitToSize(target, make1);
              const pick = r.best ?? r.smallest;
              return { bytes: pick.bytes, plain: pick.plain, stats: pick.stats, fit: { target, met: !!r.best, lossless: pick.t === "lossless", dpi: pick.opts.dpi, quality: pick.opts.quality, tries: r.tries } };
            } finally { releaseCache(cache); }
          }
          const small = await recompressImages(built, c, (i, n) => progress(`${label}: ${i} of ${n} pictures done…`), reader);
          return { bytes: await seal(small.bytes), plain: small.bytes, stats: small.stats };
        };
        if (task.perFile) {
          const done: Compressed[] = [];
          for (const s of session.sources) {
            const pp = pages.filter((x) => x.src === s.id);
            if (!pp.length) continue;
            const r = await make(pp, s.name);
            done.push({ source: s, name: perFileName(s), bytes: r.bytes, plain: r.plain, stats: r.stats, fit: r.fit, first: pp[0] });
          }
          if (task.slug === "compress") { progress("Preparing the preview…"); await showResult(done); note = ""; }
          else {
            await deliver(done.map((d) => ({ name: d.name, bytes: d.bytes })), task.suffix);
            note = `Saved ${done.length === 1 ? done[0].name : `${done.length} PDFs in ${task.suffix}.zip`}.` + lockNote(password);
          }
        } else {
          const plan = planFiles(pages, o), files = [];
          for (const [i, f] of plan.entries()) { progress(`Writing file ${i + 1} of ${plan.length}…`); files.push({ name: f.name, bytes: (await make(f.pages, f.name)).bytes }); }
          await deliver(files, o.name);
          note = `Saved ${plan.length === 1 ? `${plan[0].name} (${fmtSize(files[0].bytes.length)})` : `${plan.length} PDFs in ${o.name}.zip`}.${lockNote(password)}`;
        }
      } else if (o.format === "md" || o.format === "html") {
        const lines: Line[][] = [];
        for (const [i, p] of pages.entries()) { progress(`Reading text: page ${i + 1} of ${pages.length}…`); const d = await drawable(p); try { lines.push(toLines(await pageItems(d.handle, d.page))); } finally { d.done(); } }
        const empty = lines.filter((l) => !l.length).length;
        if (empty === pages.length) throw new Error("No text was found. If these pages are scans or photos, the words are pictures, and this tool can't read text from pictures.");
        const blocks = toBlocks(lines);
        download(`${o.name}.${o.format}`, new Blob([o.format === "md" ? toMarkdown(blocks) : toHtml(blocks, o.name)], { type: o.format === "md" ? "text/markdown;charset=utf-8" : "text/html;charset=utf-8" }));
        note = `Saved ${o.name}.${o.format}. Headings, paragraphs and lists are guesses from text size and spacing; check the result.${empty ? ` ${empty} of ${pages.length} pages had no text (scans or pictures).` : ""}`;
      } else if (o.format === "docx" || o.format === "xlsx" || o.format === "pptx") {
        const office = await import("./office.ts");
        const MIME = { docx: "wordprocessingml.document", xlsx: "spreadsheetml.sheet", pptx: "presentationml.presentation" }[o.format];
        let bytes: Uint8Array, empty = 0;
        if (o.format === "docx") {
          const lines: Line[][] = []; let size = { width: 595, height: 842 };
          for (const [i, p] of pages.entries()) {
            progress(`Reading text: page ${i + 1} of ${pages.length}…`); const d = await drawable(p);
            try { lines.push(toLines(await pageItems(d.handle, d.page))); if (i === 0) { const s = await pageSize(d.handle, d.page, 72); size = (d.rotate / 90) % 2 ? { width: s.h, height: s.w } : { width: s.w, height: s.h }; } } finally { d.done(); }
          }
          empty = lines.filter((l) => !l.length).length;
          if (empty === pages.length) throw new Error("No text was found. If these pages are scans or photos, the words are pictures; run OCR PDF first, then convert the result.");
          bytes = office.toDocx(toBlocks(lines), o.name, size);
        } else if (o.format === "xlsx") {
          const sheets: import("./office.ts").Cell[][][] = [];
          for (const [i, p] of pages.entries()) { progress(`Reading text: page ${i + 1} of ${pages.length}…`); const d = await drawable(p); try { sheets.push(office.toRows(await pagePlaced(d.handle, d.page, d.rotate))); } finally { d.done(); } }
          empty = sheets.filter((s) => !s.length).length;
          if (empty === pages.length) throw new Error("No text was found. If these pages are scans or photos, the words are pictures; run OCR PDF first, then convert the result.");
          bytes = office.toXlsx(sheets, o.name);
        } else {
          const pics = [];
          for (const [i, p] of pages.entries()) {
            progress(`Drawing page ${i + 1} of ${pages.length}…`);
            const d = await drawable(p), pxPerPoint = (o.dpi / 72) * p.scale;
            let c: HTMLCanvasElement;
            try { c = await drawPage(d.handle, d.page, d.rotate, { pxPerPoint, pxPerImagePx: pxPerPoint * (72 / o.imageDpi) }); } finally { d.done(); }
            pics.push({ bytes: new Uint8Array(await (await canvasBlob(c, "image/jpeg", o.quality)).arrayBuffer()), png: false, width: c.width / pxPerPoint, height: c.height / pxPerPoint });
          }
          bytes = office.toPptx(pics, o.name);
        }
        download(`${o.name}.${o.format}`, new Blob([bytes as BlobPart], { type: `application/vnd.openxmlformats-officedocument.${MIME}` }));
        note = `Saved ${o.name}.${o.format}.` + (o.format === "docx" ? " Headings, paragraphs and lists are guesses from text size and spacing; check the result." : o.format === "xlsx" ? " Rows and columns are guesses from where the words sit, one sheet per page; check the result, especially numbers." : " Each slide is a picture of its page.") +
          (empty ? ` ${empty} of ${pages.length} pages had no text (scans or pictures).` : "");
      } else if (o.format === "txt") {
        const texts: string[] = [];
        for (const [i, p] of pages.entries()) { progress(`Reading text: page ${i + 1} of ${pages.length}…`); const d = await drawable(p); try { texts.push(await pageText(d.handle, d.page)); } finally { d.done(); } }
        const { text, empty } = pagesToText(texts);
        if (empty === pages.length) throw new Error("No text was found. If these pages are scans or photos, the words are pictures, and this tool can't read text from pictures.");
        download(`${o.name}.txt`, new Blob([text], { type: "text/plain;charset=utf-8" }));
        note = `Saved ${o.name}.txt.${empty ? ` ${empty} of ${pages.length} pages had no text (scans or pictures).` : ""}`;
      } else {
        const files = [];
        for (const [i, p] of pages.entries()) {
          progress(`Drawing page ${i + 1} of ${pages.length}…`);
          const d = await drawable(p), pxPerPoint = (o.dpi / 72) * p.scale;
          let c: HTMLCanvasElement;
          try { c = await drawPage(d.handle, d.page, d.rotate, { pxPerPoint, pxPerImagePx: pxPerPoint * (72 / o.imageDpi) }); } finally { d.done(); }
          let bytes: Uint8Array;
          if (o.format === "bmp" || o.format === "tiff") {
            const px = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
            if (o.format === "bmp") bytes = encodeBmp(px, c.width, c.height, o.dpi);
            else { const UTIF = await utif(); bytes = new Uint8Array(UTIF.encodeImage(new Uint8Array(px.buffer), c.width, c.height)); }
          } else bytes = new Uint8Array(await (await canvasBlob(c, `image/${o.format}`, o.quality)).arrayBuffer());
          files.push({ name: pages.length === 1 ? `${o.name}.${ext(o.format)}` : numbered(i, ext(o.format)), bytes });
        }
        await deliver(files, o.name);
        note = `Saved ${files.length === 1 ? files[0].name : `${files.length} images in ${o.name}.zip`}.`;
      }
      say(note);
    });
  }
  /** Strongest compression: every page becomes one JPEG picture of itself. */
  async function flatten(pp: PageItem[], c: CompressOptions, step: (i: number) => void): Promise<Uint8Array> {
    const out = await PDFDocument.create();
    for (const [i, p] of pp.entries()) {
      step(i);
      const d = await drawable(p), pxPerPoint = c.dpi / 72;
      let canvas: HTMLCanvasElement;
      try { canvas = await drawPage(d.handle, d.page, d.rotate, { pxPerPoint, pxPerImagePx: pxPerPoint * (72 / session.output.imageDpi) }); } finally { d.done(); }
      if (c.grey) { const ctx = canvas.getContext("2d")!, d = ctx.getImageData(0, 0, canvas.width, canvas.height); greyInPlace(d.data); ctx.putImageData(d, 0, 0); }
      const img = await out.embedJpg(new Uint8Array(await (await canvasBlob(canvas, "image/jpeg", c.quality)).arrayBuffer()));
      const w = (canvas.width / pxPerPoint) * p.scale, ht = (canvas.height / pxPerPoint) * p.scale;
      out.addPage([w, ht]).drawImage(img, { x: 0, y: 0, width: w, height: ht });
    }
    const pdfs = [...new Set(pp.map((p) => p.src))].filter((id) => src(id).kind === "pdf"), d = pdfs.length === 1 ? loaded.get(src(pdfs[0]).sha256)!.data : null;
    if (d?.kind === "pdf") keepOutline(await openSource(d.bytes, d.password), out, pp.map((p) => (p.src === pdfs[0] ? { page: p.page, scale: p.scale } : null)), { positions: false });
    return out.save({ useObjectStreams: true });
  }

  // ---------- Compress PDF: show the real result before anything is downloaded ----------
  /** How a size target went: met or not, and with which setting (`lossless`: pictures untouched). */
  type Fit = { target: number; met: boolean; lossless: boolean; dpi: number; quality: number; tries: number; estimates?: number };
  type Compressed = { source: SourceRef; name: string; bytes: Uint8Array; plain: Uint8Array; stats?: CompressStats; fit?: Fit; first: PageItem };
  const result = $("result");
  function clearResult() { result.hidden = true; result.replaceChildren(); }
  async function showResult(done: Compressed[]) {
    const better = done.filter((d) => d.bytes.length < d.source.size);
    const before = done.reduce((n, d) => n + d.source.size, 0), after = done.reduce((n, d) => n + Math.min(d.bytes.length, d.source.size), 0);
    result.replaceChildren(); result.className = `result sans${better.length ? "" : " same"}`;
    const fits = done.filter((d) => d.fit);
    if (fits.length) {
      // compressing to a size: say for each file whether it fits, and how
      const line = (d: Compressed) => {
        const f = d.fit!, size = Math.min(d.bytes.length, d.source.size);
        if (d.source.size <= f.target && d.bytes.length >= d.source.size) return `${d.source.name} is already ${fmtSize(d.source.size)}, under your limit of ${fmtSize(f.target)}: nothing to do.`;
        if (!f.met) return `${d.source.name}: couldn't get under ${fmtSize(f.target)} with text kept. The smallest was ${fmtSize(size)}` +
          (f.lossless || !d.stats?.changed ? ", because none of its pictures could be shrunk (see below)." : `, with pictures at ${f.dpi} dots per inch and ${Math.round(f.quality * 100)}% quality, the strongest setting.`) +
          " To go smaller, try “Maximum: pages become pictures” (text becomes part of the picture), making pictures grey (Custom), or removing pages.";
        return `${d.source.name}: ${fmtSize(size)}, under your limit of ${fmtSize(f.target)}` + (f.lossless ? ", with no loss of quality (only tidied)." : `, with pictures at ${f.dpi} dots per inch and ${Math.round(f.quality * 100)}% quality (the mildest setting found that fits, after ${f.tries} ${f.tries === 1 ? "try" : "tries"}${f.estimates ? ` on the whole file and ${f.estimates} estimates from a sample of its pictures` : ""}).`);
      };
      result.append(...fits.map((d) => el("p", { className: d.fit!.met ? "" : "notice warn small" }, line(d))));
    }
    if (!better.length) {
      result.append(el("p", {}, el("strong", {}, "These settings didn't make the file smaller, so there is nothing to download.")),
        el("p", { className: "small" }, "It may already be well compressed, or be mostly text and drawings, which this tool doesn't change. You could try a stronger setting."));
    } else {
      result.append(el("p", { className: "big-number" }, `${saving(before, after)}% smaller`),
        el("p", {}, `${fmtSize(before)} → ${fmtSize(after)}`));
      if (done.length > 1) result.append(el("table", {}, el("tbody", {}, ...done.map((d) => el("tr", {},
        el("td", {}, d.source.name), el("td", { className: "num" }, fmtSize(d.source.size)), el("td", { className: "num" }, d.bytes.length < d.source.size ? `${fmtSize(d.bytes.length)} (−${saving(d.source.size, d.bytes.length)}%)` : "not smaller: left out"))))));
    }
    const st = done.map((d) => d.stats).filter((x): x is CompressStats => !!x);
    const shrinks = session.output.compress.mode === "images" || session.output.compress.mode === "target";
    if (shrinks && st.length && !st.some((x) => x.images)) {
      result.append(el("p", { className: "small" }, "There are no pictures in this PDF to shrink."));
    } else if (shrinks && st.length) {
      const changed = st.reduce((n, x) => n + x.changed, 0), total = st.reduce((n, x) => n + x.images, 0);
      const why = new Map<string, number>(); for (const x of st) for (const [k, n] of Object.entries(x.skipped)) why.set(k, (why.get(k) ?? 0) + n);
      const conv = st.reduce((n, x) => n + (x.converted ?? 0), 0);
      const td = st.reduce((a, x) => ({ d: a.d + (x.tidied?.duplicates ?? 0), t: a.t + (x.tidied?.thumbnails ?? 0), s: a.s + (x.tidied?.streams ?? 0) }), { d: 0, t: 0, s: 0 });
      const tidyBits = [td.d && `${td.d} repeated picture${td.d === 1 ? "" : "s"}, font${td.d === 1 ? "" : "s"} or drawing${td.d === 1 ? "" : "s"} stored once`, td.t && `${td.t} stored page thumbnail${td.t === 1 ? "" : "s"} removed`, td.s && `${td.s} uncompressed part${td.s === 1 ? "" : "s"} compressed`].filter(Boolean);
      result.append(el("p", { className: "small" }, `${changed} of ${total} picture${total === 1 ? "" : "s"} made smaller.` +
        (conv ? ` ${conv} of them ${conv === 1 ? "was" : "were"} in print colours (CMYK), a palette or another colour system, or JPEG 2000, and ${conv === 1 ? "is" : "are"} now in screen colours (RGB) as this tool's PDF reader shows them; colours meant for a printer may shift slightly.` : "") +
        (why.size ? ` Left as they were: ${[...why].map(([k, n]) => `${n} that ${k}`).join("; ")}.` : "") +
        (tidyBits.length ? ` Also tidied without loss: ${tidyBits.join("; ")}.` : "")));
    }
    if (better.length) {
      try {
        const d = better[0], zoom = { pxPerPoint: 1.5, pxPerImagePx: 1.5 };
        const was = await drawPage(loaded.get(d.source.sha256)!.handle, d.first.page, d.first.rotate, zoom);
        const now = await drawPage({ kind: "pdf", doc: await openPdf(d.plain, vendor) }, 0, 0, zoom);
        const pair = el("div", { className: "pair" }, el("figure", {}, was, el("figcaption", {}, "Before")), el("figure", {}, now, el("figcaption", {}, "After")));
        pair.title = "Click to enlarge";
        pair.addEventListener("click", () => pair.classList.toggle("zoom"));
        result.append(el("p", { className: "small" }, `First page of ${d.source.name}. Click the pictures to enlarge them, and check the quality is good enough before you download.`), pair);
      } catch (e) { console.error(e); }
      const go = el("button", { type: "button", className: "primary big" }, better.length === 1 ? `Download ${fmtSize(better[0].bytes.length)} PDF` : `Download ${better.length} PDFs (.zip)`);
      go.addEventListener("click", () => deliver(better.map((d) => ({ name: d.name, bytes: d.bytes })), "compressed"));
      result.append(el("div", { className: "go-result" }, go));
    }
    result.hidden = false; result.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  const ext = (f: OutputFormat) => (f === "jpeg" ? "jpg" : f === "tiff" ? "tif" : f);
  $("saveAll").addEventListener("click", () => save(task.which));
  root.querySelector("#saveSel")?.addEventListener("click", () => save("selected"));

  // ---------- settings file ----------
  $("saveSettings").addEventListener("click", () => {
    readOptions();
    if (!session.sources.length) return say("Add a file first: there are no settings to save yet.", "bad");
    download(`${session.output.name}.pdf-tools-settings.json`, new Blob([serialise(session)], { type: "application/json" }));
    say("Saved the settings file. It lists your files by name and fingerprint, and your edits; it holds none of their contents. Keep the original files: you will need to add them again.");
  });
  const settingsPicker = $<HTMLInputElement>("settingsPicker");
  settingsPicker.addEventListener("change", async () => {
    const f = settingsPicker.files?.[0]; settingsPicker.value = "";
    if (!f || busy) return;
    try {
      const next = parseSettings(await f.text());
      // Keep files already added when the settings use them; forget the rest.
      const wanted = new Set(next.sources.map((s: SourceRef) => s.sha256));
      for (const k of [...loaded.keys()]) if (!wanted.has(k)) loaded.delete(k);
      if (!task.formats.includes(next.output.format)) next.output.format = task.formats[0];
      if (!can("split")) next.output.split = "none";
      if (!can("watermark")) next.output.watermark = { ...NO_WATERMARK };
      else if (task.slug === "watermark") next.output.watermark.on = true;
      if (!can("crop")) next.output.crop = { ...NO_CROP };
      if (!can("imagePage")) next.output.images = { ...NO_IMAGE_LAYOUT };
      if (!can("numbers")) next.output.numbers = { ...NO_NUMBERS };
      else if (task.slug === "page-numbers") next.output.numbers.on = true;
      if (!can("compress")) next.output.compress = { ...NO_COMPRESSION };
      else if (task.slug === "compress" && next.output.compress.mode === "none") next.output.compress = { ...NO_COMPRESSION, mode: "target", target: 0 };
      level = levelOf(next.output.compress); targetTyped = !!next.output.compress.target;
      session = next; sel = new Set(); undo.length = 0;
      render();
      say(session.sources.every((s) => loaded.has(s.sha256)) ? "Settings loaded." : "Settings loaded. Now add the files they refer to.");
    } catch (e) { say(e instanceof Error ? e.message : String(e), "bad"); }
  });
  $("startOver").addEventListener("click", () => {
    if (busy) return;
    editor?.close();
    for (const u of thumbs.values()) URL.revokeObjectURL(u);
    thumbs.clear(); loaded.clear(); undo.length = 0; sel = new Set(); session = fresh(); level = levelOf(session.output.compress); clearResult(); render(); say("");
    for (const id of ["pw1", "pw2"]) { const e = root.querySelector<HTMLInputElement>(`#${id}`); if (e) e.value = ""; }   // so an old password can't lock the next files
    const on = root.querySelector<HTMLElement>("#lockOn"); if (on) on.hidden = true;
  });

  // ---------- warn before leaving with unsaved work ----------
  // Unsaved = files are added and something changed since the last save or download (or since they were added).
  let savedStamp = "";
  let touched = false;
  function markSaved() { savedStamp = JSON.stringify(session); touched = false; }
  root.addEventListener("input", () => { touched = true; });
  warnIfUnsaved(() => session.sources.length > 0 && (touched || JSON.stringify(session) !== savedStamp));

  render();
}
