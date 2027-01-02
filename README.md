# Half-Baked Tools

Small, free, open-source tools for everyday questions and tasks; always a work in progress. Live at
**https://halfbakedtools.com**.

Accuracy comes before features, every claim is cited, methods and limits are written down, and everything runs in
the visitor's browser. **All the rules are in [AGENTS.md](AGENTS.md)**: read it before changing anything (human or AI).

## Tools

The tools, what each does and its status label (Early version, Beta or Stable) are listed on
**https://halfbakedtools.com**. In the repository each tool is a folder under [`tools/`](tools/); its `tool.json` holds
its name, summary and status label, and its `README.md` starts with what is being worked on next.

## Repository layout

```
AGENTS.md            the rules (CLAUDE.md points to it)
tools/<slug>/        one self-contained folder per tool; tools/_template/ is the starting point
  tool.json          name, summary, tagline, order, topic, status label (the only place it is set), health, pages, offline copy
  pages/             the tool's pages, served at /tools/<slug>/…; one is methods.astro
  web/               browser code and its tests (*.test.ts)
  references.json    the tool's references, in citation order
  README.md, REQUIREMENTS.md, DECISIONS.md, VERIFICATION.md
  data/, pipeline/   published data, and the scripts that build it (optional)
site/                the shared shell: layouts, components, tool registry, styles, home/about/privacy pages
sources/             registry of the frozen public copies (files of the source-archive release)
scripts/             site-wide scripts: data sync, owner's-copy savers, archive and link checks
docs/                REQUIREMENTS.md (shared by several tools) and DECISIONS.md (site-wide decision log)
.github/workflows/   deploy, link check, per-tool jobs (<slug>-*.yml)
```

## Running locally

```bash
npm ci
npm test          # every tool's tests, plus checks that every tool folder follows the conventions
npm run dev       # http://localhost:4321
```

Tool-specific data builds are described in each tool's README.

## Hosting

GitHub Pages (Settings → Pages → Source: GitHub Actions) with the custom domain `halfbakedtools.com`. Every push to
`main` that touches the site, a tool, the sources or the build config runs all tests and deploys; a failing test
stops the deploy. To use the github.io address instead, set repository variables `SITE_URL` and `SITE_BASE`. The
link check (`link-check.yml`) runs every three months and opens an issue listing failing links; it changes no files.

## Licences

- Code: MIT (see `LICENSE`).
- Fonts: Alegreya and Alegreya Sans, SIL Open Font Licence (licence texts and sources in `site/src/assets/fonts/`).
- Archived source documents (the `source-archive` release) remain under their publishers' terms; each tool's
  `references.json` records the licence of every document it cites.

Information only; not medical, financial or legal advice.
