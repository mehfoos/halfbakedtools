# 3D CAD

View STEP files in 3D and measure them from the exact CAD geometry, all inside the visitor's browser.

## Status and next (6 Dec 2026)

- **Status: alpha.** Opens STEP (exact geometry) and STL, OBJ, PLY, glTF/GLB and 3MF (triangles only). Orbit, pan,
  zoom, standard views, saved views with a tour, turntable and video, grid, clickable axis indicator, section view, part tree (hide, isolate, colour), in a
  desktop-CAD layout (tree left, view centre, commands on top, panels right). Measures the exact envelope, the smallest rotated box, picked faces
  (holes, arcs, areas), two faces (distance, angle), points, and volume, mass and centre of mass. Saves STEP, STL or
  GLB with options: drop small parts, fill small holes, numbered or random names, unit, coarser triangles, zip, and
  a size target. Shrink-wrap: outer skin (hollow) or filled solid. Large assemblies: streamed drawing (tree first, parts biggest first), instanced repeated parts, size-aware
  triangles, simplified view while turning, no redrawing when idle. Engine runs in a sandboxed frame; an offline
  single-file copy (`pages/offline.astro`, about 31 MB) can be downloaded and run from disk.
- **In progress (paused 6 Dec 01:50, owner asked):** several files placed and saved together: not on main; work is in the patch `multi-file-wip.patch` in the project's files (cad-tools/wip). Worker part tested in Node; in Chrome adding and placing work, saving the combined STEP did not finish yet (not diagnosed).
- **Next (owner said go on with the rest, 6 Dec):** finish several files placed and saved together; Firefox check; Draco/meshopt compression (needs a new package: site change, ask first). Plan: https://claude.ai/artifact/BMYra8vj43AtA88BUduojY
- **Known gaps:** viewer and offline copy checked in Chrome and (by the owner) Safari on Mac; Firefox not yet; real single STEP files checked by the owner; large real assemblies not yet; shrink-wrap is slow and can fail on
  complex models (the page says so); IGES skipped.

## How it works

- `pages/index.astro` sets the security policy (`web/csp.ts`) and loads `web/main.ts`.
- `web/main.ts` (browser): three.js view, controls, part tree, picking, saving; talks to the engine through
  `web/engine-host.ts`.
- `web/engine-host.ts`: fetches the engine's files from this site once, and runs the engine in a sandboxed frame
  (`pages/engine.astro`: opaque origin, its own policy with `connect-src 'none'`). Only that frame allows
  `'unsafe-eval'`, which the engine's bindings need; the viewer page doesn't. `web/engine-boot.js` (inside the
  frame) turns the files into blob addresses and starts a classic worker from `web/samples.js` +
  `web/formats.js` + `web/worker.js`.
- `pages/offline.astro`: the single-file copy, built with the site: bundles `web/main.ts` and the engine (from
  `web/engine-bundle-entry.js`) into classic scripts with Vite, packs the .wasm file, fonts and licences, and sets a
  policy that blocks every connection (`'unsafe-eval'` allowed in that page, scripts by hash). Opened from disk,
  pages can't import modules, hence the classic scripts.
- `web/Workspace.astro`, `web/cad.css`: the workspace markup and styles, shared by both pages.
- `web/view.ts`: three.js scene, picking, section planes, and the hidden-face pass used by the outer skin.
- `web/minbox.ts`: smallest rotated box direction (convex hull, rotating calipers), tested in `web/minbox.test.ts`.
- `web/meshfiles.ts`: reads mesh files with three.js loaders; `web/fit.ts`: the size-target search.
- `web/formats.js`: binary STL writer, name anonymiser, STEP header scrubber.
- `web/worker.js` (plain JS, pasted into the worker): imports the engine from the blob addresses it is handed
  (files from `/tools/cad-tools/vendor/occt/`, copied from `node_modules` by `tool.json` "vendor"), reads STEP, meshes each
  distinct part once, works out the envelope and answers measurement, export and shrink-wrap requests. `web/worker.test.ts` runs it in Node.
- `web/samples.js`: the test models; `web/samples.test.ts` checks them with the engine in Node.
- `web/privacy.test.ts`: fails the build if the tool gains a way to send data or loses its policy.

Engine risk mitigations agreed with the owner: exact version pinned, all engine calls in `web/worker.js`, golden
values in tests, and our own copy of the engine and its source in the `cad-engine-occt-wasm-5.24.1` release
(https://github.com/mehfoos/halfbakedtools/releases/tag/cad-engine-occt-wasm-5.24.1), made by `.github/workflows/cad-engine-source.yml` (run it again, with new pins, when the engine is
updated; notes in `ENGINE-SOURCE.md`).

## Files

- `tool.json`: name, summary, tagline, topic, status, pages, vendor (engine files and licence texts)
- `pages/`: the viewer and the methods page
- `web/`: browser code and tests
- `DECISIONS.md`, `VERIFICATION.md`
