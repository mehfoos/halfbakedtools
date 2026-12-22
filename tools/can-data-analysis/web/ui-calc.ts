// The Calculated tab: the list of calculated signals, the editor with its live preview (worked out in the worker),
// the signal picker that inserts a reference at the cursor, and saving and loading the list as a .json part file
// (a link to data held in the page; nothing goes over the network). Browser only.
import type { FromWorker, CalcStatus, CalcTestOut } from "./worker.ts";
import type { App } from "./ui-common.ts";
import { $, esc, nf } from "./ui-common.ts";
import type { CalcDef, CalcError } from "./calc.ts";
import { Resolver, nameProblem, serialiseCalcFile, parseCalcFile, CALC_FILE } from "./calc.ts";
import { parseFormula, refsOf, refText, errorText, FUNCS, FormulaError, unescRef, splitRef, openRefAt, columnOf } from "./calc-parse.ts";
import { NA_TEXT, checkFormula } from "./calc-eval.ts";
import { renderPicker, onCatalogue, catalogueOf, timelineOf } from "./ui-signals.ts";
import type { SigEntry } from "./ui-signals.ts";

export interface CalcUi {
  onMessage(m: FromWorker): void;
  shown(): void;
  hidden(): void;
  dataChanged(): void;
  get(): CalcDef[];
  /** Replaces the list (a loaded project). */
  set(defs: CalcDef[]): void;
}

const OPERATORS: [string, string][] = [
  ["+ - * /", "add, subtract, multiply, divide; dividing by 0 gives NA"],
  ["%", "remainder, with the sign of the left side (-7 % 3 = -1); % 0 gives NA"],
  ["^ or **", "power, worked right to left (2^3^2 = 2^9) and before a leading minus (-2^2 = -4)"],
  ["< <= > >= == !=", "comparisons: 1 (true) or 0 (false); they do not chain"],
  ["and && · or || · not", "logic: 0 is false, anything else true; gives 1 or 0. not is worked after comparisons: not a < b is not (a < b)"],
  ["!", "logical not, as tight as a leading minus: !a == b is (!a) == b"],
  ["pi", "3.14159…"],
  ["0x1F · 0b101 · 1e-3", "hexadecimal, binary and exponent numbers"],
];

