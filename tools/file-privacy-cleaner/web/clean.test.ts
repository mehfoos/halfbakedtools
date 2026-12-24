// Each test builds a small file with known hidden details, cleans it, and checks they are gone and the content isn't.
import { test } from "node:test";
import assert from "node:assert/strict";
import { strToU8, strFromU8, unzipSync, zipSync, zlibSync } from "fflate";
import { PDFDocument, PDFName, PDFString } from "@cantoo/pdf-lib";
import { cleanBytes, compare, detect } from "./clean.ts";
import { outName } from "./names.ts";
import { bytesOf, concat, latin1, put32, putLe32 } from "./bytes.ts";
import { orientationTiff } from "./images.ts";
import { edit, mapAttrs } from "./xml.ts";
import { KINDS, type Cleaned, type Kind, type Options } from "./types.ts";

const NAME = "Jane Secret";
const has = (r: Cleaned, label: string, value?: string) => assert.ok(r.found.some((f) => f.label === label && (value === undefined || f.value === value)), `expected ${label}: ${value}; got ${JSON.stringify(r.found)}`);
/** Cleans, checks the name is gone from the bytes, and checks a second pass finds nothing. */
async function check(b: Uint8Array, name: string) {
  const opts: Options = { rules: {} }, r = await cleanBytes(b, name, opts);
  assert.ok(!latin1(r.out).includes(NAME), `${name}: the name is still in the copy`);
  assert.deepEqual((await cleanBytes(r.out, name, opts)).found, [], `${name}: a second pass finds nothing`);
  await choices(b, name, r);
  return r;
}
/** Keeps each group, then each single detail, in turn: the copy must hold exactly what was chosen. */
async function choices(b: Uint8Array, name: string, r: Cleaned) {
  const free = r.found.filter((f) => !f.fixed), rules = [...Object.keys(KINDS).filter((k) => free.some((f) => f.kind === (k as Kind))), ...new Set(free.map((f) => `${f.kind}|${f.label}`))];
  for (const rule of rules) {
    const opts: Options = { rules: { [rule]: true } }, one = await cleanBytes(b, name, opts), again = await cleanBytes(one.out, name, opts);
    assert.deepEqual(compare(one.found, again.found), { left: [], lost: [] }, `${name}: keeping ${rule}`);
    const own = (x: Cleaned) => x.found.filter((f) => !f.where).length;      // a preview that is kept lists details of its own
    assert.equal(own(one), own(r), `${name}: the same details are listed whatever is kept (${rule})`);
    assert.ok(one.found.every((f) => !!f.kept === (!f.fixed && (rule === f.kind || rule === `${f.kind}|${f.label}`))));
  }
}

/** A little-endian Exif block: maker, author, rotation 6, and a GPS position (51.5 N, 0.12 W). */
function exif(): Uint8Array {
  const b = new Uint8Array(300), v = new DataView(b.buffer), put = (o: number, s: string) => b.set(bytesOf(s), o);
  put(0, "II*\0"); v.setUint32(4, 8, true);
  const row = (at: number, tag: number, type: number, n: number, val: number) => { v.setUint16(at, tag, true); v.setUint16(at + 2, type, true); v.setUint32(at + 4, n, true); v.setUint32(at + 8, val, true); };
  v.setUint16(8, 4, true);
  row(10, 0x10f, 2, 5, 100); row(22, 0x112, 3, 1, 6); row(34, 0x13b, 2, 12, 110); row(46, 0x8825, 4, 1, 130);
  put(100, "ACME\0"); put(110, `${NAME}\0`);
  v.setUint16(130, 4, true);
  row(132, 1, 2, 2, 0x4e); row(144, 2, 5, 3, 200); row(156, 3, 2, 2, 0x57); row(168, 4, 5, 3, 230);
  [51, 1, 30, 1, 0, 1].forEach((x, i) => v.setUint32(200 + i * 4, x, true)); [0, 1, 7, 1, 12, 1].forEach((x, i) => v.setUint32(230 + i * 4, x, true));
  return b;
}
const seg = (m: number, d: Uint8Array) => concat([Uint8Array.of(0xff, m, (d.length + 2) >> 8, (d.length + 2) & 255), d]);
const XMP = `<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="r"><rdf:Description xmlns:dc="d" photoshop:City="Leeds"><dc:creator><rdf:Seq><rdf:li>${NAME}</rdf:li></rdf:Seq></dc:creator></rdf:Description></rdf:RDF></x:xmpmeta>`;
const SCAN = concat([seg(0xda, Uint8Array.of(1, 1, 0, 0, 63, 0)), Uint8Array.of(1, 2, 0xff, 0, 0xff, 0xd0, 3)]);
const TABLE = seg(0xdb, new Uint8Array(65));
const jpeg = () => concat([Uint8Array.of(0xff, 0xd8), seg(0xe0, Uint8Array.from([0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0])), seg(0xe1, concat([bytesOf("Exif\0\0"), exif()])),
  seg(0xe1, bytesOf(`http://ns.adobe.com/xap/1.0/\0${XMP}`)), seg(0xe2, bytesOf("ICC_PROFILE\0\x01\x01profile")), seg(0xfe, bytesOf(NAME)), TABLE, SCAN, TABLE, SCAN, Uint8Array.of(0xff, 0xd9), bytesOf(`left over ${NAME}`)]);

