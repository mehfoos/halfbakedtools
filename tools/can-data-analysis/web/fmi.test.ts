import { test } from "node:test";
import assert from "node:assert/strict";
import { FMI_LIST, FMI_SOURCES, fmiText } from "./fmi.ts";

test("fmi: 32 entries, index = FMI, every source id known", () => {
  assert.equal(FMI_LIST.length, 32);
  FMI_LIST.forEach((e, i) => {
    assert.equal(e.fmi, i);
    assert.ok(e.sources.length > 0, `FMI ${i} has no source`);
    for (const s of e.sources) assert.ok(FMI_SOURCES[s], `FMI ${i}: unknown source ${s}`);
  });
});

test("fmi: built-in text exactly for 0-21 and 31; none for 22-30", () => {
  const withText = FMI_LIST.filter((e) => e.text !== null).map((e) => e.fmi);
  assert.deepEqual(withText, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 31]);
  for (let n = 22; n <= 30; n++) assert.equal(fmiText(n), null);
  // Every text needs two sources that give the number a meaning (se and dl); 22-30 are only listed as reserved.
  for (const e of FMI_LIST) if (e.text !== null) assert.ok(e.sources.includes("se") && e.sources.includes("dl"), `FMI ${e.fmi}`);
});

test("fmi: lookups", () => {
  assert.equal(fmiText(13), "Calibration is wrong");
  assert.equal(fmiText(31), "Condition is present");
  assert.equal(fmiText(32), null);
  assert.equal(fmiText(-1), null);
  assert.equal(fmiText(1.5), null);
});

test("fmi: texts are distinct and short", () => {
  const texts = FMI_LIST.map((e) => e.text).filter((t): t is string => t !== null);
  assert.equal(new Set(texts).size, texts.length);
  for (const t of texts) assert.ok(t.length <= 60, t);
});
