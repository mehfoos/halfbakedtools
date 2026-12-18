# Decisions

| Date | Decision | Why |
|---|---|---|
| 2026-12-13 | Tool added under Documents, slug `passport-photos`. | Owner's request: a local-only passport photo editor covering the features of common phone apps. |
| 2026-12-13 | Background and tone changes are offered but start switched off; where the official page forbids software edits, its words are shown beside them with the citation. | Owner's choice on the plan card. The UK, US and Canada pages forbid altering the photo. |
| 2026-12-13 | Each preset shows the date its page was read and asks the visitor to check the official page. | Owner: rules change, so visitors should check them, with links to the sources used. |
| 2026-12-13 | MediaPipe Tasks Vision 0.10.35, not 1.x. | 1.0.0 and later send usage reports to Google every minute; the site promises no analytics. |
| 2026-12-13 | The two model files are committed in `public/models/` (about 20 MB). | They aren't on npm; committing them keeps the build offline and the files fixed (SHA-256 in a test). |
| 2026-12-13 | Person outline from the multi-class selfie model (16 MB), not the small Selfie Segmenter (0.25 MB), with the outline sharpened between 0.3 and 0.7. | Side by side on a test portrait, the small model left patches of the old background above the hair and at the shoulders; the multi-class one, sharpened, left a clean edge. |
| 2026-12-13 | Ruled out @imgly/background-removal (AGPL-3.0), BRIA RMBG (non-commercial), @vladmandic/human-models (no per-model licences). | Licences. |
| 2026-12-13 | The head is centred from top to bottom in the frame by default. | None of the first presets' pages gives a head position; the visitor can move it. |
| 2026-12-13 | No sample photos and no printing cost estimates. | Sample photos would need people's pictures and licences; costs have no source. |
| 2026-12-13 | A flag before each country name, as an emoji. | Owner asked for flags to help find countries. A list option can only hold text, so emoji rather than images; systems without flag emoji (such as Windows) show the two-letter country code instead. |
| 2026-12-13 | Presets can give an exact pixel size, a shape only, or no shape (whole photo checked); a shape-only preset is saved at its smallest allowed size, or 600 pixels wide if none (this site's choice). Print sheets only for mm sizes. | India, New Zealand, Singapore, Indonesia and Colombia give pixels, a ratio or only a file size. |
| 2026-12-13 | Where the office or an approved photographer takes the photo (Germany, Switzerland, Norway, Sweden, Sri Lanka, Pakistan, Nigeria, Brazil 5+, Mexico), the preset shows the page's words and no photo steps; where a size is also given (Canada, France) the tool still works but says a home-made photo can't be used. | Accurate: a home-made photo would be refused. |
| 2026-12-13 | Where a page measures the head another way (France without hair, Italy to the forehead, Ireland/South Africa face share, Japan), the tool shows its own chin-to-hair measurement but doesn't compare it. | Comparing different measurements would mislead. |
| 2026-12-13 | Ambiguous sizes (India "face 80-85%", Kenya "2.5 x 2 inches", Brazil "5x7", Kuwait "4x5 cm") are shown with an Assumption label giving this site's reading. | AGENTS.md: never fill a gap silently. |
| 2026-12-13 | Owner away and delegated judgement calls; the batch was pushed after a preview without the owner's look. | Owner: "make a best judgment call and continue without me". Revert if not wanted. |
| 2026-12-18 | Owner's copies are downloaded by a real click (Claude in Chrome's click on a link the save script adds), not by the script's own `a.click()`. | Chrome lets a page start only one download without a user gesture; the later 13 Dec saves were blocked silently and never reached Drive. |
| 2026-12-18 | Indonesia's visa preset kept, labelled "Not yet checked". | Its page was replaced by a general FAQ after it was read on 13 Dec; the value was read from the official page, but it can no longer be checked there. |
| 2026-12-18 | Spain's "32 x 26 mm" read as 32 mm high, 26 mm wide; Thailand's e-Visa size taken from the page's diagram (472 × 709 px); both shown with an Assumption label. | Neither page states it in words. |
| 2026-12-18 | No UAE preset yet. | The ICP service pages only say the photo must meet ICAO standards; the one ICP leaflet found (2021) gives a width but no height and a light background, while 2024 news reports a change, so it may be out of date. |
| 2026-12-18 | South Korea's head size (3.2–3.6 cm) is shown but not compared; Pakistan's online diagram value (29–34 mm) is compared as chin to top of hair, with an Assumption label. | Korea measures to the top of the head without the hair; Pakistan's diagram doesn't say. |
