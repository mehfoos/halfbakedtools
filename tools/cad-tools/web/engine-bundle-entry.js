// Single-file copy only: pages/offline.astro bundles the engine from this entry into one classic script that is
// pasted into the worker, because a page opened from disk can't import modules (not even from blob addresses).
import { OcctKernel } from "occt-wasm";
import factory from "occt-wasm/dist/occt-wasm.js";
self.OCCT_ENGINE = { OcctKernel, factory };
