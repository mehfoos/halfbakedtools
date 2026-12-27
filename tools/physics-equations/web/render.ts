// Build-time HTML for the contents, equation and quantity pages: formulas (KaTeX with MathML), cards and tables.
/// <reference types="astro/client" />
import katex from "katex";
import { referencesFor, type ReferenceFile } from "@site/lib/references.ts";
import references from "../references.json";
import { CONSTANTS, DEEPER_LINKS, ENTRIES, FAMILIES, FURTHER_LINKS, MEASURED, MODELS, NOT_CONNECTED, PRINCIPLES, QUANTITIES, SPECIAL_CASES, SUBJECTS, THEORIES, byId } from "./records.ts";
import type { DeeperLink, Entry, FurtherLink, Quantity, SpecialCase, Theory } from "./records.ts";
import type { Role } from "./foundations.ts";
import type { Equation, Node } from "./types.ts";
import { approximationsOf, calcEquation, childrenOf, fromSIValue, labelOfUnit, stepName, tagOf, tagsHtml, toSIValue, unitKey } from "./model.ts";
import { parseEquation, parseExpr, sym } from "./expr.ts";
import { toTeX } from "./print.ts";
import { esc, numText, plainNum, plainSym, withUnit } from "./format.ts";
import { checksOf, versionValues } from "./checks.ts";
import { analyse, dimTeX, isPlain, sameDimension } from "./dimensions.ts";
import { picturesOf } from "./pictures/index.ts";
import type { Dim } from "./types.ts";
import { SHAPES } from "./tables/shapes.ts";
import type { Table } from "./tables/tables.ts";
import { USES, bodyOf } from "./tables/uses.ts";
import { ancestors, condition, descendants, homesOf, linkUp, onlyRank } from "./maplinks.ts";
import { LETTERS } from "./forms.ts";
import type { Form } from "./forms.ts";
import { sameForms } from "./same-form.ts";
import { REST, STANDING, mapFile } from "./mapdata.ts";
import { STANDINGS, bandOf, markSvg, startText } from "./standing.ts";
import type { Near } from "./topics.ts";
import { SIGS, defaultState, otherVersion, solvableOf, unitsFor, variablesOf, type CalcData } from "./calculator.ts";

export const E = byId(ENTRIES), Q = byId(QUANTITIES), C = byId(CONSTANTS), F = byId(FAMILIES);

export const toolUrl = `${import.meta.env.BASE_URL.replace(/\/?$/, "/")}tools/physics-equations/`;
export const entryUrl = (id: string): string => `${toolUrl}${id}/`;
export const quantityUrl = (id: string): string => `${toolUrl}quantity-${id}/`;
export const subjectUrl = (subject: string): string => `${toolUrl}subject-${subject}/`;
export const principlesUrl = `${toolUrl}principles/`;
export const theoryUrl = (id: string): string => `${toolUrl}theory-${id}/`;
/** `id` is "<subject>--<topic>". */
export const topicUrl = (id: string): string => `${toolUrl}topic-${id}/`;

export const { cite } = referencesFor(references as ReferenceFile);

/** JSON that is safe inside a script element. */
export const json = (x: unknown): string => JSON.stringify(x).replace(/</g, "\\u003c");

export const maths = (x: Node | Equation, block = false): string =>
  katex.renderToString(toTeX(x), { displayMode: block, output: "htmlAndMathml" });
export const symHtml = (name: string, show?: string): string => maths(show ? parseExpr(show) : sym(name));
export const formula = (e: Entry, block = false): string => maths(parseEquation(e.formula), block);

/** The kind tag (and "Statement") shown on cards and page heads. */
export const tags = (e: Entry): string => tagsHtml(tagOf(e, ENTRIES), !!e.empirical, e.form === "statement", STANDING.get(e.id)!);

export function card(e: Entry, extra = "", attrs = ""): string {
  return `<a class="pe-card" href="${entryUrl(e.id)}"${attrs}><span>${tags(e)}</span><span class="pe-card-name">${esc(e.name)}</span><span class="pe-card-formula">${formula(e, true)}</span>${extra}</a>`;
}
export const cards = (list: Entry[]): string => `<div class="pe-cards">${list.map((e) => card(e)).join("")}</div>`;

export const entriesUsing = (qid: string): Entry[] => ENTRIES.filter((e) => Object.values(e.symbols).some((s) => s.q === qid));

const where = (x: { ref: string; where: string }): string => `${cite(x.ref)} <span class="muted">(${esc(x.where)})</span>`;

/** "section 5.1 Forces", but "Appendix B ..." and "Volume 3, ..." as they are. */
const placeOf = (section: string): string => (/^\d/.test(section) ? `section ${section}` : section);
/** The same without the title: "section 5.1", "Appendix B", "Part 3, section 2.2", "Volume 3". */
const shortPlace = (section: string): string => placeOf(/^(?:[\w.]*\d[\w.]*|(?:Appendix|Part|Volume) \w+(?:, section [\w.]+)?)/.exec(section)?.[0] ?? section);
/** Where in the source: "[1], section 3.4 …, equation 3.12". */
export function sourceLine(e: Entry, short = false): string {
  const numbered = /^\d/.test(e.source.eq);
  if (short) return `${cite(e.source.ref)}, ${numbered ? `equation ${esc(e.source.eq)}` : esc(shortPlace(e.source.section))}`;
  const section = `<a href="${esc(e.source.url)}" target="_blank" rel="noopener">${esc(placeOf(e.source.section))}</a>`;
  return `${cite(e.source.ref)}, ${section}, ${numbered ? `equation ${esc(e.source.eq)}` : `where the equation is ${esc(e.source.eq)}`}`;
}

/** The second source, for the same place: "[5], chapter 5, section 5.1, equation 5.8". */
export function secondLine(e: Entry): string {
  const s = e.checks?.second;
  return s ? `${cite(s.ref)}, ${esc(s.where)}` : "";
}
/** Whether what the equation says has been observed, where the entry has a word on it. */
export function observedNote(e: Entry): string {
  return e.observed ? `<p><b>Not observed so far.</b> ${lowered(e.observed.text)} ${e.observed.refs.map(where).join(" ")}</p>` : "";
}
/** How the second source puts the equation differently, and what a book that has only part of it says. */
export function secondNotes(e: Entry): string {
  const s = e.checks?.second;
  return (s?.note ? `<p>${lowered(s.note)}</p>` : "") + (s?.also ? `<p class="muted">${esc(s.also.name)} ${cite(s.also.ref)} was compared too. ${lowered(s.also.text)}</p>` : "");
}

