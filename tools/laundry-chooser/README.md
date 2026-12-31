# What should I wash with?

Someone ticks what they wash, who is at home and what matters to them, and gets a detergent, its form, conditioner and
temperature, with reasons. Two more tabs show where experts agree or disagree on common laundry claims, and compare a
washer-dryer with two machines.

## Status and next steps

- **Status:** live since 27 December 2026, as an early version. The owner approved a preview; the wording was corrected
  against the sources afterwards (see `DECISIONS.md`), and the owner hasn't reviewed that yet.
- **Owner's copies:** 59 of 60 filed by 31 December 2026. The 14 study abstracts are text files from PubMed's own data
  service (NCBI E-utilities), because PubMed's web page blocks the save script. Still to save: Consumer Reports on
  Yahoo. Yahoo's page doesn't allow scripts to download, so the owner has to save it from Chrome's menu.
- **Gaps worth filling if a good source turns up:** whether a small dose of vinegar harms a machine or softens cloth;
  whether colour powders are easy to find in the UK; Which?'s results for sheets and the laundry egg (members only);
  the full text of the abstract-only studies.
- **Goes out of date:** Which?'s running costs (January 2027 electricity price) and its latest test results.

## Files

- `tool.json`: name, summary, tagline, order, topic, status label and pages
- `pages/index.astro`: the tool. `pages/methods.astro`: the method, with its tables built from the data
- `web/options.ts`: the tick boxes. `web/data.ts`: every statement, when it shows and its references; the claims and machines
- `web/advise.ts`: ticks to cards, and the machine suggestion (pure). `web/state.ts`: the page address. `web/main.ts`: the page
- `web/*.test.ts`: tests. `web/laundry.css`: styles, all inside `.laundry`
- `references.json`, `VERIFICATION.md`, `DECISIONS.md`

## Changing it

- `{id}` in a text cites that reference. `references.json` follows the order of `citationOrder()`; a test checks it.
- A statement without a source must be listed in `web/data.test.ts`, and say so if it is our own reasoning.
- "Never" and "Skip it" beat a wish for softer clothes. Capsules are never suggested with a young child or a vulnerable adult.
- Don't use the machine-written "science-backed" laundry pages that fill search results.
