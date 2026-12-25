// The entries that share a mathematical form, for the pages. The forms are found in forms.ts; this file only says which entries
// take part and in which order the others are shown. Pure.
import { formOf } from "./forms.ts";
import type { Form } from "./forms.ts";
import { calcEquation, parentsOf } from "./model.ts";
import type { Entry } from "./records/types.ts";

/** Left out: a formula that stands for a whole set of equations at once, so that its letters are not single quantities, and one whose power
 *  of −1 only decides a sign. */
const LEFT_OUT = new Set(["einstein-field-equation", "identical-particles"]);

export type SameForm = { form: Form; others: { e: Entry; form: Form }[] };

/** For each entry that shares its form: the form and the others. The first ones come from as many different subjects as there
 *  are, other subjects than the entry's own before its own, and in each subject those that most equations rest on first.
 *  Entries that the page already links to come last, and so do those with the very same quantities. */
export function sameForms(entries: Entry[], reach: (id: string) => number): Map<string, SameForm> {
  const all = Object.fromEntries(entries.map((e) => [e.id, e])), groups = new Map<string, { e: Entry; form: Form }[]>();
  for (const e of entries) {
    if (e.form !== "calculable" || LEFT_OUT.has(e.id)) continue;
    const form = formOf(calcEquation(e, all), (name) => !(name in e.symbols));
    if (form.common) continue;
    const g = groups.get(form.key); if (g) g.push({ e, form }); else groups.set(form.key, [{ e, form }]);
  }
  const out = new Map<string, SameForm>();
  const quantities = (x: { e: Entry; form: Form }): string => x.form.names.map((n) => x.e.symbols[n].q).join(" ");
  for (const g of groups.values()) {
    if (g.length < 2) continue;
    for (const me of g) {
      const near = (x: { e: Entry; form: Form }): number =>
        Number(quantities(x) === quantities(me) || parentsOf(x.e).includes(me.e.id) || parentsOf(me.e).includes(x.e.id) || (!!x.e.family && x.e.family === me.e.family));
      const rest = g.filter((x) => x !== me).sort((a, b) => near(a) - near(b) || reach(b.e.id) - reach(a.e.id) || a.e.level - b.e.level);
      // Its own subject counts as one step further, and each further entry of a subject comes one round later.
      const met = new Map<string, number>([[me.e.subject, 1]]);
      const round = new Map(rest.map((x) => { const r = met.get(x.e.subject) ?? 0; met.set(x.e.subject, r + 1); return [x.e.id, r + near(x) * 100]; }));
      out.set(me.e.id, { form: me.form, others: rest.sort((a, b) => round.get(a.e.id)! - round.get(b.e.id)!) });
    }
  }
  return out;
}
