# How long does food keep?

Shows how long food safety bodies in different countries say a food keeps in the fridge or freezer, side by side.

## Status and next steps

- **Status:** first version, live since 27 December 2026.
- **Checked:** an independent check and a re-check on 27 December 2026 found every time right; their points on conditions and wording are applied. France was added after them.
- **Could be added:** shellfish, milk, opened tins, sauces, gravy, cooked ham and raw egg out of the shell, which the same pages cover.
- **Terms:** France's guide is cited from its publisher's site, Manger Bouger, which allows non-commercial use. Santé.fr carries the same guide but bars any use of its information. CSIRO and Hong Kong's notices ask for permission to copy. Only their times are restated, in our own words and with a link.

## Files

- `web/data.ts`: every time, its source and wording. `web/state.ts`: the page address. `web/main.ts`: the page
- `web/data.test.ts`: tests. `web/storage.css`: styles, all inside `.storage`
- `pages/index.astro`: the tool. `pages/methods.astro`: the method, with its lists built from the data
- `tool.json`, `references.json`, `VERIFICATION.md`, `DECISIONS.md`
