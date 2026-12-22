// Keeps a PDF's bookmarks (its "outline") and title when its pages are copied into a new file. No DOM.
// Copying pages leaves behind what belongs to the document as a whole, so the bookmarks are written again here:
// each one whose page is in the new file points to that page there.
import { PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFNull, PDFNumber, PDFRef, PDFString, type PDFObject } from "@cantoo/pdf-lib";

const N = (s: string) => PDFName.of(s);
/** One page of the new file: the source page it shows (from 0), and how much it was resized (1 = not). */
export type KeptPage = { page: number; scale: number };
/** `positions`: false when the new pages are drawn afresh (pictures of the old ones), so places on a page no longer
 *  match and a bookmark opens the whole page. */
export type KeepOptions = { positions?: boolean };
/** A malformed file can hold endless or looping bookmarks: stop after this many. */
const MAX_ITEMS = 100_000;

type Item = { src: PDFDict; dest?: PDFArray; uri?: PDFDict; kids: Item[]; open: boolean };

/** A table for looking up named destinations: the old /Dests dictionary and the /Names tree. Built on first use. */
function namedDests(doc: PDFDocument): (name: string) => PDFObject | undefined {
  let table: Map<string, PDFObject> | null = null;
  const build = () => {
    const t = new Map<string, PDFObject>(), old = doc.catalog.lookup(N("Dests"));
    if (old instanceof PDFDict) for (const [k, v] of old.entries()) t.set(k.decodeText(), v);
    const names = doc.catalog.lookup(N("Names")), seen = new Set<PDFObject>();
    const todo = [names instanceof PDFDict ? names.lookup(N("Dests")) : undefined];
    while (todo.length) {
      const node = todo.pop(); if (!(node instanceof PDFDict) || seen.has(node)) continue;
      seen.add(node);
      const kids = node.lookup(N("Kids")), pairs = node.lookup(N("Names"));
      if (kids instanceof PDFArray) for (let i = 0; i < kids.size(); i++) todo.push(kids.lookup(i) as PDFDict);
      if (pairs instanceof PDFArray) for (let i = 0; i + 1 < pairs.size(); i += 2) { const k = pairs.lookup(i); if (k instanceof PDFString || k instanceof PDFHexString) t.set(k.decodeText(), pairs.get(i + 1)); }
    }
    return t;
  };
  return (name) => (table ??= build()).get(name);
}

/**
 * Gives `out` the bookmarks and title of `source`. `pages` lists out's pages in order (null: a page that is not from
 * `source`, such as a picture). A bookmark is kept if its page is in the new file (the first copy, if there are
 * several); one whose page is not there is kept only as a heading when bookmarks under it are kept. Web links are kept
 * where they sit beside or under kept bookmarks; other actions (opening files, scripts) are not.
 */
