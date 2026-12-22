import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Sha256, sha256Hex, toBase64, fromBase64, serialiseProject, parseProject, matchFiles, PROJECT_KIND, PROJECT_VERSION,
} from "./project.ts";
import type { Project } from "./project.ts";
import { defaultFilter } from "./trace.ts";

test("SHA-256 in pieces: known values (FIPS 180-4 examples) and equal to crypto.subtle at every length and split", async () => {
  const enc = new TextEncoder();
  assert.equal(new Sha256().update(enc.encode("abc")).hex(), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  assert.equal(new Sha256().hex(), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  assert.equal(new Sha256().update(enc.encode("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq")).hex(),
    "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1");
  const data = new Uint8Array(300);
  for (let k = 0; k < data.length; k++) data[k] = (k * 37 + 11) & 255;
  for (const n of [0, 1, 55, 56, 63, 64, 65, 119, 120, 128, 300]) {
    const want = await sha256Hex(data.subarray(0, n));
    assert.equal(new Sha256().update(data.subarray(0, n)).hex(), want, `length ${n}`);
    for (const cut of [1, 7, 63, 64, 100]) {
      if (cut >= n) continue;
      const h = new Sha256();
      for (let p = 0; p < n; p += cut) h.update(data.subarray(p, Math.min(n, p + cut)));
      assert.equal(h.hex(), want, `length ${n} in pieces of ${cut}`);
    }
  }
});

test("base64 keeps every byte", () => {
  const b = new Uint8Array(70000);
  for (let k = 0; k < b.length; k++) b[k] = (k * 7) & 255;
  assert.deepEqual(fromBase64(toBase64(b)), b);
});

const SHA_A = "a".repeat(64), SHA_B = "b".repeat(64), SHA_D = "d".repeat(64);
function sample(): Project {
  const filter = { ...defaultFilter(), ids: "100-1FF", idMode: "exclude" as const, channels: [2], name: "engine", from: 1.5, to: null };
  filter.types.error = false;
  return {
    kind: PROJECT_KIND, version: PROJECT_VERSION, saved: "2026-12-20T10:00:00.000Z",
    files: [{ name: "drive.asc", size: 1234, sha256: SHA_A, format: "asc", offset: 0 }, { name: "bench.blf", size: 99, sha256: SHA_B, format: "blf", offset: -2.5 }],
    databases: [{ name: "pt.dbc", size: 10, sha256: SHA_D, encoding: "utf-8", base64: toBase64(new TextEncoder().encode("VERSION \"\"\n")) }],
    channels: [{ file: 1, ch: 2, databases: [] }, { file: 0, ch: 1, databases: [0] }],
    choices: { messages: { "whole:256|x@1|y@2": { pick: "y@2" }, "whole:300|x@3|y@4": { both: true } }, priority: { "whole\nk1\nk2": ["k2", "k1"] } },
    filter,
    view: { mode: "fixed", timeMode: "abs", show: 1, j1939: true, hideTp: false },
  };
}

test("project round trip: everything written is read back the same", () => {
  const p = sample();
  const text = serialiseProject(p);
  const back = parseProject(text);
  assert.deepEqual(back.errors, []);
  assert.deepEqual(back.project, p);
  assert.ok(text.includes(`"version": ${PROJECT_VERSION}`));
});

test("project without the database text has no base64; with it, the bytes come back", () => {
  const p = sample();
  delete p.databases[0].base64;
  const back = parseProject(serialiseProject(p)).project!;
  assert.equal(back.databases[0].base64, undefined);
  const withText = parseProject(serialiseProject(sample())).project!;
  assert.equal(new TextDecoder().decode(fromBase64(withText.databases[0].base64!)), "VERSION \"\"\n");
});

test("project reading refuses other files and newer versions, and lists what it leaves out", () => {
  assert.equal(parseProject("not json").project, null);
  assert.equal(parseProject(JSON.stringify({ kind: "something else", version: 1 })).project, null);
  const newer = parseProject(JSON.stringify({ ...sample(), version: PROJECT_VERSION + 1 }));
  assert.equal(newer.project, null);
  assert.match(newer.errors[0], /newer version/);
  const bad = sample() as unknown as Record<string, unknown>;
  bad.files = [{ name: "x.asc", size: 1, sha256: "not-a-hash" }, (bad.files as unknown[])[1]];
  bad.channels = [{ file: 0, ch: 1, databases: [0] }, { file: 1, ch: 2, databases: [7] }, { file: 1, ch: 3, databases: [0] }];
  const r = parseProject(JSON.stringify(bad));
  assert.equal(r.project!.files.length, 2, "indices are kept");
  assert.equal(r.project!.files[0].sha256, "", "the bad entry can never match");
  assert.deepEqual(r.project!.channels, [{ file: 1, ch: 3, databases: [0] }]);
  assert.equal(r.errors.length, 3);
});

test("matching offered files: by SHA-256; same name with another SHA-256 is reported and not used", () => {
  const needed = [{ name: "drive.asc", sha256: SHA_A }, { name: "bench.blf", sha256: SHA_B }, { name: "pt.dbc", sha256: SHA_D }];
  const offered = [
    { name: "bench.blf", size: 99, sha256: "c".repeat(64) },        // same name, different content
    { name: "renamed.asc", size: 1234, sha256: SHA_A },             // same content, other name
  ];
  assert.deepEqual(matchFiles(needed, offered), [
    { state: "found", offered: 1 },
    { state: "wrong", offered: 0, sha256: "c".repeat(64) },
    { state: "missing" },
  ]);
  // An offered file whose SHA-256 is not known yet matches nothing.
  assert.deepEqual(matchFiles(needed.slice(0, 1), [{ name: "drive.asc", size: 1, sha256: "" }]), [{ state: "missing" }]);
  // Each offered file supplies one need; the one with the same name is preferred.
  assert.deepEqual(matchFiles([{ name: "a", sha256: SHA_A }, { name: "b", sha256: SHA_A }], [{ name: "b", size: 1, sha256: SHA_A }, { name: "a", size: 1, sha256: SHA_A }]),
    [{ state: "found", offered: 1 }, { state: "found", offered: 0 }]);
});

test("version 2: matching modes per channel and per database, the Annex kind (never embedded), J1939 filters and choices", () => {
  const p = sample();
  p.databases.push({ name: "da.xlsx", size: 5, sha256: SHA_B, encoding: "utf-8", kind: "annex" });
  p.channels.push({ file: 0, ch: 3, mode: "pgn" }, { file: 1, ch: 1, databases: [0, 1], mode: "pgn-sa", dbModes: [{ db: 0, mode: "id" }] });
  p.choices.messages["x@1|y@2"] = { bySa: true };
  p.filter.pgns = "65226, 0xFECA"; p.filter.saMode = "exclude"; p.filter.sas = "3"; p.filter.das = "0x21"; p.filter.types.session = false;
  const back = parseProject(serialiseProject(p));
  assert.deepEqual(back.errors, []);
  assert.deepEqual(back.project, p);
  // An Annex entry never brings its bytes back, even if a file holds some.
  const j = JSON.parse(serialiseProject(p));
  j.databases[1].base64 = "AAAA";
  j.channels[2].mode = "fast";
  j.channels[3].dbModes.push({ db: 7, mode: "pgn" });
  const r = parseProject(JSON.stringify(j));
  assert.equal(r.project!.databases[1].base64, undefined);
  assert.equal(r.project!.channels[2].mode, undefined);
  assert.deepEqual(r.project!.channels[3].dbModes, [{ db: 0, mode: "id" }]);
  assert.equal(r.errors.length, 2);
});

test("version 1 files still read: defaults for what they lack", () => {
  const j = JSON.parse(serialiseProject(sample()));
  j.version = 1;
  delete j.view.j1939; delete j.view.hideTp;
  for (const k of ["pgns", "pgnMode", "sas", "saMode", "das", "daMode"]) delete j.filter[k];
  delete j.filter.types.session;
  const r = parseProject(JSON.stringify(j));
  assert.deepEqual(r.errors, []);
  assert.equal(r.project!.view.hideTp, true);
  assert.equal(r.project!.view.j1939, false);
  assert.equal(r.project!.filter.pgns, "");
  assert.equal(r.project!.filter.types.session, true);
});

test("view setting compact: kept when on, left out when off or not true", () => {
  const p = sample();
  p.view.compact = true;
  assert.equal(parseProject(serialiseProject(p)).project!.view.compact, true);
  const j = JSON.parse(serialiseProject(sample()));
  assert.equal(parseProject(JSON.stringify(j)).project!.view.compact, undefined);
  j.view.compact = "yes";
  assert.equal(parseProject(JSON.stringify(j)).project!.view.compact, undefined);
});
