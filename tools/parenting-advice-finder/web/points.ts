// What every topic module shares: bodies, points and how a point's label is worked out from its bodies, using the
// agreement rules in ../DECISIONS.md, so labels can't drift from the list of bodies.
import type { ThemeId } from "./themes.ts";
import type { BandId } from "./bands.ts";

export interface Body<C extends string = string> { code: C; name: string; country: string; refs: string[] }

export interface Point<C extends string = string, S extends string = string> {
  id: string;                       // the working table's row number
  section: S;
  text: string;                     // the claim, in this site's words
  // Each body that says it, and which of its references say it (default: all of the body's references).
  says: Partial<Record<C, string[] | true>>;
  safety?: boolean;                 // safety-related: shown even if only one body says it
  // Where bodies differ: each side's claim and its bodies (all of them also listed in says).
  differ?: { text: string; bodies: C[] }[];
  note?: string;                    // where the bodies' wording or conditions differ
  detail?: Partial<Record<C, string>>;  // each body's own figures or wording, where it matters
  alsoIn?: ThemeId[];               // other themes the point is shown in, besides its section's theme (many-to-many)
  // Each body's own age range for this advice, in its words ("the first 6 months", "4 months and older"), where it
  // isn't the page's band. Shown after the body's name.
  range?: Partial<Record<C, string>>;
  // The point on an earlier band's page that this one repeats (for example a safe-sleep point): the page links back
  // to it. Each band keeps its own bodies and references, because they are checked again for each age.
  carriedFrom?: { band: BandId; topic: string; id: string };
}

/** A body's name without its bracketed extra or its second publication: "Danish Health Authority". */
export const plainName = (b: Pick<Body, "name">): string => b.name.replace(/ \([^)]*\)/g, "").replace(/, with the .*$/, "");

export function helpers<C extends string>(bodies: Body<C>[]) {
  const BODY = Object.fromEntries(bodies.map((b) => [b.code, b])) as Record<C, Body<C>>;
  /** Bodies that say a point, in the order of the bodies list. */
  const bodiesOf = (says: Partial<Record<C, string[] | true>>): C[] => bodies.map((b) => b.code).filter((c) => c in says);
  /** The references a point cites, for one body. */
  const refsOf = (says: Partial<Record<C, string[] | true>>, code: C): string[] => {
    const v = says[code];
    return v === true ? BODY[code].refs : (v ?? []);
  };
  // A body in a "Bodies differ" label: its country, which is short, or its name if it has none or shares the country
  // with another body of the topic. The point's "Said by" lines give every body's full name.
  const inLabel = (code: C): string => {
    const b = BODY[code];
    return b.country === "International" || bodies.some((o) => o !== b && o.country === b.country) ? plainName(b) : b.country;
  };
  /** Agreement label, from the rules in DECISIONS.md; null = not shown (one body, not safety-related). */
  const labelFor = (p: Point<C>): string | null => {
    if (p.differ) return `Bodies differ · ${p.differ.map((s) => s.bodies.map(inLabel).join(", ")).join(" vs ")}`;
    const n = bodiesOf(p.says).length;
    if (n >= 3) return `Widely agreed · ${n} independent bodies`;
    if (n === 2) return "Agreed by 2 independent bodies";
    if (n === 1 && p.safety) return `Said by ${plainName(BODY[bodiesOf(p.says)[0]])}`;
    return null;
  };
  return { BODY, bodiesOf, refsOf, labelFor };
}

/** A point as the page shows it: an age at the end ("(agreed for 2-year-olds).") comes first instead, so the reader
 *  meets it before the advice. "Agreed for" stays: the age is where the bodies agree, not a limit on the advice. */
export const shownText = (text: string): string => {
  const m = text.match(/^(.*) \(agreed (for|from) ([^()]+)\)\.$/);
  if (!m) return text;
  const years = m[3].match(/^(\d+ to \d+) years$/);
  return `Agreed ${m[2]} ${years ? `ages ${years[1]}` : m[3]}: ${m[1]}.`;
};

/** Everything the age page needs from one topic. */
export interface TopicModule<C extends string = string, S extends string = string> {
  id: string;
  title: string;
  sections: { id: S; theme: ThemeId; title: string; intro?: string }[];
  points: Point<C, S>[];
  bodies: Body<C>[];
  translated: C[];                  // bodies whose pages this site translated
  BODY: Record<C, Body<C>>;
  bodiesOf: (says: Partial<Record<C, string[] | true>>) => C[];
  refsOf: (says: Partial<Record<C, string[] | true>>, code: C) => string[];
  labelFor: (p: Point<C>) => string | null;
  // Signposted bodies' pages shown after a section (remedies, medical warning signs, starting solid foods), and links
  // for subjects a page leaves out of its scope (sex, relationships and consent; puberty). A section can have more
  // than one. A first aid signpost also groups its links by kind of emergency; says is then every link in groups.
  signposts: { section: S; kind: "remedies" | "help" | "development" | "feeding" | "solids" | "weaning" | "conditions" | "bedwetting" | "mentalhealth" | "sexrelationships" | "puberty" | "firstaid"; says: Partial<Record<C, string[] | true>>; groups?: { title: string; says: Partial<Record<C, string[] | true>> }[] }[];
}
