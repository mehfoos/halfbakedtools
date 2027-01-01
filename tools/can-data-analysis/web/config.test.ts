import { test } from "node:test";
import assert from "node:assert/strict";
import { serialiseProject, parseProject, PROJECT_KIND, PROJECT_VERSION } from "./project.ts";
import type { Project } from "./project.ts";
import { defaultFilter } from "./trace.ts";
import { readSettings, refMap, defaultSetup, defaultOverview, defaultTrace, defaultPlots, defaultDiag, defaultConvert, refWords } from "./config.ts";
import type { Settings, SavedRef } from "./config.ts";
import { CALC_FILE } from "./calc.ts";

const SHA_A = "a".repeat(64), SHA_B = "b".repeat(64), SHA_D = "d".repeat(64);
const PID = `${SHA_D} pt.dbc@12`;
const ref = (file: number, signal: string, ch = 1): SavedRef => ({ file, ch, pid: PID, sa: null, id: 0x100, ext: false, signal });

/** A settings block in which every field differs from its default. */
function fullSettings(): Settings {
  return {
    setup: { budget: "512", ownZero: true, open: { files: false, databases: false, channels: true, memory: true }, foldedFiles: [1], foldedDbs: [0], dbcUtf8: [0] },
    overview: { sort: "changes", all: true, range: { file: 1, t0: 1.5e9, t1: 2.5e9 } },
    trace: {
      tab: "plots", beside: true, split: 0.62, open: { filters: true, claims: true },
      find: { query: "DE AD", scopes: { id: false, data: true, msg: false, sig: true, val: true, j1939: false, text: false }, matchCase: true, wholeWord: true },
      goto: { kind: "clock", text: "12:00:01.5" },
      sel: 41, expanded: [3, 41], pos: 17, followEnd: false, fixedSel: 65537, fixedExpanded: [65537, 131073], details: 41,
    },
    plots: {
      kind: "xy", time: "abs", drag: "box", cursor: "b", view: { t0: 1.5e9, t1: 2.25e9 }, cursors: { a: 1.6e9, b: 2e9 }, search: "rpm", styleNext: 5,
      panels: [
        { grid: false, signals: [{ ref: ref(0, "EngineSpeed"), style: { colour: "#0072B2", dash: [7, 4], marker: "square" }, line: "straight", markers: true, hidden: true },
          { ref: { file: -1, ch: 0, pid: "calc", sa: null, id: null, ext: false, signal: "Power" }, style: { colour: "#E69F00", dash: [], marker: "diamond" }, line: "step", markers: false, hidden: false }],
        axes: [{ key: "rpm", unit: "rpm", side: "right", auto: false, min: "0", max: "3000" }, { key: "kW", unit: "kW", side: "left", auto: true, min: "", max: "" }], axesOpen: true },
        { grid: true, signals: [{ ref: { file: 1, ch: 2, pid: PID, sa: 0x17, id: null, ext: true, signal: "Mode" }, style: { colour: "#009E73", dash: [2, 3], marker: "cross" }, line: "step", markers: false, hidden: false }], axes: [], axesOpen: false },
      ],
      xy: { x: ref(0, "EngineSpeed"), y: { file: -1, ch: 0, pid: "calc", sa: null, id: null, ext: false, signal: "Power" }, base: "y", rule: "nearest", age: "0.5", lines: true },
    },
    diag: {
      gap: "5", mult: "3", userGap: "0.25", userOver: true, rate: "250", open: { settings: true, faultText: true }, gapsOnly: true, openTables: ["drive.asc"],
      faultText: [{ sa: null, spn: 110, fmi: 0, text: "Coolant hot", note: "" }, { sa: 0, spn: 100, fmi: 1, text: "Oil pressure low", note: "engine" }],
    },
    convert: {
      part: "signals",
      log: { skipFiles: [1], format: "blf", compress: false, ns: true, from: "1", to: "9.5", ids: "100-1FF", idMode: "exclude", channels: [{ file: 0, ch: 1, write: false, as: "3" }, { file: 0, ch: 2, write: true, as: "2" }] },
      signals: { chosen: [ref(0, "EngineSpeed")], search: "speed", format: "xlsx", layout: "common", base: "step", step: "0.05", fill: "linear", age: "2", time: "datetime", many: "stop", text: true },
    },
  };
}

