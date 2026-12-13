# Verification

| Date | What | Against | Result |
|---|---|---|---|
| 2026-12-13 | UK printed, UK digital, US and Canada preset values and quotes | The live official pages, read through a web reader (not a saved copy) | Values taken; quotes still to be checked word for word against the owner's copies, so the site labels them "Not yet checked" |
| 2026-12-13 | MediaPipe 0.10.35 bundle has no usage reporting | `vision_bundle.mjs` searched for Google addresses; 1.0.0 and 1.4.0 contain `odml.pa.googleapis.com/v1/log`, 0.10.21 and 0.10.35 don't | Pass (also a test) |
| 2026-12-13 | Model licences | Model cards on Hugging Face (litert-community) state apache-2.0 | Pass |
