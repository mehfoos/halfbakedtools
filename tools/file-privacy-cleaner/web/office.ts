// Word, Excel and PowerPoint files (docx, xlsx, pptx and their macro and template kinds).
import { each, edit, mapAttrs, plain, unescape, type Action, type Tag } from "./xml.ts";
import { EMBEDDED, People, openZip, saveZip, setXml, xmlOf, type Parts } from "./zip.ts";
import { Finds, Refused, type Cleaned, type Kind, type Options } from "./types.ts";

// Details named in more than one place, so that one choice covers them all.
const COMMENTER = "Name on a comment or change", ACCOUNT = "Account of a commenter", COMMENT_DATE = "Date of a comment or change";
const SESSIONS = "Editing session numbers (can link copies of a document)", TEMPLATE = "Template's folder and name", MERGE = "Mail merge list";
type Inner = (name: string, bytes: Uint8Array) => Promise<Cleaned | null>;
const CORE: Record<string, [Kind, string]> = { creator: ["person", "Author"], lastModifiedBy: ["person", "Last saved by"], created: ["date", "Created"], modified: ["date", "Last saved"], lastPrinted: ["date", "Last printed"], revision: ["hidden", "Number of saves"],
  title: ["text", "Title"], subject: ["text", "Subject"], description: ["text", "Comments"], keywords: ["text", "Keywords"], category: ["text", "Category"], contentStatus: ["text", "Status"], identifier: ["hidden", "Identifier"], version: ["hidden", "Version"], language: ["text", "Language"] };
const APP: Record<string, [Kind, string]> = { Company: ["person", "Organisation"], Manager: ["person", "Manager"], Application: ["device", "Program"], AppVersion: ["device", "Program version"], Template: ["hidden", "Template"], TotalTime: ["hidden", "Editing time (minutes)"], HyperlinkBase: ["hidden", "Folder for links"] };
/** customXml parts written by SharePoint and similar servers; other custom XML may be part of the document. */
const SERVER = /office\/2006\/metadata\/(properties|contentType|customXsn|longProperties)|sharepoint\/v3\/contenttype|sharepoint\/events|sharepoint\/v3/i;
const FILEISH = /[\\/][^\\/]+[\\/]|\.(jpe?g|png|gif|tiff?|bmp|heic|webp|svg|emf|wmf|pdf|mp4|mov)$/i;
const LOCAL = /^(file:|[a-z]:[\\/]|\\\\)/i;

const dir = (n: string) => n.slice(0, n.lastIndexOf("/") + 1);
const relsOf = (n: string) => `${dir(n)}_rels/${n.slice(dir(n).length)}.rels`;
function resolve(rels: string, target: string): string {
  if (target.startsWith("/")) return target.slice(1);
  const out = dir(rels).replace(/_rels\/$/, "").split("/").filter(Boolean);
  for (const p of target.split("/")) if (p === "..") out.pop(); else if (p !== ".") out.push(p);
  return out.join("/");
}
/** Takes parts out of the package, with the links to them and their entries in the list of contents. */
function remove(parts: Parts, gone: Set<string>) {
  for (const n of [...gone]) { parts.delete(n); parts.delete(relsOf(n)); }
  for (const n of [...parts.keys()]) if (n.endsWith(".rels")) setIf(parts, n, (x) => edit(x, { open: (t) => { const g = at(t, "Target"); return t.local === "Relationship" && g && at(t, "TargetMode") !== "External" && gone.has(resolve(n, unescape(g))) ? { drop: true } : undefined; } }));
  setIf(parts, "[Content_Types].xml", (x) => edit(x, { open: (t) => (t.local === "Override" && gone.has(unescape(at(t, "PartName") ?? "").slice(1)) ? { drop: true } : undefined) }));
}
const at = (t: Tag, name: string) => t.attrs.find(([n]) => n === name)?.[1];
const attr = (t: Tag, local: string) => t.attrs.find(([n]) => n.slice(n.indexOf(":") + 1) === local)?.[1];
/** Rewrites a part only if the change does something, so untouched parts stay byte for byte. */
function setIf(parts: Parts, name: string, f: (x: string) => string) { const x = xmlOf(parts, name); if (x === null) return; const y = f(x); if (y !== x) setXml(parts, name, y); }
const all = (parts: Parts, re: RegExp) => [...parts.keys()].filter((n) => re.test(n));

