// "Export plan as HTML" on a suggested option: gathers the option as shown, the settings it was found with and every
// reference it cites, and saves them as one web page that works offline (see ../export.ts). Nothing is sent
// anywhere: the file is made in the browser and handed to the browser's own download.
import { entryHtml } from "@site/lib/references.ts";
import { citedIds, cleanCss, exportFileName, offlinePage, referenceListHtml } from "../export.ts";
import type { App } from "./app.ts";
import { sources, number } from "./app.ts";
import type { Charts } from "./charts.ts";
import { $, esc, int } from "./dom.ts";
import tool from "../../tool.json";

const DIET: Record<string, string> = { none: "no restriction", vegetarian: "vegetarian", vegan: "vegan" };

/** What an exported option says about how it was found; taken when the option is found, so a later change of settings doesn't alter it. */
export type ExportContext = { when: Date; settingsUrl: string; html: string };

/** The settings an option was found with, as HTML (taken from the page's own lines, with their citations). */
export function exportContext(app: App, runNotes: HTMLElement): ExportContext {
  const { root, s } = app;
  const p = app.person();
  const you = `${s.sex === "female" ? "Female" : "Male"}, ${int(s.age)} years, ${int(p.weight)} kg${s.weight === null ? " (reference weight)" : ""}${p.life !== "none" ? `, ${p.life === "pregnancy" ? "pregnant" : "breastfeeding"}` : ""} · diet: ${esc(DIET[s.diet] ?? s.diet)}`;
  const html = `<h2>Who it was worked out for</h2>
    <p class="sans">${you}</p>
    <p class="profile-line sans">${$(root, "#profileLine").innerHTML}</p>
    <p class="small sans">${$(root, "#sourceLine").innerHTML}</p>
    <div>${notesHtml(runNotes)}</div>`;
  return { when: new Date(), settingsUrl: location.href, html };
}

/** The notes above the results, without messages about the search itself ("Search stopped."). */
function notesHtml(el: HTMLElement): string {
  const copy = el.cloneNode(true) as HTMLElement;
  copy.querySelectorAll(".run-msg").forEach((x) => x.remove());
  return copy.innerHTML;
}

/** All of the page's styles as text (they come from this site, so the browser lets the page read them). */
function pageCss(): string {
  const rules: string[] = [];
  for (const sheet of [...document.styleSheets]) {
    try { for (const r of [...sheet.cssRules]) rules.push(r.cssText); } catch { /* a sheet the page can't read: none is expected */ }
  }
  return cleanCss(rules);
}

/** The option's article as shown, without its buttons, with every "which foods provide" table filled in. */
function optionBody(app: App, charts: Charts, article: HTMLElement): string {
  const copy = article.cloneNode(true) as HTMLElement;
  copy.querySelectorAll(".result-actions, figcaption button[data-zoom], [hidden]").forEach((x) => x.remove());
  copy.querySelectorAll("figcaption:empty").forEach((x) => x.remove());
  copy.querySelectorAll(".cmp-toggle").forEach((x) => x.closest("p")?.remove());
  if (!app.s.compare) copy.querySelectorAll(".cmp-only").forEach((x) => x.remove());
  charts.fillContributions(copy);
  copy.querySelectorAll("details.recipe-ideas").forEach((d) => d.setAttribute("open", ""));
  copy.querySelectorAll("[data-chart], [data-contrib], [data-plan]").forEach((x) => { x.removeAttribute("data-chart"); x.removeAttribute("data-contrib"); x.removeAttribute("data-plan"); });
  return copy.outerHTML;
}

/** Builds the page for option `k` and starts the download. */
export function exportOption(app: App, charts: Charts, k: number, article: HTMLElement, ctx: ExportContext, name?: string) {
  const methodsUrl = new URL(app.root.dataset.methodsUrl ?? "methods/", location.href);
  const planner = new URL("../", methodsUrl).href;
  const methods = methodsUrl.href;
  const status = (tool as { status?: string }).status ?? "not stated";
  const date = ctx.when.toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" });
  const saved = new Date().toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" });
  const body = `<h1>Nutrient plan: ${esc(name ?? `option ${k}`)}</h1>
    <p class="lede sans">From the <a href="${esc(planner)}">Half-Baked Tools nutrient planner</a>. Found on ${esc(date)}; saved as this file on ${esc(saved)}.
    This file works offline: everything below, including the reference list, is inside it. The links to sources and to the site need an internet connection.</p>
    <p class="notice info">Information, not advice: these foods are measured against published nutrient recommendations. Ask a doctor or dietitian about your own diet. The nutrient planner's status is ${esc(status)}. How the results are worked out: <a href="${esc(methods)}">methods page</a>. <a href="${esc(ctx.settingsUrl)}">Open these settings on the site</a> (a new search there may suggest different foods).</p>
    ${ctx.html}
    <h2>The option</h2>
    ${optionBody(app, charts, article)}`;
  const entry = (id: string) => { const s = sources.find((x) => x.id === id); return s ? { n: number(id), html: entryHtml(s) } : undefined; };
  const html = offlinePage({ title: `Nutrient plan, ${name ?? `option ${k}`}`, css: pageCss(), rootId: "planner", body, references: referenceListHtml(citedIds(body), entry) });
  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = exportFileName(k, new Date());
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
