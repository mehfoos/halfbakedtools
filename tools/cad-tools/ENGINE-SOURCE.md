# 3D CAD engine and source (occt-wasm 5.24.1)

Release notes for the `cad-engine-occt-wasm-5.24.1` release, made by `.github/workflows/cad-engine-source.yml`.

Our own copy of the CAD engine used by the 3D CAD tool (tools/cad-tools), so the site can be rebuilt and the engine's source offered even if the upstream projects disappear. Kept here instead of in the repository.

| File | What it is | Origin |
|---|---|---|
| `occt-wasm-5.24.1.tgz` | The npm package the site ships (compiled engine, unchanged) | `npm pack occt-wasm@5.24.1`; SHA-512 matches package-lock.json |
| `occt-wasm-v5.24.1-source.tar.gz` | occt-wasm source (C++ facade, bindings, build scripts) | https://github.com/andymai/occt-wasm, tag v5.24.1, commit 12d2e808c2465d3b39cdee1f8f49774cc8c0f0e3 (`git archive`) |
| `OCCT-a9620f61e167ebaef90a15d61d25ebe00a6a8720-source.tar.gz` | Open CASCADE Technology source, the version compiled into the engine | https://github.com/andymai/OCCT, commit a9620f61e167ebaef90a15d61d25ebe00a6a8720 (the `occt` submodule pinned by the tag above; `git archive`) |
| `rapidjson-v1.1.0-source.tar.gz` | RapidJSON 1.1.0, fetched by occt-wasm's build (`scripts/fetch-rapidjson.sh`, which also patches it) | https://github.com/Tencent/rapidjson, tag v1.1.0, commit f54b0e47a08782a6131cc3d60f94d038fa6e0a51 (`git archive`) |
| `SHA256SUMS.txt` | SHA-256 checksums of the files above, as made by the workflow | |

Licences: OCCT LGPL-2.1-only WITH OCCT-exception-1.0; occt-wasm bindings MIT or Apache-2.0; RapidJSON MIT. The licence texts are inside each archive.

To rebuild: unpack occt-wasm, unpack OCCT into its `occt/` folder, then follow occt-wasm's `SOURCE.txt` (Rust, emsdk 5.0.3, CMake, Ninja; `bash scripts/fetch-rapidjson.sh` can be replaced by unpacking the RapidJSON archive's `include/` into `3rdparty/rapidjson` and applying the same patch).