export async function cleanOffice(b: Uint8Array, opts: Options, inner: Inner): Promise<Cleaned> {
  const parts = openZip(b), f = new Finds(opts), people = new People(), names = new Set<string>(), gone = new Set<string>();
  if (!parts.has("[Content_Types].xml")) throw new Refused("This file is damaged, or isn't what its name says.");
  /** Lists a name and returns whether to keep it. */
  const person = (label: string, raw: string): boolean => { const v = unescape(raw).trim(); if (!v || /^Author \d+$/.test(v)) return false; const keep = f.add("person", label, v); if (!keep) names.add(v); return keep; };
  const word = parts.has("word/document.xml") || all(parts, /^word\//).length > 0;

  // 1. The file's properties. The parts stay, emptied, so nothing that expects them breaks.
  const relTarget = (type: RegExp) => { let r: string | null = null; const x = xmlOf(parts, "_rels/.rels"); if (x) each(x, (t) => { if (t.local === "Relationship" && type.test(at(t, "Type") ?? "")) r = resolve("_rels/.rels", unescape(at(t, "Target") ?? "")); }); return r as string | null; };
  const props = (name: string | null, table: Record<string, [Kind, string]> | null, label: string) => {
    if (!name) return;
    setIf(parts, name, (x) => {
      let depth = 0;
      return edit(x, { open: (t, body): Action => {
        if (depth++ === 0) return;                                            // the root element
        const v = table ? unescape(plain(body())) : plain(body()), k = table ? table[t.local] : (["hidden", `${label}: ${unescape(at(t, "name") ?? t.local)}`] as [Kind, string]);
        const keep = !!k && !!v && (k[0] === "person" ? person(k[1], v) : f.add(k[0], k[1], v));
        return keep ? { content: body() } : { drop: true };
      } });
    });
  };
  props(relTarget(/core-properties$/i) ?? "docProps/core.xml", CORE, "");
  props(relTarget(/extended-properties$/i) ?? "docProps/app.xml", APP, "");
  props(relTarget(/custom-properties$/i) ?? "docProps/custom.xml", null, "Custom property");

  // 2. Whole parts that only hold hidden data.
  const drop = (re: RegExp, kind: Kind, label: string) => { const hit = all(parts, re); if (hit.length && !f.add(kind, label, hit.length === 1 ? "present" : `${hit.length} parts`)) for (const n of hit) gone.add(n); };
  drop(/^docProps\/thumbnail\./i, "hidden", "Small preview picture of the first page");
  drop(/^docMetadata\//i, "hidden", "Organisation's sensitivity label");
  drop(/\/printerSettings\//i, "device", "Printer settings (can name the printer)");
  drop(/^ppt\/(changesInfos\/|revisionInfo\.xml)/i, "hidden", "PowerPoint's record of changes and who made them");
  drop(/^word\/people\.xml$/i, "person", COMMENTER);                          // the accounts behind those names
  const signed = all(parts, /^_xmlsignatures\//i);
  if (signed.length) { for (const n of signed) gone.add(n); f.gone("person", "Digital signature", "present"); f.note("The digital signature is removed: it names the signer, and any change to the file makes it invalid."); }
  for (const n of all(parts, /^customXml\/item\d*\.xml$/i)) {
    const x = xmlOf(parts, n)!;
    if (SERVER.test(x.slice(0, 4000))) { if (!f.add("hidden", "Document server details (SharePoint)", plain(x) || "present")) { gone.add(n); gone.add(n.replace(/item(\d*)\.xml$/i, "itemProps$1.xml")); } }
    else if (plain(x)) f.note("The file holds custom data from another program (custom XML). It is kept, because the document may use it.");
  }
  const noPrinter = [...gone].some((n) => /printerSettings/.test(n));
  if (gone.size) remove(parts, gone);

  // 3. Links between parts: templates and mail merge files on someone's computer; local folders in other links.
  for (const n of all(parts, /\.rels$/)) setIf(parts, n, (x) => edit(x, { open: (t): Action => {
    if (t.local !== "Relationship") return;
    const type = at(t, "Type") ?? "", target = unescape(at(t, "Target") ?? "");
    if (/\/(attachedTemplate|mailMergeSource|mailMergeHeaderSource)$/.test(type)) return f.add("hidden", /Template/.test(type) ? TEMPLATE : MERGE, target) ? undefined : { drop: true };
    if (at(t, "TargetMode") === "External" && LOCAL.test(target)) f.note(`A link inside the document points to a file on a computer or network, and is kept: ${target.slice(0, 150)}`);
  } }));

  // 4. The content: names on comments and changes, editing marks, names of the original picture files.
  let rsid = 0, comments = 0, changes = 0;
  const fileName = (t: Tag) => mapAttrs(t, (n, v) => {
    const l = n.slice(n.indexOf(":") + 1);
    if (l !== "name" && l !== "descr" && l !== "title") return v;
    if (!FILEISH.test(unescape(v)) || f.add("hidden", "Original name of a picture file", unescape(v))) return v;
    return l === "name" ? "Picture" : null;
  });
  const swap = (label: string, v: string) => (person(label, v) || !v.trim() ? v : people.alias(unescape(v)));
  const initials = !f.wants("person", COMMENTER), keepIds = f.wants("hidden", SESSIONS);
  /** A commenter's account number or address, and the service it belongs to. */
  const account = (a: string, v: string) => (a === "userId" && v !== "none" ? (f.add("person", ACCOUNT, unescape(v)) ? v : "none") : a === "providerId" && !f.wants("person", ACCOUNT) ? "None" : v);
  if (word) for (const n of all(parts, /^word\/.*\.xml$/i)) setIf(parts, n, (x) => edit(x, { open: (t, body): Action => {
    if (t.local === "rsids" || t.local === "rsid" || t.local === "docId") { rsid++; return keepIds ? undefined : { drop: true }; }
    if (t.local === "docVars") return f.add("hidden", "Variables stored by a macro or add-in", String((body().match(/<\w+:docVar\s/g) ?? []).length)) ? undefined : { drop: true };
    if (t.local === "mailMerge") { if (f.add("hidden", MERGE, "settings")) return; f.note("The link to the mail merge list is removed; the document itself stays as it is."); return { drop: true }; }
    if ((t.local === "attachedTemplate" && !f.wants("hidden", TEMPLATE)) || (t.local === "printerSettings" && attr(t, "id") && noPrinter)) return { drop: true };
    // A field tied to the file's properties (a cover page's author, say) would go blank with them: keep its text, cut the tie.
    if (t.local === "dataBinding" && (/core-properties|extended-properties|coverPageProps/i.test(at(t, "w:prefixMappings") ?? "") || SERVER.test(at(t, "w:prefixMappings") ?? ""))) { f.note("Text on the page that was filled in from the file's properties (such as the author on a cover page) stays as it is. Check whether you want it there."); return /coverPageProps/i.test(at(t, "w:prefixMappings") ?? "") ? undefined : { drop: true }; }
    if (t.local === "instrText" || t.local === "fldSimple") {
      if (/\b(AUTHOR|LASTSAVEDBY|USERNAME|USERINITIALS|USERADDRESS|FILENAME|TITLE|SUBJECT|KEYWORDS|COMMENTS|DOCPROPERTY|DOCVARIABLE)\b/.test(unescape(t.local === "fldSimple" ? attr(t, "instr") ?? "" : body()))) f.note("The document shows some of its own properties on the page (such as author, title or file name). That text can change or go blank when the copy is opened or printed.");
    }
    if (t.local === "comment") comments++;
    if (t.local === "ins" || t.local === "del" || t.local === "moveFrom" || t.local === "moveTo") changes++;
    if (t.local === "vanish" && !/^(0|false|off)$/.test(attr(t, "val") ?? "1") && n !== "word/styles.xml") f.note("The document has hidden text, which is kept. In Word, turn on Show/Hide ¶ to see it.");
    if (t.local === "srcRect" && t.attrs.some(([, v]) => v !== "0")) f.note(CROPPED);
    let tag = t.local === "docPr" || t.local === "cNvPr" || t.local === "imagedata" ? fileName(t) : t.raw;
    tag = mapAttrs({ ...t, raw: tag }, (a, v) => {
      const l = a.slice(a.indexOf(":") + 1);
      if (/^rsid/.test(l)) { rsid++; return keepIds ? v : null; }
      if (!a.startsWith("w")) return v;
      if (l === "author") return swap(COMMENTER, v);
      if (l === "initials" && initials) return "A";
      if (l === "date" || l === "dateUtc") return f.add("date", COMMENT_DATE, v) ? v : null;
      return v;
    });
    return tag === t.raw ? undefined : { tag };
  } }));
  if (rsid) f.add("hidden", SESSIONS, String(rsid));
  if (changes) f.note("Tracked changes are kept, including deleted text that others can still read. To remove them, accept all changes in Word first.");

  // Excel
  const FIXED = "2000-01-01T00:00:00Z";
  const hidden: string[] = [];
  for (const n of all(parts, /^xl\/.*\.xml$/i)) {
    if (/^xl\/(sharedStrings|styles|calcChain)\.xml$|^xl\/pivotCache\/pivotCacheRecords/i.test(n)) continue;
    const isBook = /^xl\/workbook\.xml$/i.test(n), sheet = /^xl\/(worksheets|chartsheets|dialogsheets|macrosheets)\//i.test(n), isComments = /^xl\/comments/i.test(n), revision = /^xl\/revisions\//i.test(n);
    setIf(parts, n, (x) => edit(x, { open: (t, body): Action => {
      if (isBook) {
        if (t.local === "AlternateContent" && body().includes("absPath")) return f.add("hidden", "Folder it was saved in", unescape(/absPath[^>]*?url="([^"]*)"/.exec(body())?.[1] ?? "present")) ? { content: body() } : { drop: true };
        if (t.local === "absPath") return f.add("hidden", "Folder it was saved in", unescape(at(t, "url") ?? "present")) ? undefined : { drop: true };
        if (t.local === "revisionPtr") return f.add("hidden", "Excel's version numbers", at(t, "documentId") ? unescape(at(t, "documentId")!) : "present") ? undefined : { drop: true };
        if (t.local === "sheet" && /hidden/i.test(at(t, "state") ?? "")) hidden.push(unescape(at(t, "name") ?? ""));
        if (t.local === "fileSharing") return tagIf(t, (a, v) => (a === "userName" && !person("Reserved by", v) ? null : v));
      }
      if (sheet && (t.local === "pageSetup" || t.local === "customSheetView")) return tagIf(t, (a, v) => (a.endsWith(":id") && noPrinter ? null : v));
      if (sheet && (t.local === "row" || t.local === "col") && /^(1|true)$/.test(at(t, "hidden") ?? "")) f.note("The workbook has hidden rows or columns, which are kept.");
      if (isComments && t.local === "comment") comments++;
      if (isComments && t.local === "author" && !/^tc=/.test(body())) { const v = swap(COMMENTER, body()); return v === body() ? undefined : { content: v }; }
      if (/^xl\/persons\//i.test(n) && t.local === "person") return tagIf(t, (a, v) => (a === "displayName" ? swap(COMMENTER, v) : account(a, v)));
      if (/^xl\/threadedComments\//i.test(n) && t.local === "threadedComment") { comments++; return tagIf(t, (a, v) => (a === "dT" && v !== FIXED && !f.add("date", COMMENT_DATE, v) ? FIXED : v)); }
      if (revision) return tagIf(t, (a, v) => (a === "userName" || (a === "name" && t.local === "userInfo") ? swap("Name in the change history", v) : a === "dateTime" && v !== FIXED && !f.add("date", "Date in the change history", v) ? FIXED : v));
      if (t.local === "pivotCacheDefinition") { f.note("The workbook has a pivot table, which can keep its own copy of the data it was made from, even if that sheet was deleted."); return tagIf(t, (a, v) => (a === "refreshedBy" ? (person("Pivot table refreshed by", v) ? v : null) : a === "refreshedDate" || a === "refreshedDateIso" ? (f.add("date", "Pivot table refreshed", a === "refreshedDate" ? serial(v) : v) ? v : null) : v)); }
      if (t.local === "cNvPr" || t.local === "imagedata") { const tag = fileName(t); if (tag !== t.raw) return { tag }; }
      if (t.local === "srcRect" && t.attrs.some(([, v]) => v !== "0")) f.note(CROPPED);
    } }));
  }
  if (hidden.length) f.note(`The workbook has hidden sheets, which are kept: ${hidden.join(", ")}.`);
  if (parts.has("xl/connections.xml")) f.note("The workbook has data connections, which are kept. They can name servers, files or accounts.");
  if (all(parts, /^xl\/revisions\//i).length) f.note("The workbook keeps a history of past changes. To remove it, stop sharing the workbook in Excel and save it.");

  // PowerPoint
  let notes = 0, off = 0;
  for (const n of all(parts, /^ppt\/.*\.xml$/i)) setIf(parts, n, (x) => {
    if (/^ppt\/notesSlides\//i.test(n) && /<a:t>[^<]*[^\s<\d][^<]*<\/a:t>/.test(x)) notes++;
    return edit(x, { open: (t): Action => {
      if (t.local === "sld" && /^(0|false)$/.test(at(t, "show") ?? "")) off++;
      if (/^ppt\/(commentAuthors|authors)\.xml$/i.test(n) && (t.local === "cmAuthor" || t.local === "author")) return tagIf(t, (a, v) => (a === "name" ? swap(COMMENTER, v) : a === "initials" && initials ? "A" : account(a, v)));
      if (/^ppt\/authors\.xml$|^ppt\/commentAuthors\.xml$/i.test(n) && t.local === "presenceInfo") return tagIf(t, account);
      if (/^ppt\/comments\//i.test(n)) {
        if (t.local === "cm") comments++;
        return tagIf(t, (a, v) => (a === "dt" ? (f.add("date", COMMENT_DATE, v) ? v : null) : a === "created" && v !== FIXED && !f.add("date", COMMENT_DATE, v) ? FIXED : v));
      }
      if (t.local === "srcRect" && t.attrs.some(([, v]) => v !== "0")) f.note(CROPPED);
      if (t.local === "cNvPr") { const tag = fileName(t); if (tag !== t.raw) return { tag }; }
    } });
  });
  if (notes) f.note(`Speaker notes are kept (${notes} ${notes === 1 ? "slide" : "slides"}).`);
  if (off) f.note(`Hidden slides are kept (${off}).`);
  if (comments) f.note("Comments are kept: what they say is still in the file.");
  if (all(parts, /vbaProject\.bin$/i).length) f.note("Macros are kept and not checked. Their code can hold names or folders.");

  // 5. Pictures, sound and documents inside
  for (const n of all(parts, EMBEDDED)) {
    const r = await inner(n, parts.get(n)!).catch(() => null);
    if (r) { f.inner(n.slice(n.lastIndexOf("/") + 1), r); if (r.found.length) parts.set(n, r.out); }
    else f.note(`${n.slice(n.lastIndexOf("/") + 1)}, inside this document, couldn't be read and is kept as it is.`);
  }
  if (all(parts, /\/embeddings\/.*\.(bin|doc|xls|ppt)$/i).length) f.note("An object from another program is embedded in the document. It is kept and not checked.");
  stillThere(parts, names, f);
  return { found: f.found, notes: f.notes, out: saveZip(parts, () => false) };
}
const tagIf = (t: Tag, g: (n: string, v: string) => string | null): Action => { const tag = mapAttrs(t, g); return tag === t.raw ? undefined : { tag }; };
const CROPPED = "A picture in the document is cropped. The parts cut off are still in the file; to remove them, use Compress Pictures in the Office program first.";
/** Excel's day number (days since 30 Dec 1899) as a date. */
const serial = (v: string) => (Number.isFinite(Number(v)) ? new Date(Date.UTC(1899, 11, 30) + Number(v) * 864e5).toISOString().slice(0, 16).replace("T", " ") : v);

/** Warns when a name taken out of the hidden data is also written in the document's own text. */
export function stillThere(parts: Parts, names: Set<string>, f: Finds) {
  const left = [...names].filter((n) => n.length >= 3);
  if (!left.length) return;
  const hit = new Set<string>();
  for (const [n, b] of parts) if (/\.xml$/i.test(n) && !/^docProps\/|(^|\/)meta\.xml$/i.test(n) && b.length < 30e6) { const s = plain(new TextDecoder().decode(b)); for (const x of left) if (s.includes(x)) hit.add(x); }
  for (const x of hit) f.note(`"${x}" is also written in the document itself, which isn't changed.`);
}
