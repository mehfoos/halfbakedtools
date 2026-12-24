// The page: choose files, see what each one hides, choose what to keep, download copies without the rest.
import type { Result } from "./clean.ts";
import { outName } from "./names.ts";
import { size } from "./bytes.ts";
import { KINDS, Refused, keyOf, type Found, type Kind, type Rules } from "./types.ts";
import { warnIfUnsaved } from "@site/lib/unsaved.ts";

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {}, ...kids: (Node | string)[]) => {
  const { class: cls, ...rest } = props as { class?: string }, n = Object.assign(document.createElement(tag), rest);
  if (cls) n.className = cls;
  n.append(...kids);
  return n;
};
/** `rules`: this file's own choices, which win over those for all files. `version` goes up with every change of choice. */
type Item = { file: File; card: HTMLElement; state: "waiting" | "done" | "failed"; result?: Result; rules: Rules; version: number; open?: boolean };
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const ZIP_LIMIT = 1.5e9;                                                    // a zip is built in memory, unlike a single video
const kindsOf = Object.entries(KINDS) as [Kind, string][];

/** One line of a list of choices: a detail, what to show beside it, and whether it is kept, removed, or both ("mixed"). */
type Line = { kind: Kind; label: string; shown: string; keep: boolean | "mixed"; fixed: boolean };
/** The details in their groups, each with a tick box: ticked is removed. `change` gets the details ticked or unticked. */
function choices(lines: Line[], change: (of: Line[], keep: boolean) => void): HTMLElement {
  const box = el("div", { class: "choices" });
  const tick = (of: Line[], name: string, text: (Node | string)[], cls = "") => {
    const free = of.filter((l) => !l.fixed), on = el("input", { type: "checkbox", checked: !free.some((l) => l.keep === true) || !free.length, disabled: !free.length });
    on.indeterminate = free.some((l) => l.keep !== free[0].keep || l.keep === "mixed");
    if (on.indeterminate) on.checked = false;
    on.dataset.key = name;
    on.addEventListener("change", () => change(free, !on.checked));
    return el("label", { class: cls }, on, el("span", {}, ...text));
  };
  for (const [k, title] of kindsOf) {
    const of = lines.filter((l) => l.kind === k);
    if (!of.length) continue;
    box.append(el("div", { class: "group" }, tick(of, k, [title], "whole"),
      ...of.map((l) => tick([l], `${k}|${l.label}`, [el("span", { class: "label", textContent: `${l.label}: ` }), l.shown, l.fixed ? el("span", { class: "muted", textContent: " (always removed)" }) : ""]))));
  }
  return box;
}
/** Redraws part of the page without losing the keyboard's place in it. */
function redraw(where: HTMLElement, body: (Node | string)[]) {
  const at = document.activeElement, key = at instanceof HTMLInputElement && where.contains(at) ? at.dataset.key : undefined;
  where.replaceChildren(...body);
  if (key) [...where.querySelectorAll("input")].find((x) => x.dataset.key === key)?.focus({ preventScroll: true });
}

