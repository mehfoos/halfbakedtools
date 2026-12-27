// The page: one food with every body's time as a bar, or all foods with their shortest and longest times.
import references from "../references.json";
import { caveat } from "@site/lib/caveats.ts";
import { referencesFor, type ReferenceFile } from "@site/lib/references.ts";
import { BODIES, FOODS, GROUPS, body, food, inOrder, span, type Time } from "./data.ts";
import { read, write, type State } from "./state.ts";

const { cite } = referencesFor(references as ReferenceFile);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const refs = (...ids: string[]) => ` <span class="refs">${cite(...ids)}</span>`;

export function start(root: HTMLElement) {
  const s = read(location.search);
  root.innerHTML = `
    <div class="choices" role="group" aria-label="What to show"><button type="button" data-tab="one">One food</button><button type="button" data-tab="all">All foods</button></div>
    <div class="choices" role="group" aria-label="Where it is kept"><button type="button" data-place="fridge">Fridge</button><button type="button" data-place="freezer">Freezer</button></div>
    <div class="pick"><label>Food<select id="food">${GROUPS.map((g) => `<optgroup label="${esc(g)}">${FOODS.filter((f) => f.group === g).map((f) => `<option value="${f.id}">${esc(f.name)}</option>`).join("")}</optgroup>`).join("")}</select></label>
      <label>Your country<select id="country"><option value="">Not chosen</option>${BODIES.map((b) => `<option value="${b.id}">${esc(b.country)}</option>`).join("")}</select></label></div>
    <div class="out" aria-live="polite"></div>
    ${caveat("unverified", "Each time was read from its source by an automated reader, not yet line by line. Check the linked source before you rely on it.")}`;
  const foods = root.querySelector<HTMLSelectElement>("#food")!, countries = root.querySelector<HTMLSelectElement>("#country")!;
  const draw = () => {
    try { history.replaceState(null, "", location.pathname + write(s) + location.hash); } catch { /* keep the old address */ }
    for (const b of root.querySelectorAll<HTMLButtonElement>("[data-tab]")) b.setAttribute("aria-pressed", String(b.dataset.tab === s.tab));
    for (const b of root.querySelectorAll<HTMLButtonElement>("[data-place]")) b.setAttribute("aria-pressed", String(b.dataset.place === s.place));
    root.querySelector<HTMLElement>(".pick")!.hidden = s.tab === "all";
    foods.value = s.food; countries.value = s.country;
    root.querySelector(".out")!.innerHTML = s.tab === "all" ? allHtml(s) : oneHtml(s);
  };
  foods.addEventListener("change", () => { s.food = foods.value; draw(); });
  countries.addEventListener("change", () => { s.country = countries.value as State["country"]; draw(); });
  root.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
    if (!b) return;
    if (b.dataset.tab) s.tab = b.dataset.tab as State["tab"];
    if (b.dataset.place) s.place = b.dataset.place as State["place"];
    if (b.dataset.food) { s.food = b.dataset.food; s.tab = "one"; }
    draw();
    if (b.dataset.food) { root.querySelector<HTMLElement>(".out h2")!.focus({ preventScroll: true }); root.scrollIntoView({ block: "start" }); }
  });
  draw();
}

function oneHtml(s: State): string {
  const f = food(s.food)!, times = f[s.place], raw = f.group === "Raw meat and fish";
  if (!times.length) return `<h2 tabindex="-1">No ${s.place} time found</h2><p>${f.freezerNote ? `${esc(f.freezerNote)}${refs("us-chart", "canada-storage")}` : `None of the sources gives a ${s.place} time for this.`}</p>`;
  const top = Math.max(...times.map((t) => t.to));
  const mine = s.country && times.find((t) => t.body === s.country);
  const rows = inOrder(times).sort((a, b) => Number(b.body === s.country) - Number(a.body === s.country));
  const none = s.country && !mine ? `<li class="mine"><p class="head"><b>${esc(body(s.country).country)}</b> <span>No time found</span></p><p class="by">The ${esc(body(s.country).name)} pages we read give no ${s.place} time for this.</p></li>` : "";
  return `<h2 tabindex="-1">${span(times, s.place)} in the ${s.place}</h2>
    <p>${s.place === "freezer" ? `Freezer times are mostly about quality. The US says food kept at −18 °C stays safe indefinitely${refs("us-chart")}.` : `If the pack has a use-by date, go by that. These times assume a cold fridge, 5 °C or below in most countries.`}</p>
    ${raw && s.country === "uk" && s.place === "fridge" ? `<p>The UK agency says not to eat meat after its use-by date${refs("fsa-chill")}, and that smelling food can't tell you it is safe${refs("fsa-facts")}.</p>` : ""}
    <ul class="times">${none}${rows.map((t) => rowHtml(t, top, t.body === s.country)).join("")}</ul>
    ${times.some((t) => t.from !== t.to) ? `<p class="small sans">Where a source gives a range, the dark part ends at the shorter time and the pale part at the longer one.</p>` : ""}`;
}
const rowHtml = (t: Time, top: number, mine: boolean) => `<li${mine ? ` class="mine"` : ""}><p class="head"><b>${esc(body(t.body).country)}</b> <span>${t.text}</span></p>
  <div class="track" aria-hidden="true"><i class="to" style="width:${(t.to / top) * 100}%"></i><i style="width:${(t.from / top) * 100}%"></i></div>
  <p class="by">${esc(body(t.body).name)}${refs(t.ref)}${t.note ? `. ${esc(t.note)}` : ""}</p></li>`;

const allHtml = (s: State) => `<h2 tabindex="-1">All foods in the ${s.place}</h2><p>The shortest and longest times given. Choose a food to see who says what.</p>
  <table><thead><tr><th scope="col">Food</th><th scope="col">Time</th><th scope="col">Countries</th></tr></thead><tbody>${FOODS.map((f) => `<tr><th scope="row"><button type="button" class="link" data-food="${f.id}">${esc(f.name)}</button></th><td>${f[s.place].length ? span(f[s.place], s.place) : "NA"}</td><td>${f[s.place].length}</td></tr>`).join("")}</tbody></table>
  <p class="small sans">NA: no source gives a time.</p>`;
