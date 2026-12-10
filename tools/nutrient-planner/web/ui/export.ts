// "Export plan as HTML" on a suggested option, and "Export all as HTML" for every option listed plus the day in
// "Build my own": gathers each option as shown, the settings it was found with and every reference cited, and saves
// them as one web page that works offline (see ../export.ts). Nothing is sent anywhere: the file is made in the
// browser and handed to the browser's own download.
import { entryHtml } from "@site/lib/references.ts";
import { allFileName, citedIds, cleanCss, exportFileName, offlinePage, referenceListHtml, sameForAll } from "../export.ts";
import type { App } from "./app.ts";
import { sources, number } from "./app.ts";
import type { Charts } from "./charts.ts";
import { $, esc, int } from "./dom.ts";
import tool from "../../tool.json";

const DIET: Record<string, string> = { none: "no restriction", vegetarian: "vegetarian", vegan: "vegan" };

/**
 * What an exported option says about how it was found; taken when the option is found, so a later change of settings
 * doesn't alter it. `who`: the person, standard and food data; `notes`: the notes shown above the results.
 */
export type ExportContext = { when: Date; settingsUrl: string; who: string; notes: string };

/** The settings an option was found with, as HTML (taken from the page's own lines, with their citations). */
export function exportContext(app: App, runNotes: HTMLElement): ExportContext {
  const { root, s } = app;
  const p = app.person();
  const you = `${s.sex === "female" ? "Female" : "Male"}, ${int(s.age)} years, ${int(p.weight)} kg${s.weight === null ? " (reference weight)" : ""}${p.life !== "none" ? `, ${p.life === "pregnancy" ? "pregnant" : "breastfeeding"}` : ""} · diet: ${esc(DIET[s.diet] ?? s.diet)}`;
  const who = `<p class="sans">${you}</p>
    <p class="profile-line sans">${$(root, "#profileLine").innerHTML}</p>
    <p class="small sans">${$(root, "#sourceLine").innerHTML}</p>`;
  return { when: new Date(), settingsUrl: location.href, who, notes: notesHtml(runNotes) };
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

/** The option's article as shown, without its buttons, with every "which foods provide" table filled in. `h2`: its title becomes a level-2 heading (in "Export all"). */
function optionBody(app: App, charts: Charts, article: HTMLElement, h2 = false): string {
  const copy = article.cloneNode(true) as HTMLElement;
  copy.querySelectorAll(".result-actions, figcaption button[data-zoom], [hidden]").forEach((x) => x.remove());
  copy.querySelectorAll("figcaption:empty").forEach((x) => x.remove());
  copy.querySelectorAll(".cmp-toggle").forEach((x) => x.closest("p")?.remove());
  if (!app.s.compare) copy.querySelectorAll(".cmp-only").forEach((x) => x.remove());
  charts.fillContributions(copy);
  copy.querySelectorAll("details.recipe-ideas").forEach((d) => d.setAttribute("open", ""));
  copy.querySelectorAll("[data-chart], [data-contrib], [data-plan]").forEach((x) => { x.removeAttribute("data-chart"); x.removeAttribute("data-contrib"); x.removeAttribute("data-plan"); });
  const h3 = copy.querySelector(":scope > h3");
  if (h2 && h3) { const h = document.createElement("h2"); h.innerHTML = h3.innerHTML; h.className = "export-option-title"; h3.replaceWith(h); }
  return copy.outerHTML;
}

/** The opening lines every exported file has: where it came from, when, and that it is information, not advice. */
function intro(app: App, ctx: ExportContext, found: string) {
  const methodsUrl = new URL(app.root.dataset.methodsUrl ?? "methods/", location.href);
  const planner = new URL("../", methodsUrl).href;
  const status = (tool as { status?: string }).status ?? "not stated";
  const saved = new Date().toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" });
  return `<p class="lede sans">From the <a href="${esc(planner)}">Half-Baked Tools nutrient planner</a>. ${found}Saved as this file on ${esc(saved)}.
    This file works offline: everything below, including the reference list, is inside it. The links to sources and to the site need an internet connection.</p>
    <p class="notice info">Information, not advice: these foods are measured against published nutrient recommendations. Ask a doctor or dietitian about your own diet. The nutrient planner's status is ${esc(status)}. How the results are worked out: <a href="${esc(methodsUrl.href)}">methods page</a>. <a href="${esc(ctx.settingsUrl)}">Open these settings on the site</a> (a new search there may suggest different foods).</p>`;
}

const longDate = (d: Date) => d.toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" });

/** Builds the page and starts the download. The site's fonts go inside the file; if they can't be loaded, it uses the reader's own fonts. */
async function save(app: App, title: string, body: string, file: string) {
  const entry = (id: string) => { const s = sources.find((x) => x.id === id); return s ? { n: number(id), html: entryHtml(s) } : undefined; };
  let fonts = "";
  try { fonts = (await import("./export-fonts.ts")).fontsCss(); } catch { /* offline or blocked: the file falls back to the reader's fonts */ }
  const html = offlinePage({ title, css: `${fonts}\n${pageCss()}`, rootId: "planner", body, references: referenceListHtml(citedIds(body), entry) });
  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = file;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Builds the page for option `k` and starts the download. */
export function exportOption(app: App, charts: Charts, k: number, article: HTMLElement, ctx: ExportContext, name?: string) {
  const body = `<h1>Nutrient plan: ${esc(name ?? `option ${k}`)}</h1>
    ${intro(app, ctx, `Found on ${esc(longDate(ctx.when))}; `)}
    <h2>Who it was worked out for</h2>
    ${ctx.who}
    <div>${ctx.notes}</div>
    <h2>The option</h2>
    ${optionBody(app, charts, article)}`;
  void save(app, `Nutrient plan, ${name ?? `option ${k}`}`, body, exportFileName(k, new Date()));
}

/** One part of "Export all": a suggested option, or the day in "Build my own". */
export type ExportPart = { anchor: string; name: string; summary: string; article: HTMLElement; ctx: ExportContext; found: string };

/**
 * "Export all as HTML": every part in one file, with a contents list, the comparison table, and each part's own
 * show/hide sections, charts and recipes. Settings and notes shared by every part are shown once at the top;
 * otherwise each part shows its own.
 */
export function exportAll(app: App, charts: Charts, parts: ExportPart[], compare: string) {
  if (!parts.length) return;
  const whoOnce = sameForAll(parts.map((p) => p.ctx.who));
  const notesOnce = sameForAll(parts.map((p) => p.ctx.notes));
  const settingsUrl = sameForAll(parts.map((p) => p.ctx.settingsUrl)) ? parts[0].ctx : parts[parts.length - 1].ctx;
  const n = parts.length;
  const suggested = parts.filter((p) => p.anchor !== "own-day").length, own = parts.length > suggested;
  const title = n === 1 ? `Nutrient plan: ${parts[0].name}` : `Nutrient plans: ${suggested} suggested option${suggested === 1 ? "" : "s"}${own ? " and your own day" : ""}`;
  const section = (p: ExportPart) => {
    const own = [
      whoOnce ? "" : `<h3>Who it was worked out for</h3>${p.ctx.who}`,
      notesOnce || !p.ctx.notes.trim() ? "" : `<div>${p.ctx.notes}</div>`,
    ].join("");
    return `<section class="export-part" id="${esc(p.anchor)}">
      ${optionBody(app, charts, p.article, true)}
      <p class="small muted sans">${esc(p.found)}</p>
      ${own ? `<details class="more"><summary>Settings it was worked out with</summary><div class="details-body">${own}</div></details>` : ""}
    </section>`;
  };
  const body = `<h1>${esc(title)}</h1>
    ${intro(app, settingsUrl, "")}
    <nav aria-labelledby="h-contents" class="export-contents sans"><h2 id="h-contents">Contents</h2><ol>
      ${parts.map((p) => `<li><a href="#${esc(p.anchor)}">${esc(p.name)}</a> <span class="muted small">${esc(p.summary)}</span></li>`).join("")}
      ${compare ? `<li><a href="#export-compare">Compare options</a></li>` : ""}
    </ol></nav>
    ${whoOnce || notesOnce ? `<h2>Who it was worked out for</h2>${whoOnce ? parts[0].ctx.who : ""}${notesOnce && parts[0].ctx.notes.trim() ? `<div>${parts[0].ctx.notes}</div>` : ""}` : ""}
    ${parts.map(section).join("")}
    ${compare ? `<section id="export-compare" class="export-part"><h2>Compare options</h2>${compare}</section>` : ""}`;
  void save(app, title, body, allFileName(n, new Date()));
}
