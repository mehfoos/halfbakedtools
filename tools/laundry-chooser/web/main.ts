// The page: three tabs. "Find yours" turns ticks into four cards (advise.ts), "Do experts agree?" lists common claims,
// and "Machines" compares a washer-dryer with two machines. All wording about laundry comes from data.ts.
import references from "../references.json";
import { referencesFor, type ReferenceFile } from "@site/lib/references.ts";
import { advise, adviseMachine } from "./advise.ts";
import { CLAIMS, MACHINES, withRefs } from "./data.ts";
import { GROUPS, MACHINE_OPTIONS, type MachineOption, type OptionId } from "./options.ts";
import { TABS, read, write, type State, type Tab } from "./state.ts";

const { cite } = referencesFor(references as ReferenceFile);
const said = (text: string) => withRefs(text, (ids) => ` <span class="refs">${cite(...ids)}</span>`);
const TAB_NAMES: Record<Tab, string> = { find: "Find yours", claims: "Do experts agree?", machines: "Machines" };
const tick = (name: string, id: string, label: string, on: boolean) => `<label class="tick"><input type="checkbox" data-${name}="${id}"${on ? " checked" : ""}> ${label}</label>`;

export function start(root: HTMLElement) {
  const state: State = read(location.search);
  root.innerHTML = `
    <div class="tabs" role="tablist" aria-label="Three ways to use this tool">${TABS.map((t) => `<button type="button" role="tab" id="tab-${t}" aria-controls="panel-${t}" data-tab="${t}">${TAB_NAMES[t]}</button>`).join("")}</div>
    <div role="tabpanel" id="panel-find" aria-labelledby="tab-find">
      <div class="find"><div class="choices"></div><div class="answer" id="answer" aria-live="polite" tabindex="-1"></div></div>
      <p class="jump"><a class="button" href="#answer">See what suits you</a></p>
    </div>
    <div role="tabpanel" id="panel-claims" aria-labelledby="tab-claims">${claimsHtml()}</div>
    <div role="tabpanel" id="panel-machines" aria-labelledby="tab-machines"><h2>Washer-dryer, or two machines?</h2>
      <div class="machine-ticks">${MACHINE_OPTIONS.map((o) => tick("machine", o.id, o.label, state.machine.has(o.id))).join("")}</div><div class="machines" aria-live="polite"></div></div>`;
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const choices = $(".choices"), answer = $(".answer"), jump = $(".jump");
  new IntersectionObserver(([e]) => jump.classList.toggle("off", e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: "0px 0px -120px 0px" }).observe(answer);

  const save = () => {
    // Some browsers limit how often the address may change; the page must still be drawn.
    try { history.replaceState(null, "", location.pathname + write(state) + location.hash); } catch { /* keep the old address */ }
  };
  const drawTab = () => {
    for (const t of TABS) {
      const on = state.tab === t, button = $(`#tab-${t}`);
      button.setAttribute("aria-selected", String(on));
      button.tabIndex = on ? 0 : -1;
      $(`#panel-${t}`).hidden = !on;
    }
  };
  const drawChoices = () => { choices.innerHTML = choicesHtml(state); };
  const drawAnswer = () => { answer.innerHTML = answerHtml(state); };
  const drawMachines = () => { $(".machines").innerHTML = machinesHtml(state); };
  const go = (tab: Tab) => { state.tab = tab; save(); drawTab(); };

  root.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement, option = t.dataset.option as OptionId | undefined, machine = t.dataset.machine as MachineOption | undefined;
    if (option) { if (t.checked) state.ticks.add(option); else state.ticks.delete(option); save(); drawAnswer(); }
    if (machine) { if (t.checked) state.machine.add(machine); else state.machine.delete(machine); save(); drawMachines(); }
  });
  root.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
    if (b?.dataset.tab) go(b.dataset.tab as Tab);
    else if (b?.dataset.act === "clear") { state.ticks.clear(); save(); drawChoices(); drawAnswer(); $<HTMLElement>("[data-act]").focus({ preventScroll: true }); }
  });
  $(".tabs").addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[(e as KeyboardEvent).key];
    if (!step) return;
    go(TABS[(TABS.indexOf(state.tab) + step + TABS.length) % TABS.length]);
    $(`#tab-${state.tab}`).focus();
  });
  drawChoices(); drawAnswer(); drawMachines(); drawTab();
}

function choicesHtml(s: State): string {
  return `<p class="buttons"><button type="button" class="small" data-act="clear">Clear all</button></p>
    ${GROUPS.map((g) => `<fieldset><legend>${g.title}</legend>${g.options.map((o) => tick("option", o.id, o.label, s.ticks.has(o.id))).join("")}</fieldset>`).join("")}`;
}

function answerHtml(s: State): string {
  return `<h2>${s.ticks.size ? "What suits you" : "For most washing"}</h2><p>If a care label says something different, follow the label.</p>
    ${advise(s.ticks).map((c) => `<section class="card"><p class="label">${c.label}</p><h3>${c.heading}</h3><ul>${c.texts.map((t) => `<li>${said(t)}</li>`).join("")}</ul></section>`).join("")}`;
}

function claimsHtml(): string {
  return `<p>Laundry advice is full of confident claims. This is what stands behind the common ones.</p>
    ${CLAIMS.map((c) => `<section class="claim"><h3>“${c.claim}”</h3><p class="verdict ${c.verdict}">${c.label}</p><p>${said(c.answer)}</p>
      <details><summary>Who says what</summary><div class="details-body"><dl>${c.who.map(([who, what]) => `<dt>${who}</dt><dd>${said(what)}</dd>`).join("")}</dl></div></details></section>`).join("")}`;
}

function machinesHtml(s: State): string {
  const say = adviseMachine(s.machine);
  return `<div class="answer"><section class="card"><p class="label">Our suggestion</p><h3>${say.heading}</h3><p>${say.reason}</p></section></div>
    <div class="three">${MACHINES.map((m) => `<section class="card${m.id === say.best ? " best" : ""}"><h3>${m.name}</h3><p><b>About £${m.cost}</b> a year to run</p><ul>${m.points.map((p) => `<li>${said(p)}</li>`).join("")}</ul></section>`).join("")}</div>
    <p class="small sans">UK running costs from Which? for four washes and three dries a week, at January 2027 electricity prices ${said("{which-machines}")}. The totals are our sums of its figures.</p>`;
}
