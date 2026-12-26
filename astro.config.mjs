import { defineConfig } from "astro/config";
import { readdirSync, existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { offlineCopyFromBuild } from "./site/src/lib/offline-copy.mjs";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const TOOLS = join(ROOT, "tools");

/** Every folder in tools/ with a tool.json is a tool (folders starting with "_" are templates). */
export function toolFolders() {
  return readdirSync(TOOLS, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("_") && existsSync(join(TOOLS, d.name, "tool.json")))
    .map((d) => d.name);
}

/**
 * Serves each tool's own pages: tools/<slug>/pages/index.astro -> /tools/<slug>/,
 * tools/<slug>/pages/<name>.astro -> /tools/<slug>/<name>/. A tool needs no edits outside its folder.
 */
function toolRoutes() {
  return {
    name: "halfbakedtools:tool-routes",
    hooks: {
      "astro:config:setup": ({ injectRoute }) => {
        for (const slug of toolFolders()) {
          const meta = JSON.parse(readFileSync(join(TOOLS, slug, "tool.json"), "utf8"));
          if (meta.slug !== slug) throw new Error(`tools/${slug}/tool.json: slug must be "${slug}"`);
          const pages = join(TOOLS, slug, "pages");
          for (const f of readdirSync(pages).filter((f) => f.endsWith(".astro"))) {
            const name = f.replace(/\.astro$/, "");
            injectRoute({ pattern: name === "index" ? `/tools/${slug}` : `/tools/${slug}/${name}`, entrypoint: join(pages, f) });
          }
        }
      },
    },
  };
}

/**
 * Stops the build if a page that sets a security policy (Content-Security-Policy) has an inline script the policy
 * doesn't allow by its hash. Tool pages allow scripts only as files from this site ('self'), never 'unsafe-inline',
 * so a script slipped into a page's text would not run; this check keeps the site's own pages working under that.
 */
export function inlineScriptProblems(html) {
  const meta = /<meta http-equiv="Content-Security-Policy" content="([^"]*)"/i.exec(html);
  if (!meta) return [];
  const policy = meta[1].replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  const scriptSrc = /(?:^|;)\s*script-src ([^;]*)/.exec(policy)?.[1] ?? /(?:^|;)\s*default-src ([^;]*)/.exec(policy)?.[1] ?? "";
  const problems = [];
  if (/'unsafe-inline'/.test(scriptSrc)) problems.push("its policy allows any inline script ('unsafe-inline')");
  if (/\son[a-z]+\s*=/i.test(html.replace(/<script\b[\s\S]*?<\/script>/gi, "").replace(/<style\b[\s\S]*?<\/style>/gi, "")))
    problems.push("it has an inline event handler (on...=), which the policy blocks");
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc\s*=/i.test(m[1]) || /type="(?:application\/(?:ld\+)?json|text\/template)"/i.test(m[1])) continue;
    const hash = `'sha256-${createHash("sha256").update(m[2]).digest("base64")}'`;
    if (!scriptSrc.includes(hash)) problems.push(`an inline script (${m[2].trim().slice(0, 60)}...) isn't allowed by its hash`);
  }
  return problems;
}

/**
 * For each tool with "offline": true in its tool.json, puts its built pages into one HTML file at
 * /tools/<slug>/offline/ (site/src/lib/offline-copy.mjs) and writes the file's size beside the footer's link to it.
 */
function offlineCopies() {
  let config;
  return {
    name: "halfbakedtools:offline-copies",
    hooks: {
      "astro:config:done": ({ config: c }) => { config = c; },
      "astro:build:done": ({ dir }) => {
        const out = fileURLToPath(dir), base = config.base.endsWith("/") ? config.base : `${config.base}/`;
        const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
        for (const slug of toolFolders()) {
          const tool = JSON.parse(readFileSync(join(TOOLS, slug, "tool.json"), "utf8"));
          if (!tool.offline) continue;
          const html = offlineCopyFromBuild({ out, tool, site: config.site, base, fontsDir: join(ROOT, "site/src/assets/fonts"), date });
          mkdirSync(join(out, "tools", slug, "offline"), { recursive: true });
          writeFileSync(join(out, "tools", slug, "offline", "index.html"), html);
          const size = `${(Buffer.byteLength(html) / 1e6).toFixed(1)} MB`;
          for (const { page } of tool.pages) {
            const file = join(out, "tools", slug, page === "index" ? "" : page, "index.html");
            writeFileSync(file, readFileSync(file, "utf8").replace("<span data-offline-size></span>", `, ${size}`));
          }
          console.log(`Offline copy of ${slug}: ${size}`);
        }
      },
    },
  };
}

function checkInlineScripts() {
  return {
    name: "halfbakedtools:check-inline-scripts",
    hooks: {
      "astro:build:done": ({ dir }) => {
        const out = fileURLToPath(dir), bad = [];
        const walk = (d) => {
          for (const e of readdirSync(d, { withFileTypes: true })) {
            const p = join(d, e.name);
            if (e.isDirectory()) walk(p);
            else if (e.name.endsWith(".html")) for (const why of inlineScriptProblems(readFileSync(p, "utf8"))) bad.push(`${p.slice(out.length)}: ${why}`);
          }
        };
        walk(out);
        if (bad.length) throw new Error(`Security policy check failed:\n${bad.join("\n")}`);
      },
    },
  };
}

// SITE_URL / SITE_BASE let the same build work on the custom domain
// (https://halfbakedtools.com, base "/") or on a github.io project URL
// (https://<user>.github.io/halfbakedtools, base "/halfbakedtools/").
export default defineConfig({
  site: process.env.SITE_URL || "https://halfbakedtools.com",
  base: process.env.SITE_BASE || "/",
  srcDir: "./site/src",
  publicDir: "./site/public",
  outDir: "./dist",
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [toolRoutes(), offlineCopies(), checkInlineScripts()],
  vite: {
    // Scripts are always served as files, never copied into the page, so tool pages need no 'unsafe-inline' for
    // scripts (see checkInlineScripts). Other assets keep the default (inlined below 4 KB).
    build: { assetsInlineLimit: (file) => (file.endsWith(".js") ? false : undefined) },
    worker: { format: "es" },
    resolve: { alias: { "@site": join(ROOT, "site/src"), "@tools": TOOLS, "@sources": join(ROOT, "sources") } },
  },
});
