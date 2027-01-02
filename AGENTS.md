# Half-Baked Tools: the rules

For humans and AI, for every change. Read all of it first. If a request conflicts with a rule, say so before acting.
A rule changes only by editing this file, with a row in `docs/DECISIONS.md` saying why.

Half-Baked Tools (halfbakedtools.com) is a growing collection of small, free, open-source tools: some answer everyday
questions from published evidence, others are plain utilities. "Half-baked" means never finished, not low quality.
Its value is that people can check the work, so it is honest about what it does and doesn't do.

## Principles

1. **Accurate.** Take every value from the primary source itself, never from memory or a summary. Record each check
   (document, page or table, date) in the tool's `VERIFICATION.md`, and label anything unchecked "Not yet checked"
   on the site. Fix every error found, even your own, and record the fix.
2. **Honest.** Claim less than the tool does, with limits stated and no marketing language. **Never invent data**:
   no estimating, interpolating, extrapolating, borrowing a similar item's value, or using zero for a missing value.
   Missing data is shown as "NA" ("no data, not zero"); a total that includes it is "at least", and a result is
   never a plain pass when missing data could change it. Values a source itself marks as estimated may be used,
   labelled as the source labels them. A derived value needs all its parts; any unavoidable
   assumption is stated where it applies, with its source. A tool's status label (`alpha`, `beta`, `stable`) is set
   only in its `tool.json`; what each label means is defined once, in `STATUS` in `site/src/lib/tools.ts`.
3. **Traceable.** Every fact cites a source with `cite("id")`, listed in the tool's `references.json` (IEEE numbers,
   in order of first citation) with a link to the original and an access date. Each tool's methods page lets anyone
   reproduce a result by hand and changes in the same commit as the method. Every source must have an owner's copy
   in Google Drive (see "Sources").
4. **Private.** Nothing a visitor enters or opens leaves their browser. No cookies, analytics, accounts, third-party
   scripts, fonts or embeds; libraries are served from this site. Settings live in the page address and can be
   exported as a file; local storage only if the visitor opts in, and it can be cleared in one click. A tool that
   opens visitors' files sets a content security policy blocking other sites, with a test proving its code can't
   send data.
5. **Clear.** The default view asks for the minimum; everything else is one click away in a collapsible section.
   Use official values as defaults and show when a visitor's settings differ. Charts: linear scales
   (a log axis only when the visitor chooses it, and labelled as one), no silent clipping, a named colour scheme,
   never colour alone. British English, plain words; information, not advice.
   Every caveat uses `caveat()` or `<Caveat>` from `site/src/lib/caveats.ts`.
   A note that would repeat on many items of a page is written once, as a footnote: `site/src/lib/footnotes.ts`.
6. **Self-contained and open.** Each tool lives entirely in `tools/<slug>/` and never imports from another tool's
   folder; the shared shell and look live in `site/`. Static site (GitHub Pages), MIT code, licence notices next to
   bundled fonts or code. A tool's data is a snapshot built only by its `pipeline/` scripts (Python standard
   library, run with `python3 -I`), never edited by hand.

## Sources

- **Never commit reference files** (PDFs, spreadsheets, datasets, zips, saved pages) on any branch. If a download is
  blocked, ask the owner; never work around it (a page the owner's Chrome opens counts as reachable).
- **Owner's copy (required).** Each reference has `"ownerCopy": [{"file": "<prefix>_<name>.<ext>", "sha256": ...}]`,
  or `"pending": true` in place of `sha256` until it is saved. Record only the file name and checksum: **never write
  the Drive folder's name, link or ID anywhere.** Never replace or delete a filed copy without the owner. Save from
  the chat, with the owner's MacBook awake running Chrome (Claude in Chrome) and Google Drive for desktop:
  1. In a new Chrome tab, run `scripts/browser_snapshot.js` (web page) or open the file's address and run
     `scripts/browser_save_file.js` (file). It saves into the Drive folder's `_inbox` and returns the SHA-256.
  2. When it appears in `_inbox`, copy it with the Drive connector's `copy_file` (title = file name) into the tool's
     folder (`shared` for a source several tools cite) and check the size.
  3. Record the SHA-256 in `references.json` and commit.
  4. Create `<file>.FILED` beside the `_inbox` copy with `create_file` (where and when filed). The owner deletes
     both; a file without a marker isn't filed yet.

  `pending` doesn't block merging, so work can go ahead from a phone; save the copies at the next chance.
- **Internet Archive link (optional).** Add `"webArchive": {"url": ..., "date": ...}` where a snapshot already exists.
- **Public copies** in the `source-archive` release (`sources/archive.json`) are frozen: existing ones stay and are
  still linked; no new ones are added.

## Working on the repo

- One chat or session per tool. Touch only `tools/<slug>/` for that tool. A change anywhere else (`site/`,
  `package.json`, `scripts/`, this file) is a site change: propose it and make it only once the owner agrees.
- Before committing, `npm test` and `npm run build` must pass. Commit to `main` as
  `mehfoos <15526657+mehfoos@users.noreply.github.com>`, one change per commit, never squashed; pull and rebase
  before pushing. Create branches only when the owner asks.
- Change anything visitors see only after the owner approves a rendered preview (desktop and phone).
- Do big jobs in small committed steps and pause after each.
- Keep the tool's work status and next steps at the top of its `README.md` (not its status label, which is only in
  `tool.json`); record decisions with the reason in the
  tool's `DECISIONS.md` (site-wide ones in `docs/DECISIONS.md`) and checks in its `VERIFICATION.md`.
- A commit that changes what a tool does also changes its `REQUIREMENTS.md` (what the tool shall do); requirements
  shared by several tools go only in `docs/REQUIREMENTS.md`.

## Adding a tool

A tool being planned may be just `tools/<slug>/references.json`: without `tool.json` it isn't on the site.

1. `cp -r tools/_template tools/<slug>` (lower-case words and hyphens) and fill in `tool.json`.
2. Pages go in `pages/` (`index.astro` at `/tools/<slug>/`, others at `/tools/<slug>/<name>/`), each wrapped in
   `ToolLayout`; keep every section of the template's `methods.astro`.
3. Calculations go in pure modules in `web/`, with `*.test.ts` tests beside them. Data in `data/`, the scripts that
   build it in `pipeline/`, scheduled jobs in `.github/workflows/<slug>-*.yml`, run-time library files under
   `vendor` in `tool.json`.
4. Run `npm test`, which says exactly what is missing, then `npm run dev`.