/** Prose with its lowered letters: E_cm becomes E with a small cm below. */
export const lowered = (s: string): string => esc(s).replace(/([A-Za-zα-ωΑ-Ω])_(∞|[A-Za-zα-ωΑ-Ω0-9]+(?:,[a-z]+)?)/g, "$1<sub>$2</sub>");
// A name that starts with a person's name or a symbol keeps its capital.
const PROPER = /^(Alfvén|Biot|Coulomb|Curie|Debye|Einstein|Fresnel|Froude|Gibbs|Hall|Hamiltonian|Helmholtz|Henry|Hill|Hubble|Joule|Knudsen|Lagrangian|Landé|Mach|Madelung|Manning|Poisson|Prandtl|R factor|Rayleigh|Reynolds|Sellmeier|Stanton|Stokes|Toomre|V number|V parameter|Van)\b/;
const lowerName = (q: Quantity): string => (PROPER.test(q.name) ? q.name : q.name[0]!.toLowerCase() + q.name.slice(1));
const link = (e: Entry): string => `<a href="${entryUrl(e.id)}">${esc(e.name)}</a>`;

const linkOf = (id: string): DeeperLink | undefined => DEEPER_LINKS.find((l) => l.id === id);
/** Whether a deeper link names an equation the entry's own book does not, so that it changes the entry's place. */
const isNew = (l: DeeperLink): boolean => l.of.some((p) => p !== E[l.id].approxOf?.id && !E[l.id].from.some((f) => f.id === p));
const linkSource = (l: DeeperLink): string => `${where(l)}${l.second ? ` ${lowered(l.second.says)} ${where(l.second)}` : ""}`;
/** Said where a source has been read only in part. */
const PART_READ = `<span class="pe-pill pe-pill-warn">Not yet checked: this page was read only in part</span>`;
const listed = (l: string[]): string => (l.length > 1 ? `${l.slice(0, -1).join(", ")} and ${l.at(-1)}` : l[0]);
const caseSource = (c: SpecialCase): string => `${where(c)}${c.second ? ` ${where(c.second)}` : ""}`;
const casesOf = (id: string): SpecialCase[] => SPECIAL_CASES.filter((c) => c.id === id);
/** What a link does for an entry; a foundation's own book links are all context, because it is where this set starts. */
const roleOf = (id: string, p: string): Role => (REST.level(id) === 0 ? "context" : REST.links(id).find((l) => l.id === p)?.role ?? "context");
const furtherOf = (id: string): FurtherLink[] => FURTHER_LINKS.filter((l) => l.id === id);
const furtherSource = (l: FurtherLink): string => (l.ref ? where({ ref: l.ref, where: l.where! }) + (l.second ? ` ${lowered(l.second.says)} ${where(l.second)}` : "") : `<span class="pe-pill pe-pill-warn">No source read yet</span>`);
/** The lines under the formula that say where an empirical law comes from, and which way a general form and its approximation relate. */
export function approxNotes(e: Entry): string {
  const out: string[] = [];
  if (e.empirical) out.push(`<p class="pe-approx"><b>An empirical law.</b> It was found as a pattern in measurements. ${lowered(e.empirical.text)} ${where(e.empirical)}</p>`);
  for (const c of casesOf(e.id)) out.push(`<p class="pe-approx pe-case"><b>A special case.</b> ${c.when.startsWith("always: ") ? `It follows from ${link(E[c.of])}. ${esc(condition(c.when))}.` : `This is what ${link(E[c.of])} becomes when ${lowered(c.when)}.`} ${caseSource(c)}</p>`);
  const deeper = linkOf(e.id);
  if (deeper) out.push(`<p class="pe-approx pe-case"><b>${STANDING.get(e.id) === "measured" ? "What explains it." : deeper.of.some((p) => roleOf(e.id, p) === "premise") ? "What it follows from." : "How it is related."}</b> ${listed(deeper.of.map((p) => link(E[p])))}, when ${lowered(deeper.when)}. ${lowered(deeper.how)} ${linkSource(deeper)}</p>`);
  if (e.approxOf) out.push(`<p class="pe-approx"><b>An approximation.</b> It can be used in place of the general form, ${link(E[e.approxOf.id])}, when ${lowered(e.approxOf.when)}. ${where(e.approxOf)}</p>`);
  for (const a of approximationsOf(e.id, ENTRIES)) out.push(`<p class="pe-approx"><b>The general form.</b> A simpler version, ${link(a)}, can be used in its place when ${lowered(a.approxOf!.when)}. ${where(a.approxOf!)}</p>`);
  return out.join("");
}

/** "More about mass": the quantity in plain words, its other names and symbols, and its common values. */
function moreAbout(q: Quantity): string {
  return `<details class="pe-more"><summary>More about ${esc(lowerName(q))}</summary><div class="details-body">
      <p>${lowered(q.plain)}</p>
      ${q.aka.length ? `<p><b>Other names:</b> ${q.aka.map(esc).join("; ")}.</p>` : ""}
      ${q.otherSymbols.length ? `<p><b>Other symbols:</b> ${q.otherSymbols.map(lowered).join("; ")}.</p>` : ""}
      ${q.refValues.length ? `<p><b>Common values:</b></p><ul>${q.refValues.map((v) => `<li>${esc(v.label)}: ${esc(withUnit(v.value, v.unit, 10))} ${where(v)}</li>`).join("")}</ul>` : ""}
      <p><a href="${quantityUrl(q.id)}">Everything about ${esc(lowerName(q))}</a></p>
    </div></details>`;
}
/** A constant's value, how exact it is and where it comes from. */
function constantText(c: string): string {
  const k = C[c];
  return `${esc(k.printed ?? numText(k.value, 10))} ${esc(labelOfUnit(k.unit))}${k.exact ? " (exact)" : ` (uncertainty ${esc(k.uncertainty ?? "")})`}. ${where(k)}`;
}

