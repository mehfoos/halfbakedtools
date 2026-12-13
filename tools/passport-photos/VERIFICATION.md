# Verification

| Date | What | Against | Result |
|---|---|---|---|
| 2026-12-13 | UK printed, UK digital, US and Canada preset values and quotes | The live official pages, read through a web reader (not a saved copy) | Values taken; quotes still to be checked word for word against the owner's copies, so the site labels them "Not yet checked" |
| 2026-12-13 | MediaPipe 0.10.35 bundle has no usage reporting | `vision_bundle.mjs` searched for Google addresses; 1.0.0 and 1.4.0 contain `odml.pa.googleapis.com/v1/log`, 0.10.21 and 0.10.35 don't | Pass (also a test) |
| 2026-12-13 | Model licences | Model cards on Hugging Face (litert-community) state apache-2.0 | Pass |
| 2026-12-13 | 26 presets' quotes (UK x2, Canada, India e-Visa, Germany, France, Ireland x2, Italy, Netherlands x2, Switzerland, Norway, Sweden, Australia, New Zealand, Singapore, South Korea, China, Taiwan, Indonesia, Sri Lanka, Pakistan, Kenya, Mexico, Colombia) | The live pages in the owner's Chrome, text searched for each quote; copies saved | Pass after corrections: France, Ireland (no 70-80% rule any more), Korea, Singapore, Switzerland (fedpol page gone; ch.ch used), Taiwan, Colombia and Pakistan quotes rewritten to the page's words |
| 2026-12-13 | Each preset kind in headless Chromium (Playwright) with a test portrait | Expected sizes | Pass: e.g. India 630 × 810 px, head 83% in range; NZ 900 × 1200; Singapore 400 × 514; office-only presets hide the photo steps; no requests to other hosts |