test("JPEG: details, comment and data after the end go; rotation, colour profile and every scan stay", async () => {
  const r = await check(jpeg(), "a.jpg");
  has(r, "GPS position", "51.50000, -0.12000"); has(r, "Camera or phone maker", "ACME"); has(r, "Photographer or author", NAME); has(r, "City", "Leeds"); has(r, "Data after the end of the picture");
  const s = latin1(r.out);
  assert.ok(s.includes("ICC_PROFILE")); assert.ok(s.includes(latin1(orientationTiff(6))));
  assert.ok(s.endsWith(latin1(concat([TABLE, SCAN, TABLE, SCAN, Uint8Array.of(0xff, 0xd9)]))), "picture data unchanged");
});

const chunk = (t: string, d: Uint8Array) => concat([put32(d.length), bytesOf(t), d, put32(0)]);
test("PNG: text (packed or not), Exif, time, unknown blocks and data after the end go", async () => {
  const pic = [chunk("IHDR", new Uint8Array(13)), chunk("gAMA", put32(45455)), chunk("IDAT", Uint8Array.of(9, 9))], sig = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const r = await check(concat([sig, pic[0], pic[1], chunk("tEXt", bytesOf(`Author\0${NAME}`)), chunk("zTXt", concat([bytesOf("Comment\0\0"), zlibSync(bytesOf(NAME))])), chunk("iTXt", bytesOf(`XML:com.adobe.xmp\0\0\0\0\0${XMP}`)),
    chunk("eXIf", exif()), chunk("tIME", Uint8Array.of(7, 0xea, 1, 2, 3, 4, 5)), chunk("prVt", bytesOf(NAME)), pic[2], chunk("IEND", new Uint8Array()), bytesOf(NAME)]), "a.png");
  has(r, "Author", NAME); has(r, "Comment", NAME); has(r, "City", "Leeds"); has(r, "Last changed", "2026-01-02 03:04:05"); has(r, "Extra block", `prVt, ${NAME.length} bytes`);
  const s = latin1(r.out);
  for (const p of pic) assert.ok(s.includes(latin1(p)));
  assert.ok(s.includes("eXIf"), "rotation kept");
});

test("WebP and GIF: details go, picture blocks stay, header flags match", async () => {
  const c = (t: string, d: Uint8Array) => concat([bytesOf(t), putLe32(d.length), d, new Uint8Array(d.length & 1)]);
  const body = concat([c("VP8X", Uint8Array.of(0x0c, 0, 0, 0, 1, 0, 0, 1, 0, 0)), c("VP8 ", Uint8Array.of(5, 6, 7)), c("EXIF", exif()), c("XMP ", bytesOf(XMP))]);
  const w = await check(concat([bytesOf("RIFF"), putLe32(body.length + 4), bytesOf("WEBP"), body]), "a.webp");
  assert.equal(w.out[20], 0x08, "only the Exif flag, for the rotation note"); assert.ok(latin1(w.out).includes("\x05\x06\x07"));
  const sub = (s: string) => concat([Uint8Array.of(s.length), bytesOf(s), Uint8Array.of(0)]);
  const loop = concat([Uint8Array.of(0x21, 0xff, 11), bytesOf("NETSCAPE2.0"), Uint8Array.of(3, 1, 0, 0, 0)]), frame = Uint8Array.of(0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 0x44, 1, 0);
  const g = await check(concat([bytesOf("GIF89a"), new Uint8Array(7), loop, Uint8Array.of(0x21, 0xfe), sub(NAME), frame, Uint8Array.of(0x3b), bytesOf(NAME)]), "a.gif");
  has(g, "Comment", NAME); assert.ok(latin1(g.out).includes(latin1(loop)) && latin1(g.out).includes(latin1(frame)));
});

