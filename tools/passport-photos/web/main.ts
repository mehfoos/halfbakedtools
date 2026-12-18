// The tool's page: pick a document, open a photo, adjust the frame, optionally change background and tone, then
// download one photo or a print sheet. All work happens on canvases in this page; nothing is sent anywhere.
import { PRESETS, presetById, flag, type Preset } from "./presets.ts";
import { autoPlace, headMmAt, frameInside, crownFromMask, type Face, type Place } from "./geometry.ts";
import { PAPERS, layoutSheet, mmToPx } from "./layout.ts";
import { applyTone, replaceBackground, softenMask, hardenMask, hexToRgb, NO_TONE, type Tone } from "./tone.ts";
import { referencesFor } from "@site/lib/references.ts";
import { caveat } from "@site/lib/caveats.ts";
import { warnIfUnsaved } from "@site/lib/unsaved.ts";
import references from "../references.json";

const { cite } = referencesFor(references as any);
const MAX_SIDE = 3000;          // the photo is scaled down to at most this many pixels on its long side before work
const COLOURS: [string, string][] = [["White", "#ffffff"], ["Off-white", "#f4f4ef"], ["Light grey", "#dcdcdc"], ["Cream", "#f2ead6"]];
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const fmt = (n: number, d = 1) => (Math.round(n * 10 ** d) / 10 ** d).toString();
const dateText = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

interface State {
  preset: string; customW: number; customH: number; dpi: number;
  straighten: boolean; headMm: number | null; dx: number; dy: number;   // dx, dy: nudge in mm of the printed photo
  edits: boolean; bg: string | null; tone: Tone;
  paper: string; gap: number; margin: number; count: number; cut: boolean;
}

