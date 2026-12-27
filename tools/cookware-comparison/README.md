# Compare pots, pans and containers

Someone says what matters to them and gets cookware or food container materials in order of fit, with reasons. They can
also put up to three side by side, or look up what each can pass into food.

## Status and next steps

- **Status:** live since 27 December 2026, as an early version. The owner hasn't reviewed it since publication.
- **Owner's copies:** 62 of 67 filed on 27 December 2026. Still to save: Meuwly 2005 (Chrome needs the owner to allow
  web.archive.org), Iowa State (site down), the two Joint Research Centre reports (site down) and the Council of Europe
  guide (its download asks for an e-mail address and consent to be contacted, so it needs the owner).
- **To re-read directly:** the same five, and the abstract-only studies if full texts turn up.
- **Gaps worth filling if a good source turns up:** pan weights in kilograms; sticking, oven and high heat for bare or
  anodised aluminium and copper (a Clemson University page calls anodised aluminium non-stick); fridge use; fatty food
  for anything but plastic and silicone; carbon steel and what gets into food; silicone in the microwave and freezer.

## Files

- `tool.json`: name, summary, tagline, order, topic, status label and pages
- `pages/index.astro`: the tool. `pages/methods.astro`: the method, with its tables built from the data
- `web/data.ts`: every statement about a material, its references and rating, the notes and the list of substances
- `web/rank.ts`: puts the materials in order (pure). `web/state.ts`: the page address. `web/main.ts`: the page
- `web/checks.test.ts`: ratings tested against statements not used to set them. `web/*.test.ts`: other tests. `web/cookware.css`: styles, all inside `.cookware`
- `references.json`, `VERIFICATION.md`, `DECISIONS.md`

## Changing it

- A material a source doesn't cover gets no entry, and a test lists the gaps. Never fill one from a similar material.
- A warning from an official, university or consumer body always gives "Advised against", even if another body disagrees.
- `references.json` follows the order of `citationOrder()` in `web/data.ts`; a test checks it.
- "Easily missed", "Health note" and the list of substances are never rated and never affect the order.