export function keepOutline(source: PDFDocument, out: PDFDocument, pages: (KeptPage | null)[], opts: KeepOptions = {}): void {
  try { const title = source.getTitle(); if (title?.trim()) out.setTitle(title); } catch { /* an unreadable title is left out */ }
  const root = source.catalog.lookup(N("Outlines"));
  if (!(root instanceof PDFDict)) return;

  const ctx = source.context, outPages = out.getPages();
  const indexOf = new Map(source.getPages().map((p, i) => [p.ref.toString(), i])), placeOf = new Map<number, number>();
  pages.forEach((p, i) => { if (p && !placeOf.has(p.page)) placeOf.set(p.page, i); });
  const named = namedDests(source);

  /** The destination in the new file, or undefined if its page is not there (or it can't be read). */
  const newDest = (d: PDFObject | undefined, depth = 0): PDFArray | undefined => {
    const v = d instanceof PDFRef ? ctx.lookup(d) : d;
    if (depth > 8) return undefined;
    if (v instanceof PDFName || v instanceof PDFString || v instanceof PDFHexString) return newDest(named(v.decodeText()), depth + 1);
    if (v instanceof PDFDict) return newDest(v.get(N("D")), depth + 1);
    if (!(v instanceof PDFArray) || !v.size()) return undefined;
    const p = v.get(0), from = p instanceof PDFRef ? indexOf.get(p.toString()) : p instanceof PDFNumber ? p.asNumber() : undefined;
    const at = from === undefined ? undefined : placeOf.get(from);
    if (at === undefined) return undefined;
    const rest = v.asArray().slice(1).map((x) => (x instanceof PDFRef ? ctx.lookup(x) : x)), kind = rest[0], dest = out.context.obj([]) as PDFArray;
    dest.push(outPages[at].ref);
    if (opts.positions === false || !(kind instanceof PDFName)) { dest.push(N("Fit")); return dest; }
    dest.push(kind);
    // places on the page are resized with it; XYZ's third number is a zoom, not a place
    const s = pages[at]!.scale, xyz = kind === N("XYZ");
    rest.slice(1).forEach((x, i) => dest.push(x instanceof PDFNumber ? PDFNumber.of(xyz && i === 2 ? x.asNumber() : x.asNumber() * s) : PDFNull));
    return dest;
  };

  // read the source's bookmarks (without recursion: a flat file can hold tens of thousands side by side)
  const seen = new Set<PDFDict>(), read = (parent: PDFDict): Item[] => {
    const items: Item[] = [];
    for (let d = parent.lookup(N("First")); d instanceof PDFDict && !seen.has(d) && seen.size < MAX_ITEMS; d = d.lookup(N("Next"))) {
      seen.add(d);
      const a = d.lookup(N("A")), act = a instanceof PDFDict ? a : undefined, type = act?.lookup(N("S")), count = d.lookup(N("Count"));
      const dest = newDest(d.get(N("Dest")) ?? (type === N("GoTo") ? act!.get(N("D")) : undefined));
      items.push({ src: d, dest, uri: type === N("URI") ? act : undefined, kids: [], open: count instanceof PDFNumber && count.asNumber() > 0 });
    }
    return items;
  };
  const top = read(root), order: Item[] = [], stack = [...top];
  while (stack.length) { const it = stack.pop()!; order.push(it); it.kids = read(it.src); stack.push(...it.kids); }

  // children come after their parents in `order`, so going backwards settles each item's children first
  const prune = (items: Item[]) => (items.some((x) => x.dest || x.kids.length) ? items.filter((x) => x.dest || x.kids.length || x.uri) : []);
  for (const it of [...order].reverse()) it.kids = prune(it.kids);
  const kept = prune(top);
  if (!kept.length) return;

  // write them
  const o = out.context, rootOut = o.obj({ Type: "Outlines" }) as PDFDict, rootRef = o.register(rootOut), shown = new Map<Item, number>();
  const all = new Set<Item>(), walk = [...kept]; while (walk.length) { const it = walk.pop()!; all.add(it); walk.push(...it.kids); }
  const visible = (items: Item[]) => items.reduce((n, x) => n + 1 + (x.open ? shown.get(x)! : 0), 0);
  for (const it of [...order].reverse()) if (all.has(it)) shown.set(it, visible(it.kids));   // bookmarks seen under it when it is open
  const link = (parent: PDFDict, parentRef: PDFRef, items: Item[]) => {
    const refs = items.map(() => o.nextRef());
    items.forEach((it, i) => {
      const d = o.obj({}) as PDFDict, t = it.src.lookup(N("Title"));
      d.set(N("Title"), PDFHexString.fromText(t instanceof PDFString || t instanceof PDFHexString ? t.decodeText() : ""));
      d.set(N("Parent"), parentRef);
      if (i) d.set(N("Prev"), refs[i - 1]);
      if (i < refs.length - 1) d.set(N("Next"), refs[i + 1]);
      if (it.dest) d.set(N("Dest"), it.dest);
      else if (it.uri) { const u = it.uri.lookup(N("URI")); if (u instanceof PDFString || u instanceof PDFHexString) d.set(N("A"), o.obj({ S: "URI", URI: PDFString.of(u.asString()) })); }
      const c = it.src.lookup(N("C")), f = it.src.lookup(N("F"));   // colour, and bold or italic
      if (c instanceof PDFArray && c.size() === 3 && c.asArray().every((x) => x instanceof PDFNumber)) d.set(N("C"), o.obj(c.asArray()));
      if (f instanceof PDFNumber) d.set(N("F"), f);
      o.assign(refs[i], d);
      if (it.kids.length) { todo.push([d, refs[i], it.kids]); d.set(N("Count"), PDFNumber.of(it.open ? shown.get(it)! : -shown.get(it)!)); }
    });
    parent.set(N("First"), refs[0]); parent.set(N("Last"), refs[refs.length - 1]);
  };
  const todo: [PDFDict, PDFRef, Item[]][] = [[rootOut, rootRef, kept]];
  while (todo.length) link(...todo.pop()!);
  rootOut.set(N("Count"), PDFNumber.of(visible(kept)));
  out.catalog.set(N("Outlines"), rootRef);
  if (source.catalog.lookup(N("PageMode")) === N("UseOutlines")) out.catalog.set(N("PageMode"), N("UseOutlines"));   // the source opens with its bookmarks showing
}