export function initCalc(app: App, requestCatalogue: () => void, changed: () => void): CalcUi {
  let defs: CalcDef[] = [];
  /** The worker's status of each definition, by place in the list (each checked against its name). */
  let status: CalcStatus[] = [];
  /** Index in `defs` being edited, or -1 for a new one; null when the editor is closed. */
  let editing: number | null = null;
  let visible = false;
  let qid = 0;
  let timer = 0;
  let removed: { def: CalcDef; at: number } | null = null;
  let resolver = new Resolver([], []);
  /** An unclosed "[" before the cursor in the formula: where it starts. */
  let partial: number | null = null;

  const name = $("calcName") as HTMLInputElement;
  const unit = $("calcUnit") as HTMLInputElement;
  const formula = $("calcFormula") as HTMLTextAreaElement;
  const trigger = $("calcTrigger") as HTMLInputElement;
  const search = $("calcSearch") as HTMLInputElement;
  const errBox = $("calcErr") as HTMLPreElement;
  const prev = $("calcPreview");
  const say = (t: string) => { $("calcStatus").textContent = t; };

  const offsets = () => { const o: Record<number, number> = {}; for (const f of app.logs()) o[f.id] = f.offset; return o; };

  function send(): void {
    app.send({ type: "calcDefs", defs: defs.map((d) => ({ ...d })) });
    requestCatalogue();
    changed();
  }

  // ---------------------------------------------------------------- list

  function errLine(e: CalcError, src?: string): string {
    const where = e.where === "trigger" ? "Trigger: " : e.where === "name" ? "Name: " : e.pos !== undefined && src !== undefined ? `Column ${columnOf(src, e.pos)}: ` : "";
    return `<span class="bad">Not worked out.</span> ${esc(where + e.message)}`;
  }

  function renderList(): void {
    const ul = $("calcList");
    if (!defs.length) { ul.innerHTML = `<li class="muted">No calculated signals yet.</li>`; return; }
    ul.innerHTML = defs.map((d, k) => {
      const st = status[k]?.name === d.name.trim() ? status[k] : undefined;
      const line = !st ? `<span class="muted">checked once a log with matching frames is open</span>`
        : st.error ? errLine(st.error, d.formula)
        : `<span class="ok">Ready.</span> Trigger ${esc(st.trigger)}${st.inputs.length ? `; inputs ${esc(st.inputs.join(", "))}` : ""}`;
      return `<li${editing === k ? ` class="editing"` : ""}><span><span class="cname">${esc(d.name)}</span>${d.unit ? ` <span class="muted">[${esc(d.unit)}]</span>` : ""}${d.trigger.trim() ? ` <span class="muted">· trigger ${esc(d.trigger)}</span>` : ""}</span>`
        + `<span class="cbtns"><button type="button" data-edit="${k}" aria-label="Edit ${esc(d.name)}">Edit</button><button type="button" data-del="${k}" aria-label="Remove ${esc(d.name)}">Remove</button></span>`
        + `<span class="cform">${esc(d.formula)}</span><span class="cstat">${line}</span></li>`;
    }).join("");
    ul.querySelectorAll<HTMLButtonElement>("button[data-edit]").forEach((b) => b.addEventListener("click", () => open(Number(b.dataset.edit))));
    ul.querySelectorAll<HTMLButtonElement>("button[data-del]").forEach((b) => b.addEventListener("click", () => {
      const k = Number(b.dataset.del);
      const d = defs[k];
      const users = defs.filter((x) => x !== d && refsOf(safeParse(x.formula) ?? { k: "num", v: 0, pos: 0, end: 0 }).some((r) => unescRef(r.text).trim() === d.name.trim()));
      defs.splice(k, 1);
      removed = { def: d, at: k };
      if (editing === k) close(); else if (editing !== null && editing > k) editing--;
      send();
      renderList();
      $("calcStatus").innerHTML = `Removed ${esc(d.name)}.${users.length ? ` ${esc(users.map((u) => u.name).join(", "))} used it and now cannot be worked out.` : ""} <button type="button" id="calcUndo">Undo</button>`;
      $("calcUndo").addEventListener("click", () => {
        if (!removed) return;
        defs.splice(Math.min(removed.at, defs.length), 0, removed.def);
        say(`${removed.def.name} is back.`);
        removed = null;
        send();
        renderList();
      });
    }));
  }

  const safeParse = (s: string) => { try { return parseFormula(s); } catch { return null; } };

  // ---------------------------------------------------------------- editor

  function current(): CalcDef { return { name: name.value.trim(), unit: unit.value.trim(), formula: formula.value, trigger: trigger.value.trim() }; }

  function open(k: number | null): void {
    editing = k === null ? -1 : k;
    const d = k === null ? { name: "", unit: "", formula: "", trigger: "" } : defs[k];
    name.value = d.name; unit.value = d.unit; formula.value = d.formula; trigger.value = d.trigger;
    $("calcFormH").textContent = k === null ? "New calculated signal" : `Edit ${d.name}`;
    $("calcOk").textContent = k === null ? "Add" : "Save changes";
    $("calcEditor").hidden = false;
    errBox.hidden = true;
    prev.innerHTML = "";
    renderList();
    renderPick();
    check();
    (k === null ? name : formula).focus();
  }
  function close(): void {
    editing = null;
    $("calcEditor").hidden = true;
    renderList();
  }

  function showError(text: string | null): void {
    errBox.hidden = !text;
    errBox.textContent = text ?? "";
  }

  /** Checks the name and the formula here at once; the worker then works it out for the preview. */
  function check(): void {
    clearTimeout(timer);
    const d = current();
    fillTriggers();
    if (!d.formula.trim()) { showError(null); prev.innerHTML = `<p class="muted">Type a formula to see its first values here.</p>`; return; }
    try { checkFormula(d.formula); } catch (e) {
      showError(e instanceof FormulaError ? errorText(d.formula, e) : `Formula: this formula could not be checked: ${(e as Error)?.message ?? String(e)}`);
      prev.innerHTML = "";
      return;
    }
    const others = defs.filter((_, k) => k !== editing).map((x) => x.name.trim());
    const np = d.name ? nameProblem(d.name, others) : null;
    showError(np ? `Name: ${np}` : null);
    prev.innerHTML = `<p class="muted">Working out…</p>`;
    timer = window.setTimeout(() => {
      app.send({ type: "calcTest", qid: ++qid, def: { ...d, name: d.name || "(new)" }, replaces: editing !== null && editing >= 0 ? defs[editing].name : null, offsets: offsets() });
    }, 300);
  }

  function fillTriggers(): void {
    const ast = safeParse(formula.value);
    const refs = ast ? refsOf(ast) : [];
    $("calcTrigList").innerHTML = refs.map((r) => `<option value="${esc(`[${r.text}]`)}"></option>`).join("");
    trigger.placeholder = refs.length ? `[${refs[0].text}] (the first signal in the formula)` : "the first signal in the formula";
  }

  const num = (v: number) => v.toLocaleString("en-GB", { maximumSignificantDigits: 10 });
  const sec = (t: number) => (t / 1e9).toLocaleString("en-GB", { minimumFractionDigits: 6, maximumFractionDigits: 6 });

  function renderPreview(o: CalcTestOut): void {
    if (o.error) {
      const d = current();
      if (o.error.where === "formula" && o.error.pos !== undefined) showError(errorText(d.formula, { pos: o.error.pos, end: o.error.end ?? o.error.pos + 1, message: o.error.message }));
      else showError(`${o.error.where === "trigger" ? "Trigger" : o.error.where === "name" ? "Name" : "Formula"}: ${o.error.message}`);
      prev.innerHTML = "";
      return;
    }
    const u = current().unit;
    const parts: string[] = [];
    parts.push(`<p>Trigger: ${esc(o.trigger)}.${o.inputs.length ? ` Inputs: ${o.inputs.map(esc).join("; ")}.` : ""}</p>`);
    if (o.note) parts.push(`<p class="bad">${esc(o.note)}</p>`);
    const naTotal = o.na.reduce((a, [, k]) => a + k, 0);
    parts.push(`<p><strong>${nf(o.n)}</strong> sample${o.n === 1 ? "" : "s"}: ${nf(o.n - naTotal)} with a value, ${nf(naTotal)} NA${o.min !== null ? `; values from ${num(o.min)} to ${num(o.max!)}${u ? ` ${esc(u)}` : ""}` : ""}. Worked out in ${nf(o.ms)} ms.</p>`);
    if (o.na.length) parts.push(`<ul>${o.na.map(([r, k]) => `<li>${nf(k)} NA: ${esc(NA_TEXT[r] ?? `reason ${r}`)}</li>`).join("")}</ul>${o.inputs.some((x) => x.startsWith("calculated signal")) ? `<p class="muted">An NA from a calculated signal this one uses keeps its own reason.</p>` : ""}`);
    if (o.first.length) {
      const row = (t: number, v: number, r: number) => `<tr><td class="num">${sec(t)}</td><td class="num">${r ? "NA" : num(v)}</td><td class="muted">${r ? esc(shortReason(r)) : ""}</td></tr>`;
      parts.push(`<div class="tablewrap"><table class="data small"><caption class="muted">The first samples</caption><thead><tr><th class="num">time [s]</th><th class="num">value${u ? ` [${esc(u)}]` : ""}</th><th>why NA</th></tr></thead><tbody>${o.first.map(([t, v, r]) => row(t, v, r)).join("")}`
        + (o.firstKnown.length && !o.first.some(([, , r]) => !r) ? `<tr><td colspan="3" class="muted">… the first with a value:</td></tr>${o.firstKnown.map(([t, v]) => row(t, v, 0)).join("")}` : "")
        + `</tbody></table></div>`);
    }
    prev.innerHTML = parts.join("");
  }

  function shortReason(r: number): string {
    const t = NA_TEXT[r] ?? "";
    const cut = t.indexOf(":");
    return cut > 0 && cut < 30 ? t : t.split(/[(:]/)[0].trim();
  }

  function save(): void {
    const d = current();
    const others = defs.filter((_, k) => k !== editing).map((x) => x.name.trim());
    const np = nameProblem(d.name, others);
    if (np) { showError(`Name: ${np}`); name.focus(); return; }
    try { checkFormula(d.formula); } catch (e) {
      showError(e instanceof FormulaError ? errorText(d.formula, e) : `Formula: this formula could not be checked: ${(e as Error)?.message ?? String(e)}`);
      formula.focus();
      return;
    }
    const isNew = editing === null || editing < 0;
    const old = isNew ? null : defs[editing!];
    if (isNew) defs.push(d); else defs[editing!] = d;
    close();
    send();
    say(isNew ? `Added ${d.name}. It is in the signal lists of Plots and Convert, under "Calculated".`
      : `Saved ${d.name}.${old && old.name !== d.name ? ` It was called ${old.name}: plots and formulas that used that name need the new one.` : ""}`);
  }

  // ---------------------------------------------------------------- picker and autocomplete

  function renderPick(): void {
    const editingName = editing !== null && editing >= 0 ? defs[editing].name : null;
    // A calculated signal cannot use itself: its own entry is shown but cannot be picked.
    $("calcPickNote").textContent = renderPicker($("calcPickList"), search.value, insert, () => false,
      (e) => editingName !== null && e.msg.file === CALC_FILE && e.sig.name === editingName);
  }

  function refFor(e: SigEntry): string {
    return e.msg.file === CALC_FILE ? refText(e.sig.name) : `[${resolver.shortest(e.msg, e.sig.name)}]`;
  }

  function insert(e: SigEntry): void {
    const text = refFor(e);
    const v = formula.value;
    let a = formula.selectionStart ?? v.length, b = formula.selectionEnd ?? a;
    if (partial !== null && partial <= a && a === b) a = partial;
    formula.value = v.slice(0, a) + text + v.slice(b);
    const at = a + text.length;
    formula.focus();
    formula.setSelectionRange(at, at);
    partial = null;
    check();
  }

  function insertText(text: string): void {
    const v = formula.value;
    const a = formula.selectionStart ?? v.length, b = formula.selectionEnd ?? a;
    formula.value = v.slice(0, a) + text + v.slice(b);
    formula.focus();
    formula.setSelectionRange(a + text.length, a + text.length);
    check();
  }

  /** Looks for an unclosed "[" before the cursor: its text becomes the picker's search. */
  function findPartial(): void {
    const c = formula.selectionStart ?? 0;
    const i = openRefAt(formula.value, c);
    if (i !== null) {
      partial = i;
      const q = splitRef(formula.value.slice(i + 1, c)).body.replace(/\./g, " ");
      if (search.value !== q) { search.value = q; renderPick(); }
    } else partial = null;
  }

  // ---------------------------------------------------------------- functions list

  $("calcFuncList").innerHTML = `<table class="data small"><tbody>`
    + OPERATORS.map(([o, t]) => `<tr><td>${esc(o)}</td><td>${esc(t)}</td></tr>`).join("")
    + Object.entries(FUNCS).map(([n, f]) => `<tr><td><button type="button" class="ins" data-fn="${n}" aria-label="Insert ${n}( into the formula">${esc(`${n}(${f.args})`)}</button></td><td>${esc(f.text)}</td></tr>`).join("")
    + `</tbody></table><p class="muted">An NA input gives NA, except where the result cannot depend on it (as in <code>0 and NA</code>). Bit operations take whole numbers from 0 to 2^53 − 1. deriv, integral, movavg and delay see their input only at this signal's own samples, the trigger's times.</p>`;
  $("calcFuncList").querySelectorAll<HTMLButtonElement>("button[data-fn]").forEach((b) => b.addEventListener("click", () => insertText(`${b.dataset.fn}(`)));

  // ---------------------------------------------------------------- events

  $("calcNew").addEventListener("click", () => open(null));
  $("calcCancel").addEventListener("click", close);
  $("calcOk").addEventListener("click", save);
  for (const el of [name, unit, trigger]) {
    el.addEventListener("input", check);
    el.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); save(); } });
  }
  formula.addEventListener("input", () => { findPartial(); check(); });
  formula.addEventListener("click", findPartial);
  formula.addEventListener("keyup", (ev) => { if (ev.key.startsWith("Arrow") || ev.key === "Home" || ev.key === "End") findPartial(); });
  formula.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowDown" && partial !== null) {
      const first = $("calcPickList").querySelector<HTMLButtonElement>("button.sigitem:not([disabled])");
      if (first) { ev.preventDefault(); first.focus(); }
    } else if (ev.key === "Enter" && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); save(); }
  });
  // Up and down move within the list (ui-signals.ts); up from its first button, or Escape, goes back to the formula.
  $("calcPickList").addEventListener("keydown", (ev) => {
    const items = [...$("calcPickList").querySelectorAll<HTMLButtonElement>("button.ghead, button.sigitem:not([disabled])")];
    const k = items.indexOf(document.activeElement as HTMLButtonElement);
    if (k < 0) return;
    if ((ev.key === "ArrowUp" && k === 0) || ev.key === "Escape") { ev.preventDefault(); formula.focus(); }
  });
  search.addEventListener("input", renderPick);
  onCatalogue(() => {
    const cat = catalogueOf();
    resolver = new Resolver(cat.messages, defs.map((d) => d.name.trim()), timelineOf().files);
    if (editing !== null) renderPick();
  });

  $("calcSave").addEventListener("click", () => {
    if (!defs.length) { say("There are no calculated signals to save."); return; }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([serialiseCalcFile(defs, new Date().toISOString())], { type: "application/json" }));
    a.download = "calculated-signals.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    say(`Saved ${nf(defs.length)} calculated signal${defs.length === 1 ? "" : "s"} as ${a.download}.`);
  });
  $("calcLoad").addEventListener("change", async (ev) => {
    const inp = ev.target as HTMLInputElement;
    const file = inp.files?.[0];
    inp.value = "";
    if (!file) return;
    let text: string;
    try { text = await file.text(); } catch (e) { say(`${file.name} could not be read: ${(e as Error).message}`); return; }
    const r = parseCalcFile(text);
    if (!r.defs) { say(`${file.name}: ${r.errors.join(" ")}`); return; }
    // A loaded signal replaces one already in the list with the same name; two with one name in the file are both
    // added (the second is listed with its error, as the load reports).
    let replaced = 0;
    const had = defs.length;
    const taken = new Set<number>();
    for (const d of r.defs) {
      const k = defs.findIndex((x, j) => j < had && !taken.has(j) && x.name.trim() === d.name.trim());
      if (k >= 0) { defs[k] = d; taken.add(k); replaced++; } else defs.push(d);
    }
    close();
    send();
    say(`Loaded ${nf(r.defs.length)} calculated signal${r.defs.length === 1 ? "" : "s"} from ${file.name}${replaced ? ` (${nf(replaced)} replaced one with the same name)` : ""}.${r.errors.length ? ` ${r.errors.join(" ")}` : ""}`);
  });

  renderList();

  return {
    onMessage(m) {
      if (m.type === "catalogue") {
        status = m.calc;
        renderList();
        return;
      }
      if (m.type === "calcTest" && m.qid === qid && editing !== null) renderPreview(m.out);
    },
    shown() { visible = true; requestCatalogue(); if (editing !== null) check(); },
    hidden() { visible = false; },
    dataChanged() { if (visible) { requestCatalogue(); if (editing !== null) check(); } },
    get: () => defs.map((d) => ({ ...d })),
    set(list) {
      defs = list.map((d) => ({ ...d }));
      close();
      send();
    },
  };
}