export function start(root: HTMLElement, base: string) {
  const q = new URLSearchParams(location.search);
  const num = (k: string, d: number) => (q.has(k) && Number.isFinite(+q.get(k)!) ? +q.get(k)! : d);
  const S: State = {
    preset: presetById(q.get("preset") ?? "") || q.get("preset") === "custom" ? q.get("preset")! : PRESETS[0].id,
    customW: num("w", 35), customH: num("h", 45), dpi: num("dpi", 300) === 600 ? 600 : 300,
    straighten: q.get("straighten") !== "0", headMm: null, dx: 0, dy: 0,
    edits: false, bg: null, tone: { ...NO_TONE },
    paper: PAPERS.some((p) => p.id === q.get("paper")) ? q.get("paper")! : "4x6in",
    gap: num("gap", 2), margin: num("margin", 3), count: num("count", 0), cut: q.get("cut") !== "0",
  };
  let src: HTMLCanvasElement | null = null, edited: HTMLCanvasElement | null = null, origFile: File | null = null;
  let face: Face | null = null, mask: Float32Array | null = null, faces = 0;

  const countries = [...new Set(PRESETS.map((p) => p.country))];
  root.innerHTML = `
  <div class="pp sans">
    <section class="step">
      <h2>1. Document</h2>
      <label>Photo for <select id="pp-preset">
        ${countries.map((c) => `<optgroup label="${flag(PRESETS.find((p) => p.country === c)!.cc)} ${esc(c)}">${PRESETS.filter((p) => p.country === c).map((p) => `<option value="${p.id}">${flag(p.cc)} ${esc(p.country)}: ${esc(p.document)}</option>`).join("")}</optgroup>`).join("")}
        <option value="custom">Custom size</option>
      </select></label>
      <div id="pp-custom" class="row" hidden>
        <label>Width <input id="pp-w" type="number" min="10" max="200" step="0.5" inputmode="decimal"> mm</label>
        <label>Height <input id="pp-h" type="number" min="10" max="200" step="0.5" inputmode="decimal"> mm</label>
      </div>
      <div id="pp-rules" class="rules"></div>
    </section>
    <section class="step" id="pp-photo-step">
      <h2>2. Photo</h2>
      <p><label class="button">Choose or take a photo<input id="pp-file" type="file" accept="image/*" hidden></label></p>
      <p id="pp-status" class="small" role="status"></p>
    </section>
    <section class="step" id="pp-work" hidden>
      <h2>3. Frame</h2>
      <div class="frame-wrap"><canvas id="pp-view" aria-label="The photo as it will be printed"></canvas></div>
      <p id="pp-measure" class="small"></p>
      <div id="pp-adjust">
        <label>Size <input id="pp-size" type="range" step="0.1"></label>
        <label>Left or right <input id="pp-dx" type="range" min="-10" max="10" step="0.1" value="0"></label>
        <label>Up or down <input id="pp-dy" type="range" min="-10" max="10" step="0.1" value="0"></label>
        <label class="check"><input id="pp-straight" type="checkbox"> Level the eyes</label>
        <p class="small muted">Drag the photo to move it. The green lines mark the top of the head and the chin as found.</p>
      </div>
      <details id="pp-edit">
        <summary>Background and brightness</summary>
        <div id="pp-edit-rule"></div>
        <label class="check"><input id="pp-edits" type="checkbox"> Make these changes</label>
        <fieldset id="pp-edit-set" disabled>
          <p>Background: <span id="pp-bgs"></span></p>
          <label>Brightness <input id="pp-b" type="range" min="-100" max="100" value="0"></label>
          <label>Contrast <input id="pp-c" type="range" min="-100" max="100" value="0"></label>
          <label>Colour strength <input id="pp-s" type="range" min="-100" max="100" value="0"></label>
        </fieldset>
      </details>
      <h2>4. Download</h2>
      <p class="row">
        <label>Resolution <select id="pp-dpi"><option value="300">300 dpi</option><option value="600">600 dpi</option></select></label>
      </p>
      <p class="row"><button type="button" id="pp-jpg">Photo (JPG)</button> <button type="button" id="pp-png">Photo (PNG)</button></p>
      <p id="pp-out" class="small"></p>
      <details id="pp-sheet-box">
        <summary>Print sheet</summary>
        <p class="row">
          <label>Paper <select id="pp-paper">${PAPERS.map((p) => `<option value="${p.id}">${esc(p.label)}</option>`).join("")}</select></label>
          <label>Photos <input id="pp-count" type="number" min="0" max="99" step="1" inputmode="numeric"> <span class="small muted">(0 = as many as fit)</span></label>
          <label>Gap <input id="pp-gap" type="number" min="0" max="20" step="0.5" inputmode="decimal"> mm</label>
          <label class="check"><input id="pp-cut" type="checkbox"> Cutting lines</label>
        </p>
        <canvas id="pp-sheet" class="sheet" aria-label="Print sheet preview"></canvas>
        <p id="pp-sheet-info" class="small"></p>
        <p class="row"><button type="button" id="pp-sheet-jpg">Sheet (JPG)</button> <button type="button" id="pp-sheet-pdf">Sheet (PDF, actual size)</button></p>
      </details>
    </section>
  </div>`;

  const $ = <T extends HTMLElement = HTMLInputElement>(id: string) => root.querySelector<T>(`#${id}`)!;
  const preset = (): Preset => presetById(S.preset) ?? {
    id: "custom", cc: "", country: "", document: "Custom size", widthMm: S.customW, heightMm: S.customH,
    background: "", source: "", read: "", quotes: {},
  };
  /** Printed size in mm; for a pixel or shape-only preset, the shape in arbitrary units (40 high) so the same maths applies. */
  const frame = () => {
    const p = preset();
    if (p.widthMm) return { w: p.widthMm, h: p.heightMm! };
    const r = p.px ?? p.ratio;
    return r ? { w: (40 * r.w) / r.h, h: 40 } : { w: 0, h: 0 };
  };
  const isMm = () => !!preset().widthMm;
  const cropped = () => { const p = preset(); return !p.noCrop && !!(p.widthMm || p.px || p.ratio); };
  // Starting head height: the middle of the official range (in mm or as a share of the height); otherwise 70% of the
  // photo's height (this site's choice).
  const defaultHead = () => {
    const p = preset();
    return p.headMm ? (p.headMm[0] + p.headMm[1]) / 2 : p.headPct ? ((p.headPct[0] + p.headPct[1]) / 200) * frame().h : 0.7 * frame().h;
  };

  function saveUrl() {
    const u = new URLSearchParams();
    u.set("preset", S.preset);
    if (S.preset === "custom") { u.set("w", String(S.customW)); u.set("h", String(S.customH)); }
    if (S.dpi !== 300) u.set("dpi", String(S.dpi));
    if (!S.straighten) u.set("straighten", "0");
    if (S.paper !== "4x6in") u.set("paper", S.paper);
    if (S.gap !== 2) u.set("gap", String(S.gap));
    if (S.count) u.set("count", String(S.count));
    if (!S.cut) u.set("cut", "0");
    history.replaceState(null, "", `${location.pathname}?${u}${location.hash}`);
  }

  function showRules() {
    const p = preset();
    $("pp-custom").hidden = p.id !== "custom";
    const office = !!p.officeOnly && !p.widthMm;     // nothing to make: the office takes the photo
    $("pp-photo-step").hidden = office;
    $("pp-work").hidden = office || !src;
    if (p.id === "custom") { $("pp-rules").innerHTML = `<p class="small">Any size. No official rules apply.</p>`; return; }
    const c = cite(p.source), rows: string[] = [];
    if (p.officeOnly) rows.push(`<li><strong>A home-made photo can't be used:</strong> ${esc(p.officeOnly)} ${c}</li>`);
    if (p.widthMm) rows.push(`<li>Size: ${p.widthMm} × ${p.heightMm} mm ${c}</li>`);
    if (p.px) rows.push(`<li>Size: exactly ${p.px.w} × ${p.px.h} pixels ${c}</li>`);
    if (p.ratio) rows.push(`<li>Shape: ${p.ratio.w} wide to ${p.ratio.h} high ${c}</li>`);
    if (p.headMm) rows.push(`<li>Chin to top of head: ${p.headMm[0]} to ${p.headMm[1]} mm ${c}</li>`);
    if (p.headPct) rows.push(`<li>Head: ${p.headPct[0]} to ${p.headPct[1]}% of the photo ${c}</li>`);
    if (p.headOther) rows.push(`<li>Head: “${esc(p.headOther)}” ${c}. This tool measures chin to top of hair, so it shows the size but doesn't compare it.</li>`);
    if (p.minPx) rows.push(`<li>At least ${p.minPx.w} × ${p.minPx.h} pixels ${c}</li>`);
    if (p.maxPx) rows.push(`<li>At most ${p.maxPx.w} × ${p.maxPx.h} pixels ${c}</li>`);
    if (p.fileKB) rows.push(`<li>File size: ${p.fileKB.min ? `at least ${p.fileKB.min} KB` : ""}${p.fileKB.min && p.fileKB.max ? ", " : ""}${p.fileKB.max ? `no more than ${p.fileKB.max >= 1000 ? `${p.fileKB.max / 1000} MB` : `${p.fileKB.max} KB`}` : ""} ${c}</li>`);
    if (p.noCrop) rows.push(p.quotes.crop ? `<li>Not cropped: the official page says “${esc(p.quotes.crop)}” ${c}</li>`
      : `<li>No shape given, so the whole photo is kept and only checked.</li>`);
    if (p.background) rows.push(`<li>Background: ${esc(p.background)} ${c}</li>`);
    if (p.note) rows.push(`<li>${esc(p.note)} ${c}</li>`);
    if (p.assumption) rows.push(`<li>${caveat("assumption", esc(p.assumption), { small: true })}</li>`);
    $("pp-rules").innerHTML = `<ul class="small">${rows.join("")}</ul>` +
      `<p class="small muted">Read on ${dateText(p.read)}. Rules change: check the <a href="${esc((references as any).sources.find((s: any) => s.id === p.source).url)}">official page</a> before you use the photo.</p>` +
      (p.verified ? "" : caveat("unverified", "These values haven't yet been checked word for word against a saved copy of the page."));
    $("pp-edit-rule").innerHTML = p.noEdits
      ? `<p class="small">The official page says the photo must be “${esc(p.noEdits)}” ${c}. These changes may make it unusable for this document.</p>` : "";
  }

  // ---- photo in ----
  async function openFile(f: File) {
    origFile = f; opened++;
    $("pp-status").textContent = "Reading the photo…";
    let bmp: ImageBitmap;
    try { bmp = await createImageBitmap(f, { imageOrientation: "from-image" } as ImageBitmapOptions); }
    catch { $("pp-status").textContent = "This file couldn't be opened as a picture."; return; }
    const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    src = document.createElement("canvas");
    src.width = Math.round(bmp.width * k); src.height = Math.round(bmp.height * k);
    src.getContext("2d")!.drawImage(bmp, 0, 0, src.width, src.height);
    (src as any).origW = bmp.width; (src as any).origH = bmp.height;
    bmp.close();
    face = null; mask = null; S.dx = 0; S.dy = 0; S.headMm = null;
    $("pp-dx").value = "0"; $("pp-dy").value = "0";
    $("pp-status").textContent = "Finding the face (the first time, this loads about 30 MB of files from this site)…";
    try {
      const { findFace } = await import("./engine.ts");
      const r = await findFace(base, src);
      faces = r.faces; face = r.face; mask = r.mask;
      if (face && mask) face.crown = crownFromMask(mask, src.width, src.height, face);
    } catch (e) {
      console.error(e);
      $("pp-status").textContent = "The face finder couldn't start in this browser. You can still place the frame by hand.";
    }
    const msg: string[] = [];
    if (!face) msg.push("No face was found. Place the frame by hand.");
    else {
      if (faces > 1) msg.push("More than one face was found; the frame uses the first.");
      if (!face.crown) msg.push("The top of the head couldn't be found (it may be cut off), so the size can't be measured.");
    }
    if (face || msg.length) $("pp-status").textContent = msg.join(" ") || "Face found.";
    rebuildEdited();
    $("pp-work").hidden = false;
    setSizeRange();
    draw();
  }

  function rebuildEdited() {
    if (!src) return;
    if (!S.edits || (!S.bg && !S.tone.brightness && !S.tone.contrast && !S.tone.saturation)) { edited = src; return; }
    const c = document.createElement("canvas");
    c.width = src.width; c.height = src.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(src, 0, 0);
    const img = ctx.getImageData(0, 0, c.width, c.height);
    applyTone(img.data, S.tone);
    if (S.bg && mask) {
      const m = new Float32Array(mask);
      hardenMask(m, 0.3, 0.7);
      softenMask(m, c.width, c.height, Math.max(1, Math.round(Math.max(c.width, c.height) / 1000)));
      replaceBackground(img.data, m, hexToRgb(S.bg));
    }
    ctx.putImageData(img, 0, 0);
    edited = c;
  }

  // ---- placement ----
  function place(): Place | null {
    if (!src) return null;
    const p = preset(), f = frame();
    if (!cropped()) return null;
    const head = S.headMm ?? defaultHead();
    let pl = face ? autoPlace(face, f, head, S.straighten) : null;
    if (!pl) {    // by hand: start with the frame centred, as large as fits
      const pxPerMm = Math.min(src.width / f.w, src.height / f.h) * (defaultHead() / head);
      pl = { cx: src.width / 2, cy: src.height / 2, angle: 0, pxPerMm };
    }
    const c = Math.cos(pl.angle), s = Math.sin(pl.angle), dx = -S.dx * pl.pxPerMm, dy = -S.dy * pl.pxPerMm;
    return { ...pl, cx: pl.cx + dx * c - dy * s, cy: pl.cy + dx * s + dy * c };
  }

  function setSizeRange() {
    const d = defaultHead(), p = preset(), lo = p.headMm ? p.headMm[0] - 4 : d * 0.6, hi = p.headMm ? p.headMm[1] + 4 : Math.min(frame().h * 0.95, d * 1.3);
    const el = $("pp-size");
    el.min = fmt(lo); el.max = fmt(Math.min(hi, frame().h - 1)); el.value = fmt(S.headMm ?? d);
    $("pp-adjust").hidden = !cropped();
  }

  /** The finished photo at `w` × `h` pixels. */
  function render(w: number, h: number, guides = false): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d")!, pl = place(), f = frame();
    ctx.fillStyle = S.edits && S.bg ? S.bg : "#ffffff";
    ctx.fillRect(0, 0, w, h);
    if (!edited || !pl) return c;
    const k = w / (f.w * pl.pxPerMm);
    ctx.save();
    ctx.translate(w / 2, h / 2); ctx.scale(k, k); ctx.rotate(-pl.angle); ctx.translate(-pl.cx, -pl.cy);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(edited, 0, 0);
    if (guides && face?.crown) {
      ctx.strokeStyle = "#00a000"; ctx.lineWidth = 2 / k;
      const span = Math.hypot(face.eyeR.x - face.eyeL.x, face.eyeR.y - face.eyeL.y) * 1.2;
      for (const pt of [face.crown, face.chin]) {
        const ux = Math.cos(pl.angle) * span, uy = Math.sin(pl.angle) * span;
        ctx.beginPath(); ctx.moveTo(pt.x - ux, pt.y - uy); ctx.lineTo(pt.x + ux, pt.y + uy); ctx.stroke();
      }
    }
    ctx.restore();
    return c;
  }

  /** Output pixels: mm at the chosen dpi; an exact pixel size; or for a shape only, the smallest size allowed, else 600
   * pixels wide (this site's choice). */
  const outSize = () => {
    const p = preset(), f = frame();
    if (isMm() || p.id === "custom") return { w: mmToPx(f.w, S.dpi), h: mmToPx(f.h, S.dpi) };
    if (p.px) return { ...p.px };
    const w = Math.max(p.minPx?.w ?? 600, Math.ceil(((p.minPx?.h ?? 0) * f.w) / f.h));
    return { w, h: Math.round((w * f.h) / f.w) };
  };

  function draw() {
    if (!src) return;
    const p = preset(), view = $<HTMLCanvasElement>("pp-view"), meas: string[] = [];
    const cssW = Math.min(320, root.clientWidth - 8), ratio = window.devicePixelRatio || 1;
    if (!cropped()) {
      const k = cssW / edited!.width;
      view.width = Math.round(cssW * ratio); view.height = Math.round(edited!.height * k * ratio);
      view.getContext("2d")!.drawImage(edited!, 0, 0, view.width, view.height);
      const ow = (src as any).origW, oh = (src as any).origH;
      if (p.minPx) meas.push(`Your photo: ${ow} × ${oh} pixels; needed at least ${p.minPx.w} × ${p.minPx.h}: ${ow >= p.minPx.w && oh >= p.minPx.h ? "meets this" : "<strong>too small</strong>"}.`);
      if (p.maxPx && (ow > p.maxPx.w || oh > p.maxPx.h)) meas.push(`<strong>Larger than ${p.maxPx.w} × ${p.maxPx.h} pixels</strong>.`);
    } else {
      const f = frame();
      view.width = Math.round(cssW * ratio); view.height = Math.round((cssW * f.h) / f.w * ratio);
      view.getContext("2d")!.drawImage(render(view.width, view.height, true), 0, 0);
      const pl = place()!, hm = face ? headMmAt(face, pl) : null;
      if (hm !== null) {
        const say = (ok: boolean) => (ok ? "within the range" : "<strong>outside the range</strong>");
        if (isMm()) {
          const r = p.headOther ? undefined : p.headMm;
          meas.push(`Chin to top of head: ${fmt(hm)} mm${r ? ` (official ${r[0]} to ${r[1]} mm): ${say(hm >= r[0] && hm <= r[1])}` : ""}.`);
        } else {
          const pct = (hm / f.h) * 100, r = p.headOther ? undefined : p.headPct;
          meas.push(`Chin to top of head: ${fmt(pct, 0)}% of the photo's height${r ? ` (official ${r[0]} to ${r[1]}%): ${say(pct >= r[0] && pct <= r[1])}` : ""}.`);
        }
      } else meas.push("Head height not measured (top of head or face not found).");
      if (!frameInside(pl, f, src.width, src.height)) meas.push("<strong>The frame goes past the edge of your photo</strong>; that part is filled with the background colour. Use a photo with more space around you, or make the head smaller.");
    }
    $("pp-measure").innerHTML = meas.join(" ");
    const mm = isMm() || p.id === "custom";
    $("pp-out").textContent = !cropped() ? "" : `${outSize().w} × ${outSize().h} pixels${mm ? ` at ${S.dpi} dpi` : ""}.`;
    $("pp-dpi").closest("p")!.hidden = !cropped() || !mm;
    $("pp-sheet-box").hidden = !cropped() || !mm;
    $("pp-png").hidden = !cropped();
    if (($("pp-sheet-box") as HTMLDetailsElement).open) drawSheet();
  }

  // ---- output ----
  const blobOf = (c: HTMLCanvasElement, type: string, q?: number) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("encode"))), type, q));
  function download(b: Blob, name: string) {
    savedStamp = stamp();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  /** JPEG at quality 0.92, lowered step by step (to 0.5 at worst) if over the preset's largest file size, or raised to 1 if under its smallest. */
  async function jpegFor(c: HTMLCanvasElement, p: Preset): Promise<{ blob: Blob; note: string }> {
    let blob = await blobOf(c, "image/jpeg", 0.92);
    const max = p.fileKB?.max ? p.fileKB.max * 1000 : Infinity, min = p.fileKB?.min ? p.fileKB.min * 1024 : 0;   // the stricter reading of KB each way (methods)
    for (let qy = 0.85; blob.size > max && qy >= 0.5; qy -= 0.05) blob = await blobOf(c, "image/jpeg", qy);
    if (blob.size < min) blob = await blobOf(c, "image/jpeg", 1);
    const kb = blob.size / 1000;
    const note = blob.size > max ? `The file is ${fmt(kb, 0)} KB, more than the limit even at the lowest quality tried.`
      : blob.size < min ? `The file is ${fmt(kb, 0)} KB, under the smallest size allowed: use a larger photo.` : `File: ${fmt(kb, 0)} KB.`;
    return { blob, note };
  }
  const name = (ext: string) => `${S.preset}-photo.${ext}`;
  async function saveJpg() {
    const p = preset();
    const c = !cropped() ? (() => {
      if (edited !== src || !origFile) return edited!;
      return null;
    })() : render(outSize().w, outSize().h);
    if (!c && origFile) {      // unchanged and not cropped: re-encode the full-size original
      const bmp = await createImageBitmap(origFile, { imageOrientation: "from-image" } as ImageBitmapOptions);
      const full = document.createElement("canvas");
      full.width = bmp.width; full.height = bmp.height;
      full.getContext("2d")!.drawImage(bmp, 0, 0); bmp.close();
      const r = await jpegFor(full, p);
      download(r.blob, name("jpg")); $("pp-out").textContent = r.note; return;
    }
    const r = await jpegFor(c!, p);
    download(r.blob, name("jpg")); $("pp-out").textContent = `${c!.width} × ${c!.height} pixels. ${r.note}`;
  }

  function sheetCanvas(dpi: number) {
    const paper = PAPERS.find((x) => x.id === S.paper)!, f = frame();
    const sh = layoutSheet(paper, f, S.gap, S.margin, S.count > 0 ? S.count : Infinity);
    const c = document.createElement("canvas");
    c.width = mmToPx(sh.wMm, dpi); c.height = mmToPx(sh.hMm, dpi);
    const ctx = c.getContext("2d")!, px = (mm: number) => (mm / 25.4) * dpi;
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
    const photo = render(Math.round(px(f.w)), Math.round(px(f.h)));
    for (const s of sh.spots) ctx.drawImage(photo, Math.round(px(s.x)), Math.round(px(s.y)), Math.round(px(f.w)), Math.round(px(f.h)));
    if (S.cut && sh.spots.length) {     // thin grey lines along every photo edge, across the whole sheet
      ctx.strokeStyle = "#9a9a9a"; ctx.lineWidth = Math.max(1, px(0.15));
      const xs = new Set<number>(), ys = new Set<number>();
      for (const s of sh.spots) { xs.add(s.x); xs.add(s.x + f.w); ys.add(s.y); ys.add(s.y + f.h); }
      ctx.beginPath();
      for (const x of xs) { ctx.moveTo(px(x), 0); ctx.lineTo(px(x), c.height); }
      for (const y of ys) { ctx.moveTo(0, px(y)); ctx.lineTo(c.width, px(y)); }
      ctx.stroke();
      ctx.fillStyle = "#ffffff";       // keep the lines off the photos themselves
      for (const s of sh.spots) ctx.drawImage(photo, Math.round(px(s.x)), Math.round(px(s.y)), Math.round(px(f.w)), Math.round(px(f.h)));
    }
    return { c, sh, paper };
  }
  function drawSheet() {
    const { c, sh, paper } = sheetCanvas(60), view = $<HTMLCanvasElement>("pp-sheet");
    const cssW = Math.min(320, root.clientWidth - 8), k = cssW / c.width, ratio = window.devicePixelRatio || 1;
    view.width = Math.round(cssW * ratio); view.height = Math.round(c.height * k * ratio);
    view.getContext("2d")!.drawImage(c, 0, 0, view.width, view.height);
    const f = frame();
    $("pp-sheet-info").textContent = sh.spots.length
      ? `${sh.spots.length} photo${sh.spots.length === 1 ? "" : "s"} on ${paper.label} paper (${sh.wMm > sh.hMm ? "landscape" : "portrait"}), each ${f.w} × ${f.h} mm. Print at 100% (actual size), not "fit to page".`
      : `A ${f.w} × ${f.h} mm photo doesn't fit on ${paper.label} paper with these margins.`;
  }
  async function saveSheetJpg() {
    const { c } = sheetCanvas(S.dpi);
    download(await blobOf(c, "image/jpeg", 0.92), `${S.preset}-sheet-${S.paper}.jpg`);
  }
  async function saveSheetPdf() {
    const { c, sh } = sheetCanvas(S.dpi);
    const { PDFDocument } = await import("@cantoo/pdf-lib");
    const doc = await PDFDocument.create();
    const pt = (mm: number) => (mm / 25.4) * 72;
    const page = doc.addPage([pt(sh.wMm), pt(sh.hMm)]);
    const jpg = await doc.embedJpg(new Uint8Array(await (await blobOf(c, "image/jpeg", 0.92)).arrayBuffer()));
    page.drawImage(jpg, { x: 0, y: 0, width: pt(sh.wMm), height: pt(sh.hMm) });
    download(new Blob([await doc.save()], { type: "application/pdf" }), `${S.preset}-sheet-${S.paper}.pdf`);
  }

  // ---- wiring ----
  const presetSel = $<HTMLSelectElement>("pp-preset");
  presetSel.value = S.preset;
  $("pp-w").value = String(S.customW); $("pp-h").value = String(S.customH);
  $<HTMLSelectElement>("pp-dpi").value = String(S.dpi);
  $<HTMLSelectElement>("pp-paper").value = S.paper;
  $("pp-gap").value = String(S.gap); $("pp-count").value = String(S.count);
  ($("pp-cut") as HTMLInputElement).checked = S.cut;
  ($("pp-straight") as HTMLInputElement).checked = S.straighten;
  $("pp-bgs").innerHTML = `<label class="check"><input type="radio" name="pp-bg" value="" checked> Unchanged</label> ` +
    COLOURS.map(([n, h]) => `<label class="check"><input type="radio" name="pp-bg" value="${h}"> <span class="sw" style="background:${h}"></span>${n}</label>`).join(" ") +
    ` <label class="check"><input type="radio" name="pp-bg" value="custom"> Other <input id="pp-bgc" type="color" value="#ffffff"></label>`;

  const changed = (rebuild = false) => { if (rebuild) rebuildEdited(); saveUrl(); draw(); };
  presetSel.addEventListener("change", () => { S.preset = presetSel.value; S.headMm = null; showRules(); setSizeRange(); changed(); });
  for (const [id, key] of [["pp-w", "customW"], ["pp-h", "customH"]] as const) $(id).addEventListener("change", () => {
    const v = +$(id).value; if (v >= 10 && v <= 200) { S[key] = v; S.headMm = null; setSizeRange(); changed(); }
  });
  $("pp-file").addEventListener("change", () => { const f = $("pp-file").files?.[0]; if (f) openFile(f); });
  $("pp-size").addEventListener("input", () => { S.headMm = +$("pp-size").value; draw(); });
  $("pp-dx").addEventListener("input", () => { S.dx = +$("pp-dx").value; draw(); });
  $("pp-dy").addEventListener("input", () => { S.dy = +$("pp-dy").value; draw(); });
  $("pp-straight").addEventListener("change", () => { S.straighten = ($("pp-straight") as HTMLInputElement).checked; changed(); });
  $("pp-edits").addEventListener("change", () => {
    S.edits = ($("pp-edits") as HTMLInputElement).checked;
    $<HTMLFieldSetElement>("pp-edit-set").disabled = !S.edits; changed(true);
  });
  root.querySelectorAll<HTMLInputElement>('input[name="pp-bg"]').forEach((r) => r.addEventListener("change", () => {
    S.bg = r.value === "custom" ? $("pp-bgc").value : r.value || null;
    if (S.bg && !mask) $("pp-status").textContent = "The background can't be changed: the person's outline wasn't found.";
    changed(true);
  }));
  $("pp-bgc").addEventListener("input", () => { if ((root.querySelector('input[name="pp-bg"][value="custom"]') as HTMLInputElement).checked) { S.bg = $("pp-bgc").value; changed(true); } });
  for (const [id, key] of [["pp-b", "brightness"], ["pp-c", "contrast"], ["pp-s", "saturation"]] as const)
    $(id).addEventListener("change", () => { S.tone[key] = +$(id).value; changed(true); });
  $("pp-dpi").addEventListener("change", () => { S.dpi = +$("pp-dpi").value; changed(); });
  $("pp-paper").addEventListener("change", () => { S.paper = $("pp-paper").value; changed(); });
  $("pp-gap").addEventListener("change", () => { const v = +$("pp-gap").value; if (v >= 0 && v <= 20) { S.gap = v; changed(); } });
  $("pp-count").addEventListener("change", () => { const v = Math.floor(+$("pp-count").value); if (v >= 0 && v <= 99) { S.count = v; changed(); } });
  $("pp-cut").addEventListener("change", () => { S.cut = ($("pp-cut") as HTMLInputElement).checked; changed(); });
  $("pp-sheet-box").addEventListener("toggle", () => { if (($("pp-sheet-box") as HTMLDetailsElement).open) drawSheet(); });
  $("pp-jpg").addEventListener("click", () => { saveJpg(); });
  $("pp-png").addEventListener("click", async () => { download(await blobOf(render(outSize().w, outSize().h), "image/png"), name("png")); });
  $("pp-sheet-jpg").addEventListener("click", () => { saveSheetJpg(); });
  $("pp-sheet-pdf").addEventListener("click", () => { saveSheetPdf(); });

  // Drag to move: a drag of the preview moves the photo under the frame by the same distance.
  const view = $<HTMLCanvasElement>("pp-view");
  let drag: { x: number; y: number; dx: number; dy: number } | null = null;
  view.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, dx: S.dx, dy: S.dy }; view.setPointerCapture(e.pointerId); });
  view.addEventListener("pointermove", (e) => {
    if (!drag || !cropped()) return;
    const mmPerCss = frame().w / view.getBoundingClientRect().width;
    S.dx = Math.max(-10, Math.min(10, drag.dx + (e.clientX - drag.x) * mmPerCss));
    S.dy = Math.max(-10, Math.min(10, drag.dy + (e.clientY - drag.y) * mmPerCss));
    $("pp-dx").value = String(S.dx); $("pp-dy").value = String(S.dy);
    draw();
  });
  view.addEventListener("pointerup", () => { drag = null; });
  view.addEventListener("pointercancel", () => { drag = null; });

  // Warn before leaving while a photo is open and something changed since the last download (or since it was opened).
  let opened = 0, savedStamp = "";
  function stamp() { return `${opened}|${JSON.stringify(S)}`; }
  warnIfUnsaved(() => !!src && stamp() !== savedStamp);

  showRules();
}
