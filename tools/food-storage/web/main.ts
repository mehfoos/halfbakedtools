// The page: one food with every body's time as a bar, or all foods with their shortest and longest times.
import references from "../references.json";
import { caveat } from "@site/lib/caveats.ts";
import { referencesFor, type ReferenceFile } from "@site/lib/references.ts";
import { BODIES, FOODS, GROUPS, body, food, inOrder, span, type Food, type Time } from "./data.ts";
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
    ${caveat("unverified", "Every time was checked automatically against its source page twice, the second time in a separate check. No person or food safety expert has checked them. Check the linked source before you rely on it.")}`;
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
  const f = food(s.food)!, times = f[s.place], fridge = s.place === "fridge";
  if (!times.length) return `<h2 tabindex="-1">No ${s.place} time found</h2><p>${f.freezerNote ? `${esc(f.freezerNote)}${refs("us-chart", "canada-storage")}` : `None of the sources gives a ${s.place} time for this.`}</p>`;
  const top = Math.max(...times.map((t) => t.to));
  const mine = s.country && times.find((t) => t.body === s.country);
  const rows = inOrder(times).sort((a, b) => Number(b.body === s.country) - Number(a.body === s.country));
  const none = s.country && !mine ? `<li class="mine"><p class="head"><b>${esc(body(s.country).country)}</b> <span>No time found</span></p><p class="by">The ${esc(body(s.country).name)} pages we read give ${!fridge && f.tooGeneral?.includes(s.country) ? "a freezer time only for meat in general, so it is left out here" : `no ${s.place} time for this`}.</p></li>` : "";
  return `<h2 tabindex="-1">${span(times, s.place)} in the ${s.place}</h2>
    ${fridge ? fridgeHtml(f, times) : `<p>Freezer times are mostly about quality. The US says food kept at −18 °C stays safe indefinitely${refs("us-chart")}. Once it has defrosted, use it within 24 hours, say the UK and New South Wales${refs("fsa-chill", "nsw-leftovers")}. Scotland says 1 to 2 days${refs("fss-chill")}.</p>`}
    <ul class="times">${none}${rows.map((t) => rowHtml(t, top, t.body === s.country, fridge)).join("")}</ul>
    ${times.some((t) => t.from !== t.to) ? `<p class="small sans">Where a source gives a range, the dark part ends at the shorter time and the pale part at the longer one.</p>` : ""}`;
}
/** What the fridge times depend on: the date on the pack, quick chilling and how cold the fridge is. */
function fridgeHtml(f: Food, times: Time[]): string {
  const cooked = f.group === "Cooked food" || f.id === "boiled-eggs", eggs = f.id === "eggs";
  return `<ul class="rules">
    ${cooked ? `<li>These times are for food chilled quickly: within 2 hours of cooking${refs("fr-guide", "nsw-leftovers", "nz-leftovers", "hk-leftovers")}, and within 1 hour for rice${refs("fsa-facts", "fss-storage")}. If food has been out for 2 to 4 hours, eat it now or throw it away. Don't put it back in the fridge${refs("nsw-leftovers")}. After 4 hours, throw it away${refs("nsw-leftovers", "hk-leftovers")}.</li>` : ""}
    ${f.id === "leftovers" ? `<li>Rice and pasta keep for less time. See <button type="button" class="link" data-food="rice">Cooked rice or pasta</button>.</li>` : ""}
    ${eggs ? `<li>If the box has a best before date, go by that, not the weeks below. The sources don't say when their weeks start. The UK says eggs are safe for a couple of days after the best before date if cooked well${refs("fsa-facts")}. Finland counts differently: up to two weeks after the last sale date, which isn't the best before date${refs("fi-tips")}.</li>`
      : `<li>Never go past a use-by date, even if the pack is open${refs("fss-storage")}. An open pack keeps for less time${refs("fss-storage", "fi-tips")}: use the “eat within” time on the label or the times below, whichever is shorter.</li>`}
    <li>These times assume a cold fridge, at 4 or 5 °C or below in most countries.${times.some((t) => t.cold) ? ` CSIRO's need 0 to 3 °C, so the heading leaves them out.` : ""}</li>
    <li>You can't tell from smell or taste that food is safe${refs("canada-storage", "bfr-mealprep")}. Take extra care with stored food if you are pregnant, older or have a weak immune system, or for a child under 5${refs("canada-storage", "bfr-mealprep", "csiro-fridge")}.</li>
  </ul>`;
}
const temp = (t: Time) => { const b = body(t.body); return "fridge" in b ? b.fridge : ""; };
const rowHtml = (t: Time, top: number, mine: boolean, fridge: boolean) => `<li${mine ? ` class="mine"` : ""}><p class="head"><b>${esc(body(t.body).country)}</b> <span>${t.text}</span></p>
  <div class="track" aria-hidden="true"><i class="to" style="width:${(t.to / top) * 100}%"></i><i style="width:${(t.from / top) * 100}%"></i></div>
  <p class="by">${esc(body(t.body).name)}${refs(t.ref)}${t.note ? `. ${esc(t.note)}` : ""}${fridge && !t.cold && temp(t) ? `. Fridge: ${temp(t)}` : ""}</p></li>`;

const allHtml = (s: State) => `<h2 tabindex="-1">All foods in the ${s.place}</h2><p>The shortest and longest times given. Choose a food to see who says what and what each time depends on.${s.place === "fridge" ? " Times that need a fridge at 0 to 3 °C are left out. Cooked food must be chilled within 2 hours, and rice within 1." : ""}</p>
  <table><thead><tr><th scope="col">Food</th><th scope="col">Time</th><th scope="col">Countries</th></tr></thead><tbody>${FOODS.map((f) => `<tr><th scope="row"><button type="button" class="link" data-food="${f.id}">${esc(f.name)}</button></th><td>${f[s.place].length ? span(f[s.place], s.place) : "NA"}</td><td>${f[s.place].filter((t) => !t.cold).length}</td></tr>`).join("")}</tbody></table>
  <p class="small sans">NA: no source gives a time.</p>`;
