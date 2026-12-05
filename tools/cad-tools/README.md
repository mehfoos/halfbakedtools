# 3D CAD

View STEP files in 3D and measure them from the exact CAD geometry, all inside the visitor's browser.

## Status and next (5 Dec 2026)

- **Status: alpha, Phase 0 (engine test).** The page reads a STEP file with OpenCascade (occt-wasm 5.24.1) in a
  worker started from a blob, draws it with three.js, and measures picked faces (holes, arcs, areas, distances)
  and the exact envelope. Four test models are built in the browser by `web/samples.js`.
- **Next:** owner tries it on the MacBook and Android phone and sends the "Timings and device" text; then go or
  no-go for Phase 1 (proper viewer). Plan with phases, risks and decisions:
  https://claude.ai/artifact/BMYra8vj43AtA88BUduojY
- **Known gaps:** checked only in headless Chrome; no export, reduction or shrink-wrap; the CSP needs
  `'unsafe-eval'` (see `DECISIONS.md`).

## How it works

- `pages/index.astro` sets the security policy (`web/csp.ts`) and loads `web/main.ts`.
- `web/main.ts` (browser): three.js view, controls, part tree, picking. It starts the worker from a blob made of
  `const OCCT_BASE = ...` + `web/samples.js` + `web/worker.js`, so the page's policy binds it.
- `web/worker.js` (plain JS, pasted into the worker): imports the engine from this site's own copy
  (`/tools/cad-tools/vendor/occt/`, copied from `node_modules` by `tool.json` "vendor"), reads STEP, meshes each
  distinct part once, works out the envelope and answers measurement requests.
- `web/samples.js`: the test models; `web/samples.test.ts` checks them with the engine in Node.
- `web/privacy.test.ts`: fails the build if the tool gains a way to send data or loses its policy.

Engine risk mitigations agreed with the owner: exact version pinned, all engine calls in `web/worker.js`, golden
values in tests, and our own copy of the engine source to be kept (not done yet).

## Files

- `tool.json`: name, summary, tagline, topic, status, pages, vendor (engine files and licence texts)
- `pages/`: the viewer and the methods page
- `web/`: browser code and tests
- `DECISIONS.md`, `VERIFICATION.md`
