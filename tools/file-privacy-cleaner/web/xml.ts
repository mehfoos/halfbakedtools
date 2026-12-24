// Edits XML text without re-writing the parts that don't change, so a document keeps everything it isn't asked to lose.
// Not a validating parser: it relies on the file being well-formed, which Office, OpenDocument, SVG and XMP files are.

/** What to do with an element: drop it with its content, replace its start tag, its content, or both. */
export type Action = void | { drop: true } | { tag: string; content?: string } | { content: string };
export type Tag = { name: string; local: string; prefix: string; raw: string; attrs: [string, string][]; selfClosing: boolean };
export type Handlers = {
  open?: (t: Tag, inner: () => string) => Action;
  comment?: (text: string) => "drop" | void;
  pi?: (text: string) => "drop" | void;
};

const ATTR = /([^\s=\/"'<>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
export function parseTag(raw: string): Tag {
  const name = /^<\/?([^\s\/>]+)/.exec(raw)?.[1] ?? "";
  const c = name.indexOf(":"), attrs: [string, string][] = [];
  for (const m of raw.slice(name.length + 1).matchAll(ATTR)) attrs.push([m[1], m[2] ?? m[3]]);
  return { name, local: name.slice(c + 1), prefix: c < 0 ? "" : name.slice(0, c), raw, attrs, selfClosing: raw.endsWith("/>") };
}
/** The start tag with each attribute passed through `f`: a string replaces the value, null removes the attribute. */
export function mapAttrs(t: Tag, f: (name: string, value: string) => string | null): string {
  let changed = false;
  const out = t.raw.replace(/\s+([^\s=\/"'<>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g, (all, n: string, a?: string, b?: string) => {
    const v = a ?? b ?? "", r = f(n, v);
    if (r === v) return all;
    changed = true;
    return r === null ? "" : ` ${n}="${r}"`;
  });
  return changed ? out : t.raw;
}

type Token = { at: number; end: number; type: "open" | "close" | "comment" | "pi" | "cdata" | "decl" };
/** The next piece of markup at or after `i`, or null. Quoted ">" characters inside tags are handled. */
function next(xml: string, i: number): Token | null {
  const at = xml.indexOf("<", i);
  if (at < 0) return null;
  const until = (s: string, type: Token["type"]) => { const e = xml.indexOf(s, at); return { at, end: e < 0 ? xml.length : e + s.length, type }; };
  if (xml.startsWith("<!--", at)) return until("-->", "comment");
  if (xml.startsWith("<![CDATA[", at)) return until("]]>", "cdata");
  if (xml[at + 1] === "?") return until("?>", "pi");
  let p = at + 1, quote = "", depth = 0;
  for (; p < xml.length; p++) {
    const c = xml[p];
    if (quote) { if (c === quote) quote = ""; }
    else if (c === '"' || c === "'") quote = c;
    else if (c === "[") depth++;
    else if (c === "]") depth--;
    else if (c === ">" && (xml[at + 1] !== "!" || depth <= 0)) break;
  }
  return { at, end: Math.min(p + 1, xml.length), type: xml[at + 1] === "/" ? "close" : xml[at + 1] === "!" ? "decl" : "open" };
}
/** Where the content of the element whose start tag ends at `from` stops, and where its end tag ends. */
function closing(xml: string, from: number): { inner: number; end: number } {
  let depth = 1, i = from;
  for (let t = next(xml, i); t; t = next(xml, i)) {
    i = t.end;
    if (t.type === "open" && xml[t.end - 2] !== "/") depth++;
    if (t.type === "close" && --depth === 0) return { inner: t.at, end: t.end };
  }
  return { inner: xml.length, end: xml.length };
}

export function edit(xml: string, h: Handlers): string {
  const out: string[] = [];
  let i = 0, kept = 0;
  const cut = (at: number, end: number, by = "") => { out.push(xml.slice(kept, at), by); kept = i = end; };
  for (let t = next(xml, i); t; t = next(xml, i)) {
    i = t.end;
    const raw = xml.slice(t.at, t.end);
    if (t.type === "comment") { if (h.comment?.(raw) === "drop") cut(t.at, t.end); continue; }
    if (t.type === "pi") { if (h.pi?.(raw) === "drop") cut(t.at, t.end); continue; }
    if (t.type !== "open" || !h.open) continue;
    const tag = parseTag(raw), start = t;
    let c: { inner: number; end: number } | null = null;
    const close = () => (c ??= tag.selfClosing ? { inner: start.end, end: start.end } : closing(xml, start.end));
    const a = h.open(tag, () => xml.slice(start.end, close().inner));
    if (!a) continue;
    if ("drop" in a) cut(t.at, close().end);
    else {
      if ("tag" in a && a.tag !== raw) cut(t.at, t.end, a.tag);
      if (a.content !== undefined && !tag.selfClosing) cut(t.end, close().inner, a.content);
    }
  }
  out.push(xml.slice(kept));
  return out.join("");
}
/** Calls `f` for every element, without changing anything. */
export const each = (xml: string, f: (t: Tag, inner: () => string) => void) => { edit(xml, { open: (t, inner) => { f(t, inner); } }); };

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
export const unescape = (s: string) => s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (all, x?: string, d?: string, n?: string) => {
  const c = x ? parseInt(x, 16) : d ? Number(d) : NaN;
  return n ? NAMED[n] ?? all : c <= 0x10ffff ? String.fromCodePoint(c) : all;
});
/** Text without its markup. */
export const plain = (s: string) => unescape(s.replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]*>/g, "")).trim();

/** XML bytes as text. UTF-16 is recognised by its byte order mark; anything else is read as UTF-8. */
export function decodeXml(b: Uint8Array): string {
  const enc = b[0] === 0xff && b[1] === 0xfe ? "utf-16le" : b[0] === 0xfe && b[1] === 0xff ? "utf-16be" : "utf-8";
  return new TextDecoder(enc, { ignoreBOM: true }).decode(b);
}
/** Text back to UTF-8 bytes, with the declaration corrected if the original was UTF-16. */
export const encodeXml = (s: string) => new TextEncoder().encode(s.replace(/^(\ufeff?<\?xml[^>]*encoding=["'])utf-16[^"']*/i, "$1UTF-8"));