/** The symbols of an entry that has no calculator of its own. */
export function symbolTable(e: Entry): string {
  const rows = Object.entries(e.symbols).map(([name, u]) => {
    const q = Q[u.q];
    return `<tr><th scope="row" class="pe-symcell">${symHtml(name, u.show)}</th><td>${lowered(u.meaning)}${moreAbout(q)}</td><td class="pe-unitcell">${q.si ? esc(labelOfUnit(q.si)) : "pure number"}</td></tr>`;
  });
  for (const c of e.constants) rows.push(`<tr><th scope="row" class="pe-symcell">${symHtml(c)}</th><td>${esc(C[c].name)}, a physical constant: ${constantText(c)}</td><td class="pe-unitcell">${esc(labelOfUnit(C[c].unit))}</td></tr>`);
  return `<div class="table-scroll"><table class="pe-symbols"><thead><tr><th scope="col">Symbol</th><th scope="col">Meaning</th><th scope="col">SI unit</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
}

export const dimHtml = (d: Dim): string => katex.renderToString(dimTeX(d), { output: "htmlAndMathml" });
const quantityLink = (q: Quantity): string => `<a href="${quantityUrl(q.id)}">${esc(lowerName(q))}</a>`;
/** Said wherever quantities share a dimension. */
export const NOT_THE_SAME = "Equal dimensions do not make two quantities the same thing. Torque and energy both have mass times length squared over time squared, but torque is a turning effect and energy is not.";

/** The dimensions of both sides, for the title of the folded section. */
export function dimensionsNote(e: Entry): string {
  const { both } = analyse(e, Q, C);
  return isPlain(both) ? "both sides are pure numbers" : `both sides: ${dimHtml(both)}`;
}

/** "Dimensions": both sides, each symbol, and each term where terms are added. */
export function dimensionsHtml(e: Entry): string {
  const a = analyse(e, Q, C), own = new Set(Object.values(e.symbols).map((u) => u.q));
  const others = isPlain(a.both) ? [] : sameDimension(a.both, QUANTITIES), shown = others.some((q) => own.has(q.id)) && others.length > 1;
  const rows = a.symbols.map(({ name, dim }) => `<tr><th scope="row" class="pe-symcell">${symHtml(name, e.symbols[name]?.show)}</th><td>${esc(e.symbols[name] ? Q[e.symbols[name].q].name : C[name].name)}</td><td class="pe-unitcell">${dimHtml(dim)}</td></tr>`).join("");
  const added = a.terms.length > 2 ? `<p>Only quantities of the same kind of dimension can be added, so each of these parts has the dimensions of the whole: ${a.terms.map((t) => `<span class="pe-term">${maths(t.node)}</span>`).join(", ")}.</p>` : "";
  return `<p class="pe-dimline">${isPlain(a.both) ? "Both sides are pure numbers: they have no dimensions." : `Both sides have the dimensions ${dimHtml(a.both)}.`}</p>
    <div class="table-scroll"><table><thead><tr><th scope="col">Symbol</th><th scope="col">Quantity</th><th scope="col">Dimensions</th></tr></thead><tbody>${rows}</tbody></table></div>
      ${added}
      <p class="muted">M is mass, L length, T time, I electric current, Θ temperature, N amount of substance and J luminous intensity ${cite("openstax-up1")} (section 1.4). A 1 stands for a pure number. If the two sides differed, the formula would be wrong. That they agree does not prove it right: a wrong number in front, such as 2 for ½, would not show.</p>
    ${shown ? `<p>These quantities have the same dimensions as the two sides: ${others.map(quantityLink).join(", ")}. ${NOT_THE_SAME}</p>` : ""}
    <p><a href="${toolUrl}?order=dimensions">Equations grouped by dimensions</a></p>`;
}

/** Text with X_abc shown as a subscript. */

/** The drawings of an entry, if it has any. */
export const picturesHtml = (e: Entry): string => picturesOf(e.id).map(({ place, p }) => `<figure class="pe-picture" data-picture="${place}">
    <svg viewBox="0 0 ${p.w} ${p.h}" role="img" aria-label="${esc(p.alt)}"><g class="pp-stage">${p.draw(p.still)}</g></svg>
    <figcaption>${p.loop ? `<button type="button" hidden aria-label="Play or pause the drawing">Play</button> ` : ""}<b>${esc(p.title)}${p.title.endsWith("?") ? "" : "."}</b> ${lowered(p.caption)} <span class="muted">Drawn for this site from the formula, not to scale unless the caption says so (<a href="${toolUrl}methods/#drawings">about the drawings</a>).${p.sources ? ` Values: ${p.sources.map((s) => `${cite(s.ref)} (${esc(s.where)})`).join("; ")}.` : ""}</span></figcaption>
  </figure>`).join("");

const whole = linkUp(mapFile()), outward = linkUp(mapFile(undefined, "foundations")), homes = homesOf(outward);
/** How many of an entry's consequences are shown as cards; the rest are in a list. */
const LEADS_SHOWN = 5;

/** What an entry follows from and what it leads to. Only premises have cards; what an entry merely names or is compared with is a folded list. */
export function connections(e: Entry): string {
  const item = (k: Entry, text: string): string => `<div class="pe-link-item">${card(k)}<p>${text}</p></div>`;
  type Row = { id: string; text: string };
  const general = e.approxOf, special = casesOf(e.id), l = linkOf(e.id), replaced = special.length > 0 || (!!l && isNew(l));
  const book: Row[] = e.from.filter((f) => f.id !== general?.id).map((f) => ({ id: f.id, text: lowered(f.how) }));
  if (general) book.unshift({ id: general.id, text: `This equation can stand in for its general form when ${lowered(general.when)}. ${where(general)}` });
  const deep: Row[] = [...special.map((c) => ({ id: c.of, text: `${lowered(condition(c.when))}.` })), ...(l && isNew(l) ? l.of.map((id) => ({ id, text: roleOf(e.id, id) === "context" ? lowered(l.how) : `${lowered(condition(l.when))}.` })) : [])];
  const added: Row[] = furtherOf(e.id).map((x) => ({ id: x.of, text: `${lowered(x.how)} ${furtherSource(x)}` }));
  const linked = [...(replaced ? deep : book), ...added], of = (role: Role): Row[] => linked.filter((x) => roleOf(e.id, x.id) === role);
  const cardsOf = (rows: Row[]): string => rows.map((x) => item(E[x.id], x.text)).join("");
  /** A line that names some equations, and unfolds into what each has to do with this one. */
  const folded = (title: string, rows: Row[]): string => (rows.length ? `<details class="pe-also"><summary>${title}: ${rows.map((x) => esc(E[x.id].name)).join(", ")}</summary><ul>${rows.map((x) => `<li>${link(E[x.id])}. ${x.text}</li>`).join("")}</ul></details>` : "");
  const premises = of("premise"), names = of("quantity"), context = of("context"), start = REST.level(e.id) === 0;
  const inSource = `<p class="muted">${e.from.length || linked.length ? "In its own book" : "Nothing in this set. In the source"} it is stated ${e.kind === "definition" ? "as a definition" : e.kind === "law" ? "as a law" : "as a result"}, without being derived from another equation here. ${cite(e.source.ref)}</p>`;
  const left = premises.length ? `<h3>${special.length && !added.length ? "A special case of" : "Follows from"}</h3>${cardsOf(premises)}${folded("Quantities it uses", names)}${folded("Related", context)}`
    : start ? `<h3>Follows from</h3><p class="muted">Nothing here: ${startText(STANDING.get(e.id)!)}.</p>`
    : names.length ? `<h3>Uses</h3>${cardsOf(names)}${folded("Related", context)}` : `<h3>Follows from</h3>${e.from.length || linked.length ? `<p class="muted">Nothing here: ${startText(STANDING.get(e.id)!)}.</p>` : inSource}${folded("Related", context)}`;
  const own = replaced || start ? `${folded("In its own book", book)}${book.length ? "" : inSource}` : "";

  const simpler = SPECIAL_CASES.filter((c) => c.of === e.id).sort((a, b) => REST.level(a.id) - REST.level(b.id) || REST.reach(b.id) - REST.reach(a.id));
  const caseItems = simpler.map((c) => item(E[c.id], `${lowered(condition(c.when))}. ${caseSource(c)}`)).join("");
  const resting = new Map(childrenOf(e.id, ENTRIES).map((k) => [k, descendants(whole, k.id).size]));
  const isApprox = (k: Entry): number => Number(k.approxOf?.id === e.id);
  /** A book's link counts here unless the entry only names this equation. Where another source's link took its place, it is still the book's step. */
  const steps = (k: Entry): boolean => !REST.links(k.id).some((x) => x.id === e.id && x.role !== "premise");
  const sorted = [...resting.keys()].sort((a, b) => isApprox(b) - isApprox(a) || resting.get(b)! - resting.get(a)! || a.level - b.level), kids = sorted.filter(steps), uses = sorted.filter((k) => !steps(k));
  const why = (k: Entry): string => isApprox(k)
    ? `When ${lowered(k.approxOf!.when)}, this simpler version can be used in its place. ${where(k.approxOf!)}`
    : lowered(k.from.find((f) => f.id === e.id)!.how);
  // One more card takes no more room than the button that would hide it.
  const cut = kids.length > LEADS_SHOWN + 1, first = cut ? kids.slice(0, LEADS_SHOWN) : kids;
  const byTopic = (list: Entry[]): string => SUBJECTS.flatMap((s) => s.topics.map((t) => ({ name: `${s.name}: ${t.name}`, id: `${s.id}--${t.id}`, list: list.filter((k) => k.subject === s.id && k.topic === t.id) }))).filter((g) => g.list.length)
    .map((g) => `<h4><a href="${topicUrl(g.id)}">${esc(g.name)}</a></h4><ul>${g.list.map((k) => `<li>${link(k)}. <span>${why(k)}</span></li>`).join("")}</ul>`).join("");
  const all = (list: Entry[], title: string): string => `<details class="pe-all"><summary>${title}</summary><div class="details-body">${byTopic(list)}</div></details>`;
  const led = DEEPER_LINKS.filter((x) => x.of.includes(e.id) && isNew(x) && roleOf(x.id, e.id) === "premise").sort((a, b) => REST.level(a.id) - REST.level(b.id) || REST.reach(b.id) - REST.reach(a.id));
  const others = (x: DeeperLink): string => (x.of.length > 1 ? `Together with ${listed(x.of.filter((p) => p !== e.id).map((p) => link(E[p])))}, when` : "When");
  const ledItems = led.map((x) => item(E[x.id], x.when.startsWith("always: ") ? `${lowered(condition(x.when))}. ${where(x)}` : `${others(x)} ${lowered(x.when)}. ${where(x)}`));
  const further = FURTHER_LINKS.filter((x) => x.of === e.id && !x.role && !resting.has(E[x.id])).sort((a, b) => REST.level(a.id) - REST.level(b.id) || REST.reach(b.id) - REST.reach(a.id));
  const outside = [...ledItems, ...further.map((x) => item(E[x.id], `${lowered(x.how)} ${furtherSource(x)}`))], more = outside.length > LEADS_SHOWN + 1 ? outside.slice(LEADS_SHOWN) : [];
  const outsideHtml = outside.length ? `<h3>${caseItems ? "Also leads" : "Leads"} to, in other sources</h3>${outside.slice(0, outside.length - more.length).join("")}${more.length ? `<details class="pe-also"><summary>${more.length} more</summary>${more.join("")}</details>` : ""}` : "";
  return `<div class="pe-links">
    <div>${left}${own}</div>
    <div>${caseItems ? `<h3>Contains, as special cases</h3>${caseItems}` : ""}${outsideHtml}${kids.length || !(caseItems || outside.length) ? `<h3>${caseItems || outside.length ? "In the books it leads to" : "Leads to"}</h3>${cut ? `<p class="muted">${kids.length} equations. First, ${kids.some(isApprox) ? "its simpler version, then those" : `the ${LEADS_SHOWN}`} on which the most others rest.</p>` : ""}${first.map((k) => item(k, why(k))).join("") || `<p class="muted">${uses.length ? "No equation here follows from it. Those below only use it." : "Nothing in this set yet."}</p>`}` : ""}</div>
  </div>
  ${cut ? all(kids, `Show all ${kids.length} equations it leads to`) : ""}${uses.length ? all(uses, `${uses.length === 1 ? "1 equation only uses" : `${uses.length} equations only use`} it, or ${uses.length === 1 ? "is" : "are"} compared with it`) : ""}
  ${e.derivation ? `<p class="pe-derivation"><b>How the source gets there:</b> ${lowered(e.derivation)} The source's own text is in ${cite(e.source.ref)}, <a href="${esc(e.source.url)}" target="_blank" rel="noopener">${esc(placeOf(e.source.section))}</a>.</p>` : ""}`;
}

/** The topics or subjects on either side of one, and the equations that join them. */
export function nearHtml(n: { from: Near[]; to: Near[] }, urlOf: (id: string) => string, what: string): string {
  const shown = 6;
  const list = (l: Near[], none: string): string => l.length
    ? `<ul>${l.slice(0, shown).map((x) => `<li><a href="${urlOf(x.id)}">${esc(x.name)}</a> <span class="muted">through ${x.via.map((id) => link(E[id])).join(" and ")}${x.n > x.via.length ? " most of all" : ""}</span></li>`).join("")}</ul>${l.length > shown ? `<p class="muted">and ${l.length - shown} more</p>` : ""}`
    : `<p class="muted">${none}</p>`;
  if (!n.from.length && !n.to.length) return "";
  return `<section><h2>Around this ${what}</h2><div class="pe-near">
    <div><h3>It builds on</h3>${list(n.from, "Nothing outside it in this set.")}</div>
    <div><h3>It leads to</h3>${list(n.to, "Nothing outside it in this set yet.")}</div>
  </div></section>`;
}

/** An entry and everything it rests on, back to the foundations: the data for the drawing, and the same as a list by step. */
export function path(e: Entry): { data: ReturnType<typeof mapFile>; list: string; n: number } {
  const ids = new Set([e.id, ...ancestors(outward, e.id)]), data = mapFile(ids, "foundations");
  const rows: Entry[][] = [];
  for (const x of data.entries) (rows[x.depth] ??= []).push(E[x.id]);
  const list = ids.size === 1
    ? `<p>This is a starting point: it rests on nothing else in this set.</p>`
    : rows.map((row, i) => `<h3>${stepName(i)}</h3><ul>${row.map((x) => `<li>${x.id === e.id ? `<b>${esc(x.name)}</b> (this page)` : link(x)}${REST.parents(x.id).length ? `<span class="muted">, from: ${REST.parents(x.id).map((p) => esc(E[p].name)).join("; ")}</span>` : ""}</li>`).join("")}</ul>`).join("");
  return { data, list, n: ids.size - 1 };
}

// ---------- equations of the same form ----------

export const forms = sameForms(ENTRIES, REST.reach);
const FORMS_SHOWN = 5, LETTERS_SHOWN = 5;

/** The equations with the same mathematical form as this one, side by side with it: which quantity stands where. */
export function sameFormHtml(e: Entry): string {
  const s = forms.get(e.id);
  if (!s) return "";
  const { form, others } = s, all = [{ e, form }, ...others];
  const letters = form.names.map((_, i) => maths(sym(LETTERS[i])));
  const cell = (x: { e: Entry; form: Form }, i: number): string => {
    const n = x.form.names[i], group = x.form.groups[n] ?? [[n, 1]], symbol = (m: string): string => symHtml(m, x.e.symbols[m].show);
    const name = (m: string): string => esc(Q[x.e.symbols[m].q].name);
    const up = group.filter(([, p]) => p > 0), down = group.filter(([, p]) => p < 0);
    const side = (l: typeof group, f: (m: string) => string, by: string): string => l.map(([m]) => f(m)).join(by);
    if (group.length === 1 && up.length) return `${symbol(n)} <span class="pe-formq">${name(n)}</span>`;
    const over = (f: (m: string) => string, by: string, slash: string): string =>
      `${up.length ? side(up, f, by) : "1"}${down.length ? `${slash}${down.length > 1 ? `(${side(down, f, by)})` : side(down, f, by)}` : ""}`;
    return `${over(symbol, " ", " / ")} <span class="pe-formq">${over(name, " × ", " ÷ ")}</span>`;
  };
  const wide = form.names.length <= LETTERS_SHOWN;
  const cut = others.length > FORMS_SHOWN + 1, first = cut ? all.slice(0, FORMS_SHOWN + 1) : all, more = cut ? others.slice(FORMS_SHOWN) : [];
  const subject = (x: Entry): string => esc(SUBJECTS.find((y) => y.id === x.subject)!.name);
  const row = (x: { e: Entry; form: Form }): string => `<tr${x.e === e ? ` class="pe-here"` : ""}>
    <th scope="row">${x.e === e ? `<b>${esc(e.name)}</b> <span class="muted">this page</span>` : `${link(x.e)} <span class="muted">${subject(x.e)}</span>`}<div class="pe-formf">${formula(x.e)}</div></th>
    ${wide ? form.names.map((_, i) => `<td><i aria-hidden="true">${letters[i]}</i>${cell(x, i)}</td>`).join("") : ""}</tr>`;
  const list = more.length ? `<details class="pe-all"><summary>Show the other ${more.length}</summary><div class="details-body">${SUBJECTS.map((y) => ({ y, l: more.filter((x) => x.e.subject === y.id) })).filter((g) => g.l.length)
    .map((g) => `<h4>${esc(g.y.name)}</h4><ul>${g.l.map((x) => `<li>${link(x.e)} <span class="pe-formf">${formula(x.e)}</span></li>`).join("")}</ul>`).join("")}</div></details>` : "";
  return `<h3 id="same-form">The same mathematical form</h3>
    <p>Without its number factors and constants of nature, this equation reads ${maths(form.pattern)}. So ${others.length === 1 ? "does one other here" : `do ${others.length} others here`}. Side by side, each quantity has a partner that plays the same part.</p>
    <p class="muted">Found by calculation from the formulas. It does not mean that the physics is related. <a href="${toolUrl}methods/#same-form">How it is found</a>.</p>
    <table class="pe-forms"><thead><tr><th scope="col">Equation</th>${wide ? letters.map((l) => `<th scope="col">${l}</th>`).join("") : ""}</tr></thead><tbody>${first.map(row).join("")}</tbody></table>${list}`;
}

// ---------- from the foundations ----------

export const theoryOf = (id: string): Theory | undefined => THEORIES.find((t) => t.equations.includes(id));
/** The shortest way to an entry, itself included, through entries that stand as it does. */
const wayTo = (id: string): string[] => { const way: string[] = []; for (let x: string | null = id; x; x = homes[x].up) way.unshift(x); return way; };
/** Why an entry follows from the one before it: the condition of a special case, or the words of the source's own step. */
function stepText(id: string, from: string): string {
  const e = E[id], c = casesOf(id).find((x) => x.of === from);
  if (c) return `${lowered(condition(c.when))}: ${lowered(/^(Gauss|Ampère|Maxwell|Newton|Schrödinger|Boltzmann|Planck|Gibbs|Poisson)/.test(c.how) ? c.how : lowerFirst(c.how))} ${caseSource(c)}`;
  const l = linkOf(id);
  if (l && isNew(l) && l.of.includes(from)) {
    const also = REST.parents(id).filter((p) => p !== from);
    return `${lowered(condition(l.when))}. ${lowered(l.how)} ${linkSource(l)}${also.length ? ` <span class="muted">It also uses ${listed(also.map((o) => link(E[o])))}.</span>` : ""}`;
  }
  const x = furtherOf(id).find((y) => y.of === from), rest = REST.parents(id).filter((p) => p !== from), alsoUses = rest.length ? ` <span class="muted">It also uses ${listed(rest.map((o) => link(E[o])))}.</span>` : "";
  if (x) return `${lowered(x.how)} ${furtherSource(x)}${alsoUses}`;
  if (e.approxOf?.id === from) return `When ${lowered(e.approxOf.when)}. ${where(e.approxOf)}`;
  const f = e.from.find((y) => y.id === from);
  return `${f ? lowered(f.how) : ""}${alsoUses}`;
}

/** Whether one entry is among all that another rests on. */
const restsOn = (id: string, on: string): boolean => ancestors(outward, id).has(on);
/** What rests on a starting principle and on nothing weaker, whichever way is the shortest. */
export const fromPrinciple = (id: string): Entry[] => ENTRIES.filter((e) => STANDING.get(e.id) === "from-principle" && restsOn(e.id, id));

/** The line under an equation's name: how it stands in the set, and by which equations it goes back to its starting point. */
export function pathLine(e: Entry): string {
  const theory = theoryOf(e.id), way = wayTo(e.id), crumbs = way.map((x) => (x === e.id ? `<b>${esc(E[x].name)}</b>` : link(E[x]))).join(" › ");
  const s = STANDING.get(e.id)!, model = MODELS[e.id], measured = MEASURED[e.id], gap = NOT_CONNECTED[e.id], principle = PRINCIPLES.equations.find((p) => p.id === way[0]);
  const line = (text: string, name = `${STANDINGS[s].name}.`): string => `<p class="pe-way">${markSvg(s)} <b>${name}</b> ${text}</p>`;
  const chain = way.length > 1 ? ` <span class="pe-crumbline">${crumbs}</span>` : "", source = (x: { ref?: string; where?: string }): string => (x.ref ? ` ${where({ ref: x.ref, where: x.where! })}` : "");
  const theories = (ids: string[]): string => listed(ids.map((id) => { const t = THEORIES.find((x) => x.id === id)!; return `<a href="${theoryUrl(id)}">${lowerFirst(t.name)}</a>`; }));
  if (theory) return line(`${esc(theory.basis.says)} ${where(theory.basis)}`, `A foundation of <a href="${theoryUrl(theory.id)}">${lowerFirst(theory.name)}</a>.`);
  if (s === "from-foundation") {
    const first = theoryOf(way[0])!, more = REST.theories(e.id).filter((id) => id !== first.id);
    return line(`<a href="${theoryUrl(first.id)}">${esc(first.name)}</a>: ${crumbs}${more.length ? `<br><span class="muted">Other things it rests on go back to ${theories(more)}.</span>` : ""}`);
  }
  if (s === "principle") return line(`${esc(principle!.text)} ${principle!.sources.map(where).join(" ")} <a href="${principlesUrl}">What this means</a>.`, `A starting principle: ${principle!.short}.`);
  const partly = REST.theories(e.id), rests = partly.length ? `<br><span class="muted">Other things it rests on go back to ${theories(partly)}.</span>` : "";
  // Definitions rest on no theory; a few belong to one because of what it is written in.
  if (bandOf(s) === "definition" && partly.length) return line(`${esc(STANDINGS[s].says)}${chain} It belongs to ${theories(partly)}.`);
  const second = PRINCIPLES.equations.filter((p) => p.id !== way[0] && restsOn(e.id, p.id)), also = second.length ? `<br><span class="muted">It also rests on another starting principle: ${listed(second.map((p) => `<a href="${entryUrl(p.id)}">${p.short}</a>`))}.</span>` : "";
  if (s === "from-principle") return line(crumbs + also + rests, `From a <a href="${principlesUrl}">starting principle</a>, ${principle!.short}.`);
  if (model) return line(`${lowered(model.text)}${source(model)}${model.partRead ? ` ${PART_READ}` : ""}`);
  if (measured) return line(`${lowered(measured.text)}${source(measured)}`);
  if (s === "gap") return line(gap ? `${lowered(gap)} This is a gap in this set, not a foundation.` : `It rests on an equation that is not connected yet.${chain}`);
  return line(`${esc(STANDINGS[s].says)}${chain}${rests}`);
}
const lowerFirst = (s: string): string => s[0].toLowerCase() + s.slice(1);

/** The same way as a picture: one row for each equation, with the reason for the step to it. */
export function chainHtml(e: Entry): string {
  const way = wayTo(e.id);
  if (way.length < 2) return "";
  const from = homes[e.id].sort;
  return `<h3>The way here ${{ foundation: "from the foundations", principle: "from a starting principle", measured: "from a measured law", model: "from a model", definition: "from a definition", gap: "from an equation that is not connected yet" }[from]}</h3>
    <ol class="pe-chain">${way.map((x, i) => `<li${x === e.id ? ` class="pe-here"` : ""}>${i ? `<p class="pe-step">${stepText(x, way[i - 1])}</p>` : ""}<div class="pe-chainbox"><span>${x === e.id ? `<b>${esc(E[x].name)}</b>` : link(E[x])}</span><span class="pe-chainf">${formula(E[x])}</span></div></li>`).join("")}</ol>`;
}

const keyLaws = linkUp(onlyRank(outward, "laws")), keyHomes = homesOf(keyLaws);
/** The key laws that hang under some of the foundations, each under the law before it, as an indented list with the reason for each step. */
export function lawTree(roots: string[]): string {
  const under = (id: string): string[] => keyLaws.entries.filter((k) => keyHomes[k.id].up === id).map((k) => k.id).sort((a, b) => REST.reach(b) - REST.reach(a));
  const why = (id: string, from: string): string => {
    const way = wayTo(id), between = way.slice(way.indexOf(from) + 1, -1);
    return between.length ? `Through ${between.map((x) => link(E[x])).join(", then ")}.` : stepText(id, from);
  };
  const row = (id: string, from?: string): string => `<li><div class="pe-row"><span class="pe-row-name">${link(E[id])}</span><span class="pe-row-formula">${formula(E[id])}</span>${from ? `<p>${why(id, from)}</p>` : ""}</div>${under(id).length ? `<ul>${under(id).map((k) => row(k, id)).join("")}</ul>` : ""}</li>`;
  return `<ul class="pe-tree">${roots.map((r) => row(r)).join("")}</ul>`;
}
/** Everything whose place goes back to one of some starting points: those of a theory, or the starting principles. */
export const inTheory = (roots: string[]): Entry[] => ENTRIES.filter((e) => roots.includes(homes[e.id].root));
/** The key laws that go back to some starting points, with these, for a picture. */
export const theoryPart = (roots: string[]): ReturnType<typeof mapFile> => {
  const ids = new Set(keyLaws.entries.filter((k) => roots.includes(keyHomes[k.id].root)).map((k) => k.id));
  return { ...keyLaws, entries: keyLaws.entries.filter((k) => ids.has(k.id)).map((k) => ({ ...k, from: k.from.filter((p) => ids.has(p)) })) };
};

// ---------- calculator ----------

/** Where the values of the tables and the shapes come from. */
const TABLE_REFS = [...new Set([...Object.values(import.meta.glob<{ default: Table }>("../data/tables/*.json", { eager: true })).flatMap((t) => (t.default.sheets ?? []).map((s) => s.ref)), ...SHAPES.flatMap((g) => g.shapes.map((s) => s.ref))])];
/** Only the records the named calculators use: the entries, what they expand, and the other version to compare with. */
export function calcData(ids: string[]): CalcData {
  const d: CalcData & { uses: NonNullable<CalcData["uses"]> } = { ids, entries: {}, quantities: {}, constants: {}, families: {}, cites: {}, uses: {} };
  for (const id of ids) if (USES[id]) d.uses[id] = USES[id];
  if (Object.keys(d.uses).length) for (const r of TABLE_REFS) d.cites[r] = cite(r);
  const add = (id: string): void => {
    if (d.entries[id]) return;
    const e = (d.entries[id] = E[id]);
    for (const x of Object.values(e.expand ?? {})) add(x.entry);
    for (const s of Object.values(e.symbols)) d.quantities[s.q] = Q[s.q];
    for (const c of e.constants) { d.constants[c] = C[c]; d.cites[C[c].ref] = cite(C[c].ref); }
    d.cites[e.source.ref] = cite(e.source.ref);
    if (e.family) {
      d.families[e.family] = F[e.family];
      for (const v of F[e.family].versions) add(v.entry);
    }
  };
  ids.forEach(add);
  return d;
}

/** Hides what needs JavaScript when there is none. The rows of a calculator then remain as a table of the symbols. */
export const noScript = `<noscript><style>.pe-js { display: none !important; } .pe-nojs { display: inline !important; }</style><p class="notice info">The calculator and graph need JavaScript. Everything else on this page works without it.</p></noscript>`;

/** The calculator and graph as they stand before any script runs. Each symbol has one row: its meaning, a value, a unit and common values. */
export function calculatorHtml(d: CalcData, id: string): string {
  const e = d.entries[id];
  const st = defaultState(d, e);
  const vars = variablesOf(d, e);
  const option = (value: string, label: string, on = false): string => `<option value="${esc(value)}"${on ? " selected" : ""}>${esc(label)}</option>`;
  const si = (unit: string): string => `<span class="pe-nojs muted">${unit ? `SI unit: ${esc(labelOfUnit(unit))}` : "pure number"}</span>`;
  const told = new Set<string>();
  const fields = [...new Set([...Object.keys(e.symbols), ...vars])].map((v) => {
    const u = e.symbols[v], q = Q[u.q];
    // A quantity that two symbols share, such as the pressure at two points, is explained once.
    const more = told.has(q.id) ? "" : moreAbout(q);
    told.add(q.id);
    // In a vector equation the symbol is shown as the formula prints it; the calculator works with its size or component.
    const drawn = u.show ? `<span class="pe-fsym">${symHtml(v, u.show)}</span><span data-sym="${v}" hidden>${symHtml(v)}</span>` : `<span class="pe-fsym" data-sym="${v}">${symHtml(v)}</span>`;
    if (!vars.includes(v)) {
      return `<div class="pe-field">
      <div class="pe-what">${drawn}<span>${lowered(u.meaning)}</span></div>
      <div class="pe-field-row"><span class="muted">Not needed by the calculator</span></div>
      ${more}
    </div>`;
    }
    const units = unitsFor(d, e, v);
    const unitSel = units.length > 1 || units[0] !== ""
      ? `<select data-unit="${v}" aria-label="Unit of ${esc(plainSym(v))}">${units.map((x) => option(x, labelOfUnit(x) || "no unit", st.units[v] === x)).join("")}</select>`
      : "";
    const use = bodyOf(id, v)?.[v];
    const pick = q.refValues.length || use
      ? `<select class="pe-pick" data-pick="${v}" aria-label="Common values of ${esc(lowerName(q))}">${option("", q.refValues.length ? "Common values…" : "Find a value…")}${q.refValues.map((r, i) => option(String(i), `${r.label}: ${withUnit(r.value, r.unit, 10)}`)).join("")}${use ? option("table", use.startsWith("shape:") ? "Work it out from a shape…" : "Look up in a table…") : ""}</select>`
      : "";
    return `<div class="pe-field${v === st.unknown ? " pe-unknown" : ""}" data-field="${v}">
      <label class="pe-what" for="v-${id}-${v}">${drawn}<span>${lowered(u.meaning)}</span></label>
      <div class="pe-field-row">${si(q.si)}<span class="pe-js pe-entrybox">
        <input class="pe-num" type="text" inputmode="decimal" autocomplete="off" id="v-${id}-${v}" data-value="${v}" placeholder="number"${v === st.unknown ? " hidden" : ""}>
        <span class="pe-out" data-out="${v}"></span>
        ${unitSel}${pick}
      </span></div>
      ${more}
    </div>`;
  }).join("");
  const consts = e.constants.map((c) => `<div class="pe-field">
      <label class="pe-what" for="c-${id}-${c}"><span class="pe-fsym" data-sym="${c}">${symHtml(c)}</span><span>${esc(C[c].name)}, a constant</span></label>
      <div class="pe-field-row">${si(C[c].unit)}<span class="pe-js pe-entrybox">
        <input class="pe-num" type="text" inputmode="decimal" autocomplete="off" id="c-${id}-${c}" data-const="${c}" value="${esc(plainNum(C[c].value))}">
        <span class="muted pe-constunit">${esc(labelOfUnit(C[c].unit))}</span>
        <button type="button" class="link" data-reset="${c}" hidden>Reset</button>
      </span></div>
      <details class="pe-more"><summary>Its value and source</summary><div class="details-body"><p>${constantText(c)}</p></div></details>
    </div>`).join("");
  const simp = (e.simplifications ?? []).map((s, i) => `<li><button type="button" class="small" data-simp="${i}">${esc(s.title)}</button> <span>${lowered(s.text)}${s.result ? ` The formula becomes ${maths(parseEquation(s.result))}.` : ""} ${where(s)}</span></li>`).join("");
  const other = otherVersion(d, e);
  const num = (data: string, label: string, extra = ""): string => `<label>${label} <input class="pe-short" type="text" inputmode="decimal" autocomplete="off" ${data}${extra}></label>`;
  return `<div class="pe-calc" data-calc="${id}">
    ${e.calc ? `<p class="muted">${lowered(e.calc.note)} It uses ${maths(calcEquation(e, d.entries))}.</p>` : ""}
    ${e.expand ? `<p class="muted">The calculator writes ${Object.keys(e.expand).map((k) => symHtml(k)).join(", ")} out in full:</p><div class="pe-mathblock">${maths(calcEquation(e, d.entries), true)}</div>` : ""}
    <div class="pe-calc-top pe-js">
      <label for="k-${id}">Find</label>
      <select id="k-${id}" data-unknown>${solvableOf(d, e).map((v) => option(v, `${plainSym(v)}: ${e.symbols[v].meaning}`, st.unknown === v)).join("")}</select>
      ${e.example ? `<button type="button" class="primary" data-example>Load the source's example</button>` : ""}
      <button type="button" data-clear>Clear</button>
    </div>
    ${vars.filter((v) => e.symbols[v].noSolve).map((v) => `<p class="muted pe-js">${lowered(e.symbols[v].noSolve!)}</p>`).join("")}
    <div class="pe-fields">${fields}${consts}</div>
    ${simp ? `<div class="pe-simp pe-js"><p><b>Suggested values</b></p><ul>${simp}</ul></div>` : ""}
    <p class="pe-filled pe-js" data-filled aria-live="polite" hidden></p>
    <div class="pe-result pe-js" data-result aria-live="polite"></div>
    <details class="pe-working pe-js" data-working hidden><summary>Show the working</summary><div class="details-body"></div></details>
    <p class="pe-figs pe-js"><label>Figures shown <select data-sig>${SIGS.map((n) => option(String(n), String(n), st.sig === n)).join("")}</select></label></p>
    <div class="pe-js pe-graphbox">
      <h3>Graph</h3>
      <div class="pe-controls">
        <label>Across: <select data-gx aria-label="Quantity along the bottom of the graph"></select></label>
        ${num("data-gmin", "from")}
        ${num("data-gmax", "to")}
        <span class="muted" data-gxunit></span>
        ${other ? `<label class="pe-check"><input type="checkbox" data-gcompare> Compare with the other version: ${esc(other.label)}</label>` : ""}
      </div>
      <div class="pe-graph" data-graph></div>
      <details class="pe-graphmore" data-gmore><summary>More graph settings <span class="summary-note">several curves, limits, log scales</span></summary><div class="details-body">
        <div class="pe-controls">
          <label>Also vary: <select data-g2 aria-label="A second quantity, drawn as several curves"></select></label>
          <label>values <input class="pe-num" type="text" autocomplete="off" data-g2v placeholder="for example 1, 2, 5"></label>
          <span class="muted" data-g2unit></span>
        </div>
        <div class="pe-controls">
          ${num("data-gymin", "Up from", ` placeholder="auto"`)}
          ${num("data-gymax", "to", ` placeholder="auto"`)}
          <label class="pe-check"><input type="checkbox" data-glogx> Log scale across</label>
          <label class="pe-check"><input type="checkbox" data-glogy> Log scale up</label>
        </div>
      </div></details>
    </div>
  </div>`;
}

/** The solved cases of a statement, each with its own conditions and calculator. Where there are several, each opens on a click. */
export function solvedCases(e: Entry, d: CalcData): string {
  const list = e.solved ?? [];
  return list.map((s) => {
    const t = E[s.entry];
    return `<details class="pe-solved"${list.length === 1 ? " open" : ""}><summary><span>${lowered(s.when)}</span> <span class="pe-solvedf">${formula(t)}</span></summary><div class="details-body"><p><a href="${entryUrl(t.id)}">Open this equation's own page</a></p><ul class="pe-assume">${t.assumptions.map((a) => `<li>${lowered(a)}</li>`).join("")}</ul>${calculatorHtml(d, t.id)}</div></details>`;
  }).join("");
}

