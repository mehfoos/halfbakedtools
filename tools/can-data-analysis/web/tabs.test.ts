import { test } from "node:test";
import assert from "node:assert/strict";
import { stepTab, shownTabs, splitShare, clampShare, setupStatus } from "./tabs.ts";
import type { SetupFacts } from "./tabs.ts";
import { filterChips, withoutChip } from "./chips.ts";
import { defaultFilter } from "./trace.ts";

const all = [true, true, true, true, true, true];
const setupOnly = [true, false, false, false, false, false];

test("stepTab: arrows wrap, Home and End go to the ends", () => {
  assert.equal(stepTab(0, "ArrowRight", all), 1);
  assert.equal(stepTab(5, "ArrowRight", all), 0);
  assert.equal(stepTab(0, "ArrowLeft", all), 5);
  assert.equal(stepTab(3, "Home", all), 0);
  assert.equal(stepTab(1, "End", all), 5);
  assert.equal(stepTab(1, "Enter", all), -1);
});

test("stepTab: tabs that are not enabled are skipped", () => {
  assert.equal(stepTab(0, "ArrowRight", setupOnly), 0);
  assert.equal(stepTab(0, "ArrowLeft", setupOnly), 0);
  assert.equal(stepTab(0, "End", setupOnly), 0);
  assert.equal(stepTab(1, "ArrowRight", [true, true, false, true]), 3);
  assert.equal(stepTab(3, "ArrowRight", [true, true, false, true]), 0);
  assert.equal(stepTab(0, "ArrowRight", [false, false]), -1);
  assert.equal(stepTab(0, "ArrowRight", []), -1);
});

test("shownTabs: Trace beside plot shows both for either tab, nothing else changes", () => {
  assert.deepEqual(shownTabs(1, false, [1, 2]), [1]);
  assert.deepEqual(shownTabs(1, true, [1, 2]), [1, 2]);
  assert.deepEqual(shownTabs(2, true, [1, 2]), [1, 2]);
  assert.deepEqual(shownTabs(0, true, [1, 2]), [0]);
  assert.deepEqual(shownTabs(4, true, [1, 2]), [4]);
});

test("splitShare and clampShare: kept between the limits", () => {
  assert.equal(splitShare(600, 100, 1000), 0.5);
  assert.equal(splitShare(100, 100, 1000), 0.3);
  assert.equal(splitShare(1100, 100, 1000), 0.7);
  assert.equal(splitShare(500, 100, 0), 0.5);
  assert.equal(clampShare(Number.NaN), 0.5);
  assert.equal(clampShare(0.42), 0.42);
  assert.equal(clampShare(0.1, 0.2, 0.8), 0.2);
});

const facts = (o: Partial<SetupFacts>): SetupFacts => ({ files: 0, frames: 0, filesReading: 0, filesStopped: 0, databases: 0, dbsReading: 0, dbsFailed: 0, dbsUnread: 0, clashes: 0, ...o });

test("setupStatus: nothing open", () => {
  assert.deepEqual(setupStatus(facts({})), { text: "no log file · no database", warn: "" });
});

test("setupStatus: files, a database and a clash", () => {
  assert.deepEqual(setupStatus(facts({ files: 2, frames: 377, databases: 1, clashes: 1 })),
    { text: "2 files, 377 frames · 1 database · 1 clash to choose", warn: "1 clash to choose" });
  assert.equal(setupStatus(facts({ files: 1, frames: 1, databases: 2 })).text, "1 file, 1 frame · 2 databases");
  assert.equal(setupStatus(facts({ files: 1, frames: 12345, filesReading: 1 })).text, "1 file, 12,345 frames, 1 being read · no database");
});

test("setupStatus: every kind of warning is named", () => {
  const s = setupStatus(facts({ files: 3, frames: 10, filesStopped: 2, databases: 3, dbsFailed: 1, dbsUnread: 1, clashes: 4 }));
  assert.equal(s.warn, "2 files not read to the end or needing a format; 1 database could not be read; 1 database with lines not used; 4 clashes to choose");
  assert.ok(s.text.startsWith("3 files, 10 frames · 3 databases · 2 files not read"));
});

test("filterChips: none for the default filter", () => {
  assert.deepEqual(filterChips(defaultFilter()), []);
  assert.deepEqual(filterChips({ ...defaultFilter(), ids: "   " }), []);
});

test("filterChips: one chip per part, in the form's order", () => {
  const f = defaultFilter();
  f.ids = "123, 18FEF100"; f.channels = [1]; f.pgns = "65226"; f.pgnMode = "exclude"; f.name = "engine";
  f.types.error = false; f.types.event = false; f.dirs.tx = false; f.from = 1.5;
  assert.deepEqual(filterChips(f).map((c) => [c.key, c.label]), [
    ["ids", "ID 123, 18FEF100"], ["name", "Name “engine”"], ["pgns", "Not PGN 65226"], ["channels", "Ch 1"],
    ["types", "Hidden: error frames, events"], ["dirs", "Hidden: Tx"], ["time", "Time from 1.5 s"],
  ]);
  assert.equal(filterChips(f)[0].full, "Show only identifiers 123, 18FEF100");
  assert.equal(filterChips(f)[2].full, "Hide PGN 65226");
});

test("filterChips: channel list empty, time to, both ends", () => {
  const f = defaultFilter();
  f.channels = [];
  f.to = 5;
  assert.deepEqual(filterChips(f).map((c) => c.label), ["No channels", "Time to 5 s"]);
  f.from = 0;
  assert.equal(filterChips(f)[1].label, "Time 0 to 5 s");
  f.channels = [1, 2];
  assert.equal(filterChips(f)[0].full, "Only channels 1, 2");
});

test("withoutChip: sets that part back to the default and leaves the rest", () => {
  const f = defaultFilter();
  f.ids = "123"; f.idMode = "exclude"; f.sas = "0x17"; f.types.fd = false; f.from = 1; f.to = 2; f.channels = [2];
  const g = withoutChip(f, "ids");
  assert.equal(g.ids, ""); assert.equal(g.idMode, "include"); assert.equal(g.sas, "0x17");
  assert.equal(f.ids, "123", "the given filter is not changed");
  assert.equal(withoutChip(f, "types").types.fd, true);
  assert.deepEqual([withoutChip(f, "time").from, withoutChip(f, "time").to], [null, null]);
  assert.equal(withoutChip(f, "channels").channels, null);
  let h = f;
  for (const c of filterChips(f)) h = withoutChip(h, c.key);
  assert.deepEqual(h, defaultFilter());
});
