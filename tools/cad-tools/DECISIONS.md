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
| 2026-12-05 | The Phase 0 engine test goes on the site as the tool's first page, marked as under development | Owner asked to review through links on the site rather than zip files |
| 2026-12-05 | The page's security policy adds `'unsafe-eval'` | occt-wasm's bindings (Emscripten Embind) generate functions at run time and refuse to start without it (tested in Chrome, 5 Dec 2026). Connections to other sites and form submissions stay blocked, so files still can't leave the browser; the cost is weaker protection against injected scripts. The alternative, our own engine build without run-time code generation, is kept open. Pending the owner's confirmation |
| 2026-12-05 | Test models are built in the browser by the engine (`web/samples.js`), not shipped as files | No reference or sample files committed; true values are known by construction and checked in `npm test` |
| 2026-12-05 | Engine: occt-wasm 5.24.1 (OpenCascade 8 compiled to WebAssembly), served as separate files from this site; viewer: three.js 0.187.0 | Exact measurement and STEP export need the CAD geometry itself, not triangles; serving the LGPL engine as its own file keeps it replaceable, as the LGPL asks. Owner approved, 5 Dec 2026 |
| 2026-12-05 | Slug `cad-tools`, name "3D CAD", topic "Science and engineering" | Owner's choices (topic: "engineering, or science and engineering"; the wider name leaves room for later tools) |
| 2026-12-05 | STEP first; IGES skipped for now | IGES needs a second, unmaintained engine build or our own build |
