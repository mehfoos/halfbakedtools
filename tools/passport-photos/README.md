# Passport and ID photos

**Status (18 Dec 2026): on the site.** 44 presets for 33 countries: UK (printed, digital), US, Canada, India
(passport, e-Visa, OCI), Germany, France, Spain, Belgium, Ireland (printed, online), Italy, Netherlands (11+, under 11), Switzerland,
Norway, Sweden, Australia, New Zealand, Singapore, Japan, South Korea (passport printed and online, foreigner registration), Malaysia, China (visa),
Taiwan, Thailand (e-Visa), Indonesia (visa), Sri Lanka, Pakistan (office, online renewal), Egypt (applying abroad), Mauritius, South Africa, Nigeria, Kenya, Brazil (5+, under 5), Mexico, Colombia
(visa), Kuwait. Kinds: printed mm sizes, exact pixel sizes, shape-only, whole-photo checks, and "the office takes the
photo" notices. Face-guided crop with head-size check (mm or % of height); optional background and tone changes (off by
default, no-edit rule shown); print sheets for mm sizes.

Checked word for word against a saved copy (`verified`): 37 presets. Not yet checked: US (bot check in Chrome), India
OCI, Nigeria, Brazil, Kuwait (pages didn't load or refused), Indonesia (page replaced after 13 Dec). Owner's copies of
37 sources are filed with SHA-256; the 13 Dec loss was Chrome blocking repeat scripted downloads (see DECISIONS.md).

**Next steps**
1. Check the unverified presets above (US by hand in Chrome; find Indonesia's new visa photo page).
2. Countries not yet done: no official photo rules found for Saudi Arabia, Oman (searches in English and
   Arabic found only photo-shop and news sites), Qatar (Hukoomi asks for photos but gives no size); India driving
   licence (only resizer sites); Portugal (gov.pt service page gives no photo rules); UAE (only a 2021 ICP leaflet with
   no height); Philippines (DFA site behind a bot check); India passport surrender (Passport Seva and consulate pages
   didn't load on 18 Dec).
3. South Africa's template diagram shows 29 to 34 mm: read what it measures before using it.
4. Later: let the visitor correct the top-of-head and chin lines by hand; offline copy.

Files: `web/presets.ts` (official values with quotes), `web/geometry.ts` (frame placement), `web/layout.ts`
(print sheets), `packages/` (our copy of the MediaPipe npm package, which `npm ci` installs), `web/tone.ts` (background and tone), `web/engine.ts` (MediaPipe), `web/main.ts` (page).
