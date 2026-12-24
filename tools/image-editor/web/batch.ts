// Pages that work on many pictures at once: Compress, Convert, Resize and Remove photo details.
// Each file is opened, changed and saved in turn, in this browser; results can be downloaded one by one or as a zip.
import { zipSync } from "fflate";
import { ACCEPT, WRITABLE, detect, formatById, outName, type FormatId } from "./formats.ts";
import { limitLongSide, resizeTo } from "./geometry.ts";
import { PRESETS, findForSize, size, type PresetId } from "./target.ts";
import { stripJpeg, stripPng, stripWebp } from "./strip.ts";
import { open, save, download, Unsupported } from "./codec.ts";
import { ENGINE_SIZE } from "./engine.ts";
import { warnIfUnsaved } from "@site/lib/unsaved.ts";

export type Job = "compress" | "convert" | "resize" | "metadata";
type Result = { name: string; blob: Blob } | null;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {}, ...kids: (Node | string)[]) => {
  const n = document.createElement(tag);
  const { class: cls, ...rest } = props as { class?: string };
  if (cls) n.className = cls;
  Object.assign(n, rest);
  n.append(...kids);
  return n;
};
const radio = (name: string, value: string, label: string, checked = false) =>
  el("label", { class: "pick" }, el("input", { type: "radio", name, value, checked }), ` ${label}`);
const picked = (root: HTMLElement, name: string) => root.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)!.value;

/** Formats a compressed file keeps; any other becomes WebP (small, and keeps transparency). */
const LOSSY: FormatId[] = ["jpeg", "webp", "avif", "jxl"];

