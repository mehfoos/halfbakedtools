// Browser code for the exercise planner: reads the form, keeps settings in the page address, runs the
// planner (pure code in planner.ts) and draws the results. Nothing leaves the browser.
import { AEROBIC, AEROBIC_LABEL, EQUIPMENT, EXERCISES, MUSCLES, PRESETS, assumedMuscles, isAssumed, isSupported, type Equipment, type Exercise, type Muscle, type Target } from "./catalogue.ts";
import { caveat } from "@site/lib/caveats.ts";
import { canDo, howToFor, intensity, nameFor, ordered, studiedVersion, suggest, type Suggestion } from "./planner.ts";
import { chartSvg, fmt, type Axis } from "./chart.ts";
import { ANIMATIONS, animationFor } from "./animations.ts";
import { mountAnimations } from "./player.ts";
import { BOX } from "./figure.ts";
import { DRAWN, levelsFor, muscleMapSvg, swatch, type View } from "./musclemap.ts";
import { METHODS_URL, exportDocument, exportFileName, framesSvg } from "./export.ts";
import { entryHtml, referencesFor, type ReferenceFile } from "@site/lib/references.ts";
import references from "../references.json";

type State = { targets: Target[]; equipment: Equipment[]; bodyweight: boolean; max: number; count: number; overlap: number; depth: number; excluded: string[] };

const GROUPS: { id: string; label: string; targets: Target[] }[] = [
  { id: "whole", label: "Whole body", targets: [...MUSCLES.map((m) => m.id), AEROBIC] },
  // The WHO asks for muscle-strengthening that involves "all major muscle groups" (legs, back, abdomen, chest, shoulders
  // and arms). Every muscle group here belongs to one of those six, so this is all of them; the grouping is the planner's reading.
  { id: "who", label: "Major muscle groups (WHO)", targets: MUSCLES.map((m) => m.id) },
  { id: "upper", label: "Upper body", targets: ["chest", "frontDelts", "sideDelts", "rearDelts", "triceps", "biceps", "lats", "upperBack"] },
  { id: "lower", label: "Lower body", targets: ["glutes", "quads", "hamstrings", "calves"] },
  { id: "core", label: "Core", targets: ["abs", "lowerBack"] },
  { id: "aerobic", label: AEROBIC_LABEL, targets: [AEROBIC] },
];
// No targets or equipment are chosen at first (owner's decision, 19 Nov 2026). Bodyweight exercises are a separate
// option that is on by default, because the equipment presets (full gym, machines only...) are about what to add to
// them, not whether bodyweight exercises are allowed (owner approved, 19 Nov 2026).
const DEFAULTS: State = {
  targets: [], equipment: [], bodyweight: true, max: 7, count: 2, overlap: 0.5, depth: 1, excluded: [],
};
const DEPTHS = [0.5, 1, 2, 3];
const OVERLAPS = [{ v: 0, label: "All different" }, { v: 0.5, label: "Some shared" }, { v: 1, label: "Any" }];
const MUSCLE_LABEL = Object.fromEntries(MUSCLES.map((m) => [m.id, m.label])) as Record<Muscle, string>;
const label = (t: Target) => (t === AEROBIC ? AEROBIC_LABEL : MUSCLE_LABEL[t]);
const METHODS = `${import.meta.env.BASE_URL}tools/exercise-planner/methods/`;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const list = (xs: string[]) => xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

function readUrl(): State {
  const q = new URLSearchParams(location.search);
  const ids = <T extends string>(key: string, valid: readonly string[], fallback: T[]) => {
    if (!q.has(key)) return fallback;
    return (q.get(key) ?? "").split(",").filter((x) => valid.includes(x)) as T[];
  };
  const num = (key: string, lo: number, hi: number, d: number) => {
    const v = Number(q.get(key));
    return q.has(key) && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
  };
  return {
    // "shoulders" was one group until 20 Nov 2026; old links choose all three parts.
    targets: [...new Set(ids("t", [...MUSCLES.map((m) => m.id), AEROBIC, "shoulders"], DEFAULTS.targets)
      .flatMap((t) => (t === ("shoulders" as Target) ? (["frontDelts", "sideDelts", "rearDelts"] as Target[]) : [t])))],
    equipment: ids("e", EQUIPMENT.filter((e) => e.id !== "body").map((e) => e.id), DEFAULTS.equipment),
    bodyweight: q.get("bw") !== "0",
    max: num("max", 1, 10, DEFAULTS.max), count: num("n", 1, 6, DEFAULTS.count),
    overlap: num("overlap", 0, 1, DEFAULTS.overlap),
    depth: DEPTHS.includes(Number(q.get("depth"))) ? Number(q.get("depth")) : DEFAULTS.depth, // only the offered values
    excluded: ids("x", EXERCISES.map((e) => e.id), []),
  };
}

