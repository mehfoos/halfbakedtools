// What every format's cleaner returns. Each cleaner reads a file, lists the hidden details it found and builds a copy
// without them, except those the visitor chose to keep. The page then runs the cleaner again on the copy, so "nothing
// left" is a result, not a promise.

/** The groups the page shows, in order. */
export const KINDS = {
  person: "People and organisations",
  place: "Places",
  date: "Dates and times",
  device: "Devices and software",
  text: "Titles, descriptions and notes",
  hidden: "Other hidden data",
} as const;
export type Kind = keyof typeof KINDS;

/** One hidden detail. `kept`: left in the copy, as the visitor chose. `fixed`: always removed, with no choice. */
export type Found = { kind: Kind; label: string; value: string; where?: string; kept?: true; fixed?: true };

/** What to keep: true keeps, false removes. A rule is for one detail ("place|City") or a whole group ("place"); the
 *  detail's own rule wins. With no rule, a detail is removed. */
export type Rules = Record<string, boolean>;
export type Options = { rules: Rules };
export const DEFAULTS: Options = { rules: {} };
export const keyOf = (f: { kind: Kind; label: string }) => `${f.kind}|${f.label}`;
const keeps = (rules: Rules, kind: Kind, label: string) => rules[`${kind}|${label}`] ?? rules[kind] ?? false;

export type Cleaned = {
  found: Found[];
  /** Things a person should know: what stays in the file, and what cleaning changes. */
  notes: string[];
  out: Uint8Array;
};

/** A file this tool won't clean, with the reason in plain words. */
export class Refused extends Error {}

/** Collects findings without repeats, with values shortened for reading. */
export class Finds {
  found: Found[] = [];
  notes: string[] = [];
  private seen = new Set<string>();
  private rules: Rules;
  constructor(opts: Options) { this.rules = opts.rules; }
  /** Whether the visitor chose to keep this detail. */
  wants(kind: Kind, label: string) { return keeps(this.rules, kind, label); }
  /** Lists a detail; returns true if the copy should keep it. */
  add(kind: Kind, label: string, value: string | number | null | undefined): boolean {
    const kept = this.wants(kind, label);
    this.put({ kind, label, value: String(value ?? ""), ...(kept && { kept }) });
    return kept;
  }
  /** Lists a detail that is always removed, because a copy can't sensibly keep it. */
  gone(kind: Kind, label: string, value: string | number | null | undefined) { this.put({ kind, label, value: String(value ?? ""), fixed: true }); }
  private put(d: Found) {
    let v = d.value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
    if (!v) return;
    if (v.length > 200) v = `${v.slice(0, 200)}…`;
    const key = `${keyOf(d)}|${v}|${d.where ?? ""}|${d.fixed ?? ""}`;
    if (this.seen.has(key)) return;
    this.seen.add(key);
    this.found.push({ ...d, value: v });
  }
  note(text: string) { if (!this.notes.includes(text)) this.notes.push(text); }
  /** Adds what was found in a file held inside this one (a picture in a document, say). */
  inner(where: string, r: { found: Found[]; notes: string[] }) {
    for (const f of r.found) this.put({ ...f, where: f.where ? `${where}, ${f.where}` : where });
    for (const n of r.notes) this.note(`${n} (${where})`);
  }
}