test("TIFF: hidden tags leave the list and their bytes are zeroed; the picture doesn't move", async () => {
  const t = concat([exif(), bytesOf("PIXELS")]), v = new DataView(t.buffer);      // reuse the block, turning its maker tag into the strip position
  v.setUint16(10, 273, true); v.setUint16(12, 4, true); v.setUint32(14, 1, true); v.setUint32(18, 300, true);
  const r = await check(t, "a.tif");
  assert.equal(r.out.length, t.length); assert.equal(latin1(r.out.subarray(300)), "PIXELS"); assert.equal(r.out[8], 2, "two entries stay");
  has(r, "GPS position", "51.50000, -0.12000");
  await assert.rejects(cleanBytes(t, "a.dng"), /RAW/);
});

test("SVG: author, file paths, comments and program data go; the drawing and embedded pictures stay", async () => {
  const r = await check(strToU8(`<?xml version="1.0"?><!-- ${NAME} --><svg xmlns="http://www.w3.org/2000/svg" xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" sodipodi:docname="/home/${NAME}/a.svg"><metadata>${XMP}</metadata><sodipodi:namedview a="1>2"/><rect width="5"/><image href="data:image/jpeg;base64,${btoa(latin1(jpeg()))}"/></svg>`), "a.svg");
  has(r, "File name or folder", `/home/${NAME}/a.svg`); assert.ok(r.found.some((f) => f.label === "GPS position" && f.where === "picture inside"));
  assert.match(strFromU8(r.out), /<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"><rect width="5"\/><image href="data:image\/jpeg;base64,[^"]+"\/><\/svg>$/);
});

const docx = (extra: Record<string, string> = {}, document = "") => zipSync({
  "[Content_Types].xml": strToU8(`<Types><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/people.xml" ContentType="p"/><Override PartName="/word/document.xml" ContentType="d"/></Types>`),
  "_rels/.rels": strToU8(`<Relationships><Relationship Id="r1" Type="http://x/officeDocument" Target="word/document.xml"/><Relationship Id="r2" Type="http://x/core-properties" Target="docProps/core.xml"/><Relationship Id="r3" Type="http://x/thumbnail" Target="docProps/thumbnail.jpeg"/></Relationships>`),
  "docProps/core.xml": strToU8(`<cp:coreProperties xmlns:cp="c" xmlns:dc="d"><dc:creator>${NAME}</dc:creator><cp:lastModifiedBy>Bob &amp; Co</cp:lastModifiedBy></cp:coreProperties>`),
  "docProps/app.xml": strToU8(`<Properties><Company>Acme</Company></Properties>`), "docProps/thumbnail.jpeg": jpeg(),
  "word/_rels/document.xml.rels": strToU8(`<Relationships><Relationship Id="p" Type="http://x/people" Target="people.xml"/><Relationship Id="i" Type="http://x/image" Target="media/image1.jpg"/></Relationships>`),
  "word/people.xml": strToU8(`<w15:people><w15:person w15:author="${NAME}"/></w15:people>`), "word/media/image1.jpg": jpeg(),
  "word/document.xml": strToU8(`<w:document><w:body><w:p w:rsidR="00AA11BB" w14:paraId="1"><w:ins w:id="1" w:author="${NAME}" w:date="2026-01-01T00:00:00Z"><w:r><w:t>kept</w:t></w:r></w:ins><w:del w:id="2" w:author="Bob &amp; Co"><w:r><w:delText>old</w:delText></w:r></w:del></w:p>${document}</w:body></w:document>`),
  ...Object.fromEntries(Object.entries(extra).map(([k, x]) => [k, strToU8(x)])),
});
test("Word: properties, people, names, dates, editing numbers and photo details go; the text stays", async () => {
  const r = await check(docx({ "word/settings.xml": `<w:settings><w:rsids><w:rsid w:val="1"/></w:rsids><w:zoom/></w:settings>` }), "a.docx"), z = unzipSync(r.out), doc = strFromU8(z["word/document.xml"]);
  assert.equal(doc, `<w:document><w:body><w:p w14:paraId="1"><w:ins w:id="1" w:author="Author 1"><w:r><w:t>kept</w:t></w:r></w:ins><w:del w:id="2" w:author="Author 2"><w:r><w:delText>old</w:delText></w:r></w:del></w:p></w:body></w:document>`);
  has(r, "Author", NAME); has(r, "Last saved by", "Bob & Co"); has(r, "Organisation", "Acme"); assert.ok(r.found.some((f) => f.label === "GPS position" && f.where === "image1.jpg"));
  assert.equal(strFromU8(z["word/settings.xml"]), "<w:settings><w:zoom/></w:settings>");
  assert.ok(!z["word/people.xml"] && !z["docProps/thumbnail.jpeg"]);
  for (const n of Object.keys(z)) if (/rels$|Content_Types/.test(n)) assert.doesNotMatch(strFromU8(z[n]), /people|thumbnail/, `${n} still points to a removed part`);
  assert.ok(r.notes.some((n) => n.startsWith("Tracked changes are kept")));
  for (const n of Object.keys(z)) assert.ok(!latin1(z[n]).includes(NAME), n);
});
test("Word: with names kept, comments keep them; a name in the text is pointed out; cover-page text survives", async () => {
  const b = docx({}, `<w:sdt><w:dataBinding w:prefixMappings="xmlns:ns0='http://schemas.openxmlformats.org/package/2006/metadata/core-properties'" w:xpath="x"/><w:t>${NAME}</w:t></w:sdt>`), r = await cleanBytes(b, "a.docx", { rules: { "person|Name on a comment or change": true, "date|Date of a comment or change": true } }), doc = strFromU8(unzipSync(r.out)["word/document.xml"]);
  assert.match(doc, new RegExp(`w:author="${NAME}" w:date`)); assert.doesNotMatch(doc, /dataBinding/); assert.match(doc, new RegExp(`<w:t>${NAME}</w:t>`));
  assert.ok(r.notes.some((n) => n.startsWith(`"${NAME}" is also written in the document itself`)));
});
test("Excel: saved folder, comment authors, accounts, printer settings and pivot user go", async () => {
  const r = await check(zipSync({
    "[Content_Types].xml": strToU8(`<Types/>`),
    "xl/workbook.xml": strToU8(`<workbook><mc:AlternateContent><mc:Choice Requires="x15"><x15ac:absPath url="C:\\Users\\${NAME}\\"/></mc:Choice></mc:AlternateContent><sheets><sheet name="Pay" state="hidden"/></sheets></workbook>`),
    "xl/comments1.xml": strToU8(`<comments><authors><author>${NAME}</author><author>tc={1}</author></authors></comments>`),
    "xl/persons/person.xml": strToU8(`<personList><person displayName="${NAME}" id="{1}" userId="jane@x.org" providerId="AD"/></personList>`),
    "xl/threadedComments/threadedComment1.xml": strToU8(`<ThreadedComments><threadedComment ref="A1" dT="2026-01-01T10:00:00.00" personId="{1}"><text>hi</text></threadedComment></ThreadedComments>`),
    "xl/pivotCache/pivotCacheDefinition1.xml": strToU8(`<pivotCacheDefinition refreshedBy="${NAME}" refreshedDate="46023.5" recordCount="1"/>`),
    "xl/worksheets/sheet1.xml": strToU8(`<worksheet><sheetData><row><c><v>5</v></c></row></sheetData><pageSetup paperSize="9" r:id="rId1"/></worksheet>`),
    "xl/worksheets/_rels/sheet1.xml.rels": strToU8(`<Relationships><Relationship Id="rId1" Type="http://x/printerSettings" Target="../printerSettings/printerSettings1.bin"/></Relationships>`),
    "xl/printerSettings/printerSettings1.bin": strToU8("HP in Jane's room"),
  }), "a.xlsx"), z = unzipSync(r.out), at = (n: string) => strFromU8(z[n]);
  has(r, "Folder it was saved in", `C:\\Users\\${NAME}\\`); has(r, "Account of a commenter", "jane@x.org"); has(r, "Pivot table refreshed", "2026-01-01 12:00");
  assert.equal(at("xl/worksheets/sheet1.xml"), `<worksheet><sheetData><row><c><v>5</v></c></row></sheetData><pageSetup paperSize="9"/></worksheet>`);
  assert.equal(at("xl/worksheets/_rels/sheet1.xml.rels"), "<Relationships></Relationships>"); assert.ok(!z["xl/printerSettings/printerSettings1.bin"]);
  assert.match(at("xl/comments1.xml"), /<author>Author 1<\/author><author>tc=\{1\}<\/author>/); assert.match(at("xl/persons/person.xml"), /displayName="Author 1" id="\{1\}" userId="none"/);
  assert.ok(r.notes.includes("The workbook has hidden sheets, which are kept: Pay."));
});
test("PowerPoint: comment authors, dates and the change record go", async () => {
  const r = await check(zipSync({ "[Content_Types].xml": strToU8("<Types/>"), "ppt/presentation.xml": strToU8("<p:presentation/>"), "ppt/commentAuthors.xml": strToU8(`<p:cmAuthorLst><p:cmAuthor id="0" name="${NAME}" initials="JS"/></p:cmAuthorLst>`),
    "ppt/comments/comment1.xml": strToU8(`<p:cmLst><p:cm authorId="0" dt="2026-01-01T00:00:00"><p:text>hi</p:text></p:cm></p:cmLst>`), "ppt/changesInfos/changesInfo1.xml": strToU8(`<x name="${NAME}"/>`), "ppt/slides/slide1.xml": strToU8(`<p:sld show="0"><p:cNvPr id="1" name="C:\\Users\\Jane\\x.jpg" descr="A cat"/></p:sld>`) }), "a.pptx"), z = unzipSync(r.out);
  assert.match(strFromU8(z["ppt/commentAuthors.xml"]), /name="Author 1" initials="A"/); assert.equal(strFromU8(z["ppt/comments/comment1.xml"]), `<p:cmLst><p:cm authorId="0"><p:text>hi</p:text></p:cm></p:cmLst>`);
  assert.equal(strFromU8(z["ppt/slides/slide1.xml"]), `<p:sld show="0"><p:cNvPr id="1" name="Picture" descr="A cat"/></p:sld>`); assert.ok(!z["ppt/changesInfos/changesInfo1.xml"]);
});
test("OpenDocument: properties, old versions, preview, printer and names go; the type entry stays first and unpacked", async () => {
  const r = await check(zipSync({ mimetype: [strToU8("application/vnd.oasis.opendocument.text"), { level: 0 }], "meta.xml": strToU8(`<office:document-meta><office:meta><meta:initial-creator>${NAME}</meta:initial-creator><dc:date>2026-01-01T00:00:00</dc:date></office:meta></office:document-meta>`),
    "content.xml": strToU8(`<c><office:annotation><dc:creator>${NAME}</dc:creator><dc:date>2026-01-01T00:00:00</dc:date><text:p>hi</text:p></office:annotation></c>`), "settings.xml": strToU8(`<s><config:config-item config:name="PrinterName">HP Jane</config:config-item></s>`),
    "Thumbnails/thumbnail.png": strToU8("x"), "Versions/Version1": strToU8("old"), "META-INF/manifest.xml": strToU8(`<m><manifest:file-entry manifest:full-path="Thumbnails/thumbnail.png"/><manifest:file-entry manifest:full-path="content.xml"/></m>`) }), "a.odt"), z = unzipSync(r.out);
  assert.equal(Object.keys(z)[0], "mimetype"); assert.ok(latin1(r.out.subarray(0, 90)).includes("mimetypeapplication/vnd.oasis.opendocument.text"));
  assert.match(strFromU8(z["content.xml"]), /<dc:creator>Author 1<\/dc:creator>.*<text:p>hi/); assert.equal(strFromU8(z["META-INF/manifest.xml"]), `<m><manifest:file-entry manifest:full-path="content.xml"/></m>`);
  has(r, "Earlier saved versions of the document"); has(r, "Printer", "HP Jane");
});

test("PDF: properties, comment names, private data and unused old objects go; form field names stay", async () => {
  const d = await PDFDocument.create({ updateMetadata: false }), page = d.addPage([200, 200]), c = d.context;
  d.setAuthor(NAME); d.setCreationDate(new Date(Date.UTC(2026, 0, 2)));
  const note = c.obj({ Type: "Annot", Subtype: "Text", Rect: [0, 0, 9, 9], M: PDFString.of("D:20260101120000+01'00'") }); note.set(PDFName.of("T"), PDFString.of(NAME)); note.set(PDFName.of("Contents"), PDFString.of("words"));
  const field = c.obj({ Subtype: "Widget", FT: "Tx", Rect: [0, 0, 9, 9] }); field.set(PDFName.of("T"), PDFString.of("fieldname"));
  page.node.set(PDFName.of("Annots"), c.obj([c.register(note), c.register(field)])); page.node.set(PDFName.of("PieceInfo"), c.obj({ X: PDFString.of(NAME) }));
  d.catalog.set(PDFName.of("Metadata"), c.register(c.stream(XMP, { Type: "Metadata", Subtype: "XML" })));
  c.register(PDFString.of(`${NAME} in an old version`));
  const r = await check(await d.save({ useObjectStreams: false }), "a.pdf"), back = await PDFDocument.load(r.out, { updateMetadata: false });
  has(r, "Author", NAME); has(r, "Name on a comment or change", NAME); has(r, "Date of a comment or change", "2026-01-01 12:00:00 +01:00"); has(r, "City", "Leeds");
  assert.equal(back.getAuthor(), undefined); assert.equal(back.getPageCount(), 1);
  const all = back.context.enumerateIndirectObjects().map(([, o]) => String(o)).join("\n");
  assert.match(all, /fieldname/); assert.match(all, /words/); assert.match(all, /Author 1/); assert.doesNotMatch(all, /Secret/);
});

const box = (t: string, ...d: Uint8Array[]) => { const b = concat(d); return concat([put32(b.length + 8), bytesOf(t), b]); };
const nul = (n: number) => new Uint8Array(n);
test("MP4: dates, place and a sensor track's readings are blanked in place; picture data doesn't move", async () => {
  const dated = concat([nul(4), put32(3850000000), put32(3850000001), nul(20)]), hdlr = (k: string) => box("hdlr", nul(8), bytesOf(k), nul(12), bytesOf("ACME cam\0"));
  const ftyp = box("ftyp", bytesOf("isom"), nul(4)), mdat = box("mdat", bytesOf("PICTURE"), bytesOf("GPS-51.5")), at = ftyp.length + 8 + 7;
  const stbl = box("stbl", box("stsd", nul(4), put32(1), put32(16), bytesOf("gpmd"), nul(8)), box("stsc", nul(4), put32(1), put32(1), put32(2), put32(1)), box("stsz", nul(4), put32(0), put32(2), put32(3), put32(5)), box("stco", nul(4), put32(1), put32(at)));
  const xyz = "+51.5-0.1/", udta = box("udta", box("\xa9xyz", Uint8Array.of(0, xyz.length, 0, 0), bytesOf(xyz)));
  const moov = box("moov", box("mvhd", dated), box("trak", box("tkhd", dated), box("mdia", box("mdhd", dated), hdlr("vide"))), box("trak", box("mdia", hdlr("meta"), box("minf", stbl))), udta), b = concat([ftyp, mdat, moov, box("uuid", bytesOf(NAME))]);
  const r = await check(b, "a.mp4");
  assert.equal(r.out.length, b.length); has(r, "GPS position", xyz); has(r, "Recorded", "2025-12-31 04:26:40 UTC"); has(r, "Track name", "ACME cam"); has(r, "Sensor track (can hold GPS positions through the video)", "gpmd");
  const s = latin1(r.out); assert.ok(s.includes("PICTURE")); assert.ok(!s.includes("51.5")); assert.ok(!s.includes("ACME"));
});
test("HEIC: Exif and XMP items are overwritten where they lie", async () => {
  const ex = concat([put32(0), exif()]), xm = bytesOf(XMP), ftyp = box("ftyp", bytesOf("heic"), nul(4), bytesOf("mif1")), infe = (id: number, t: string) => box("infe", Uint8Array.of(2, 0, 0, 0, 0, id, 0, 0), bytesOf(t), nul(1));
  const meta = (o: number) => box("meta", nul(4), box("hdlr", nul(8), bytesOf("pict"), nul(13)), box("iinf", nul(4), Uint8Array.of(0, 2), infe(1, "Exif"), infe(2, "mime")),
    box("iloc", nul(4), Uint8Array.of(0x44, 0), Uint8Array.of(0, 2), Uint8Array.of(0, 1, 0, 0, 0, 1), put32(o), put32(ex.length), Uint8Array.of(0, 2, 0, 0, 0, 1), put32(o + ex.length), put32(xm.length)));
  const start = ftyp.length + meta(0).length + 8, b = concat([ftyp, meta(start), box("mdat", ex, xm, bytesOf("PICTURE"))]), r = await check(b, "a.heic");
  has(r, "GPS position", "51.50000, -0.12000"); has(r, "City", "Leeds"); assert.equal(r.out.length, b.length); assert.ok(latin1(r.out).endsWith("PICTURE"));
});
test("MP3, FLAC and WAV: tags go, the sound stays", async () => {
  const sound = Uint8Array.of(0xff, 0xfb, 0x90, 0, 1, 2, 3), fr = concat([bytesOf("TPE1"), put32(NAME.length + 1), nul(3), bytesOf(NAME)]), v1 = concat([bytesOf("TAG"), bytesOf("Song".padEnd(30, "\0")), bytesOf(NAME.padEnd(30, "\0")), nul(65)]);
  const m = await check(concat([bytesOf("ID3\x03\0\0"), Uint8Array.of(0, 0, 0, fr.length), fr, sound, v1]), "a.mp3");
  has(m, "Artist", NAME); assert.deepEqual([...m.out], [...sound]);
  const c = `ARTIST=${NAME}`, vc = concat([putLe32(3), bytesOf("enc"), putLe32(1), putLe32(c.length), bytesOf(c)]), info = nul(34);
  const f = await check(concat([bytesOf("fLaC"), Uint8Array.of(0, 0, 0, 34), info, Uint8Array.of(0x84, 0, 0, vc.length), vc, bytesOf("\xff\xf8SOUND")]), "a.flac");
  has(f, "ARTIST", NAME); assert.equal(latin1(f.out), `fLaC\x80\0\0\x22${"\0".repeat(34)}\xff\xf8SOUND`);
  const ch = (t: string, d: Uint8Array) => concat([bytesOf(t), putLe32(d.length), d, nul(d.length & 1)]), body = concat([bytesOf("WAVE"), ch("fmt ", nul(16)), ch("LIST", concat([bytesOf("INFO"), ch("IART", bytesOf(NAME))])), ch("bext", bytesOf("room".padEnd(256, "\0") + NAME.padEnd(346, "\0"))), ch("data", bytesOf("SOUNDS"))]);
  const w = await check(concat([bytesOf("RIFF"), putLe32(body.length), body]), "a.wav");
  has(w, "Made by", NAME); assert.equal(latin1(w.out.subarray(12)), latin1(concat([ch("fmt ", nul(16)), ch("data", bytesOf("SOUNDS"))])));
});

test("files it can't clean are refused with a reason, never passed off as clean", () => {
  for (const [b, name, why] of [[bytesOf("\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1"), "a.doc", /old-style Office/], [bytesOf("{\\rtf1"), "a.rtf", /RTF/], [bytesOf("PK\x03\x04aaaa"), "a.zip", /Unzip/], [bytesOf("hello"), "a.txt", /isn't supported/], [nul(0), "a.jpg", /empty/]] as const) assert.throws(() => detect(b, name), why);
  assert.equal(detect(jpeg(), "wrong-name.png"), "jpeg", "goes by content, not name");
});
test("a damaged file is refused", async () => {
  await assert.rejects(cleanBytes(concat([bytesOf("\x89PNG\r\n\x1a\n"), chunk("IHDR", nul(13))]), "a.png"), /damaged/);
});
test("XML editing leaves untouched text exactly as it was, and copes with > in quotes, comments and CDATA", () => {
  const x = `<a b='1>2'><!-- <c> --><![CDATA[<c>]]><c x="1"><c/>in</c><d  y = "2"/></a>`;
  assert.equal(edit(x, { open: () => undefined }), x);
  assert.equal(edit(x, { open: (t) => (t.name === "c" ? { drop: true } : undefined) }), `<a b='1>2'><!-- <c> --><![CDATA[<c>]]><d  y = "2"/></a>`);
  assert.equal(edit(x, { open: (t) => (t.name === "d" ? { tag: mapAttrs(t, () => null) } : undefined) }), x.replace(`  y = "2"`, ""));
});
test("copies are named after the original, or plainly", () => {
  assert.equal(outName("Jane.payslip.PDF", 0, 12, false), "Jane.payslip-cleaned.PDF"); assert.equal(outName("Jane.payslip.PDF", 0, 12, true), "file-01.pdf"); assert.equal(outName("noext", 1, 2, true), "file-2");
});
