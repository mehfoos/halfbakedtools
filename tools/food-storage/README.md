# How long does food keep?

Shows how long food safety bodies in different countries say a food keeps in the fridge or freezer, side by side.

## Status and next steps

- **Status:** first version, built 27 December 2026, waiting for the owner's OK on a preview.
- **Checked:** an independent check on 27 December 2026 found every time right; its points on conditions and wording are applied.
- **Could be added:** shellfish, milk, opened tins, sauces, gravy, cooked ham and raw egg out of the shell, which the same pages cover.
- **Left out:** Santé.fr (France), whose terms bar any use of its information, paid or free. CSIRO and Hong Kong's notices ask for permission to copy, so only their times are restated, in our own words and with a link.

## Files

- `web/data.ts`: every time, its source and wording. `web/state.ts`: the page address. `web/main.ts`: the page
- `web/data.test.ts`: tests. `web/storage.css`: styles, all inside `.storage`
- `pages/index.astro`: the tool. `pages/methods.astro`: the method, with its lists built from the data
- `tool.json`, `references.json`, `VERIFICATION.md`, `DECISIONS.md`