// ---------- versions and checks ----------

export function familyBox(e: Entry): string {
  if (!e.family) return "";
  const fam = F[e.family], c = fam.compare;
  const fullId = fam.versions[0].entry === e.id ? fam.versions[1].entry : e.id;
  const simple = E[fam.versions[0].entry];
  const xq = Q[simple.symbols[c.x].q], yUnit = labelOfUnit(Q[simple.symbols[c.y].q].si);
  const rows = c.xValues.map((xv) => {
    const x = toSIValue(xv, c.xUnit);
    const { simple: a, full: b } = versionValues(fam, fullId, x, E, C);
    const diff = (a - b) / b * 100;
    return `<tr><td>${esc(numText(xv))} ${esc(labelOfUnit(c.xUnit))}</td><td>${esc(numText(fromSIValue(x, xq.si), 3))} ${esc(labelOfUnit(xq.si))}</td><td>${esc(numText(a, 5))} ${esc(yUnit)}</td><td>${esc(numText(b, 5))} ${esc(yUnit)}</td><td>${esc(numText(Math.abs(diff), Math.abs(diff) < 0.001 ? 2 : 3))} %</td></tr>`;
  }).join("");
  const fixed = Object.entries(c.fixed).map(([s, [v, u]]) => `${plainSym(s)} = ${withUnit(v, u)}`).join(", ");
  return `<section>
    <h2>Simple and fuller versions</h2>
    <div class="pe-cards pe-two">${fam.versions.map((v) => card(E[v.entry], `<span class="pe-card-extra">${esc(v.label)}${v.entry === e.id ? " · this page" : ""}</span>`)).join("")}</div>
    <ul>${fam.ignores.map((t) => `<li>${lowered(t)}</li>`).join("")}</ul>
    <p>${lowered(fam.limit)} ${where(fam)}</p>
    <h3>How far apart are they?</h3>
    <p class="muted">Worked out here for ${esc(fixed)}. The last column is how much the simple version differs from the fuller one.</p>
    <div class="table-scroll"><table class="pe-numbers"><thead><tr><th scope="col" colspan="2">${xq.id === "velocity" ? "Speed" : esc(xq.name)}</th><th scope="col">Simple</th><th scope="col">Fuller</th><th scope="col">Difference</th></tr></thead><tbody>${rows}</tbody></table></div>
  </section>`;
}

