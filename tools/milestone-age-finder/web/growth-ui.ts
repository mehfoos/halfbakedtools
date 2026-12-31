// The Height and weight page: reads the form, draws the results. Everything stays in this page's memory: nothing is
// sent, stored or put in the address, because it is about a child.
import { CM_PER_IN, KG_PER_LB, MEASURES, REFS, REGAIN_DAYS, TITLES, TYPED_FROM, ageFromDates, ageLabel, bmiOf, ageFromYearsMonths, farOff, lineLabel, monthsLabel, pickRow, place, pointLabel, readNumber, rowLines, withWho, nearStep } from "./growth.ts";
import type { Age, GrowthData, Measure, RefId, Sex } from "./growth.ts";
import { chartPoints, chartTable, compareTable, growthSvg, placeWords, show, stepNote, stripSvg, unitName, windowFor } from "./growth-charts.ts";
import type { Units, WindowId } from "./growth-charts.ts";

/** The measures a visitor types in. */
const TYPED: Measure[] = ["height", "weight", "head"];
/** How a card words a place: at or under it, under it, over it. */
const WORDS: Record<Measure, { atLeast: string; low: [string, string]; high: string }> = {
  height: { atLeast: "as tall as or taller than", low: ["short", "shorter"], high: "taller" },
  weight: { atLeast: "as heavy as or heavier than", low: ["light", "lighter"], high: "heavier" },
  bmi: { atLeast: "at or above the body mass index of", low: ["low", "lower"], high: "higher" },
  head: { atLeast: "at or above the head size of", low: ["small", "smaller"], high: "larger" },
};
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const radio = (name: string) => document.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value;
const zText = (z: number) => { const t = Math.abs(z).toFixed(2); return t === "0.00" ? t : `${z < 0 ? "−" : "+"}${t}`; };
const today = () => { const t = new Date(); return new Date(t.getTime() - t.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

export async function start(dataUrl: string) {
  const form = $<HTMLFormElement>("g-form"), input = (id: string) => $<HTMLInputElement>(id);
  form.addEventListener("submit", (e) => e.preventDefault());
  let data: GrowthData;
  try {
    const r = await fetch(dataUrl);
    if (!r.ok) throw new Error(String(r.status));
    data = withWho(await r.json());
  } catch {
    $("g-status").textContent = "The growth tables could not be loaded. Reload the page to try again.";
    return;
  }
  const measured = input("g-measured");
  measured.value = today();
  measured.max = input("g-born").max = today();
  let win: WindowId | null = null, units: Units = "metric", metricOf: Record<Measure, number | null> = { height: null, weight: null, bmi: null, head: null };

  const readAge = (): { age: Age | null; error: string; empty: boolean } => {
    if (radio("g-agemode") === "dob") {
      const b = input("g-born").value, m = measured.value;
      if (!b) return { age: null, error: "", empty: true };
      if (!m) return { age: null, error: "Enter the date of measurement.", empty: false };
      if (m > today()) return { age: null, error: "The date of measurement can't be in the future.", empty: false };
      const age = ageFromDates(b, m);
      return { age, error: age ? "" : "Check the dates: the measurement can't be before the birth.", empty: false };
    }
    const y = input("g-years").value.trim(), mo = input("g-months").value.trim();
    if (!y && !mo) return { age: null, error: "", empty: true };
    const age = ageFromYearsMonths(Number(y || 0), Number(mo || 0));
    if (age && age.months < TYPED_FROM) return { age: null, error: "Under 2 years a few days or weeks change the result, so choose Date of birth.", empty: false };
    return { age, error: age ? "" : "Age: whole years, and months from 0 to 11.", empty: false };
  };

  const draw = () => {
    const dob = radio("g-agemode") === "dob";
    $("g-age-ym").hidden = dob;
    $("g-age-dob").hidden = !dob;
    for (const s of document.querySelectorAll("[data-unit]")) s.textContent = unitName(units, (s as HTMLElement).dataset.unit as Measure);
    const errors: string[] = [], sexIn = radio("g-sex") as Sex | undefined, a = readAge();
    if (a.error) errors.push(a.error);
    const value = {} as Record<Measure, number | null>;
    for (const k of TYPED) {
      const raw = input(`g-${k}`).value, n = readNumber(raw);
      if (raw.trim() && n === null) errors.push(`${TITLES[k]}: a number above 0.`);
      value[k] = n === null ? null : units === "metric" ? n : n * (k === "weight" ? KG_PER_LB : CM_PER_IN);
      metricOf[k] = value[k];
    }
    value.bmi = value.height !== null && value.weight !== null ? bmiOf(value.height, value.weight) : null;
    const old = a.age && a.age.months >= 240;
    if (old) errors.push("The references stop at 20 years at the latest.");
    const ready = Boolean(sexIn && a.age && !old);
    const missing = [!sexIn && "girl or boy", a.empty && "age"].filter(Boolean).join(" and ");
    // Before a sex and an age are given, the charts show an example so the page isn't empty.
    const sex: Sex = sexIn ?? "girls", age: Age = ready || (a.age && !old) ? a.age! : ageFromYearsMonths(5, 0)!;
    if (!ready) for (const k of MEASURES) value[k] = null;
    const some = TYPED.some((k) => value[k] !== null);
    $("g-status").innerHTML = errors.length ? `<span class="g-error">${errors.join(" ")}</span>`
      : !ready ? `Fill in ${missing} to see the results. Until then the charts show ${sex} at ${ageLabel(age)}, with no child on them.`
      : !some ? `Showing ${sex} at ${ageLabel(age)}. Add a height, a weight or a head size to place your child.` : "";
    $("g-early").hidden = !(ready && age.months < 24);
    $("g-regain").hidden = !(ready && age.days <= REGAIN_DAYS && value.weight !== null);
    const ref = input("g-ref").value as RefId, info = REFS.find((r) => r.id === ref)!;

    $("g-cards").innerHTML = MEASURES.filter((k) => value[k] !== null).map((k) => {
      const v = value[k]!, p = pickRow(data.refs[ref][sex][k], age), who = pickRow(data.refs.who[sex][k], age) ?? pickRow(data.refs.us[sex][k], age);
      const odd = [p, who].some((q) => q && farOff(q, v, k)) ? `<p class="g-odd">This is very far from the usual range. Check the figure, the unit and the age.</p>` : "";
      const title = `${TITLES[k]} ${show(v, units, k)} ${unitName(units, k)}`;
      let line: string, more = "";
      if (!p) {
        const has = REFS.filter((r) => pickRow(data.refs[r.id][sex][k], age)).map((r) => r.short);
        line = `NA (${info.short})`;
        more = ref === "who" && k === "weight" ? "WHO gives no weight for age past 10 years: at the ages of the growth spurt, weight for age can't tell a tall child from a heavy one." : `This page has no ${TITLES[k].toLowerCase()} figures from ${/^U[SK]$/.test(info.short) ? "the " : ""}${info.short} for this age.`;
        if (ref === "uk" && age.days < 14) more += " The notes to the UK's figures say not to work out percentiles between birth and 2 weeks.";
        more += has.length ? ` These have: ${has.join(", ")}.` : "";
      } else {
        const q = place(p, v), w = WORDS[k];
        line = placeWords(data, ref, { sex, measure: k, age, value: v, units, width: 0 });
        if (q.pct !== undefined) {
          const n = Math.round(q.pct);
          more = q.z === undefined ? "CDC has separate charts for body mass index above the 97th percentile. They are not used here, so nothing more exact is given."
            : `${q.pct < 1 ? `Fewer than 1 in 100 ${sex} of this age in this reference are this ${w.low[0]} or ${w.low[1]}` : q.pct > 99 ? `Fewer than 1 in 100 ${sex} of this age in this reference are ${w.high}` : `Your child is ${w.atLeast} about ${n} in 100 ${sex} of this age in this reference`}. z-score ${Math.abs(q.z) > 3 ? (q.z > 0 ? "above +3" : "below −3") : zText(q.z)}.`;
        } else more = p.seg.kind === "mean" ? "This source gives averages only, so no percentile." : "This source prints these lines only, so no exact percentile is given.";
        if (/line/.test(line)) more += " The overweight and obesity lines are the Indian Academy of Pediatrics'; a figure past one is not a diagnosis.";
        if (p.seg.age === "nearest" || p.seg.age === "round" || p.seg.age === "year") more += ` Row used: ${p.age}.`;
        if (p.seg.kind === "lines" ? /^(below|above) /.test(line) : q.pct !== undefined && (q.pct < 3 || q.pct > 97)) more += " If you are concerned about your child's growth, CDC's advice is to talk with their health care provider.";
        if (ref === "thailand" && k === "weight" && !p.seg.whos && v > rowLines(p)[2].value) more += " Thailand's manual says a high weight for age can't show whether a child is overweight.";
        const near = nearStep(ref, k, age.months);
        if (near) more += ` ${near}`;
        const low = w.low[1], high = w.high;
        // Japan's average for 6 year olds is only used from 6 years 6 months, so no child is at the start of its year.
        if (p.seg.age === "year") more += ref === "japan" && age.years === 6 ? ` One row covers the whole year, so a child near the 7th birthday looks ${high} here.` : ` One row covers the whole year, so a child at the start of it looks ${low} here, and one at the end ${high}.`;
      }
      return `<div class="g-card"><p class="g-what">${title}</p><p class="g-result">${line}</p><p class="g-more">${info.name}. ${p?.seg.whos ? "It uses WHO's standards at this age. " : ""}${more}</p>${odd}</div>`;
    }).join("");

    win = (radio("g-window") as WindowId | "auto") === "auto" ? windowFor(age.months) : (radio("g-window") as WindowId);
    for (const k of MEASURES) {
      const box = $(`g-strip-${k}`), width = Math.max(280, Math.floor(box.clientWidth)), o = { sex, measure: k, age, value: value[k], units, width };
      const strip = stripSvg(data, o);
      box.innerHTML = strip || `<p class="none">No reference has ${TITLES[k].toLowerCase()} at this age.</p>`;
      ($(`g-table-${k}`).closest("details") as HTMLElement).hidden = !strip;
      $(`g-table-${k}`).innerHTML = compareTable(data, o);
      const svg = growthSvg(data, ref, win, { ...o, showOther: input("g-other").checked }), chart = $(`g-chart-${k}`);
      chart.innerHTML = svg || `<p class="none">${info.name} has no ${TITLES[k].toLowerCase()} figures for these ages. Choose another reference or other ages.</p>`;
      $(`g-step-${k}`).textContent = stepNote(data, ref, win, sex, k);
      $(`g-data-${k}`).innerHTML = chartTable(data, ref, win, sex, k, units);
      ($(`g-data-${k}`).closest("details") as HTMLElement).hidden = !svg;
      hover(chart, k, ref, sex);
    }
    // India's own lines, from 5 years, are the only ones named for overweight and obesity: said beside them.
    const own = pickRow(data.refs.india[sex].bmi, age);
    $("g-note-bmi").hidden = !own || Boolean(own.seg.whos);
    for (const e of document.querySelectorAll(".g-at")) e.textContent = `${sex}, ${ageLabel(age)}`;
    for (const e of document.querySelectorAll(".g-refname")) e.textContent = `${sex}, ${info.name}`;
    $("g-otherkey").hidden = !input("g-other").checked;
    $("g-otherkey").textContent = `Dashed line: median for ${sex === "boys" ? "girls" : "boys"}.`;
  };

  /** Pointing at a chart reads out the lines at the nearest published age. */
  const hover = (chart: HTMLElement, k: Measure, ref: RefId, sex: Sex) => {
    const svg = chart.querySelector("svg"), out = $(`g-read-${k}`);
    out.textContent = svg ? "Point at or tap the chart to read the lines at an age." : "";
    if (!svg) return;
    const pts = chartPoints(data, ref, sex, k, win!).flat(), d = svg.dataset, L = Number(d.l), R = Number(d.r), from = Number(d.from), to = Number(d.to);
    svg.onpointermove = svg.onpointerdown = (e) => {
      const b = svg.getBoundingClientRect(), px = ((e.clientX - b.left) / b.width) * svg.viewBox.baseVal.width;
      const m = from + ((px - L) / (R - L)) * (to - from), p = pts.reduce((x, y) => (Math.abs(y.month - m) < Math.abs(x.month - m) ? y : x));
      const cross = svg.querySelector<SVGGElement>(".cross")!, cx = L + ((p.month - from) / (to - from)) * (R - L);
      cross.setAttribute("visibility", "visible");
      cross.firstElementChild!.setAttribute("x1", String(cx));
      cross.firstElementChild!.setAttribute("x2", String(cx));
      const when = p.month > 24 ? (p.month % 0.5 ? pointLabel(p.month) : monthsLabel(Math.floor(p.month))) : pointLabel(p.month);
      out.textContent = `${when === "birth" ? "Birth" : when}: ${p.lines.map((l) => `${lineLabel(l.name)} ${show(l.value, units, k)}`).join(", ")} ${unitName(units, k)}`;
    };
  };

  form.addEventListener("input", (e) => {
    const t = e.target as HTMLInputElement;
    if (t.name === "g-units") {
      // Convert what is typed (to one decimal place), so a changed unit doesn't change the child's size.
      units = t.value as Units;
      for (const k of TYPED) if (metricOf[k] !== null) input(`g-${k}`).value = String(Number(show(metricOf[k]!, units, k)));
    }
    draw();
  });
  for (const e of document.querySelectorAll<HTMLElement>("[data-redraw]")) e.addEventListener("input", draw);
  $("g-clear").addEventListener("click", () => { form.reset(); measured.value = today(); units = "metric"; draw(); });
  let last = 0;
  new ResizeObserver(() => { const w = $("g-strip-height").clientWidth; if (w && w !== last) { last = w; draw(); } }).observe($("g-strip-height"));
  draw();
}
