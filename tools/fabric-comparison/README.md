# Compare fabrics

Someone says what matters to them and gets nine fibres in order of fit, with reasons, or puts up to three side by side.

## Status and next steps

- **Status:** live since 27 December 2026, as an early version.
- **Owner's copies:** 33 of the first 34 filed on 27 December 2026. The 17 sources for the concerns added that day are still to save. The 1948 US Army report is still to save: its site was down for
  maintenance. Sülar 2019 is filed without a checksum, so it stays `pending`.
- **To re-read page by page:** the same army report, and the sources `VERIFICATION.md` marks "automated reader only". Muthu 2012
  has only been read as an abstract; the full paper has its order of all the fibres.
- **Gaps worth filling if a good source turns up:** odour for linen, silk, lyocell and acrylic; fire
  for lyocell; breaking down for silk; warmth for silk; weight for lyocell; acrylic on sensitive skin.

## Files

- `tool.json`: name, summary, tagline, order, topic, status label and pages
- `pages/index.astro`: the tool. `pages/methods.astro`: the method, with its tables built from the data
- `web/data.ts`: every statement about a fibre, its references and rating, remarks on how the cloth is made, the waterproofing notes and the notes on blends
- `web/rank.ts`: puts the fibres in order (pure). `web/state.ts`: the page address. `web/main.ts`: the page
- `web/checks.test.ts`: ratings tested against sources not used to set them. `web/*.test.ts`: other tests. `web/fabric.css`: styles, all inside `.fabric`
- `references.json`, `VERIFICATION.md`, `DECISIONS.md`

## Changing it

- A fibre a source doesn't cover gets no entry, and a test lists the gaps. Never fill one from a similar fibre.
- `Mixed` (0) is for sources that disagree, or an answer that depends on the type or finish.
- Known concerns, and the less clear-cut ones, are never rated and never affect the order.
