// Runs every calculator's own tests (calcs/*.test.ts), which `npm test` would otherwise not find. No edit is needed here
// when a calculator is added.
import { readdirSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { CALCULATORS } from "./content.ts";

const files = readdirSync(new URL("./calcs/", import.meta.url));
test("every calculator file has a known id and a test beside it", () => {
  for (const f of files.filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts") && !f.startsWith("_") && f !== "types.ts")) {
    assert.ok(CALCULATORS.some((c) => `${c.id}.ts` === f), `calcs/${f}: no calculator with that id in content.ts`);
    assert.ok(files.includes(f.replace(/\.ts$/, ".test.ts")), `calcs/${f} has no test file`);
  }
});
for (const f of files.filter((f) => f.endsWith(".test.ts"))) await import(new URL(`./calcs/${f}`, import.meta.url).href);