export function start(root: HTMLElement, job: Job) {
  const files: File[] = [];
  const input = el("input", { type: "file", accept: ACCEPT, multiple: true, hidden: true });
  const choose = el("button", { type: "button", class: "primary", textContent: "Choose pictures" });
  choose.addEventListener("click", () => input.click());
  const drop = el("div", { class: "drop sans" }, el("p", { class: "big", textContent: "Choose pictures, or drop them here" }), choose,
    el("p", { class: "small muted", textContent: "As many as you like. They stay on your device." }));
  const list = el("ul", { class: "files sans" });
  const opts = el("div", { class: "opts sans" });
  const go = el("button", { type: "button", class: "primary", textContent: { compress: "Compress", convert: "Convert", resize: "Resize", metadata: "Remove details" }[job] });
  const zipB = el("button", { type: "button", textContent: "Download all (zip)", hidden: true });
  const status = el("p", { class: "status sans", role: "status" });
  root.append(drop, list, opts, el("div", { class: "row sans" }, go, zipB), status, input);

  // Options for each job.
  const fmtSel = (keep: boolean) => el("select", { ariaLabel: "Format" },
    ...(keep ? [el("option", { value: "keep", textContent: "Same as each file (where it can be saved)" })] : []),
    ...WRITABLE.map((f) => el("option", { value: f.id, textContent: f.label })));
  const quality = el("input", { type: "range", min: "10", max: "100", step: "1", value: "90" });
  const qOut = el("output", { textContent: "90%" });
  quality.addEventListener("input", () => { qOut.textContent = `${quality.value}%`; });
  const target = el("input", { type: "number", min: "1", step: "any", inputMode: "decimal", value: "" });
  const unit = el("select", { ariaLabel: "Unit" }, el("option", { value: "1000", textContent: "kB" }), el("option", { value: "1000000", textContent: "MB" }));
  const cfmt = el("select", { ariaLabel: "Format" }, el("option", { value: "keep", textContent: "Keep JPEG, WebP, AVIF, JPEG XL; others become WebP" }),
    el("option", { value: "jpeg", textContent: "JPEG (opens everywhere)" }), el("option", { value: "webp", textContent: "WebP" }), el("option", { value: "avif", textContent: "AVIF (smallest, slower)" }));
  const width = el("input", { type: "number", min: "1", inputMode: "numeric", placeholder: "width" });
  const height = el("input", { type: "number", min: "1", inputMode: "numeric", placeholder: "height" });
  const percent = el("input", { type: "number", min: "1", max: "1000", inputMode: "numeric", placeholder: "%" });
  const convFmt = fmtSel(false), resizeFmt = fmtSel(true);
  convFmt.value = "jpeg";

  if (job === "compress") {
    opts.append(
      el("fieldset", {}, el("legend", { textContent: "How much" }),
        radio("how", "size", "To a size you choose: each file at most ", true), target, unit,
        ...(Object.keys(PRESETS) as PresetId[]).map((p) => radio("how", p, `${PRESETS[p].label} (quality ${PRESETS[p].quality * 100}%, longest side at most ${PRESETS[p].long} pixels)`))),
      el("label", {}, "Format ", cfmt),
      el("p", { class: "small muted", textContent: "A file that doesn't get smaller is left as it is. Saving leaves out the photo's hidden details (camera, place, date)." }));
  } else if (job === "convert") {
    opts.append(el("div", { class: "row" }, el("label", {}, "Convert to ", convFmt)),
      el("label", { class: "slider" }, el("span", { textContent: "Quality" }), quality, qOut),
      el("p", { class: "small muted", textContent: "Quality applies to JPEG, WebP, AVIF, JPEG XL and JPEG 2000. Formats without transparency put see-through parts on white." }));
  } else if (job === "resize") {
    opts.append(el("div", { class: "row" }, el("label", {}, "Width ", width), el("label", {}, "Height ", height), el("span", { textContent: "or" }), el("label", {}, "Percent ", percent)),
      el("p", { class: "small muted", textContent: "Give a width, a height, or both (the picture fits inside, keeping its shape), or a percentage." }),
      el("div", { class: "row" }, el("label", {}, "Format ", resizeFmt)), el("label", { class: "slider" }, el("span", { textContent: "Quality" }), quality, qOut));
  } else {
    opts.append(el("p", { class: "small muted", textContent: "JPEG, PNG and WebP: the details are cut out and the picture itself is not touched. A motion photo's video and other extra data stored after the picture are removed too. Other formats are saved again in the same format, which can change the picture slightly." }));
  }

  let running = false;   // the page stays usable while files are worked on, so changes to the list or settings wait
  const add = (fs: FileList | File[]) => {
    if (running) { status.textContent = "Wait for these pictures to finish before adding more."; return; }
    for (const f of fs) files.push(f);
    list.replaceChildren(...files.map((f) => el("li", {}, el("span", { class: "fname", textContent: f.name }), el("span", { class: "muted", textContent: ` ${size(f.size)}` }), el("span", { class: "res" }))));
    if (job === "compress" && !target.value) {
      // Start at about half the largest file, in two significant figures, as Compress PDF does.
      const half = Math.max(...files.map((f) => f.size)) / 2, mb = half >= 1e6;
      unit.value = mb ? "1000000" : "1000";
      target.value = String(Number((half / (mb ? 1e6 : 1e3)).toPrecision(2)));
    }
    results.length = 0; zipB.hidden = true;
  };
  input.addEventListener("change", () => { if (input.files) add(input.files); input.value = ""; });
  drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
  drop.addEventListener("dragleave", () => drop.classList.remove("over"));
  drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); if (e.dataTransfer?.files) add(e.dataTransfer.files); });

  const results: Result[] = [];
  // Warn before leaving while finished pictures haven't been downloaded (any download counts).
  let fetched = true;
  const get = (blob: Blob, name: string) => { fetched = true; download(blob, name); };
  warnIfUnsaved(() => !fetched && results.some((r) => !!r));
  go.addEventListener("click", async () => {
    if (!files.length) { status.textContent = "Choose at least one picture first."; return; }
    running = go.disabled = choose.disabled = opts.inert = true; results.length = 0; zipB.hidden = true; fetched = false;
    const rows = [...list.querySelectorAll<HTMLElement>(".res")];
    for (let i = 0; i < files.length; i++) {
      const f = files[i], row = rows[i];
      row.textContent = " · working…";
      status.textContent = `${i + 1} of ${files.length}: ${f.name}`;
      await new Promise((r) => setTimeout(r, 20));
      try {
        const r = await one(f, (msg) => { row.textContent = ` · ${msg}`; });
        results.push(r.out);
        row.replaceChildren(` · ${r.say}`);
        if (r.out) {
          const a = el("button", { type: "button", class: "link", textContent: "Download" });
          const out = r.out;
          a.addEventListener("click", () => get(out.blob, out.name));
          row.append(" ", a);
        }
      } catch (e) {
        results.push(null);
        row.textContent = ` · ${e instanceof Unsupported ? e.message.replace(`${f.name}: `, "") : `couldn't be done (${(e as Error).message})`}`;
      }
    }
    const ok = results.filter((r): r is NonNullable<Result> => !!r);
    status.textContent = `Done: ${ok.length} of ${files.length} ready.`;
    zipB.hidden = ok.length < 2;
    if (ok.length === 1) get(ok[0].blob, ok[0].name);
    running = go.disabled = choose.disabled = opts.inert = false;
  });
  zipB.addEventListener("click", async () => {
    const entries: Record<string, [Uint8Array, { level: 0 }]> = {};
    for (const r of results) {
      if (!r) continue;
      let n = r.name, k = 2;
      while (entries[n]) n = r.name.replace(/(\.[^.]+)$/, `-${k++}$1`);
      entries[n] = [new Uint8Array(await r.blob.arrayBuffer()), { level: 0 }];
    }
    get(new Blob([zipSync(entries) as BlobPart], { type: "application/zip" }), { compress: "compressed", convert: "converted", resize: "resized", metadata: "cleaned" }[job] + "-pictures.zip");
  });

  /** One file through the chosen job. */
  async function one(f: File, say: (m: string) => void): Promise<{ out: Result; say: string }> {
    const engineMsg = () => say(`loading the format reader (about ${ENGINE_SIZE}, once)…`);
    const id = detect(new Uint8Array(await f.slice(0, 64).arrayBuffer()), f.name);
    if (job === "metadata" && (id === "jpeg" || id === "png" || id === "webp")) {
      const b = new Uint8Array(await f.arrayBuffer());
      const { out, note } = id === "jpeg" ? stripJpeg(b) : id === "png" ? stripPng(b) : stripWebp(b);
      const blob = new Blob([out as BlobPart], { type: formatById(id).mime });
      return { out: { name: outName(f.name, id, "cleaned"), blob }, say: `${size(f.size)} → ${size(blob.size)}, picture unchanged${note && `; ${note}`}` };
    }
    const o = await open(f, engineMsg);
    const note = o.reduced ? ` (reduced from ${o.reduced.from[0]} × ${o.reduced.from[1]}, the largest this tool handles)` : "";
    const src = formatById(o.format);
    const writable = (x: FormatId) => WRITABLE.some((w) => w.id === x);
    if (job === "metadata") {
      if (!writable(o.format)) return { out: null, say: `${src.label} can't be saved by this tool; try Convert` };
      const blob = await save(o.canvas, o.format, 0.95, engineMsg);
      return { out: { name: outName(f.name, o.format, "cleaned"), blob }, say: `saved again as ${src.label}, ${size(blob.size)}${note}` };
    }
    if (job === "convert") {
      const to = convFmt.value as FormatId;
      const blob = await save(o.canvas, to, Number(quality.value) / 100, engineMsg);
      return { out: { name: outName(f.name, to, ""), blob }, say: `${src.label} → ${formatById(to).label}, ${size(f.size)} → ${size(blob.size)}${note}` };
    }
    if (job === "resize") {
      const s = resizeTo(o.canvas.width, o.canvas.height, { width: Number(width.value) || undefined, height: Number(height.value) || undefined, percent: Number(percent.value) || undefined });
      const to = resizeFmt.value === "keep" ? (writable(o.format) ? o.format : "png") : (resizeFmt.value as FormatId);
      const blob = await save(scaleTo(o.canvas, s.w, s.h), to, Number(quality.value) / 100, engineMsg);
      return { out: { name: outName(f.name, to, "resized"), blob }, say: `${o.canvas.width} × ${o.canvas.height} → ${s.w} × ${s.h}, ${size(blob.size)}${note}` };
    }
    // Compress.
    const to: FormatId = cfmt.value === "keep" ? (LOSSY.includes(o.format) ? o.format : "webp") : (cfmt.value as FormatId);
    const how = picked(opts, "how");
    let blob: Blob, detail = "";
    if (how === "size") {
      const limit = Number(target.value) * Number(unit.value);
      if (!(limit > 0)) throw new Error("give a size to compress to");
      const cache = new Map<string, Blob>();
      const enc = async (q: number, k: number) => {
        const c = k < 1 ? scaleTo(o.canvas, Math.max(1, Math.round(o.canvas.width * k)), Math.max(1, Math.round(o.canvas.height * k))) : o.canvas;
        const b = await save(c, to, q, engineMsg);
        cache.set(`${q}|${k}`, b);
        return b.size;
      };
      say("finding the best setting…");
      const r = await findForSize(enc, limit, formatById(to).quality);
      blob = cache.get(`${r.quality}|${r.scale}`)!;
      detail = `quality ${Math.round(r.quality * 100)}%${r.scale < 1 ? `, ${Math.round(r.scale * 100)}% size` : ""}${r.met ? "" : `; couldn't get under ${size(limit)}`}`;
    } else {
      const p = PRESETS[how as PresetId], s = limitLongSide(o.canvas.width, o.canvas.height, p.long);
      blob = await save(scaleTo(o.canvas, s.w, s.h), to, p.quality, engineMsg);
      detail = `${s.w} × ${s.h}`;
    }
    if (blob.size >= f.size) return { out: null, say: `already small: ${size(f.size)} (compressed it was ${size(blob.size)}), left as it is` };
    return { out: { name: outName(f.name, to, "compressed"), blob }, say: `${size(f.size)} → ${size(blob.size)} (${Math.min(99, Math.round((1 - blob.size / f.size) * 100))}% smaller; ${formatById(to).label}, ${detail})${note}` };
  }
}

function scaleTo(c: HTMLCanvasElement, w: number, h: number): HTMLCanvasElement {
  if (w === c.width && h === c.height) return c;
  const out = document.createElement("canvas");
  out.width = w; out.height = h;
  const ctx = out.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(c, 0, 0, w, h);
  return out;
}
