// Builds the viewer of the interactive plot page (viewer-main.ts and the plot engine it uses) into one classic script,
// when the site is built. The tool page (pages/index.astro) carries the script as data, in a block the browser never
// runs; "Export plots" copies it into each interactive page it saves, where that page's own security policy allows it
// by its SHA-256 hash (computed here). Nothing is fetched at run time: the tool page's policy blocks all connections.
// Runs in Node only (the site build), as the offline copies of the CAD and PDF tools are built.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export interface ViewerBundle {
  /** The script, to be put between <script> and </script> as it is. */
  code: string;
  /** SHA-256 of the script's UTF-8 bytes, base64 (for script-src 'sha256-…'). */
  sha256: string;
  /** [title, text] of the licence of each package of code in the script, this tool's own first. */
  licences: [string, string][];
}

let memo: Promise<ViewerBundle> | null = null;

/** The viewer script; built once per run of the site build (or of the development server). */
export function viewerBundle(): Promise<ViewerBundle> {
  memo ??= buildViewer();
  return memo;
}

async function buildViewer(): Promise<ViewerBundle> {
  const ROOT = process.cwd(), TOOL = join(ROOT, "tools/can-data-analysis"), NM = join(ROOT, "node_modules");
  const { build } = await import("vite");
  const out: any = await build({
    configFile: false, logLevel: "silent", root: TOOL, publicDir: false,
    build: { write: false, minify: true, emptyOutDir: false, lib: { entry: join(TOOL, "web/viewer-main.ts"), formats: ["iife"], name: "CANPlotViewer", fileName: () => "viewer.js" } },
  });
  const chunks = (Array.isArray(out) ? out[0] : out).output.filter((o: any) => o.type === "chunk");
  if (chunks.length !== 1) throw new Error(`plot viewer: built into ${chunks.length} files, not one`);
  const code = (chunks[0].code as string).trim();
  // The script goes inside <script>…</script> in the saved page: these would end it early or change how it is read.
  if (/<\/script|<!--|<script/i.test(code)) throw new Error("plot viewer: the script holds text that would break the page");
  const pkgOf = (id: string) => /node_modules\/((?:@[^/]+\/)?[^/]+)\//.exec(id)?.[1];
  const pkgs = [...new Set(Object.keys(chunks[0].modules).map(pkgOf).filter((p): p is string => !!p))].sort();
  const licences: [string, string][] = [["halfbakedtools.com (this viewer and its plot engine): MIT", readFileSync(join(ROOT, "LICENSE"), "utf8")]];
  for (const p of pkgs) {
    const f = readdirSync(join(NM, p)).find((x: string) => /^(licen[cs]e|copying)/i.test(x));
    if (!f) throw new Error(`plot viewer: no licence file for bundled package ${p}`);
    const version = JSON.parse(readFileSync(join(NM, p, "package.json"), "utf8")).version;
    licences.push([`${p} ${version}`, readFileSync(join(NM, p, f), "utf8")]);
  }
  return { code, sha256: createHash("sha256").update(code, "utf8").digest("base64"), licences };
}
