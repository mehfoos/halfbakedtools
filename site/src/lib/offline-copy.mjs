// The offline copy of a tool made of ordinary pages: every page of the built tool put into one HTML file, for tools
// with "offline": true in tool.json. Made from the built pages (astro.config.mjs, after the build), so it always
// says the same as the site. Written to /tools/<slug>/offline/; ToolLayout links to it in the footer.
// Each page becomes a <section>, and a small script shows one at a time. Where scripts don't run (the file preview on
// an iPhone, for example), all pages show one after another and the links between them still work.
// The reference list, header and footer, which are the same on every page, appear once.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const TAG = /<[a-z][\w-]*(?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?|\s*\/)*\s*>/gi;
const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const REFERENCES = /<details class="references"[\s\S]*?<\/ol>\s*<\/div>\s*<\/details>/;
const sha = (s) => `'sha256-${createHash("sha256").update(s).digest("base64")}'`;
const once = (html, re, what) => {
  const all = [...html.matchAll(new RegExp(re.source, "g"))];
  if (all.length !== 1) throw new Error(`offline copy: expected one ${what}, found ${all.length}`);
  return all[0];
};
export const idsIn = (html) => [...html.matchAll(TAG)].flatMap((m) => { const id = /\sid="([^"]*)"/.exec(m[0]); return id ? [id[1]] : []; });

// Shows the page the address points to. Runs after the pages' own scripts, which open the fold a link points into.
const ROUTER = `(() => {
  const root = document.documentElement, pages = [...document.querySelectorAll(".off-page")];
  const route = (first) => {
    const id = decodeURIComponent(location.hash.slice(1)), el = id && document.getElementById(id);
    const page = el ? el.closest(".off-page") ?? pages.find((p) => p.dataset.page === history.state?.page) : id ? null : pages[0];
    if (!page || (page.dataset.page === root.dataset.page && !first)) return;
    root.dataset.page = page.dataset.page;
    document.title = page.dataset.title;
    for (const a of document.querySelectorAll(".tool-tabs a")) a.hash === "#" + page.id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    dispatchEvent(new Event("resize"));
    if (first && !id) return;
    if (el && el !== page) el.scrollIntoView(); else scrollTo(0, 0);
    if (!first) page.focus({ preventScroll: true });
  };
  // The reference list belongs to every page: note which one the reader came from, so Back returns to it.
  document.addEventListener("click", (e) => { if (e.target.closest?.("a.cite")) history.replaceState({ page: root.dataset.page }, ""); });
  route(true);
  addEventListener("hashchange", () => route(false));
})();`;

/**
 * One HTML file from a tool's built pages.
 * pages: [{ page, html }] in tab order, index first. moved: pages left out because they only send visitors to the index.
 * read(path): a built file's bytes, by its address on the site. site: the site's address, ending in "/".
 */
