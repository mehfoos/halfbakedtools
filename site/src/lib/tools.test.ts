// Checks every tool folder follows the conventions in AGENTS.md ("Adding a tool"), that every reference follows
// "Sources" in AGENTS.md, and that no tool imports from another tool's folder (principle 6).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const TOOLS = join(ROOT, "tools");
const json = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const registry = new Set((json(join(ROOT, "sources", "archive.json")).files as { file: string }[]).map((f) => f.file));
const folders = readdirSync(TOOLS).filter((d) => statSync(join(TOOLS, d)).isDirectory());
const walk = (dir: string): string[] => !existsSync(dir) ? [] : readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

for (const slug of folders) {
  const dir = join(TOOLS, slug);
  const template = slug.startsWith("_");
  // A tool in planning has no tool.json yet: it isn't on the site, and only its references are checked.
  const planned = !existsSync(join(dir, "tool.json"));

  if (!planned) test(`${slug}: has README, REQUIREMENTS, DECISIONS and VERIFICATION files`, () => {
    for (const f of ["README.md", "REQUIREMENTS.md", "DECISIONS.md", "VERIFICATION.md"]) assert.ok(existsSync(join(dir, f)), `missing ${f}`);
    const ids = [...readFileSync(join(dir, "REQUIREMENTS.md"), "utf8").matchAll(/^- \*\*([A-Z]+-\d+)\*\*/gm)].map((m) => m[1]);
    assert.ok(ids.length, "REQUIREMENTS.md lists no requirement");
    assert.equal(new Set(ids).size, ids.length, "REQUIREMENTS.md uses a number twice");
  });

  if (!planned) test(`${slug}: tool.json is complete and matches its pages`, () => {
    const t = json(join(dir, "tool.json"));
    if (!template) assert.equal(t.slug, slug);
    for (const k of ["name", "summary", "topic", "status", "added", "pages"]) assert.ok(t[k], `missing ${k}`);
    assert.ok(["alpha", "beta", "stable"].includes(t.status), `status ${t.status}`);
    const files = readdirSync(join(dir, "pages")).filter((f) => f.endsWith(".astro")).map((f) => f.replace(/\.astro$/, ""));
    assert.deepEqual([...t.pages.map((p: { page: string }) => p.page)].sort(), files.sort(), "tool.json pages must list exactly the files in pages/");
    assert.equal(t.pages[0].page, "index", "the first page must be index");
  });

  // Every source: a link to the original with an access date, and the owner's private copy (AGENTS.md, "Sources").
  // Public copies in the source-archive release are frozen: optional, but checked where present.
  test(`${slug}: every citation is in the reference list, and every reference has a link, a date and an owner's copy`, () => {
    const refsPath = join(dir, "references.json");
    if (!existsSync(refsPath)) return;
    type Ref = { id: string; url: string; accessed?: string | null; archive?: { asset?: string; release?: string }[];
      noPublicCopy?: { why: string; note: string }; ownerCopy?: { file: string; sha256?: string; pending?: boolean; folder?: string }[] };
    const refs = json(refsPath).sources as Ref[];
    const ids = refs.map((r) => r.id);
    assert.equal(new Set(ids).size, ids.length, "duplicate reference ids");
    const code = walk(dir).filter((f) => /\.(astro|ts)$/.test(f)).map((f) => readFileSync(f, "utf8")).join("\n");
    const cited = new Set([...code.matchAll(/cite\(\s*"([^"]+)"/g)].map((m) => m[1]));
    for (const c of cited) assert.ok(ids.includes(c), `cites unknown reference "${c}"`);
    for (const r of refs) {
      assert.match(r.url, /^https:\/\//, `${r.id}: needs an https link to the original`);
      // When the original was last read and checked. null is allowed only for older entries until they are re-checked.
      assert.ok("accessed" in r, `${r.id}: needs "accessed" (ISO date the original was last read)`);
      if (r.accessed !== null) assert.match(String(r.accessed), /^\d{4}-\d{2}-\d{2}$/, `${r.id}: "accessed" must be an ISO date`);
      // The owner's private copy, recorded by file name and checksum only; "pending": true until it is saved.
      assert.ok(Array.isArray(r.ownerCopy) && r.ownerCopy.length,
        `${r.id}: needs "ownerCopy": [{"file": ..., "sha256": ...}] (or "pending": true in place of "sha256")`);
      for (const c of r.ownerCopy!) {
        assert.ok(c.file && !/[\/\\]|drive\.google|docs\.google/i.test(c.file), `${r.id}: ownerCopy gives a file name only, never a location`);
        assert.ok(c.sha256 || c.pending === true, `${r.id}: ${c.file} needs "sha256" or "pending": true`);
        if (c.sha256) assert.match(c.sha256, /^[0-9a-f]{64}$/, `${r.id}: ${c.file} sha256`);
        assert.ok(c.folder === undefined || c.folder === "shared", `${r.id}: ${c.file} "folder" can only be "shared"`);
        assert.ok(!registry.has(c.file) || !r.noPublicCopy || r.noPublicCopy.why !== "licence",
          `${r.id}: ${c.file} can't be redistributed, so it must not be in sources/archive.json`);
      }
      assert.ok(!JSON.stringify(r).match(/drive\.google|docs\.google/), `${r.id}: never record where the owner's copies are stored`);
      // Optional Internet Archive snapshot of the original: a Wayback Machine link and the snapshot's date.
      const wa = (r as { webArchive?: { url: string; date: string } }).webArchive;
      if (wa) {
        assert.match(wa.url, /^https:\/\/web\.archive\.org\/web\/\d{14}\//, `${r.id}: webArchive.url must be a Wayback Machine snapshot link`);
        assert.equal(wa.url.slice(28, 36), wa.date.replace(/-/g, ""), `${r.id}: webArchive.date must match the snapshot's timestamp`);
      }
      // Frozen public copies (optional): existing release files must be in the registry; an old "noPublicCopy"
      // note, where kept, must still be well formed, since the reference list shows it.
      for (const a of r.archive ?? []) assert.ok(a.asset || a.release, `${r.id}: public copies are release files ({"asset": ...})`);
      for (const a of r.archive ?? []) if (a.asset && !template) assert.ok(registry.has(a.asset), `${r.id}: ${a.asset} is not listed in sources/archive.json`);
      if (r.noPublicCopy) {
        assert.ok(["not-data", "licence", "easy-to-get"].includes(r.noPublicCopy.why), `${r.id}: noPublicCopy.why`);
        assert.ok(r.noPublicCopy.note, `${r.id}: noPublicCopy needs a note`);
      }
    }
  });

  // Every tool records its method in full on a methods page (AGENTS.md, principle 3).
  if (!planned) test(`${slug}: has a methods page`, () => {
    const pages = json(join(dir, "tool.json")).pages.map((p: { page: string }) => p.page);
    assert.ok(pages.includes("methods"), "every tool needs a pages/methods.astro page recording its full method");
  });

  // Tools are independent: shared code lives in site/, never in another tool's folder (AGENTS.md, principle 6).
  test(`${slug}: imports nothing from another tool's folder`, () => {
    const others = folders.filter((o) => o !== slug);
    for (const f of walk(dir).filter((f) => /\.(astro|ts|tsx|js|mjs|py)$/.test(f))) {
      const src = readFileSync(f, "utf8");
      for (const o of others) assert.ok(!new RegExp(`tools/${o}/|\\.\\./${o}/`).test(src),
        `${f.slice(ROOT.length)}: refers to tools/${o}/; move shared code to site/ (a site change, needing the owner's OK)`);
    }
  });
}

test("source archive registry: each file has a way in and a checksum or zip parts; names are unique", () => {
  const reg = json(join(ROOT, "sources", "archive.json"));
  const names = reg.files.map((f: { file: string }) => f.file);
  assert.equal(new Set(names).size, names.length, "duplicate file names in sources/archive.json");
  for (const f of reg.files) {
    assert.ok(f.fetch || f.zip || f.manual, `${f.file}: needs 'fetch', 'zip' or 'manual'`);
    assert.ok(f.licence && f.publisher, `${f.file}: needs licence and publisher`);
    if (f.zip) for (const m of f.zip) assert.match(m.sha256, /^[0-9a-f]{64}$/, `${f.file}: ${m.name} needs a sha256`);
    else assert.match(f.sha256 ?? "", /^[0-9a-f]{64}$/, `${f.file}: needs the sha256 of the checked copy`);
  }
});

// Reference files (PDFs, spreadsheets, datasets, saved web pages) are kept in the source-archive release, never
// committed: anything committed stays in the repository's history for good (AGENTS.md, "Sources").
test("no reference files are committed to the repository", () => {
  for (const f of walk(join(ROOT, "sources")))
    assert.ok(/\/sources\/(README\.md|[^/]+\.json)$/.test(f.replaceAll("\\", "/")),
      `${f.slice(ROOT.length)}: don't commit reference files; keep them as owner's copies in Google Drive`);
  const skip = new Set(["node_modules", "dist", "sources"]);
  const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
    if (f.startsWith(".") || skip.has(f)) return [];
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
  const kind = /\.(pdf|xlsx?|xlsm|ods|docx?|odt|zip|7z|gz|tar|xml|csv|tsv|mht(ml)?|html?|epub)$/i;
  // Our own hand-reviewable tables (food descriptions and matching decisions) are CSV by design.
  const ours = /[\\/]tools[\\/][^\\/]+[\\/]pipeline[\\/]blend[\\/].*\.csv$/;
  // site/public/tools/ is filled at build time from the tools' data and installed packages (scripts/sync-data.mjs)
  // and is never committed; skipping it is only safe while .gitignore keeps it out.
  assert.match(readFileSync(join(ROOT, ".gitignore"), "utf8"), /^site\/public\/tools\/$/m, "site/public/tools/ must stay git-ignored");
  const built = join(ROOT, "site", "public", "tools");
  for (const f of files(ROOT).filter((f) => !f.startsWith(built)))
    assert.ok(!kind.test(f) || ours.test(f), `${f.slice(ROOT.length)}: reference files are kept as owner's copies in Google Drive, not in the repository`);
});
