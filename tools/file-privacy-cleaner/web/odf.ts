// OpenDocument files (odt, ods, odp, odg and templates), as written by LibreOffice and others.
import { each, edit, mapAttrs, plain, unescape, type Action } from "./xml.ts";
import { EMBEDDED, People, openZip, saveZip, setXml, xmlOf } from "./zip.ts";
import { stillThere } from "./office.ts";
import { Finds, Refused, type Cleaned, type Kind, type Options } from "./types.ts";

const META: Record<string, [Kind, string]> = { "initial-creator": ["person", "Author"], creator: ["person", "Last saved by"], "printed-by": ["person", "Printed by"], "creation-date": ["date", "Created"], date: ["date", "Last saved"], "print-date": ["date", "Last printed"],
  generator: ["device", "Program"], title: ["text", "Title"], subject: ["text", "Subject"], description: ["text", "Comments"], keyword: ["text", "Keywords"], "editing-cycles": ["hidden", "Number of saves"], "editing-duration": ["hidden", "Editing time"], language: ["text", "Language"] };
const FIXED = "2000-01-01T00:00:00";

export async function cleanOdf(b: Uint8Array, opts: Options, inner: (name: string, b: Uint8Array) => Promise<Cleaned | null>): Promise<Cleaned> {
  const parts = openZip(b), f = new Finds(opts), names = new Set<string>(), people = new People(), gone = new Set<string>();
  if (/encryption-data/.test(xmlOf(parts, "META-INF/manifest.xml") ?? "")) throw new Refused("This file is locked with a password. Save a copy without the password first.");
  const person = (label: string, v: string): boolean => { const s = unescape(v).trim(); if (!s || /^Author \d+$/.test(s)) return false; const keep = f.add("person", label, s); if (!keep) names.add(s); return keep; };
  const COMMENTER = "Name on a comment or change", SESSIONS = "Editing session numbers (can link copies of a document)";
  const change = (name: string, g: (x: string) => string) => { const x = xmlOf(parts, name); if (x === null) return; const y = g(x); if (y !== x) setXml(parts, name, y); };

  for (const n of [...parts.keys()].filter((n) => /(^|\/)meta\.xml$/.test(n))) change(n, (x) => edit(x, { open: (t, body): Action => {
    if (t.local === "document-meta" || t.local === "meta") return;
    if (t.local === "document-statistic") return { drop: true };                // counts of pages and words
    const k = META[t.local], v = plain(body());
    const keep = k?.[0] === "person" ? person(k[1], v) : k ? f.add(k[0], k[1], v)
      : f.add("hidden", t.local === "template" ? "Template" : `Custom property: ${unescape(t.attrs.find(([a]) => a === "meta:name")?.[1] ?? t.local)}`, v || unescape(t.attrs.find(([a]) => a === "xlink:href")?.[1] ?? "present"));
    return keep ? { content: body() } : { drop: true };
  } }));
  for (const n of parts.keys()) {
    if (/^Thumbnails\//.test(n)) { if (!f.add("hidden", "Small preview picture of the first page", "present")) gone.add(n); }
    if (/^Versions\/|^VersionList\.xml$/.test(n)) { gone.add(n); f.gone("hidden", "Earlier saved versions of the document", "present"); }
    if (/^META-INF\/.*signatures\.xml$/.test(n)) { gone.add(n); f.gone("person", "Digital signature", "present"); f.note("The digital signature is removed: it names the signer, and any change to the file makes it invalid."); }
  }
  for (const n of gone) parts.delete(n);
  if (gone.size) change("META-INF/manifest.xml", (x) => edit(x, { open: (t): Action => { const p = unescape(t.attrs.find(([a]) => a === "manifest:full-path")?.[1] ?? ""); return t.local === "file-entry" && (gone.has(p) || /^(Thumbnails|Versions)\/$/.test(p)) ? { drop: true } : undefined; } }));

  for (const n of [...parts.keys()].filter((n) => /(^|\/)settings\.xml$/.test(n))) change(n, (x) => edit(x, { open: (t, body): Action => {
    const name = t.attrs.find(([a]) => a === "config:name")?.[1] ?? "";
    if (t.local !== "config-item" || !/^(PrinterName|PrinterSetup|PrinterPaperFromSetup|Rsid|RsidRoot|CurrentDatabaseDataSource|CurrentDatabaseCommand)$/.test(name)) return;
    const v = plain(body());
    if (!v || v === "false") return { drop: true };
    return f.add(/^Printer/.test(name) ? "device" : "hidden", name === "PrinterName" ? "Printer" : /^Printer/.test(name) ? "Printer settings" : /^Rsid/.test(name) ? SESSIONS : "Data source", /Setup$/.test(name) ? "present" : v) ? undefined : { drop: true };
  } }));

  let rsid = 0, comments = 0, changes = 0;
  for (const n of [...parts.keys()].filter((n) => /(^|\/)(content|styles)\.xml$/.test(n))) change(n, (x) => edit(x, { open: (t, body): Action => {
    if (t.local === "annotation") comments++;
    if (t.local === "changed-region" || t.local === "tracked-changes") changes++;
    if (t.name === "dc:creator") { const v = body(); return person(COMMENTER, v) || !v ? undefined : { content: people.alias(unescape(v)) }; }
    if (t.name === "dc:date") { const v = body(); return v === FIXED || f.add("date", "Date of a comment or change", v) ? undefined : { content: FIXED }; }
    if (/^(sender-initials|creator-initials)$/.test(t.local) && !f.wants("person", COMMENTER) && body() && body() !== "A") return { content: "A" };
    if (/^text:(author-name|initial-creator|creator|title|subject|file-name|sender-|creation-date|user-defined)/.test(t.name)) f.note("The document shows some of its own properties on the page (such as author, title or file name). That text can change or go blank when the copy is opened or printed.");
    if (t.name === "text:hidden-text" || t.name === "text:hidden-paragraph" || t.attrs.some(([a, v]) => a === "text:display" && v === "none" || a === "table:visibility" && v !== "visible" || a === "table:display" && v === "false")) f.note("The document has hidden text, rows, columns or sheets, which are kept.");
    const tag = mapAttrs(t, (a, v) => { if (/rsid$/.test(a)) { rsid++; return f.wants("hidden", SESSIONS) ? v : null; } return v; });
    return tag === t.raw ? undefined : { tag };
  } }));
  if (rsid) f.add("hidden", SESSIONS, String(rsid));
  if (comments) f.note("Comments are kept: what they say is still in the file.");
  if (changes) f.note("Tracked changes are kept, including deleted text that others can still read. To remove them, accept all changes first.");
  if ([...parts.keys()].some((n) => /^(Basic|Scripts)\//.test(n))) f.note("Macros are kept and not checked. Their code can hold names or folders.");
  for (const n of [...parts.keys()].filter((n) => EMBEDDED.test(n))) {
    const r = await inner(n, parts.get(n)!).catch(() => null);
    if (r) { f.inner("picture inside", r); if (r.found.length) parts.set(n, r.out); } else f.note(`${n}, inside this document, couldn't be read and is kept as it is.`);
  }
  each(xmlOf(parts, "content.xml") ?? "", (t) => { const h = t.attrs.find(([a]) => a === "xlink:href")?.[1] ?? ""; if (/^(file:|\/[a-z]:)/i.test(h)) f.note(`A link inside the document points to a file on a computer, and is kept: ${unescape(h).slice(0, 150)}`); });
  stillThere(parts, names, f);
  return { found: f.found, notes: f.notes, out: saveZip(parts, (n) => n === "mimetype") };
}
