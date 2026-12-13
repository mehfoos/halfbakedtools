# Passport and ID photos

**Status (13 Dec 2026): alpha, on the site.** 36 presets for 28 countries: UK (printed, digital), US, Canada, India
(passport, e-Visa, OCI), Germany, France, Ireland (printed, online), Italy, Netherlands (11+, under 11), Switzerland,
Norway, Sweden, Australia, New Zealand, Singapore, Japan, South Korea (foreigner registration), Malaysia, China (visa),
Taiwan, Indonesia (visa), Sri Lanka, Pakistan, South Africa, Nigeria, Kenya, Brazil (5+, under 5), Mexico, Colombia
(visa), Kuwait. Kinds: printed mm sizes, exact pixel sizes, shape-only, whole-photo checks, and "the office takes the
photo" notices. Face-guided crop with head-size check (mm or % of height); optional background and tone changes (off by
default, no-edit rule shown); print sheets for mm sizes.

Checked word for word against a saved copy (`verified`): 26 presets. Not yet checked: US (bot check in Chrome),
India passport and OCI, Japan, Malaysia, South Africa (PDFs), Nigeria, Brazil, Kuwait (pages didn't load or refused).
Chrome saves on 13 Dec after 07:45 UTC didn't reach the Drive `_inbox`; their SHA-256 values are in the project file
`passport-photos/owner-copies.tsv` and `references.json` keeps them `pending` until each file is in Drive.

**Next steps**
1. Find out why the 13 Dec Chrome saves didn't reach Drive, re-save if needed, then file them and record the SHA-256.
2. Check the unverified presets above (US by hand in Chrome; PDFs once in Drive).
3. Countries not yet done: Spain, Belgium, Portugal, UAE, Saudi Arabia, Qatar, Oman, Egypt, Mauritius, Philippines,
   Thailand; South Korea passport; India driving licence and passport surrender; Pakistan online renewal.
4. Later: let the visitor correct the top-of-head and chin lines by hand; offline copy.

Files: `web/presets.ts` (official values with quotes), `web/geometry.ts` (frame placement), `web/layout.ts`
(print sheets), `web/tone.ts` (background and tone), `web/engine.ts` (MediaPipe), `web/main.ts` (page).