function sample(settings: Settings | undefined = fullSettings()): Project {
  return {
    kind: PROJECT_KIND, version: PROJECT_VERSION, saved: "2026-12-22T10:00:00.000Z",
    files: [{ name: "drive.asc", size: 1234, sha256: SHA_A, format: "asc", offset: 0 }, { name: "bench.blf", size: 99, sha256: SHA_B, format: "blf", offset: -2.5 }],
    databases: [{ name: "pt.dbc", size: 10, sha256: SHA_D, encoding: "utf-8" }],
    channels: [{ file: 0, ch: 1, databases: [0] }],
    choices: { messages: {}, priority: {} },
    filter: defaultFilter(),
    view: { mode: "chrono", timeMode: "start", show: "all", j1939: false, hideTp: true },
    calculated: [{ name: "Power", unit: "kW", formula: "[EEC1.EngineSpeed] * 2", trigger: "" }],
    ...(settings ? { settings } : {}),
  };
}

test("configuration version 3: every setting is read back the same, and saving again gives the same text", () => {
  const p = sample();
  const text = serialiseProject(p);
  const back = parseProject(text);
  assert.deepEqual(back.errors, []);
  assert.deepEqual(back.project, p);
  assert.equal(serialiseProject(back.project!), text);
  // Reading what was read changes nothing (putting back is idempotent at the file level).
  assert.equal(serialiseProject(parseProject(serialiseProject(back.project!)).project!), text);
  assert.equal(PROJECT_VERSION, 3);
});

test("the defaults are read back the same too", () => {
  const s: Settings = { setup: defaultSetup(), overview: defaultOverview(), trace: defaultTrace(), plots: defaultPlots(), diag: defaultDiag(), convert: defaultConvert() };
  const back = parseProject(serialiseProject(sample(s)));
  assert.deepEqual(back.errors, []);
  assert.deepEqual(back.project!.settings, s);
});

test("version 2 files still load: no settings, nothing reported; a settings field in a version 2 file is not read", () => {
  const v2 = JSON.parse(serialiseProject(sample(undefined)));
  v2.version = 2;
  const r = parseProject(JSON.stringify(v2));
  assert.deepEqual(r.errors, []);
  assert.equal(r.project!.version, 2);
  assert.equal(r.project!.settings, undefined);
  assert.equal(r.project!.files[1].offset, -2.5);
  assert.equal(r.project!.calculated?.length, 1);
  v2.settings = fullSettings();
  assert.equal(parseProject(JSON.stringify(v2)).project!.settings, undefined);
  // A version 2 file as phase 4 to 8 wrote it (no calculated field, compact view) reads as before.
  delete v2.settings; delete v2.calculated; v2.view.compact = true;
  const r2 = parseProject(JSON.stringify(v2));
  assert.deepEqual(r2.errors, []);
  assert.equal(r2.project!.view.compact, true);
});

test("a version 4 file is refused, not read in part", () => {
  const j = JSON.parse(serialiseProject(sample()));
  j.version = 4;
  const r = parseProject(JSON.stringify(j));
  assert.equal(r.project, null);
  assert.match(r.errors[0], /version 4; this page reads up to version 3/);
});

