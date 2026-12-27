# How long does food keep?

Shows how long food safety bodies in different countries say a food keeps in the fridge or freezer, side by side.

## Status and next steps

- **Status:** first version, built 27 December 2026, waiting for the owner's OK on a preview.
- **Before it goes further:** read every time line by line in its source (`VERIFICATION.md`), save the owner's copies (all `pending`), and have it independently checked.
- **Left out until the owner has permission:** CSIRO (Australia), Centre for Food Safety (Hong Kong), Santé.fr (France).
- **To add once read properly:** the freezer table in the Spanish agency AESAN's guide, and US and Canadian times for white fish.

## Files

- `web/data.ts`: every time, its source and wording. `web/state.ts`: the page address. `web/main.ts`: the page
- `web/data.test.ts`: tests. `web/storage.css`: styles, all inside `.storage`
- `pages/index.astro`: the tool. `pages/methods.astro`: the method, with its lists built from the data
- `tool.json`, `references.json`, `VERIFICATION.md`, `DECISIONS.md`
