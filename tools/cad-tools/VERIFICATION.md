# Verification log

The tool takes no values from sources; its numbers come from the visitor's file. Checks of the engine's results:

| Item | Status | Checked against | Date |
|---|---|---|---|
| Test plate: envelope, hole and arc sizes, top face area, volume | Checked | Values worked out by hand from the model's construction (`web/samples.js`); `npm test` and Chrome 158 (headless) | 2026-12-05 |
| Inch-to-mm conversion on reading | Checked | Test plate saved in inches reads back as 100 × 60 × 10 mm | 2026-12-05 |
| Real-world STEP files, other browsers, phones | Not yet checked | – | – |