test("unusable settings are listed and replaced by defaults; references to files not in the configuration are left out", () => {
  const j = JSON.parse(serialiseProject(sample()));
  const s = j.settings;
  s.setup.foldedFiles = [1, 7];          // 7: no such file
  s.overview.sort = "colour";
  s.overview.range.file = 9;             // no such file
  s.trace.tab = "nowhere";
  s.trace.split = 2;                     // outside 0.3 to 0.7
  delete s.trace.goto.text;
  s.plots.view = { t0: 5, t1: 1 };       // ends before it starts
  s.plots.cursors.b = "soon";
  s.plots.panels[0].signals[0].ref.file = 9;
  s.plots.panels[1].signals[0].style.colour = "red";
  s.plots.panels[0].axes[0].side = "top";
  s.diag.faultText.push({ sa: null, spn: 110, fmi: 0, text: "again", note: "" }, { sa: 300, spn: 1, fmi: 1, text: "x", note: "" });
  s.convert.log.channels.push({ file: 5, ch: 1, write: true, as: "1" });
  s.convert.signals.chosen.push({ file: 0, ch: 1 });
  const r = parseProject(JSON.stringify(j));
  const got = r.project!.settings!;
  assert.deepEqual(got.setup!.foldedFiles, [1]);
  assert.deepEqual(got.overview, { sort: "id", all: true, range: null });
  assert.equal(got.trace!.tab, "setup");
  assert.equal(got.trace!.split, 0.5);
  assert.equal(got.trace!.goto.text, "");
  assert.equal(got.plots!.view, null);
  assert.equal(got.plots!.cursors.b, null);
  assert.equal(got.plots!.cursors.a, 1.6e9);
  assert.equal(got.plots!.panels[0].signals.length, 1, "the signal naming file 9 is left out, the calculated one stays");
  assert.equal(got.plots!.panels[1].signals.length, 0, "the signal with an unusable style is left out");
  assert.equal(got.plots!.panels[0].axes[0].side, "left");
  assert.equal(got.diag!.faultText.length, 2);
  assert.equal(got.convert!.log.channels.length, 2);
  assert.equal(got.convert!.signals.chosen.length, 1);
  const want = [/folded files: 7/, /Overview: "sort" is not usable/, /Overview: "range" is not usable/, /"tab" is not usable/, /"split" is not usable/, /"text" is missing/, /"view" is not usable/, /cursor B/, /names a file that is not in the configuration/,
    /line style of Mode/, /"side" is not usable/, /row 3 repeats/, /row 4 is not usable/, /Convert, channels/, /Convert, chosen signals/];
  for (const w of want) assert.ok(r.errors.some((e) => w.test(e)), `expected an error like ${w}: ${r.errors.join(" | ")}`);
  assert.equal(r.errors.length, want.length, r.errors.join(" | "));
  // What was read is read back the same: nothing more is lost the second time.
  const again = parseProject(serialiseProject(r.project!));
  assert.deepEqual(again.errors, []);
  assert.deepEqual(again.project, r.project);
});

test("a settings part that is not an object, or sections that are not, are reported", () => {
  const e1: string[] = [];
  assert.deepEqual(readSettings("x", 1, 1, e1), {});
  assert.equal(e1.length, 1);
  const e2: string[] = [];
  const s = readSettings({ plots: 3, diag: null }, 1, 1, e2);
  assert.deepEqual(s.plots, defaultPlots());
  assert.deepEqual(s.diag, defaultDiag());
  assert.equal(e2.length, 2);
  assert.equal(s.trace, undefined, "a section that is absent stays absent");
});

test("file numbers: the page's numbers to the configuration's indices and back; calculated signals keep -1", () => {
  const m = refMap([7, null, 3], ["a.asc", "b.asc", "c.asc"]);
  const pageRef = { file: 3, ch: 1, pid: PID, sa: null, id: 0x100, ext: false, signal: "S" };
  assert.deepEqual(m.refOut(pageRef), { ...pageRef, file: 2 });
  assert.deepEqual(m.refIn({ ...pageRef, file: 2 }), pageRef);
  assert.equal(m.refIn({ ...pageRef, file: 1 }), null, "file 1 is not open");
  assert.equal(m.refOut({ ...pageRef, file: 99 }), null, "a file the configuration does not name");
  const calc = { file: CALC_FILE, ch: 0, pid: "calc", sa: null, id: null, ext: false, signal: "P" };
  assert.equal(m.refOut(calc)!.file, -1);
  assert.deepEqual(m.refIn(m.refOut(calc)!), calc);
  assert.equal(m.fileOut(7), 0);
  assert.equal(m.fileIn(1), null);
  assert.equal(m.name(1), "b.asc");
  assert.equal(m.name(5), "file 6");
  assert.equal(refWords({ ...pageRef, file: 0 }, () => "drive.asc"), "S (channel 1 of drive.asc, pt.dbc)");
  assert.equal(refWords({ ...calc, file: -1 }, () => ""), "P (calculated)");
});

test("a configuration from before \"Start every file at zero\" loads with it off and without a complaint", () => {
  const errors: string[] = [], old = { ...defaultSetup() } as Record<string, unknown>;
  delete old.ownZero;
  assert.deepEqual(readSettings({ setup: old }, 0, 0, errors).setup, defaultSetup());
  assert.deepEqual(errors, []);
  assert.equal(readSettings({ setup: { ...old, ownZero: "yes" } }, 0, 0, errors).setup!.ownZero, false);
  assert.equal(errors.length, 1);
});
