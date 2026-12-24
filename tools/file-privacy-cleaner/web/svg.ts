// SVG drawings: leaves out what drawing programs write for themselves (file paths, author, editing state), keeps the drawing.
import { edit, decodeXml, encodeXml, mapAttrs, plain } from "./xml.ts";
import { readXmp } from "./exif.ts";
import { Finds, Refused, type Cleaned, type Options } from "./types.ts";

/** Address fragments of the namespaces drawing programs use for their own data. */
const PROGRAMS = /inkscape|sodipodi|ns\.adobe\.com|adobe:ns|bohemiancoding|figma|vectornator|affinity|serif\.com|corel|boxy-svg|creativecommons|purl\.org\/dc|rdf-syntax|openoffice|libreoffice|sketch/i;

export async function cleanSvg(b: Uint8Array, opts: Options, inner: (bytes: Uint8Array) => Promise<Cleaned | null>): Promise<Cleaned> {
  const f = new Finds(opts);
  let xml = decodeXml(b);
  if (!/<(?:\w+:)?svg[\s>]/.test(xml)) throw new Refused("This isn't a readable SVG file.");
  const entity = new Map([...xml.matchAll(/<!ENTITY\s+(\S+)\s+["']([^"']*)["']/g)].map((m) => [`&${m[1]};`, m[2]]));
  const own = new Set<string>();
  for (const m of xml.matchAll(/xmlns:([\w.-]+)\s*=\s*["']([^"']*)["']/g)) if (PROGRAMS.test(entity.get(m[2]) ?? m[2])) own.add(m[1]);
  // The description block first: what is kept of it decides which namespaces have to stay.
  let used = "", editing = 0;
  xml = edit(xml, { open: (t, body) => {
    if (t.local !== "metadata" || own.has(t.prefix)) return;
    const s = body(), kept = /rdf:|xmpmeta/i.test(s) ? readXmp(s, f) : f.add("text", "Description block", plain(s) || "present") ? s : null;
    used += kept ?? "";
    return kept === null ? { drop: true } : { content: kept };
  } });
  const NAMES = ["hidden", "File name or folder"] as const, VERSION = ["device", "Drawing program version"] as const, OTHER = ["hidden", "Drawing program's own entries"] as const;
  const others = f.wants(...OTHER), some = others || f.wants(...NAMES) || f.wants(...VERSION);
  const entry = (n: string, v: string): string | null => {
    if (/docname|export-filename|absref/.test(n)) return f.add(...NAMES, v) ? v : null;
    if (n.endsWith(":version")) return f.add(...VERSION, v) ? v : null;
    editing++;
    return others ? v : null;
  };
  let out = edit(xml, {
    comment: (c) => (f.add(/generator|created with/i.test(c) ? "device" : "text", "Comment", c.slice(4, -3)) ? undefined : "drop"),
    pi: (p) => (/^<\?xml[\s-]/.test(p) ? undefined : "drop"),
    open: (t, body) => {
      if (t.local === "metadata" && !own.has(t.prefix)) return { content: body() };     // done above
      if (own.has(t.prefix)) {
        editing++;
        const tag = mapAttrs(t, (n, v) => (/docname|export-filename/.test(n) && !f.add(...NAMES, v) ? null : v));
        return others ? { tag } : { drop: true };
      }
      const tag = mapAttrs(t, (n, v) => {
        const p = n.split(":")[0];
        if (n.startsWith("xmlns:")) return !own.has(n.slice(6)) || some || used.includes(`${n.slice(6)}:`) ? v : null;
        if (!n.includes(":") || !own.has(p)) return v;
        return entry(n, v);
      });
      return tag === t.raw ? undefined : { tag };
    },
  });
  if (editing && !f.add(...OTHER, String(editing))) { f.note("The drawing looks the same, but extras for the program that made it (layer names, guides) are gone from the copy."); }
  // Pictures stored inside the drawing
  for (const m of [...out.matchAll(/data:image\/(?:jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=\s]+)/g)]) {
    const raw = Uint8Array.from(atob(m[1].replace(/\s/g, "")), (c) => c.charCodeAt(0)), r = await inner(raw);
    if (!r || !r.found.length) continue;
    f.inner("picture inside", r);
    let s = ""; for (let i = 0; i < r.out.length; i += 8190) s += btoa(String.fromCharCode(...r.out.subarray(i, i + 8190)));
    out = out.replace(m[1], () => s);
  }
  if (/<(?:title|desc)[\s>]/.test(out)) f.note("Titles and descriptions written in the drawing are kept, because browsers show or read them out.");
  return { found: f.found, notes: f.notes, out: encodeXml(out) };
}
