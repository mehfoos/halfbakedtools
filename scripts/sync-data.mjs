// Copies each tool's published data (tools/<slug>/data/**/*.json) into
// site/public/tools/<slug>/data/ so the browser can load it.
// A tool may also list "vendor" folders in its tool.json, e.g. { "pdfjs/cmaps": "pdfjs-dist/cmaps" }:
// node_modules/pdfjs-dist/cmaps is then served from /tools/<slug>/vendor/pdfjs/cmaps/. This is for
// library files that must be loaded by address at run time; they are served from this site, never a CDN.
// "vendorPatch" lists exact text replacements in copied files ({ "file", "from", "to", "why" }); the build stops if
// "from" isn't found exactly once, so a library update can't silently skip a patch.
// "vendorGzip" lists copied files to publish gzip-compressed instead (as <file>.gz, original removed), for very
// large files the page unpacks itself. A tool's public/ folder is copied as-is to /tools/<slug>/.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outRoot = join(root, "site", "public", "tools");
rmSync(outRoot, { recursive: true, force: true });

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

for (const slug of readdirSync(join(root, "tools"))) {
  const data = join(root, "tools", slug, "data");
  if (slug.startsWith("_")) continue;
  const metaPath = join(root, "tools", slug, "tool.json");
  const meta = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, "utf8")) : {};
  const vendor = meta.vendor ?? {};
  const dots = (p) => /(^|[\\/])\.\.([\\/]|$)/.test(p);
  const pub = join(root, "tools", slug, "public");
  if (existsSync(pub)) cpSync(pub, join(outRoot, slug), { recursive: true });
  for (const [to, from] of Object.entries(vendor)) {
    if (dots(to) || dots(from)) throw new Error(`${slug}: vendor paths must not contain ".."`);
    cpSync(join(root, "node_modules", from), join(outRoot, slug, "vendor", to), { recursive: true });
    console.log(`Copied ${from} for ${slug}`);
  }
  for (const { file: rel, from, to } of meta.vendorPatch ?? []) {
    if (dots(rel)) throw new Error(`${slug}: vendorPatch paths must not contain ".."`);
    const file = join(outRoot, slug, "vendor", rel), text = readFileSync(file, "utf8"), n = text.split(from).length - 1;
    if (n !== 1) throw new Error(`${slug}: vendorPatch expected "${from}" once in ${rel}, found it ${n} times`);
    writeFileSync(file, text.split(from).join(to));
    console.log(`Patched ${rel} for ${slug}`);
  }
  for (const rel of meta.vendorGzip ?? []) {
    if (dots(rel)) throw new Error(`${slug}: vendorGzip paths must not contain ".."`);
    const file = join(outRoot, slug, "vendor", rel), st = statSync(file), bytes = readFileSync(file);
    // Compressing hundreds of megabytes takes a while, so keep the result between runs, keyed by the file's checksum.
    const cached = join(root, "node_modules", ".cache", "halfbakedtools-gzip", `${createHash("sha256").update(bytes).digest("hex")}.gz`);
    if (!existsSync(cached)) { mkdirSync(dirname(cached), { recursive: true }); writeFileSync(cached, gzipSync(bytes, { level: 9 })); }
    cpSync(cached, `${file}.gz`); rmSync(file);
    console.log(`Compressed ${rel} for ${slug}: ${st.size} -> ${statSync(`${file}.gz`).size} bytes`);
  }
  if (!existsSync(data)) continue;
  const files = walk(data).filter((f) => f.endsWith(".json"));
  for (const f of files) {
    const out = join(outRoot, slug, "data", relative(data, f));
    mkdirSync(dirname(out), { recursive: true });
    cpSync(f, out);
  }
  console.log(`Synced ${files.length} data files for ${slug}`);
}
