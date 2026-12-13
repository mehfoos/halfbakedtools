# Passport and ID photos

**Status (13 Dec 2026): alpha, on the site (owner approved the preview 13 Dec).** First build: UK (printed, digital), US and Canada passport
presets plus custom size; face-guided crop with head-size check; optional background colour and tone changes
(off by default, with the official no-editing rule shown where a preset has one); print sheets (JPG, actual-size PDF).

**Next steps**
1. Save owner's copies of the four official pages through Chrome, then check every quote word for word and set
   `verified` in `web/presets.ts`.
2. More presets in batches, in the owner's order: India (passport, visa, OCI, driving licence, passport surrender and
   others), Germany (check the May 2025 digital-only change first), Australia, New Zealand, France, Spain,
   Switzerland, Italy, Belgium, Netherlands, Norway, Sweden, Ireland, Portugal, UAE, Saudi Arabia, Brazil, Colombia,
   Mexico, Philippines, Malaysia, Singapore, Indonesia, China, Pakistan, Mauritius, Taiwan, Thailand, Kuwait, Qatar,
   Oman, Sri Lanka, Egypt, Kenya, Nigeria, South Africa, Japan, South Korea. Each from the government's own page,
   several documents per country where they differ.
3. Later: let the visitor correct the top-of-head and chin lines by hand; offline copy.

Files: `web/presets.ts` (official values with quotes), `web/geometry.ts` (frame placement), `web/layout.ts`
(print sheets), `web/tone.ts` (background and tone), `web/engine.ts` (MediaPipe), `web/main.ts` (page).
