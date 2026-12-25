// How an entry stands in the whole set: whether all it rests on goes back to foundations and, if not, what the weakest part is. One word and
// one mark for each, the same on cards, pages and maps, so that nothing without a link to a foundation can pass for one. foundations.ts works
// it out when the site is built.

/** What a group of entries goes back to. On the map each band has a place of its own. */
export type Band = "foundation" | "principle" | "definition" | "measured" | "model" | "gap";
export type StandingId = Band | "from-foundation" | "from-principle" | "from-definition" | "from-measured" | "from-model";

export const STANDINGS: Record<StandingId, { name: string; says: string }> = {
  "foundation": { name: "Foundation", says: "One of the equations that the great theories start from." },
  "from-foundation": { name: "From the foundations", says: "Everything it rests on goes back to a foundation, or is a definition or mathematics." },
  "principle": { name: "Starting principle", says: "Taken as given by the sources, but not a foundation: deeper physics explains or limits it." },
  "from-principle": { name: "From a starting principle", says: "It rests on a starting principle, and on nothing weaker." },
  "definition": { name: "Definition", says: "It gives a name to a quantity and claims nothing about nature." },
  "from-definition": { name: "From definitions", says: "It follows from definitions, geometry or mathematics alone." },
  "measured": { name: "Measured law", says: "Found by measurement and not derived from a foundation here." },
  "from-measured": { name: "From a measured law", says: "At least one thing it rests on was found by measurement, and none is weaker." },
  "model": { name: "Model", says: "An invented picture or a working rule that stands in for the real thing." },
  "from-model": { name: "From a model", says: "At least one thing it rests on is a model, and none is weaker." },
  "gap": { name: "Not connected yet", says: "Something it should rest on is not in this set, no source that shows the step has been found, or it rests on an equation that is itself not connected yet." },
};
export const bandOf = (s: StandingId): Band => s.replace("from-", "") as Band;
/** Whether an entry of this standing is where its band starts, rather than something that follows. */
export const isStart = (s: StandingId): boolean => s === bandOf(s);

/** The bands that stand apart from the foundations and the principles, in the order they are shown, with the name of the group and what it holds. */
export const OUTSIDE: { id: Exclude<Band, "foundation" | "principle">; name: string; short: string; text: string }[] = [
  { id: "definition", name: "Definitions and mathematics", short: "Definitions", text: "Definitions give a name to a quantity and claim nothing about nature. What follows from them alone stands here too." },
  { id: "measured", name: "Measured laws", short: "Measured", text: "Laws found by measurement, and what rests on at least one of them and on nothing weaker." },
  { id: "model", name: "Models", short: "Models", text: "Invented pictures and working rules, and what rests on at least one of them and on nothing weaker." },
  { id: "gap", name: "Not connected yet", short: "Not connected", text: "Something they should rest on is not in this set, no source that shows the step has been found, or they rest on an equation that is itself not connected yet. They are gaps in this set, not foundations." },
];

// Band colours: ColorBrewer "Set2" (yellow, tan, grey) and "Pastel2" (the paler tan). A foundation has the colour of its theory on the map.
export const BAND_COLOURS: Record<Band, string> = { foundation: "#000080", principle: "#ffd92f", definition: "#b3b3b3", measured: "#e5c494", model: "#f1e2cc", gap: "#ffffff" };
/** The outline of a band's mark, about 1 in radius: circle, diamond, square, triangle, hexagon, and a broken circle for a gap. */
export const SHAPES_OF: Record<Band, string> = {
  foundation: "M1 0A1 1 0 1 1 -1 0A1 1 0 1 1 1 0Z", gap: "M0 -1A1 1 0 1 1 0 1A1 1 0 1 1 0 -1Z",
  principle: "M0 -1.25L1.25 0L0 1.25L-1.25 0Z", definition: "M-.88 -.88H.88V.88H-.88Z",
  measured: "M0 -1.2L1.15 .85H-1.15Z", model: "M-1.1 0L-.55 -.95H.55L1.1 0L.55 .95H-.55Z",
};
/** The mark: large where a band starts, with a heavy edge only for a foundation or a starting principle; small where an entry follows. */
export function markSvg(s: StandingId): string {
  const band = bandOf(s), first = s === "foundation" || s === "principle", r = isStart(s) ? 5.2 : 3.6;
  return `<svg class="sd-mark" viewBox="-8 -8 16 16" width="15" height="15" aria-hidden="true"><path d="${SHAPES_OF[band]}" transform="scale(${r})" fill="${BAND_COLOURS[band]}" stroke="${first ? "#000080" : "#33333c"}" stroke-width="${first ? 2.2 : 1.3}" vector-effect="non-scaling-stroke"${band === "gap" ? ` stroke-dasharray="2.4 1.8"` : ""}/></svg>`;
}
/** Mark and word, for cards and lists. The word is only for screen readers and the pointer where there is no room (`small`) or where the
 *  tag beside it says the same. */
export const standingHtml = (s: StandingId, tag = "", small = false): string => {
  const { name } = STANDINGS[s], only = small || name === tag;
  return `<span class="sd${only ? " sd-only" : ""}"${only ? ` title="${name}"` : ""}>${markSvg(s)}<span class="sd-word">${name}</span></span>`;
};
/** All marks with what they mean, as a list. */
export const standingKey = (): string => `<ul class="sd-key">${(Object.keys(STANDINGS) as StandingId[]).map((s) => `<li>${markSvg(s)}<b>${STANDINGS[s].name}.</b> ${STANDINGS[s].says}</li>`).join("")}</ul>`;
/** What to say of an entry that rests on nothing here. */
export const startText = (s: StandingId): string => (s === "gap" ? "it is not connected yet" : s === "from-definition" ? "it follows from mathematics alone" : isStart(s) ? `it is a ${STANDINGS[s].name.toLowerCase()}` : "it is a starting point");
