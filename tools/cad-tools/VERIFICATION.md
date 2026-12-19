# Verification log

The tool takes no values from sources; its numbers come from the visitor's file. Checks of the engine's results:

| Item | Status | Checked against | Date |
|---|---|---|---|
| Test plate: envelope, hole and arc sizes, top face area, volume | Checked | Values worked out by hand from the model's construction (`web/samples.js`); `npm test` and Chrome 158 (headless) | 2026-12-05 |
| Smallest rotated box: direction and exact sizes | Checked | Turned boxes, a turned cylinder and flat points (`web/minbox.test.ts`); plate's exact width along 30° worked out by hand (`web/worker.test.ts`); a turned plate STEP gave 100 × 60 × 10 mm in Chrome headless | 2026-12-06 |
| Saved views, tour, turntable, video | Checked | Chrome headless: Go restores the camera and shown parts; a 2-view tour recorded a playable VP9 WebM (ffprobe); dragging the view stops the turntable. Safari and Firefox recording not checked | 2026-12-06 |
| Several files: placing beside, moving, turning, saving together, undo after shrink-wrap | Checked | `web/worker.test.ts` (envelope 205 mm beside; turned 90° and lifted 50 mm: −60 to 100 mm; saved STEP reads back as one "Combined assembly" with the same envelope); Chrome headless with a turned plate added to the assembly; a saved .stpZ reopens | 2026-12-10 |
| Inch-to-mm conversion on reading | Checked | Test plate saved in inches reads back as 100 × 60 × 10 mm | 2026-12-05 |
| Saved STEP: tree, positions, names anonymised, holes filled | Checked | Assembly and plate samples re-read after saving (`web/worker.test.ts`, Chrome headless) | 2026-12-05 |
| Coarser triangles shrink STL/GLB; size target met or smallest reported | Checked | `web/worker.test.ts`, `web/fit.test.ts`, Chrome headless | 2026-12-05 |
| Shrink-wrap removes hidden parts and cavities | Checked | Housing sample: outer skin keeps 6 of 18 faces; filled solid is a 60 mm cube (`web/worker.test.ts`, Chrome headless) | 2026-12-05 |
| Mass from volume and density | Checked | Plate volume 57,617.7 mm³ × 7850 kg/m³ ÷ 10⁹ = 0.452 kg, by hand and on the page (Chrome headless) | 2026-12-05 |
| Engine in sandboxed frame: frame can't read the page or fetch anything; viewer page refuses run-time code; all features work | Checked | Chrome headless (frame `parent.document` throws, `fetch` blocked by policy; inline eval test on the viewer blocked; full feature run) | 2026-12-05 |
| Offline copy opened from disk: engine starts, opens, saves; no requests other than the file itself | Checked | Chrome headless, `file://` | 2026-12-05 |
| Engine copy and source match what we ship | Checked | npm package SHA-512 = package-lock.json; occt-wasm tag pins OCCT a9620f6 (as its SOURCE.txt says); the workflow's archives have the same SHA-256 as archives made independently in a separate session | 2026-12-05 |
| Viewer in Safari (Mac) | Checked | Owner tried it, 5 Dec 2026: "seems okay" | 2026-12-05 |
| Offline copy in Safari (Mac), opened from disk | Checked | Owner tried it, 5 Dec 2026: works as expected | 2026-12-05 |
| Real-world STEP files (single files) | Checked | Owner opened real STEP files from work, 5 Dec 2026: "working fine" | 2026-12-05 |
| Compressed GLB (Draco, meshopt): saving and opening | Checked | `web/gltf-codec.test.ts` (meshopt positions exact; Draco rounding within the stated bound; tidying; KHR_meshopt name); Chrome headless on the built site and the offline copy (`file://`): assembly, 500 parts, 2000 bolts saved both ways and opened again; every file passes the Khronos glTF Validator 2.0.0-dev.3.10 with 0 errors and 0 warnings (first meshopt files failed it, normals needed `KHR_mesh_quantization`: fixed) and opens in three.js 0.187.0's own GLTFLoader with DRACOLoader and MeshoptDecoder with the same triangle counts (1,168; 116,800; 408,012) and envelopes | 2026-12-19 |
| Codec frame: opaque origin, can't read the page, can't fetch | Checked | Chrome headless: `self.origin` is "null", `parent.document` throws SecurityError, `fetch("/")` refused by `connect-src 'none'` | 2026-12-19 |
| Codec libraries and their source match what we ship | Checked | npm packages' SHA-512 = package-lock.json; source archives made with `git archive` at the tags' commits (owner's copy, with SHA-256 sums) | 2026-12-19 |
| Firefox; large real assemblies; phones with real files; compressed GLB in programs other than three.js (Blender, CAD programs) | Not yet checked | – | – |