function writeUrl(s: State) {
  const q = new URLSearchParams();
  const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x));
  if (!same(s.targets, DEFAULTS.targets)) q.set("t", s.targets.join(","));
  if (!same(s.equipment, DEFAULTS.equipment)) q.set("e", s.equipment.join(","));
  if (!s.bodyweight) q.set("bw", "0");
  if (s.max !== DEFAULTS.max) q.set("max", String(s.max));
  if (s.count !== DEFAULTS.count) q.set("n", String(s.count));
  if (s.overlap !== DEFAULTS.overlap) q.set("overlap", String(s.overlap));
  if (s.depth !== DEFAULTS.depth) q.set("depth", String(s.depth));
  if (s.excluded.length) q.set("x", s.excluded.join(","));
  const qs = q.toString();
  history.replaceState(null, "", qs ? `?${qs.replace(/%2C/g, ",")}` : location.pathname);
}

export function start(root: HTMLElement) {
  const $ = <T extends HTMLElement>(id: string) => root.querySelector<T>(`#${id}`)!;
  let state = readUrl();
  // While a plan is being exported: links to the methods page become full web addresses, and animations become
  // pre-drawn frames played by CSS (the exported file has no scripts).
  let M = METHODS, offline = false, playId = 0;
  let shown: Suggestion[] = [];

  // --- Targets ---
  $("groupButtons").innerHTML = GROUPS.map((g) => `<button type="button" class="small" data-group="${g.id}">${esc(g.label)}</button>`).join(" ")
    + ` <button type="button" class="small link" data-group="clear">Clear</button>`;
  $("targetBoxes").innerHTML = [...MUSCLES.map((m) => ({ id: m.id as Target, label: m.label, detail: m.detail })), { id: AEROBIC as Target, label: AEROBIC_LABEL, detail: "aerobic fitness" }]
    .map((t) => `<label class="check"><input type="checkbox" name="target" value="${t.id}"/> <span>${esc(t.label)} <span class="muted small">${esc(t.detail)}</span></span></label>`).join("");

  // --- Equipment ---
  $("presetButtons").innerHTML = PRESETS.map((p) => `<button type="button" class="small" data-preset="${p.id}">${esc(p.label)}</button>`).join(" ");
  const GROUP_NAMES: Record<string, string> = { none: "Space and steps", home: "Home kit", free: "Free weights", machines: "Machines", cardio: "Cardio machines and pool" };
  $("equipmentBoxes").innerHTML = Object.entries(GROUP_NAMES).map(([g, name]) =>
    `<fieldset class="equip-group"><legend>${name}</legend>${EQUIPMENT.filter((e) => e.group === g && e.id !== "body")
      .map((e) => `<label class="check"><input type="checkbox" name="equipment" value="${e.id}"/> <span>${esc(e.label)}</span></label>`).join("")}</fieldset>`).join("");

  // --- Options ---
  $("overlapSeg").innerHTML = OVERLAPS.map((o) => `<label><input type="radio" name="overlap" value="${o.v}"/><span>${o.label}</span></label>`).join("");
  $("exerciseList").innerHTML = EXERCISES.map((e) => `<label class="check"><input type="checkbox" name="include" value="${e.id}"/> <span>${esc(e.name)}</span> <span class="muted small" data-avail="${e.id}"></span></label>`).join("");

  const inputs = (name: string) => [...root.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)];
  const paint = () => {
    for (const i of inputs("target")) i.checked = state.targets.includes(i.value as Target);
    for (const i of inputs("equipment")) i.checked = state.equipment.includes(i.value as Equipment);
    $<HTMLInputElement>("bodyweight").checked = state.bodyweight;
    for (const i of inputs("overlap")) i.checked = Number(i.value) === state.overlap;
    for (const i of inputs("include")) i.checked = !state.excluded.includes(i.value);
    $<HTMLInputElement>("maxEx").value = String(state.max);
    $<HTMLInputElement>("count").value = String(state.count);
    $<HTMLSelectElement>("depth").value = String(state.depth);
  };
  const readForm = () => {
    state = {
      targets: inputs("target").filter((i) => i.checked).map((i) => i.value as Target),
      equipment: inputs("equipment").filter((i) => i.checked).map((i) => i.value as Equipment),
      bodyweight: $<HTMLInputElement>("bodyweight").checked,
      max: Math.min(10, Math.max(1, Math.round(Number($<HTMLInputElement>("maxEx").value) || DEFAULTS.max))),
      count: Math.min(6, Math.max(1, Math.round(Number($<HTMLInputElement>("count").value) || DEFAULTS.count))),
      overlap: Number(inputs("overlap").find((i) => i.checked)?.value ?? DEFAULTS.overlap),
      depth: Number($<HTMLSelectElement>("depth").value) || DEFAULTS.depth,
      excluded: inputs("include").filter((i) => !i.checked).map((i) => i.value),
    };
  };
  const update = () => { writeUrl(state); render(); };

  root.addEventListener("click", (ev) => {
    const a = (ev.target as HTMLElement).closest<HTMLAnchorElement>("a[href^='#option-']");
    if (a) { const d = root.querySelector<HTMLDetailsElement>(`details${a.getAttribute("href")}`); if (d) d.open = true; return; }
    const b = (ev.target as HTMLElement).closest("button");
    if (!b) return;
    if (b.dataset.group) state.targets = b.dataset.group === "clear" ? [] : [...GROUPS.find((g) => g.id === b.dataset.group)!.targets];
    else if (b.dataset.preset) {
      const p = PRESETS.find((x) => x.id === b.dataset.preset)!;
      state.equipment = p.equipment.filter((e) => e !== "body");
      if (p.equipment.includes("body")) state.bodyweight = true; // "No equipment" means bodyweight exercises
    }
    else if (b.dataset.export) { exportPlan(Number(b.dataset.export)); b.closest("details")?.removeAttribute("open"); return; }
    else if (b.dataset.showHow) { for (const d of root.querySelectorAll<HTMLDetailsElement>("details.show-how")) d.open = b.dataset.showHow === "open"; return; }
    else if (b.id === "includeAll") state.excluded = [];
    else if (b.id === "reset") state = { ...DEFAULTS, targets: [...DEFAULTS.targets], equipment: [...DEFAULTS.equipment], excluded: [] };
    else return;
    paint(); update();
  });
  root.addEventListener("change", () => { readForm(); update(); });

  const haveSet = () => new Set<Equipment>([...state.equipment, ...(state.bodyweight ? ["body" as Equipment] : [])]);

  function render() {
    const have = haveSet();
    // Show which preset and which target group is active (D9).
    const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x));
    for (const b of root.querySelectorAll<HTMLButtonElement>("button[data-group]")) {
      const g = GROUPS.find((x) => x.id === b.dataset.group);
      b.setAttribute("aria-pressed", String(!!g && sameSet(state.targets, g.targets)));
    }
    for (const b of root.querySelectorAll<HTMLButtonElement>("button[data-preset]")) {
      const p = PRESETS.find((x) => x.id === b.dataset.preset)!;
      const on = sameSet(state.equipment, p.equipment.filter((e) => e !== "body")) && (p.id !== "body" || !state.equipment.length) && (!p.equipment.includes("body") || state.bodyweight);
      b.setAttribute("aria-pressed", String(on && (state.equipment.length > 0 || p.id === "body")));
    }
    for (const el of root.querySelectorAll<HTMLElement>("[data-avail]")) {
      const ex = EXERCISES.find((e) => e.id === el.dataset.avail)!;
      el.textContent = canDo(ex, have) ? "" : "(needs equipment you haven't ticked)";
    }
    $("targetNote").textContent = state.targets.length ? `${state.targets.length} chosen` : "none chosen";
    const own = state.equipment, bodyless = (p: { equipment: Equipment[] }) => p.equipment.filter((e) => e !== "body");
    const presetMatch = own.length ? PRESETS.find((p) => p.id !== "body" && bodyless(p).length === own.length && bodyless(p).every((e) => own.includes(e))) : undefined;
    const bits = [presetMatch ? presetMatch.label : own.length ? `${own.length} item${own.length > 1 ? "s" : ""}` : "", state.bodyweight ? "bodyweight exercises" : ""].filter(Boolean);
    $("equipNote").textContent = bits.length ? bits.join(" + ") : "none chosen";
    $("optionsNote").textContent = `up to ${state.max} exercises, ${state.count} suggestion${state.count > 1 ? "s" : ""}${state.excluded.length ? `, ${state.excluded.length} exercise${state.excluded.length > 1 ? "s" : ""} left out` : ""}`;
    $("depthCustom").hidden = state.depth === 1;

    const out = $("results");
    const summary = $("resultSummary");
    summary.textContent = "";
    $("showHowAll").hidden = true;
    if (!state.targets.length) { out.innerHTML = `<p class="notice info">Choose at least one muscle group, or heart and lungs, to get suggestions.</p>`; return; }
    if (!have.size) { out.innerHTML = `<p class="notice info">Choose the equipment you have (step 2), or tick <strong>Include bodyweight exercises</strong>.</p>`; return; }
    const r = suggest({ targets: state.targets, equipment: [...have], excluded: state.excluded, maxExercises: state.max, count: state.count, depth: state.depth, overlap: state.overlap });
    if (!r.suggestions.length) {
      summary.textContent = "No exercises found for these choices.";
      out.innerHTML = `<p class="notice bad">None of the ${r.available} exercises possible with your choices trains ${r.unreachable.length ? esc(list(r.unreachable.map(label))) : "what you chose"}. Tick more equipment${state.bodyweight ? "" : ", include bodyweight exercises"} or put back any exercises you left out.</p>`;
      return;
    }
    const notes: string[] = [];
    if (r.relaxed) notes.push(`There weren't enough lists that differ as much as you asked, so later suggestions share up to ${Math.round(r.sharedMax * 100)}% of their exercises with an earlier one.`);
    const inAll = r.suggestions.length > 1 ? r.suggestions[0].exercises.filter((e) => r.suggestions.every((s) => s.exercises.includes(e))) : [];
    if (inAll.length) notes.push(`In every suggestion: ${esc(list(inAll.map((e) => nameFor(e, have))))}.`);
    const unreached = r.unreachable.filter((t) => r.suggestions.every((s) => s.missing.includes(t)));
    if (unreached.length) notes.push(`Nothing you have available trains ${esc(list(unreached.map(label)))}.`);
    if (r.truncated) notes.push(`To keep things quick, the search was limited to the exercises that do most for your targets, so a better list may exist.`);
    if (r.suggestions.length < state.count) notes.push(`Only ${r.suggestions.length} different suggestion${r.suggestions.length > 1 ? "s" : ""} could be found with these settings.`);
    shown = r.suggestions;
    const best = r.suggestions[0];
    summary.textContent = `${r.suggestions.length} suggestion${r.suggestions.length > 1 ? "s" : ""}; the first covers ${state.targets.length - best.missing.length} of ${state.targets.length} target${state.targets.length > 1 ? "s" : ""}.`;
    // A comparison table first, then the first option open and the rest collapsed (D1).
    const table = r.suggestions.length > 1
      ? `<table class="compare small sans"><caption class="sr-only">The suggestions compared</caption><thead><tr><th scope="col">Option</th><th scope="col">Exercises</th><th scope="col">Targets covered</th><th scope="col">Not covered</th></tr></thead><tbody>${
        r.suggestions.map((s, i) => `<tr><th scope="row"><a href="#option-${i + 1}">Option ${i + 1}</a></th><td>${s.exercises.length}</td><td>${state.targets.length - s.missing.length} of ${state.targets.length}</td><td>${s.missing.length ? esc(list(s.missing.map(label))) : "none"}</td></tr>`).join("")}</tbody></table>` : "";
    out.innerHTML = notes.map((n) => `<p class="notice info small">${n}</p>`).join("") + table
      + r.suggestions.map((s, i) => i === 0 ? card(s, i) : `<details class="option-fold" id="option-${i + 1}"><summary>Option ${i + 1}: ${s.exercises.length} exercise${s.exercises.length > 1 ? "s" : ""}, covers ${state.targets.length - s.missing.length} of ${state.targets.length}</summary>${card(s, i, true)}</details>`).join("");
    $("showHowAll").hidden = !out.querySelector("details.show-how");
    mountAnimations(out);
  }

  function card(s: Suggestion, i: number, folded = false) {
    const targets = state.targets, have = haveSet();
    const covered = targets.length - s.missing.length;
    const muscleTargets = targets.filter((t): t is Muscle => t !== AEROBIC);
    const head = `<h3${folded ? " hidden" : ` id="option-${i + 1}"`}>Option ${i + 1}: ${s.exercises.length} exercise${s.exercises.length > 1 ? "s" : ""}, covers ${covered} of ${targets.length} target${targets.length > 1 ? "s" : ""}</h3>`
      + (offline ? "" : `<details class="more-menu"><summary>More<span class="sr-only"> for option ${i + 1}</span></summary><div class="more-body">`
        + `<button type="button" class="small" data-export="${i}">Export plan as HTML</button>`
        + `<p class="small muted sans">Saves option ${i + 1} as one file that opens without internet, with the animations, muscle maps, charts and sources.</p></div></details>`);
    const missing = s.missing.length
      ? `<p class="notice small">Not covered: ${esc(list(s.missing.map(label)))}. Allow more exercises, tick more equipment, or choose fewer targets.</p>` : "";
    const sorted = ordered(s.exercises);
    const strength = sorted.filter((e) => e.kind === "strength"), other = sorted.filter((e) => e.kind !== "strength");
    const rows = strength.map((e) => exerciseRow(e, targets, have)).join("");
    const otherRows = other.length
      ? `${strength.length ? `<h4 class="small sans">Heart and lungs</h4>` : ""}<ul class="ex-list">${other.map((e) => exerciseRow(e, targets, have)).join("")}</ul>` : "";
    const supported = s.exercises.some((e) => [...e.direct, ...e.indirect].some((m) => isSupported(e, m)))
      ? `<p class="small sans muted">Muscles marked <span aria-hidden="true">†</span> grew in studies that measured muscle size
        after training with that exercise; whether they count as a full or half set is still the planner's classification.
        <a href="${M}#growth-evidence">The studies</a>.</p>` : "";
    const assumed = s.exercises.some((e) => assumedMuscles(e).length)
      ? caveat("assumption", `Muscles marked <span class="assumed" aria-hidden="true">◇</span> are the planner's own classification, made from
        anatomy (which muscle moves which joint), not taken from a study. The study behind the set counting classified only some
        muscles and exercises. <a href="${M}#which-muscles">How each was decided</a>.`) : "";
    const asTable = (axes: Axis[]) => `<details class="chart-table"><summary>Show as table</summary><table class="small sans"><thead><tr><th scope="col">Muscle group</th><th scope="col">Sets</th><th scope="col">Status</th></tr></thead><tbody>${
      axes.map((a) => `<tr><th scope="row">${a.isTarget ? `<strong>${esc(a.label)}</strong>` : esc(a.label)}</th><td>${fmt(a.value)}</td><td>${a.isTarget && a.target !== undefined ? (a.value >= a.target - 1e-9 ? "covered" : "short") : ""}</td></tr>`).join("")}</tbody></table></details>`;
    const targetAxes: Axis[] = muscleTargets.map((m) => ({ label: MUSCLE_LABEL[m], value: s.coverage[m], target: state.depth, isTarget: true }));
    const allAxes: Axis[] = MUSCLES.map((m) => ({ label: m.label, value: s.coverage[m.id], target: state.depth, isTarget: muscleTargets.includes(m.id) }));
    const extra = MUSCLES.filter((m) => !muscleTargets.includes(m.id) && s.coverage[m.id] > 0).map((m) => `${m.label} ${fmt(s.coverage[m.id])}`);
    // Heart and lungs isn't a muscle, so it isn't on the chart: say what covers it (D4).
    const aeroEx = s.exercises.filter((e) => e.kind === "aerobic");
    const heart = targets.includes(AEROBIC)
      ? `<p class="small sans"><strong>${AEROBIC_LABEL}</strong> (not on the chart): ${aeroEx.length
        ? `covered by ${esc(list(aeroEx.map((e) => `${nameFor(e, have).toLowerCase()}, ${fmt(Math.min(...e.met!.map((r) => r.met)))}${e.met!.length > 1 ? `–${fmt(Math.max(...e.met!.map((r) => r.met)))}` : ""} MET`)))}`
        : "not covered by this option"}.</p>` : "";
    const charts = muscleTargets.length
      ? `<figure class="chart">${chartSvg(targetAxes, `Option ${i + 1}: fractional sets for your target muscles`)}
          <figcaption class="small muted sans">Fractional sets each target muscle gets from one set of every exercise in this option. The navy line marks ${fmt(state.depth)} set${state.depth === 1 ? "" : "s"}, the level counted as covered.</figcaption></figure>${asTable(targetAxes)}
        ${heart}
        <details><summary>Everything this option works <span class="summary-note">${extra.length ? `also ${esc(list(extra))}` : "nothing beyond your targets"}</span></summary>
          <div class="details-body"><figure class="chart">${chartSvg(allAxes, `Option ${i + 1}: fractional sets for all muscle groups`)}
          <figcaption class="small muted sans">All ${MUSCLES.length} muscle groups. Your targets are in bold; the others are grey.</figcaption></figure>${asTable(allAxes)}</div></details>` : "";
    // Bodyweight-only strength exercises may be far easier than the studies' sets (A11).
    const light = s.exercises.filter((e) => e.kind === "strength" && e.needs.length === 1 && e.needs[0].length === 1 && e.needs[0][0] === "body");
    const bodyNote = light.length
      ? `<p class="small sans muted">The studies behind the set counts controlled how heavy each set was and how close to failure it went.
        The bodyweight-only exercises here (${esc(list(light.map((e) => e.name.toLowerCase())))}) may be much easier than that if you are trained, so they may count for less than shown.
        <a href="${M}#limitations">Limitations</a>.</p>` : "";
    const who = targets.includes(AEROBIC) && s.exercises.some((e) => e.kind === "aerobic")
      ? `<p class="small sans">For adults aged 18 to 64, the WHO recommends <strong>at least</strong> 150–300 minutes a week of
        moderate-intensity or at least 75–150 minutes of vigorous-intensity aerobic activity (or an equivalent mix), plus
        muscle-strengthening activity at moderate or greater intensity on 2 or more days a week. Moderate usually feels like
        5 or 6 out of 10 for you, vigorous like 7 or 8. <a href="${M}#heart-and-lungs">More, including advice for older adults</a>.</p>` : "";
    return `<section class="card option">${head}${missing}${rows ? `<ul class="ex-list">${rows}</ul>` : ""}${otherRows}${assumed}${supported}${bodyNote}${who}${charts}${muscleTargets.length ? "" : heart}</section>`;
  }

  function exerciseRow(e: Exercise, targets: Target[], have: ReadonlySet<Equipment>) {
    const tag = (m: Muscle) => `${targets.includes(m) ? `<strong>${esc(MUSCLE_LABEL[m])}</strong>` : esc(MUSCLE_LABEL[m])}`
      + (isAssumed(e, m) ? ` <span class="assumed" title="Assumption: the planner's own classification">◇</span><span class="sr-only"> (assumption)</span>`
        : isSupported(e, m) ? ` <span class="supported" title="Supported by studies that measured muscle growth">†</span><span class="sr-only"> (supported by growth studies)</span>` : "");
    const parts: string[] = [];
    if (e.direct.length) parts.push(`directly: ${e.direct.map(tag).join(", ")}`);
    if (e.indirect.length) parts.push(`indirectly (½ set): ${e.indirect.map(tag).join(", ")}`);
    if (e.steadies?.length) parts.push(`<span class="muted">steadied, not counted: ${e.steadies.map((m) => esc(MUSCLE_LABEL[m])).join(", ")}</span>`);
    let aero = "";
    if (e.met?.length) {
      // Each Compendium row with its own WHO band (moderate 3 to under 6 METs, vigorous 6 or more).
      const metText = e.met.map((r) => `${fmt(r.met)} MET, ${intensity(r.met)} <span class="muted">(${esc(r.label)}; code ${r.code})</span>`).join("; ");
      const note = e.kind === "intervals"
        ? ` <span class="muted">Usually done in short bursts with rests, so it isn't counted towards heart and lungs here: the WHO counts rhythmic activity kept up for a sustained period.</span>` : "";
      aero = `<div class="small sans">Effort: ${metText}.${note}</div>`;
    }
    const as = studiedVersion(e, have);
    const studied = as ? ` <span class="small muted sans">(classified from the ${esc(as)} version; this version is assumed to load the same muscles)</span>` : "";
    const how = howToFor(e, have);
    return `<li><span class="ex-name">${esc(nameFor(e, have))}</span>${studied}
      <div class="small sans">${parts.join(" · ")}</div><div class="small muted sans">Movement: ${esc(e.moves)}${how ? ` · <a href="${esc(how.url)}" rel="noopener" target="_blank">How to do it<span class="sr-only"> (opens in a new tab)</span></a> <span class="muted">(${how.source}: ${esc(how.title)})</span>${how.weak ? " " + caveat("weakSource", `${how.source} is a fitness app or magazine site, not a professional body; no page from one was found for this version. Check its instructions with a qualified trainer.`) : ""}` : ""}</div>${aero}${showHow(e, have)}</li>`;
  }

  // Front and back body maps of the muscle groups this exercise works, shaded by how they are counted.
  function muscleFigures(e: Exercise) {
    const lv = levelsFor(e);
    if (!Object.keys(lv).length) return "";
    const named = (v: View, l: string) => DRAWN[v].filter((m) => lv[m] === l).map((m) => MUSCLE_LABEL[m]);
    const fig = (v: View, label: string) => {
      const parts = [["direct", "worked directly"], ["indirect", "worked indirectly"], ["steadied", "steadied"]]
        .map(([l, t]) => named(v, l).length ? `${t}: ${list(named(v, l))}` : "").filter(Boolean);
      return `<figure class="mm">${muscleMapSvg(lv, v, `Muscles, ${label.toLowerCase()} view: ${parts.length ? parts.join("; ") : "none of the muscle groups shown in this view"}`)}<figcaption>Muscles, ${label.toLowerCase()}</figcaption></figure>`;
    };
    return fig("front", "Front") + fig("back", "Back");
  }
  const MM_LEGEND = `<p class="small sans mm-legend"><span>Muscle maps:</span> <span>${swatch("direct")} direct (1 set)</span> <span>${swatch("indirect")} indirect (½ set)</span> <span>${swatch("steadied")} steadied, not counted</span> <span>${swatch("none")} not worked</span></p>`;
  const MM_NOTE = `The muscle maps are a simplified outline with approximate shapes; the shading shows how the planner counts each muscle group, not measured muscle activity (<a href="${M}#muscle-maps">about the maps</a>).`;

  // A "Show how" animation, open by default (owner's decision, 23 Nov 2026), for exercise versions that have one,
  // shown with the front and back muscle maps.
  function showHow(e: Exercise, have: ReadonlySet<Equipment>) {
    const a = animationFor(e, have), how = howToFor(e, have);
    const maps = muscleFigures(e);
    if (!a || !how) return maps ? `<details class="show-how" open><summary>Muscles worked</summary><div class="details-body show-how-body">`
      + `<div class="anim"><div class="mmap">${maps}</div></div>${MM_LEGEND}${caveat("illustration", MM_NOTE)}</div></details>` : "";
    const n = esc(nameFor(e, have).toLowerCase());
    const view = (v: "side" | "front", label: string) =>
      `<figure><svg viewBox="0 0 ${a.box ?? BOX} ${a.box ?? BOX}" data-view="${v}" role="img" aria-label="${label} view of a figure doing a ${n}"></svg><figcaption>${label}</figcaption></figure>`;
    return `<details class="show-how" open><summary>Show how and muscles worked</summary><div class="details-body show-how-body">`
      + caveat("illustration", `Not reviewed by a fitness professional. The animation shows the general movement only and may be wrong in detail: before trying the exercise, follow the instructions on the linked ${how.source} page (<a href="${M}#animations">about the animations</a>). ${maps ? MM_NOTE : ""}`)
      + (how.weak ? caveat("weakSource", `Drawn from a ${how.source} page, a weaker source than the others used here (a fitness app or magazine site, not a professional body).`) : "")
      + (offline
        ? `<input type="checkbox" class="play" id="play-${++playId}"/><label for="play-${playId}"><span class="sr-only"> the animation of the ${n}</span></label>`
          + `<div class="anim"><div class="anim-pair">${frames(a, "side", "Side", n)}${frames(a, "front", "Front", n)}</div>${maps ? `<div class="mmap">${maps}</div>` : ""}</div>`
        : `<div class="anim" data-anim="${ANIMATIONS.indexOf(a)}"><div class="anim-pair">${view("side", "Side")}${view("front", "Front")}</div>${maps ? `<div class="mmap">${maps}</div>` : ""}</div>`)
      + (maps ? MM_LEGEND : "")
      + (offline ? "" : `<p class="anim-controls"><button type="button" class="small" data-anim-toggle aria-pressed="false">Play</button></p>`)
      + `<ul class="small sans cues">${a.cues.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>`
      + `<p class="small muted sans">Cues summarised from the linked ${how.source} page.</p></div></details>`;
  }

  const frames = (a: (typeof ANIMATIONS)[number], v: "side" | "front", label: string, n: string) =>
    `<figure>${framesSvg(a, v, `${label} view of a figure doing a ${n}`)}<figcaption>${label}</figcaption></figure>`;

  // --- Export one option as a self-contained HTML file (export.ts) ---
  function exportPlan(i: number) {
    const s = shown[i];
    if (!s) return;
    const have = haveSet(), now = new Date();
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const date = now.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    const refs = references as ReferenceFile, { cite } = referencesFor(refs);
    let planHtml: string;
    M = METHODS_URL; offline = true;
    try { planHtml = card(s, i); } finally { M = METHODS; offline = false; }
    const equipLabel = Object.fromEntries(EQUIPMENT.map((e) => [e.id, e.label])) as Record<Equipment, string>;
    const kit = [...state.equipment.map((e) => equipLabel[e]), ...(state.bodyweight ? ["bodyweight exercises"] : [])];
    const left = state.excluded.map((x) => EXERCISES.find((e) => e.id === x)?.name).filter((x): x is string => !!x);
    const choicesHtml = `<h2>Your choices</h2><dl class="choices">`
      + `<dt>To train</dt><dd>${esc(list(state.targets.map(label)))}</dd>`
      + `<dt>Equipment</dt><dd>${kit.length ? esc(list(kit)) : "none"}</dd>`
      + `<dt>Covered at</dt><dd>${fmt(state.depth)} set${state.depth === 1 ? "" : "s"} for each target muscle${state.depth === DEFAULTS.depth ? "" : " (changed from the default of 1)"}</dd>`
      + `<dt>Most exercises</dt><dd>${state.max}</dd>`
      + (left.length ? `<dt>Left out</dt><dd>${esc(list(left))}</dd>` : "")
      + `<dt>This plan</dt><dd>option ${i + 1} of ${shown.length}</dd></dl>`;
    const introHtml = caveat("alpha", `Which muscles each exercise works is partly the tool's own classification; see <a href="${METHODS_URL}">Methods and sources</a>.`)
      + `<p class="notice small">Information only, not medical advice: if you have a health condition, an injury or haven't exercised for a while, ask a GP or physiotherapist first.</p>`
      + `<h2>How the sets are counted</h2><p class="small sans">Each muscle gets <strong>1 set</strong> from a set of an exercise that trains it directly, and <strong>½ set</strong>
        from one that trains it indirectly: the counting method with the strongest evidence in a 2026 analysis of training studies ${cite("pelland-2026")}.
        The WHO recommends muscle-strengthening activities that involve all major muscle groups on 2 or more days a week, and 150–300 minutes of moderate
        or 75–150 minutes of vigorous aerobic activity a week, for adults ${cite("who-2020")}. Aerobic effort is in METs (multiples of the energy used sitting
        at rest) from the Compendium of Physical Activities ${cite("compendium-2024")}. Every list counts <strong>one set</strong> of each exercise; how many
        sets you do, and on how many days, is up to you.</p>`;
    const how = [...new Map(s.exercises.map((e) => howToFor(e, have)).filter((h) => !!h).map((h) => [h!.url, h!])).values()];
    const referencesHtml = `<h2 id="sources">Sources</h2><p class="small sans muted">All the planner's sources, numbered as on its pages. The links need internet.</p>`
      + `<ol class="ref-list">${refs.sources.map((r, k) => `<li id="ref-${r.id}"><span class="ref-n">[${k + 1}]</span><span>${entryHtml(r)}</span></li>`).join("")}</ol>`
      + (how.length ? `<h3>How-to pages linked above</h3><ul class="how-list">${how.map((h) => `<li>${h.source}: “${esc(h.title)}”. <a href="${esc(h.url)}">${esc(h.url)}</a></li>`).join("")}</ul>` : "");
    const html = exportDocument({ title: `Exercise plan: option ${i + 1}`, date, choicesHtml, introHtml, planHtml, referencesHtml, liveUrl: location.href });
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const a = document.createElement("a");
    a.href = url; a.download = exportFileName(i + 1, iso);
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  paint();
  render();
}
