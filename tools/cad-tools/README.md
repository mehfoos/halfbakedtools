# 3D CAD

View STEP files in 3D and measure them from the exact CAD geometry, all inside the visitor's browser.

## Status and next (5 Dec 2026)

- **Status: alpha.** Opens STEP (exact geometry) and STL, OBJ, PLY, glTF/GLB and 3MF (triangles only). Orbit, pan,
  zoom, standard views, grid, clickable axis indicator, section view, part tree (hide, isolate, colour), in a
  desktop-CAD layout (tree left, view centre, commands on top, panels right). Measures the exact envelope, picked faces
  (holes, arcs, areas), two faces (distance, angle), points, and volume, mass and centre of mass. Saves STEP, STL or
  GLB with options: drop small parts, fill small holes, numbered or random names, unit, coarser triangles, zip, and
  a size target. Shrink-wrap: outer skin (hollow) or filled solid.
- **Next:** owner chooses how to handle `'unsafe-eval'` (recommended: engine in a sandboxed frame); owner tries it on the MacBook and Android phone with real STEP files. Then, from the plan (https://claude.ai/artifact/BMYra8vj43AtA88BUduojY): keep our own copy
  of the engine source; several files placed and saved together; saved views and camera animation; faster large
  assemblies; smallest rotated box; Draco/meshopt compression.
- **Known gaps:** checked only in headless Chrome with built-in test models; shrink-wrap is slow and can fail on
  complex models (the page says so); IGES skipped.

## How it works

- `pages/index.astro` sets the security policy (`web/csp.ts`) and loads `web/main.ts`.
- `web/main.ts` (browser): three.js view, controls, part tree, picking. It starts the worker from a blob made of
  `const OCCT_BASE = ...` + `web/samples.js` + `web/formats.js` + `web/worker.js`, so the page's policy binds it.
- `web/view.ts`: three.js scene, picking, section planes, and the hidden-face pass used by the outer skin.
- `web/meshfiles.ts`: reads mesh files with three.js loaders; `web/fit.ts`: the size-target search.
- `web/formats.js`: binary STL writer, name anonymiser, STEP header scrubber.
- `web/worker.js` (plain JS, pasted into the worker): imports the engine from this site's own copy
  (`/tools/cad-tools/vendor/occt/`, copied from `node_modules` by `tool.json` "vendor"), reads STEP, meshes each
  distinct part once, works out the envelope and answers measurement, export and shrink-wrap requests. `web/worker.test.ts` runs it in Node.
- `web/samples.js`: the test models; `web/samples.test.ts` checks them with the engine in Node.
- `web/privacy.test.ts`: fails the build if the tool gains a way to send data or loses its policy.

Engine risk mitigations agreed with the owner: exact version pinned, all engine calls in `web/worker.js`, golden
values in tests, and our own copy of the engine source to be kept (not done yet).

## Files

- `tool.json`: name, summary, tagline, topic, status, pages, vendor (engine files and licence texts)
- `pages/`: the viewer and the methods page
- `web/`: browser code and tests
- `DECISIONS.md`, `VERIFICATION.md`