export function offlineCopy({ slug, name, pages, moved = [], site, base = "/", read, date, licences = [] }) {
  const home = `${base}tools/${slug}/`, names = new Set(pages.map((p) => p.page)), origin = new URL(site).origin;
  const mains = pages.map(({ page, html }) => ({
    page, html,
    title: once(html, /<title>([\s\S]*?)<\/title>/, `title on ${page}`)[1],
    main: once(html, /<main id="main" class="wrap">([\s\S]*)<\/main>/, `main part on ${page}`)[1],
  }));
  const refs = REFERENCES.exec(mains[0].main)?.[0] ?? "";
  const bar = once(mains[0].main, /<nav class="tool-bar[\s\S]*?<\/nav>/, "tool bar")[0];
  for (const p of mains) {
    if ((REFERENCES.exec(p.main)?.[0] ?? "") !== refs) throw new Error(`offline copy of ${slug}: ${p.page} has a different reference list`);
    p.body = p.main.replace(REFERENCES, "").replace(/<nav class="tool-bar[\s\S]*?<\/nav>/, "").replace(SCRIPT, "");
  }

  // An id used on several pages gets the page's name in front; the others stay, since the pages' scripts use them.
  const count = new Map(idsIn(refs + bar).map((id) => [id, 2]));
  for (const p of mains) for (const id of new Set(p.ids = idsIn(p.body))) count.set(id, (count.get(id) ?? 0) + 1);
  const own = Object.fromEntries(mains.map((p) => [p.page, new Set(p.ids)]));
  const idOn = (page, id) => (own[page].has(id) && count.get(id) > 1 ? `${page}--${id}` : id);
  const link = (page, href) => {
    if (/^(?:[a-z]+:|\/\/)/i.test(href)) return href;
    if (href.startsWith("#")) return `#${idOn(page, href.slice(1))}`;
    const u = new URL(href, `${origin}${home}${page === "index" ? "" : `${page}/`}`);
    if (u.pathname.startsWith(home)) {
      let to = u.pathname.slice(home.length).replace(/\/$/, "") || "index";
      if (moved.includes(to)) to = "index";
      if (names.has(to)) return u.hash ? `#${idOn(to, u.hash.slice(1))}` : `#page-${to}`;
    }
    return u.href;
  };
  const rewrite = (page, html) => html.replace(TAG, (tag) => tag
    .replace(/(\s(?:id|for|list|aria-controls|aria-labelledby|aria-describedby)=")([^"]*)"/g, (_, a, v) => `${a}${v.split(" ").map((x) => idOn(page, x)).join(" ")}"`)
    .replace(/(\shref=")([^"]*)"/g, (_, a, v) => `${a}${link(page, v.replace(/&amp;/g, "&")).replace(/&/g, "&amp;")}"`));

  const text = (path) => read(path).toString("utf8");
  const b64 = (path) => read(path).toString("base64");
  const attr = (tag, a) => new RegExp(`\\s${a}="([^"]*)"`).exec(tag)?.[1];
  // Styles in the order the pages load them; the shared stylesheet, last on each page, goes last here.
  const styles = new Set(), shared = new Set();
  for (const { html } of mains) {
    const head = html.slice(0, html.indexOf("</head>")), found = [...head.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>|<link rel="stylesheet"[^>]*>/g)];
    found.forEach((m, i) => { const css = m[1] ?? text(attr(m[0], "href")); (i === found.length - 1 ? shared : styles).add(css); });
  }
  for (const s of shared) styles.delete(s);
  const css = [...styles, ...shared].join("\n").replace(/url\(\s*["']?([^"')]+)["']?\s*\)/g, (all, u) => {
    if (/^(data:|#)/.test(u)) return all;
    if (!u.endsWith(".woff2")) throw new Error(`offline copy of ${slug}: don't know how to pack ${u}`);
    return `url(data:font/woff2;base64,${b64(u)})`;
  });

  // The pages' script files, each once. A data file a script loads by its address is packed in its place. Scripts
  // written into a page only send old addresses on, which the copy doesn't need.
  const files = [...new Set(mains.flatMap(({ html }) => [...html.matchAll(SCRIPT)].map((m) => attr(` ${m[1]}`, "src")).filter(Boolean)))];
  const scripts = files.map((f) => {
    const js = text(f).replace(new RegExp(`(["'\`])(${home}data/[\\w./-]+\\.json)\\1`, "g"), (_, q, u) => `"data:application/json;base64,${b64(u)}"`);
    if (/(?:^|[;}\s])import\s*["'{*(]|\bfrom\s*["'`]\.{0,2}\//.test(js) || js.includes(`${home}data/`)) throw new Error(`offline copy of ${slug}: ${f} loads another file`);
    return js.replace(/<\/script/gi, "<\\/script");
  });
  // Scripts that only send an old address on (built as files on some pages) have nothing to do here.
  const kept = [...scripts.filter((s) => !/location\.replace\(/.test(s)), ROUTER];
  const first = `document.documentElement.dataset.page = "index";`;
  const csp = ["default-src 'none'", `script-src ${[first, ...kept].map(sha).join(" ")}`, "style-src 'unsafe-inline'", "img-src data:", "font-src data:",
    "connect-src data:", "form-action 'none'", "object-src 'none'", "frame-src 'none'", "base-uri 'none'"].join("; ");
  const show = `html[data-page] .off-page { display: none }\n${mains.map((p) => `html[data-page="${p.page}"] #page-${p.page}`).join(", ")} { display: block }\n.off-page:focus { outline: none }`;
  const footer = once(mains[0].html, /<footer[\s\S]*?<\/footer>/, "footer")[0].replace(/<p[^>]*data-offline[\s\S]*?<\/p>/, "");
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const live = `${origin}${home}`;

  const html = `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
<title>${mains[0].title}</title>
<script>${first}</script>
<style>${css}\n${show}</style>
</head>
<body>
<main id="main" class="wrap">
<p class="small sans">Offline copy of <a href="${live}">${esc(name)}</a> from <a href="${origin}${base}">Half-Baked Tools</a>, made on ${date}. It doesn't update itself, and what the sources say can change: <a href="${live}">see the current version</a>. Links to sources need an internet connection.</p>
${rewrite("index", bar)}
${mains.map((p) => `<section class="off-page" id="page-${p.page}" data-page="${p.page}" data-title="${p.title.replace(/"/g, "&quot;")}" tabindex="-1">${rewrite(p.page, p.body)}</section>`).join("\n")}
${rewrite("index", refs)}
</main>
${rewrite("index", footer).replace("</footer>", `${licences.length ? `<details class="small"><summary>Licences of the fonts in this file</summary>${licences.map(([t, l]) => `<p>${esc(t)}</p><pre style="white-space:pre-wrap;font-size:12px">${esc(l)}</pre>`).join("")}</details>` : ""}</footer>`)}
${kept.map((s) => `<script type="module">${s}</script>`).join("\n")}
</body>
</html>
`;
  const bad = offlineProblems(html);
  if (bad.length) throw new Error(`offline copy of ${slug}:\n${bad.slice(0, 20).join("\n")}`);
  return html;
}

/** What would stop the file working on its own: repeated ids, links to nothing, files it would have to fetch. */
export function offlineProblems(html) {
  const bare = html.replace(SCRIPT, "").replace(/<style>[\s\S]*?<\/style>/g, ""), ids = idsIn(bare), set = new Set(), bad = [];
  for (const id of ids) { if (set.has(id)) bad.push(`id "${id}" is used twice`); set.add(id); }
  for (const [tag] of bare.matchAll(TAG)) {
    const href = /\shref="([^"]*)"/.exec(tag)?.[1], src = /\ssrc="([^"]*)"/.exec(tag)?.[1];
    if (href?.startsWith("#") && !set.has(decodeURIComponent(href.slice(1)))) bad.push(`link to ${href}, which isn't in the file`);
    if (href !== undefined && !/^(#|https?:|mailto:)/.test(href)) bad.push(`link to ${href}, which needs the site`);
    if (src && !src.startsWith("data:")) bad.push(`needs the file ${src}`);
  }
  return bad;
}

/** Reads a built tool from the build folder and returns its offline copy. */
export function offlineCopyFromBuild({ out, tool, site, base, fontsDir, date }) {
  const file = (page) => join(out, "tools", tool.slug, page === "index" ? "" : page, "index.html");
  const shown = tool.pages.filter((p) => p.nav !== false);
  return offlineCopy({
    slug: tool.slug, name: tool.name, site, base, date,
    pages: shown.map((p) => ({ page: p.page, html: readFileSync(file(p.page), "utf8") })),
    moved: tool.pages.filter((p) => p.nav === false).map((p) => p.page),
    read: (path) => {
      const f = join(out, path.startsWith(base) ? path.slice(base.length) : path);
      if (!existsSync(f)) throw new Error(`offline copy of ${tool.slug}: ${path} isn't in the build`);
      return readFileSync(f);
    },
    licences: ["Alegreya", "AlegreyaSans"].map((f) => [`${f === "Alegreya" ? "Alegreya" : "Alegreya Sans"} fonts: SIL Open Font License 1.1`, readFileSync(join(fontsDir, `OFL-${f}.txt`), "utf8")]),
  });
}
