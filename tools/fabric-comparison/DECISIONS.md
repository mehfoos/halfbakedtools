# Compare fabrics: design decisions

Tool-specific intent and decisions, newest first. The site-wide rules are in [`AGENTS.md`](../../AGENTS.md).

## Intent

For someone choosing clothes or bedding who wants to know what a fibre is like, from sources, without a sales pitch. It
focuses on facts that are unlikely to change. It doesn't rate garments or brands, and gives no overall "best" fabric.

## Decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-27 | Acrylic isn't rated below nylon and polyester for the environment | Owner asked whether it is the worst. Muthu 2012 ranks it last; van der Velden 2014 ranks it among the best but uses acetonitrile as a stand-in; no shedding study found covers all three under one method |
| 2026-12-27 | Concerns that aren't clear cut go in a folded note, for every fibre | Owner: mention them in a collapsible note rather than leave them out |
| 2026-12-27 | Fibres that tie share one box, listed by name | A plain list made acrylic look better than nylon and polyester when they were level |
| 2026-12-27 | The tool says it doesn't score overall environmental impact | "Not a plastic" and "Breaks down" could be read as a verdict |
| 2026-12-27 | Measured figures separate fibres with equal points | Owner spotted polyester (1%) level with nylon and acrylic (7%) for water. A smallest gap stops near-equal figures being ranked |
| 2026-12-27 | Five ratings instead of three, and "Must have" weighs 3 | Owner spotted wool level with polyester at keeping water out. Three steps hid that wool takes in 35% and polyester 1% |
| 2026-12-27 | Ratings are tested against sources not used to set them (`web/checks.test.ts`) | Owner: the method should pass such a test by itself, without being told the answer. The previous ratings failed 12 of 65 |
| 2026-12-27 | Measured figures outrank the 1970 guide's two bands where both exist | The guide put silk level with wool for creasing; a crease test put it nearer cotton |
| 2026-12-27 | Polyester is Mixed for warmth | One thin knit was half as warm as cotton, but Colorado State calls polyester warm, and much of it is fleece or padding |
| 2026-12-27 | Waterproofing, warmth, breathability and weight are rated and ranked like the rest, with a remark on how the cloth is made | Owner: no good reason for them to be tick boxes. Replaces tips that never changed the order |
| 2026-12-27 | Nothing is rated Good at keeping water out | No plain fibre does; Good would tell someone a wool or polyester garment is waterproof |
| 2026-12-27 | "Waterproof fabrics and Gore-Tex" shows whatever is chosen | Owner: important even if the visitor doesn't pick it |
| 2026-12-26 | Viscose and lyocell are Mixed for washing and drying | It depends on the type and finish: untreated viscose can shrink by 10%, some lyocell is dry clean only |
| 2026-12-26 | Strength when wet uses one table with a worked-out loss | It covers eight fibres on one scale, instead of the 1970 guide's words for three |
| 2026-12-26 | Breaking down uses a soil test and a compost test, not the earlier waste-water figures | Together they cover seven fibres instead of three |
| 2026-12-26 | A "Must have" rated Poor rules a fibre out; under half the weight known isn't placed | Honest about gaps, and matches what "must" means |
| 2026-12-26 | "Doesn't get weaker when wet", with a hint | Owner read "stays strong when wet" as waterproofing |
| 2026-12-26 | "Find a fabric" tab first, "Compare" second | Owner asked for a preferences tab; it asks for the least knowledge |
| 2026-12-26 | Blends are notes, not choices | Owner: no blends unless very famous; elastane is almost always in small amounts |
| 2026-12-26 | No radar chart and no overall score | Most measures are words with gaps, which a radar would hide |
| 2026-12-26 | Carbon, water, shedding rates and lifespan left out | They depend on how and where something is made and used |
