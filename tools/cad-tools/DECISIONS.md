# 3D CAD: design decisions

Tool-specific intent and decisions, newest first. The site-wide rules are in
[`AGENTS.md`](../../AGENTS.md).

## Intent

A private, in-browser CAD inspector: open STEP files (other formats a bonus), turn them around, measure the
envelope, holes, arcs and other features, and later export smaller copies (with a size target) and shrink-wrapped
copies. Designed for a computer; phones get the basic features. Full plan:
https://claude.ai/artifact/BMYra8vj43AtA88BUduojY

## Decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-06 | Saved views (camera and shown parts) in a Views tab, kept only until another file is opened; a tour through them (1.5 s moves, 1 s pauses), a turntable (one turn in 12 s), and an optional video of one tour or one turn, recorded from the view with the browser's MediaRecorder (WebM, or MP4 where only that is offered) | Owner said to go on with the remaining features (saved views and camera animation were in the plan). Nothing is stored or sent, so views leave no trace of the file; a video is the only way to share an animation outside the page |
| 2026-12-06 | Smallest rotated box: direction from the drawn triangles (convex hull; a box on each hull face, sides by rotating calipers; then turned in shrinking steps while it gets smaller), sizes exact from the engine in that direction; falls back to the axis-aligned box when that is no bigger; mesh files use the triangles | Owner said to go on with the remaining features. The exact smallest box needs an O(n³) search over the hull; this finds it exactly when one side lies on a hull face; otherwise the step search shrinks the box further, without a guarantee of the true best. Turned test plate: 100 × 60 × 10 mm exactly; rounded corners at 30° match the hand value to 1e-6 mm |
| 2026-12-05 | Large assemblies: the worker sends the tree first and meshes biggest parts first in batches; triangles at max(1% of the part, 0.05% of the model) absolute deflection; each distinct part drawn as one instanced mesh with merged edges; edges and parts under 1% of the model hidden while turning (300+ placed parts); the view redraws only when something changes; timings panel removed (console instead) | Owner chose "faster large assemblies". 500-part test: 5.0 s to 3.4 s, 260,000 to 116,800 triangles; 2000 repeated bolts: 3 to 5 draw calls instead of about 4,000; idle view draws nothing (Chrome headless) |
| 2026-12-05 | Our own copy of the engine (npm package) and its exact source (occt-wasm v5.24.1, OCCT a9620f6, RapidJSON 1.1.0) is kept as a release, made by a manual workflow from upstream and checked against package-lock.json and the engine's submodule pin | Owner's decision: builds keep working and the LGPL source stays available if upstream disappears; this session can't create releases, so a workflow does it (owner chose, site change approved) |
| 2026-12-05 | A single-file offline copy (`/tools/cad-tools/offline/`, one HTML file of about 31 MB) is built with the site and offered as a download | Owner asked for a version that runs from the visitor's disk. A page opened from disk can't load separate files or import modules, so everything is packed into classic scripts; it can't hold a separate locked-down frame, so it allows `'unsafe-eval'` itself but blocks every connection (not even this site). Licences of the packed software are inside the file. Tested in Chrome |
| 2026-12-05 | The engine runs in a sandboxed frame (`pages/engine.astro`, `sandbox="allow-scripts"`) whose own policy allows `'unsafe-eval'` and blocks every connection; the viewer page drops `'unsafe-eval'` and starts no workers itself. The page fetches the engine's files and hands them over as messages | Owner chose this option (5 Dec 2026). If code ever ran inside the engine, it could not reach the page, any site or the top window. All features kept; tested in Chrome |
| 2026-12-05 | Saved STEP keeps the assembly tree, positions, colours and (unless anonymised) names | Rebuilt as an XCAF document, so other CAD programs see the same structure |
| 2026-12-05 | "Fill holes" uses the engine's defeaturing on round holes up to a chosen diameter; a part where it fails is kept unchanged and counted | Cheapest exact way to cut faces; failures are reported, not hidden |
| 2026-12-05 | Size target: STEP drops the smallest parts first; STL and GLB coarsen triangles; zip on top. Search tries mildest, then strongest, then halves (at most 8 tries) | Same idea as the PDF tool's target (copied, as tools may not import each other); the page says what was lost |
| 2026-12-05 | Shrink-wrap "outer skin" keeps faces seen from many directions (each face drawn in its own colour; the visitor picks how many) and sews them; "filled solid" fuses all parts and keeps the outer shell | No exact general method exists in the browser; both say on the page that hidden features near openings may be lost |
| 2026-12-05 | Random names are 8 hex digits from the browser's secure random source, never repeated; the STEP header's file name, author and organisation are cleared | Owner asked for an anonymise option |
| 2026-12-05 | Mesh files (STL, OBJ, PLY, glTF/GLB, 3MF) open for viewing and simple measuring only | They hold no exact geometry, so holes, volumes and STEP export would be guesses |
| 2026-12-05 | The Phase 0 engine test goes on the site as the tool's first page, marked as under development | Owner asked to review through links on the site rather than zip files |
| 2026-12-05 | (Superseded the same day) The page's security policy adds `'unsafe-eval'` | occt-wasm's bindings (Emscripten Embind) generate functions at run time and refuse to start without it |
| 2026-12-05 | Test models are built in the browser by the engine (`web/samples.js`), not shipped as files | No reference or sample files committed; true values are known by construction and checked in `npm test` |
| 2026-12-05 | Engine: occt-wasm 5.24.1 (OpenCascade 8 compiled to WebAssembly), served as separate files from this site; viewer: three.js 0.187.0 | Exact measurement and STEP export need the CAD geometry itself, not triangles; serving the LGPL engine as its own file keeps it replaceable, as the LGPL asks. Owner approved, 5 Dec 2026 |
| 2026-12-05 | Slug `cad-tools`, name "3D CAD", topic "Science and engineering" | Owner's choices (topic: "engineering, or science and engineering"; the wider name leaves room for later tools) |
| 2026-12-05 | STEP first; IGES skipped for now | IGES needs a second, unmaintained engine build or our own build |
