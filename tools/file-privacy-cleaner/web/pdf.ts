// PDF: read into its objects, the hidden ones removed, and written again from the objects still in use. Writing it
// afresh also leaves behind earlier versions of the document that a PDF can carry after being edited.
import { PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFRawStream, PDFRef, PDFStream, PDFString, decodePDFRawStream, type PDFObject } from "@cantoo/pdf-lib";
import { cleanJpeg } from "./images.ts";
import { readXmp } from "./exif.ts";
import { latin1, text } from "./bytes.ts";
import { Finds, Refused, type Cleaned, type Kind, type Options } from "./types.ts";
import { People } from "./zip.ts";

const THUMBS = "Small preview pictures of pages";
const N = (s: string) => PDFName.of(s);
const INFO: Record<string, [Kind, string]> = { Author: ["person", "Author"], Title: ["text", "Title"], Subject: ["text", "Subject"], Keywords: ["text", "Keywords"], Creator: ["device", "Made with"], Producer: ["device", "PDF software"], CreationDate: ["date", "Created"], ModDate: ["date", "Last changed"], Company: ["person", "Organisation"], SourceModified: ["date", "Original last changed"] };
const words = (o: PDFObject | undefined) => (o instanceof PDFString || o instanceof PDFHexString ? o.decodeText() : o instanceof PDFName ? o.decodeText() : "");
/** "D:20240131120000+01'00'" as "2024-01-31 12:00:00 +01:00"; anything else unchanged. */
export const pdfDate = (s: string) => { const m = /^D:(\d{4})(\d\d)?(\d\d)?(\d\d)?(\d\d)?(\d\d)?([+-Z])?(\d\d)?'?(\d\d)?/.exec(s); return m ? `${m[1]}-${m[2] ?? "01"}-${m[3] ?? "01"}${m[4] ? ` ${m[4]}:${m[5] ?? "00"}:${m[6] ?? "00"}` : ""}${m[7] === "Z" ? " UTC" : m[7] && m[8] ? ` ${m[7]}${m[8]}:${m[9] ?? "00"}` : ""}` : s; };

export async function cleanPdf(b: Uint8Array, opts: Options): Promise<Cleaned> {
  const f = new Finds(opts), people = new People();
  let doc: PDFDocument;
  try { doc = await PDFDocument.load(b, { updateMetadata: false, throwOnInvalidObject: false }); } catch (e) {
    if (/encrypt|password/i.test(String(e))) throw new Refused("This PDF is locked or protected with a password. Remove the protection first (PDF tools on this site can, if you know the password), then clean it.");
    throw new Refused("This PDF is damaged and couldn't be read.");
  }
  const ctx = doc.context, get = (o: PDFObject | undefined) => (o instanceof PDFRef ? ctx.lookup(o) : o);
  if (ctx.trailerInfo.Encrypt) throw new Refused("This PDF is locked or protected with a password. Remove the protection first (PDF tools on this site can, if you know the password), then clean it.");

  const info = get(ctx.trailerInfo.Info), OTHER = ["hidden", "Other hidden entries"] as const;
  const keepOther = f.wants(...OTHER);
  if (info instanceof PDFDict) for (const [k, v] of info.entries()) {
    const key = k.decodeText(), known = INFO[key], s = words(get(v));
    if (key !== "Trapped" && !(f.add(known?.[0] ?? "hidden", known?.[1] ?? `Property: ${key}`, known?.[0] === "date" ? pdfDate(s) : s) && s)) info.delete(k);
  }
  if (!(info instanceof PDFDict) || info.keys().every((k) => k.decodeText() === "Trapped")) ctx.trailerInfo.Info = undefined;
  if (ctx.trailerInfo.ID && !f.add("hidden", "Number that links copies of this PDF", "present")) ctx.trailerInfo.ID = undefined;
  const raw = latin1(b), saves = raw.split("startxref").length - 1 - (/\/Linearized\b/.test(raw.slice(0, 2048)) ? 1 : 0);
  if (saves > 1) f.gone("hidden", "Earlier saved versions of the document", String(saves - 1));

  // Every object, including those inside others.
  let other = 0, comments = 0, thumbs = 0, attached = 0, standard = false;
  const seen = new Set<PDFObject>();
  /** Lists an XMP block and returns the one to put in its place, or null. */
  const xmp = (o: PDFObject | undefined): PDFRef | null => {
    const s = get(o);
    try {
      const x = text(decodePDFRawStream(s as PDFRawStream).decode()), stay = readXmp(x, f);
      if (/pdfaid:|pdfuaid:/.test(x) && !/pdfaid:\w+[=>]|pdfuaid:\w+[=>]/.test(stay ?? "")) standard = true;
      return stay === null ? null : ctx.register(ctx.stream(new TextEncoder().encode(stay), { Type: "Metadata", Subtype: "XML" }));
    } catch { f.gone("hidden", "Metadata that can't be read", "present"); return null; }
  };
  const visit = (o: PDFObject | undefined) => {
    if (!o || o instanceof PDFRef || seen.has(o)) return;
    seen.add(o);
    if (o instanceof PDFArray) { for (const x of o.asArray()) visit(x); return; }
    const d = o instanceof PDFStream ? o.dict : o instanceof PDFDict ? o : null;
    if (!d) return;
    const type = words(get(d.get(N("Type")))), sub = words(get(d.get(N("Subtype"))));
    if (d.has(N("Metadata"))) { const m = d.get(N("Metadata")), stay = xmp(m); if (stay) d.set(N("Metadata"), stay); else d.delete(N("Metadata")); }
    if (d.has(N("PieceInfo")) && !f.add("hidden", "Private data of the program that made it", "present")) { d.delete(N("PieceInfo")); d.delete(N("LastModified")); }
    if (type === "Page" && d.has(N("Thumb"))) { thumbs++; if (!f.wants("hidden", THUMBS)) d.delete(N("Thumb")); }
    if (sub && d.has(N("Rect"))) {
      for (const k of ["M", "CreationDate"]) if (d.has(N(k)) && !f.add("date", "Date of a comment or change", pdfDate(words(get(d.get(N(k))))))) d.delete(N(k));
      if (sub !== "Widget" && sub !== "Link") {                                  // on form fields and links, T is not a person
        if (sub !== "Popup") comments++;
        const who = words(get(d.get(N("T"))));
        if (who && !/^Author \d+$/.test(who)) { if (!f.add("person", "Name on a comment or change", who)) d.set(N("T"), PDFString.of(people.alias(who))); }
        if (d.has(N("NM"))) { other++; if (!keepOther) d.delete(N("NM")); }
      }
    }
    if (words(get(d.get(N("FT")))) === "Sig" && d.has(N("V"))) signature(d);
    const ef = get(d.get(N("EF")));
    if (ef instanceof PDFDict) {
      attached++;
      for (const [, v] of ef.entries()) {
        const s = get(v), p = s instanceof PDFStream ? get(s.dict.get(N("Params"))) : undefined;
        if (p instanceof PDFDict) for (const k of ["CreationDate", "ModDate"]) if (p.has(N(k)) && !f.add("date", "Date of an attached file", pdfDate(words(get(p.get(N(k))))))) p.delete(N(k));
      }
    }
    for (const [, v] of d.entries()) visit(v);
  };
  const signature = (d: PDFDict) => {
    const v = get(d.get(N("V")));
    if (v instanceof PDFDict) { f.gone("person", "Digital signature", words(get(v.get(N("Name")))) || "present"); f.gone("place", "Signed at", words(get(v.get(N("Location"))))); f.gone("person", "Signer's contact details", words(get(v.get(N("ContactInfo"))))); f.gone("text", "Reason for signing", words(get(v.get(N("Reason"))))); f.gone("date", "Signed", pdfDate(words(get(v.get(N("M")))))); }
    d.delete(N("V"));
    f.note("The digital signature is removed: it names the signer, and any change to the file makes it invalid. The signature's picture on the page stays.");
  };

  // Only what the document still uses is kept.
  const used = new Set<string>();
  const cat = get(ctx.trailerInfo.Root);
  if (!(cat instanceof PDFDict)) throw new Refused("This PDF is damaged and couldn't be read.");
  const form = get(cat.get(N("AcroForm")));
  const todo: PDFObject[] = [ctx.trailerInfo.Root!];
  const reach = (o: PDFObject | undefined) => {
    if (!o) return;
    if (o instanceof PDFRef) { if (!used.has(o.toString())) { used.add(o.toString()); todo.push(o); } return; }
    if (o instanceof PDFArray) { for (const x of o.asArray()) reach(x); return; }
    const d = o instanceof PDFStream ? o.dict : o instanceof PDFDict ? o : null;
    if (d) for (const [, v] of d.entries()) reach(v);
  };
  // First clean what is reachable, then look again: cleaning cuts links to objects that are then no longer used.
  const sweep = (clean: boolean) => {
    used.clear(); todo.length = 0; reach(ctx.trailerInfo.Root!); reach(ctx.trailerInfo.Info);
    while (todo.length) { const o = ctx.lookup(todo.pop() as PDFRef); if (clean) visit(o); reach(o); }
  };
  sweep(true);
  for (const k of ["Perms", "DSS"]) if (cat.has(N(k))) { cat.delete(N(k)); f.gone("hidden", "Signature data", "present"); }
  if (f.found.some((x) => x.label === "Digital signature") && form instanceof PDFDict) form.delete(N("SigFlags"));
  if (form instanceof PDFDict && form.has(N("XFA"))) f.note("This is an XFA form; what was typed in it is kept.");
  if (cat.has(N("OCProperties"))) f.note("This PDF has layers, which may be hidden. They are kept.");
  sweep(false);
  for (const [ref] of ctx.enumerateIndirectObjects()) if (!used.has(ref.toString())) ctx.delete(ref);

  // Photos stored as whole JPEG files keep their own camera details.
  for (const [ref, o] of ctx.enumerateIndirectObjects()) {
    if (!(o instanceof PDFRawStream) || words(get(o.dict.get(N("Subtype")))) !== "Image") continue;
    const fl = get(o.dict.get(N("Filter"))), one = fl instanceof PDFArray && fl.size() === 1 ? words(get(fl.get(0))) : words(fl);
    if (one !== "DCTDecode") continue;
    try {
      const r = cleanJpeg(o.contents, { ...opts, keepRotation: false });                  // a PDF sets rotation itself
      if (r.found.length) { f.inner("picture inside", { found: r.found, notes: [] }); ctx.assign(ref, PDFRawStream.of(o.dict, r.out)); }
    } catch { f.note("A picture inside this PDF couldn't be read and is kept as it is."); }
  }
  if (thumbs) f.add("hidden", THUMBS, String(thumbs));
  if (other) f.add(...OTHER, String(other));
  if (standard) f.note("The copy no longer carries its PDF/A or PDF/UA label (for archiving or accessibility), which is stored in the hidden details.");
  if (comments) f.note("Comments and marks on the pages are kept: what they say is still in the file.");
  if (attached) f.note(`Files attached inside this PDF are kept and not cleaned (${attached}).`);
  const out = await doc.save({ updateFieldAppearances: false, addDefaultPage: false });
  return { found: f.found, notes: f.notes, out };
}