export function start(root: HTMLElement) {
  const items: Item[] = [];
  let forAll: Rules = {}, running = false, saved = true, timer = 0;

  const input = el("input", { type: "file", multiple: true, hidden: true });
  const choose = el("button", { type: "button", class: "primary", textContent: "Choose files" });
  choose.addEventListener("click", () => input.click());
  const drop = el("div", { class: "drop" }, el("p", { class: "big", textContent: "Choose files, or drop them here" }), choose,
    el("p", { class: "small muted", textContent: "Photos, PDFs, Word, Excel, PowerPoint, LibreOffice, video and sound. As many as you like. They stay on your device." }));
  const neutral = el("input", { type: "checkbox" });
  const settings = el("label", { class: "settings" }, neutral, el("span", { textContent: "Give the copies plain names (file-1.jpg, file-2.pdf), as a file's name can say a lot too" }));
  const all = el("button", { type: "button", class: "primary", hidden: true }), clear = el("button", { type: "button", textContent: "Clear the list", hidden: true });
  const status = el("p", { class: "status", role: "status" }), list = el("div", { class: "cards" });
  const together = el("div", { class: "together" }), everyFile = el("details", { class: "card every", hidden: true }, el("summary", { textContent: "Choose what to remove from all files" }), el("p", { class: "small muted", textContent: "Ticked details are removed. Untick any you want to keep in the copies." }), together);
  root.append(drop, settings, el("div", { class: "row" }, all, clear), status, everyFile, list, input);

  const removed = (r: Result) => r.found.some((f) => !f.kept);
  const copies = () => items.map((it, i) => ({ it, i })).filter(({ it }) => it.result && removed(it.result));
  const nameOf = (i: number) => outName(items[i].file.name, i, items.length, neutral.checked);
  const give = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob), a = el("a", { href: url, download: name });
    document.body.append(a); a.click(); a.remove(); saved = true;
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };
  warnIfUnsaved(() => !saved && copies().length > 0);

  const rulesOf = (it: Item): Rules => ({ ...forAll, ...it.rules });
  const keepIn = (it: Item, f: { kind: Kind; label: string }) => { const r = rulesOf(it); return r[keyOf(f)] ?? r[f.kind] ?? false; };
  /** The details of some files, one line for each name. */
  const lines = (of: Item[], shown: (found: { it: Item; f: Found }[]) => string): Line[] => {
    const by = new Map<string, { it: Item; f: Found }[]>();
    for (const it of of) for (const f of it.result?.found ?? []) by.set(keyOf(f), [...(by.get(keyOf(f)) ?? []), { it, f }]);
    return [...by.values()].map((x) => {
      const free = x.filter(({ f }) => !f.fixed), keep = new Set(free.map(({ it, f }) => keepIn(it, f)));
      return { kind: x[0].f.kind, label: x[0].f.label, shown: shown(x), fixed: !free.length, keep: keep.size > 1 ? "mixed" : keep.has(true) };
    });
  };
  /** Marks files whose choices changed, and cleans them again shortly after the last change. */
  const changed = (of: Item[]) => {
    for (const it of of) if (it.state === "done") { it.state = "waiting"; it.version++; draw(it); }
    drawAll(); buttons();
    clearTimeout(timer); timer = window.setTimeout(() => void run(), 400);
  };

  const draw = (it: Item) => {
    const i = items.indexOf(it), r = it.result, head = el("div", { class: "head" }, el("span", { class: "fname", textContent: it.file.name }), el("span", { class: "muted", textContent: ` ${size(it.file.size)}` }));
    if (!r) return it.card.replaceChildren(head, el("p", { class: "muted", textContent: "Waiting…" }));
    const body: Node[] = [head], busy = it.state === "waiting";
    if (!r.found.length) body.push(el("p", { class: "verdict ok", textContent: "None of the hidden details this tool looks for were found, so there is no copy to make." }));
    else {
      const of = lines([it], (x) => [...new Set(x.map(({ f }) => (f.where ? `${f.value} (${f.where})` : f.value)))].join("; ")), kept = of.filter((l) => !l.fixed && l.keep).length;
      const kinds = kindsOf.filter(([k]) => of.some((l) => l.kind === k)).map(([, t]) => t.toLowerCase());
      body.push(el("p", { class: "verdict" }, el("strong", { textContent: plural(of.length, "hidden detail") }), `: ${kinds.join("; ")}.`));
      if (kept === of.length) body.push(el("p", { class: "muted", textContent: "You chose to keep them all, so there is no copy to make." }));
      else {
        if (!busy && r.left.length) body.push(el("p", { class: "left" }, `Still in the copy: ${r.left.map((f) => `${f.label} (${f.value})`).join(", ")}.`));
        if (!busy && r.lost.length) body.push(el("p", { class: "left" }, `Couldn't be kept: ${r.lost.map((f) => `${f.label} (${f.value})`).join(", ")}.`));
        const get = el("button", { type: "button", textContent: "Download clean copy", disabled: busy });
        get.addEventListener("click", () => give(it.result!.blob, nameOf(i)));
        const say = busy ? "Making the copy again…" : r.left.length ? "" : `Checked again after cleaning: ${kept ? `none of the ${of.length - kept} ticked details are left; ${kept} kept.` : "none of these are left."}`;
        body.push(el("div", { class: "row" }, get, el("span", { class: "small muted", textContent: say })));
      }
      const what = el("details", { open: it.open ?? items.length === 1 }, el("summary", { textContent: "What was found, and what to keep" }), el("p", { class: "small muted", textContent: "Ticked details are removed. Untick any you want to keep in the copy." }),
        choices(of, (x, keep) => { for (const l of x) it.rules[keyOf(l)] = keep; changed([it]); }));
      what.addEventListener("toggle", () => { it.open = what.open; });
      body.push(what);
    }
    if (r.notes.length) body.push(el("details", { class: "keep", open: true }, el("summary", { textContent: "Worth knowing" }), el("ul", {}, ...r.notes.map((n) => el("li", { textContent: n })))));
    redraw(it.card, body);
  };
  /** The choices for all files at once, shown when there is more than one file with something to choose. */
  const drawAll = () => {
    const of = items.filter((it) => it.result?.found.length);
    everyFile.hidden = of.length < 2;
    if (everyFile.hidden) return;
    redraw(together, [choices(lines(of, (x) => `in ${plural(new Set(x.map(({ it }) => it)).size, "file")}`), (x, keep) => {
      for (const l of x) { forAll[keyOf(l)] = keep; for (const it of items) delete it.rules[keyOf(l)]; }
      changed(of.filter((it) => it.result!.found.some((f) => x.some((l) => keyOf(l) === keyOf(f)))));
    })]);
  };
  const buttons = () => {
    const c = copies();
    all.hidden = c.length < 2; clear.hidden = !items.length;
    all.textContent = `Download all ${c.length} clean copies (zip)`;
    all.disabled = running || items.some((it) => it.state === "waiting");
  };

  async function run() {
    if (running) return;                                                     // the loop below picks up anything new
    running = true; buttons();
    const { clean } = await import("./background.ts");
    for (let it = items.find((x) => x.state === "waiting"); it; it = items.find((x) => x.state === "waiting")) {
      const version = it.version;
      status.textContent = `Reading ${items.indexOf(it) + 1} of ${items.length}: ${it.file.name}`;
      if (!it.result) it.card.querySelector("p")!.textContent = "Reading…";
      try {
        const r = await clean(it.file, { rules: rulesOf(it) });
        if (version !== it.version) continue;                                // a choice changed meanwhile: do it again
        it.result = r; it.state = "done"; if (removed(r)) saved = false;
        draw(it);
      } catch (e) {
        it.state = "failed"; it.result = undefined; draw(it);
        it.card.querySelector("p")!.replaceWith(el("p", { class: "verdict bad", textContent: e instanceof Refused ? `Not cleaned. ${e.message}` : `Not cleaned. Something went wrong with this file (${(e as Error).message}).` }));
      }
    }
    running = false;
    const done = items.filter((x) => x.state === "done").length, bad = items.length - done;
    status.textContent = items.length ? `${plural(done, "file")} read, ${plural(copies().length, "clean copy", "clean copies")} ready${bad ? `, ${bad} not cleaned` : ""}.` : "";
    drawAll(); buttons();
  }
  const add = (fs: Iterable<File>) => {
    for (const file of fs) { const it: Item = { file, card: el("section", { class: "card" }), state: "waiting", rules: {}, version: 0 }; items.push(it); list.append(it.card); draw(it); }
    void run();
  };
  input.addEventListener("change", () => { if (input.files?.length) add([...input.files]); input.value = ""; });
  drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
  drop.addEventListener("dragleave", () => drop.classList.remove("over"));
  drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); if (e.dataTransfer?.files.length) add([...e.dataTransfer.files]); });
  clear.addEventListener("click", () => { items.length = 0; forAll = {}; list.replaceChildren(); saved = true; status.textContent = ""; drawAll(); buttons(); });
  all.addEventListener("click", async () => {
    const c = copies();
    if (c.reduce((s, { it }) => s + it.result!.blob.size, 0) > ZIP_LIMIT) { status.textContent = "Together these are too large for one zip in a browser. Download them one by one."; return; }
    all.disabled = true; status.textContent = "Making the zip…";
    try { const { zip } = await import("./background.ts"); give(await zip(c.map(({ it, i }) => ({ name: nameOf(i), blob: it.result!.blob }))), "cleaned-files.zip"); status.textContent = "Zip ready."; }
    catch { status.textContent = "The zip couldn't be made. Download the copies one by one."; }
    all.disabled = false;
  });
}
