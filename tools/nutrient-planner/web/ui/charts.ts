// Bar charts on the page: drawing, "Zoom to target", showing or hiding the other standards'
// targets, and the "which foods provide..." tables that are worked out only when opened.
import { barChartHtml, scaleTop, type BarRow } from "../bars.ts";
import type { App, Item } from "./app.ts";
import { $$, esc } from "./dom.ts";

export type Charts = ReturnType<typeof createCharts>;

export function createCharts(app: App) {
  const { root } = app;
  // Each chart keeps how to build its rows, so showing or hiding the other standards can rebuild it.
  const charts = new Map<string, { build: (showOthers: boolean) => BarRow[]; title: string; zoom: boolean }>();
  const contributions = new Map<string, { items: Item[]; keys: string[] }>();
  let uid = 0;

  const draw = (c: { build: (showOthers: boolean) => BarRow[]; title: string; zoom: boolean }) => barChartHtml(c.build(app.s.compare), { title: c.title, zoom: c.zoom });

  /** A chart, with a zoom button when some value is off the default scale. */
  function chart(build: (showOthers: boolean) => BarRow[], title: string) {
    const rows = build(app.s.compare);
    if (!rows.length) return "";
    const id = `c${++uid}`;
    charts.set(id, { build, title, zoom: false });
    const canZoom = scaleTop(rows) > 150 || scaleTop(build(!app.s.compare)) > 150;
    return `<figure class="chart" data-chart="${id}">${barChartHtml(rows, { title })}${canZoom ? `<figcaption><button type="button" class="link small" data-zoom="${id}">Zoom to target</button></figcaption>` : ""}</figure>`;
  }

  /** A collapsed section whose table (each food's share of each nutrient) is built when first opened. */
  function contributionSection(items: Item[], keys: string[], what: string) {
    if (app.kind === "finder") return "";   // one food provides all of it
    const id = `k${++uid}`;
    contributions.set(id, { items, keys });
    return `<details data-contrib="${id}"><summary>Which foods provide ${esc(what)}</summary><div class="details-body"></div></details>`;
  }

  function contributionTable(items: Item[], keys: string[]) {
    // D2 and D3 are recorded for too few foods to split the total fairly.
    const known = (it: Item, k: string) => it.food.per100g[k] !== undefined;
    const ks = keys.filter((k) => !["vitaminD2", "vitaminD3"].includes(k) && app.nutrientMeta.has(k) && items.some((it) => (it.food.per100g[k] ?? 0) > 0 || !known(it, k)));
    if (!ks.length) return `<p class="small sans">No values to show.</p>`;
    const amount = (it: Item, k: string) => ((it.food.per100g[k] ?? 0) * it.grams) / 100;
    const gaps = ks.some((k) => items.some((it) => !known(it, k)));
    return `<p class="small sans">Share of the day's total that each food provides.${gaps ? " NA: that food has no data for the nutrient (this is not zero); shares are of the amounts that are known." : ""}</p><div class="table-scroll"><table class="contrib"><thead><tr><th>Nutrient</th>${items.map((it) => `<th class="num">${esc(it.food.name)}</th>`).join("")}</tr></thead><tbody>${
      ks.map((k) => {
        const total = items.reduce((a, it) => a + amount(it, k), 0);
        return `<tr><td>${esc(app.nutrientMeta.get(k)!.label)}</td>${items.map((it) => {
          if (!known(it, k)) return `<td class="num muted">NA</td>`;
          const share = total > 0 ? (amount(it, k) / total) * 100 : 0;
          return `<td class="num"><span class="share" style="--w:${share.toFixed(0)}%">${share >= 0.5 ? Math.round(share) + "%" : "–"}</span></td>`;
        }).join("")}</tr>`;
      }).join("")
    }</tbody></table></div>`;
  }

  // "Zoom to target" / "Show full scale"
  root.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest("button[data-zoom]") as HTMLButtonElement | null;
    if (!b) return;
    const c = charts.get(b.dataset.zoom!);
    const fig = b.closest("figure");
    if (!c || !fig) return;
    c.zoom = !c.zoom;
    fig.querySelector(".bars")!.outerHTML = draw(c);
    b.textContent = c.zoom ? "Show full scale" : "Zoom to target";
  });

  // Showing or hiding the other standards redraws every chart on the page.
  root.addEventListener("change", (e) => {
    const t = e.target as HTMLInputElement;
    if (!t.classList.contains("cmp-toggle")) return;
    app.s.compare = t.checked;
    app.save();
    root.classList.toggle("no-compare", !app.s.compare);
    $$<HTMLInputElement>(root, ".cmp-toggle").forEach((x) => (x.checked = app.s.compare));
    for (const fig of $$(root, "figure[data-chart]")) {
      const c = charts.get(fig.dataset.chart!);
      if (c) fig.querySelector(".bars")!.outerHTML = draw(c);
    }
  });

  // Fill a "which foods provide..." table the first time it is opened.
  root.addEventListener("toggle", (e) => {
    const d = e.target as HTMLDetailsElement;
    if (!d.open || !d.dataset.contrib) return;
    const body = d.querySelector(".details-body")!;
    if (body.childElementCount) return;          // already worked out
    const c = contributions.get(d.dataset.contrib);
    if (c) body.innerHTML = contributionTable(c.items, c.keys);
  }, true);

  /** Fill every "which foods provide..." table inside `el` (used for "Export plan as HTML", which has no scripts to fill them later). */
  function fillContributions(el: HTMLElement) {
    for (const d of el.querySelectorAll<HTMLDetailsElement>("details[data-contrib]")) {
      const body = d.querySelector(".details-body");
      const c = contributions.get(d.dataset.contrib!);
      if (body && c && !body.childElementCount) body.innerHTML = contributionTable(c.items, c.keys);
    }
  }

  return { chart, contributionSection, fillContributions };
}
