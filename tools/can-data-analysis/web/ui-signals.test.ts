import { test } from "node:test";
import assert from "node:assert/strict";
import { setCatalogue, search } from "./ui-signals.ts";
import type { CatMessage } from "./signals.ts";

const msg = (o: Partial<CatMessage>): CatMessage => ({
  key: o.key ?? "k", file: 1, fileName: "log.asc", ch: 1, pid: "p", dbName: "j.dbc", msgName: "EEC1", sa: null, id: 0x0cf00400, ext: true,
  frames: 10, sessions: 0, signals: [], ...o,
});

test("signal search: matches signal, message, identifier (with or without 0x), source address and SPN", () => {
  setCatalogue({
    messages: [
      msg({ key: "a", signals: [{ name: "EngSpeed", longName: "Engine Speed", unit: "rpm", bits: 16, states: false, mux: false, spn: 190 }] }),
      msg({ key: "b", msgName: "CCVS1", id: null, sa: 0x17, signals: [{ name: "WheelSpeed", unit: "km/h", bits: 16, states: false, mux: false, spn: 84 }] }),
    ],
    waiting: 0,
  }, { zeroMs: null, utc: false, byStart: false, ownZero: false, files: [] });
  const names = (q: string) => search(q).map((e) => e.sig.name);
  assert.deepEqual(names("engine speed"), ["EngSpeed"]);
  assert.deepEqual(names("eec1"), ["EngSpeed"]);
  assert.deepEqual(names("0CF00400"), ["EngSpeed"]);
  assert.deepEqual(names("0x0cf00400"), ["EngSpeed"]);
  assert.deepEqual(names("spn 84"), ["WheelSpeed"]);
  assert.deepEqual(names("spn190"), ["EngSpeed"]);
  assert.deepEqual(names("sa 17"), ["WheelSpeed"]);
  assert.deepEqual(names("speed"), ["EngSpeed", "WheelSpeed"]);
});