const CHECK = {
  pass: ["✓ Pass", "pe-pill-good"], fail: ["✗ Fails", "pe-pill-bad"],
  todo: ["Not yet checked", "pe-pill-warn"], na: ["Does not apply", "pe-pill-quiet"],
} as const;

/** The checks in one line, for the title of the folded section: anything short of a pass is named first. */
export function checksNote(e: Entry): string {
  const got = checksOf(e, { E, Q, C, families: FAMILIES }), of = (state: string) => got.filter((c) => c.state === state);
  const bad = [...of("fail").map((c) => `fails: ${c.name}`), ...of("todo").map((c) => `not yet checked: ${c.name}`)];
  return esc([...bad, `${of("pass").length} checks passed`, ...(of("na").length ? [`${of("na").length} ${of("na").length > 1 ? "do" : "does"} not apply`] : [])].join(", "));
}

export function checksTable(e: Entry): string {
  const rows = checksOf(e, { E, Q, C, families: FAMILIES })
    .map((c) => `<tr><th scope="row">${esc(c.name)}</th><td><span class="pe-pill ${CHECK[c.state][1]}">${CHECK[c.state][0]}</span></td><td>${esc(c.text)}</td></tr>`).join("");
  return `<div class="table-scroll"><table class="pe-checks"><thead><tr><th scope="col">Check</th><th scope="col">Result</th><th scope="col">Detail</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

export const unitNames = (q: Quantity): string => q.units.map((u) => esc(labelOfUnit(unitKey(u))) + (typeof u === "string" ? "" : ` (${esc(u.note)})`)).join(", ");
