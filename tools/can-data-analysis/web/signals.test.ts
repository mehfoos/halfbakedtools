import { test } from "node:test";
import assert from "node:assert/strict";
import { catalogue, decodeSeries, decodeSeriesSteps, sessionFields, msgLabel } from "./signals.ts";
import type { SignalFile, SigRef } from "./signals.ts";
import { parseDbc } from "./dbc.ts";
import { buildDbSet, dbKey, emptyChoices } from "./dbset.ts";
import type { MatchMode } from "./dbset.ts";
import { FrameStore } from "./store.ts";
import { diagnoseSteps } from "./diag.ts";
import { F_EXT, F_RTR } from "./frames.ts";

// Hand-typed DBC: one 11-bit message with a scaled value-table signal and a multiplexed pair, one J1939 message.
const DBC = `VERSION ""
BU_: ECU
BO_ 256 Engine: 8 ECU
 SG_ Speed : 0|16@1+ (0.5,10) [0|0] "rpm" Vector__XXX
 SG_ Mode : 16|2@1+ (2,-1) [0|0] "" Vector__XXX
 SG_ Sel M : 24|8@1+ (1,0) [0|0] "" Vector__XXX
 SG_ A m1 : 32|8@1+ (1,0) [0|0] "" Vector__XXX
 SG_ B m2 : 32|8@1+ (1,0) [0|0] "" Vector__XXX
BO_ 2364540158 EEC1: 8 ECU
 SG_ Rpm : 24|16@1+ (0.125,0) [0|0] "rpm" Vector__XXX
VAL_ 256 Mode 0 "Off" 1 "On" ;
`;

function setup(mode: MatchMode) {
  const db = parseDbc(new TextEncoder().encode(DBC), "t.dbc");
  const ref = { key: dbKey("t.dbc", "a".repeat(64)), name: "t.dbc", sha256: "a".repeat(64), db };
  const set = buildDbSet([ref], ["1:1"], {}, emptyChoices(), () => mode);
  const store = new FrameStore();
  const fr = (tMs: number, id: number, flags: number, bytes: number[]) => store.frame(tMs * 1e6, id, 1, flags, bytes.length, Uint8Array.from(bytes), 0, bytes.length);
  fr(0, 0x100, 0, [10, 0, 1, 1, 7, 0, 0, 0]);       // Speed raw 10 -> 15; Mode raw 1 -> 1; Sel 1, A = 7
  fr(100, 0x100, 0, [20, 0, 0, 2, 9, 0, 0, 0]);     // Speed 20; Mode raw 0 -> -1; Sel 2, B = 9
  fr(150, 0x100, F_RTR, []);                         // remote: no sample
  fr(200, 0x100, 0, [30, 0]);                        // too short: Speed 25, Mode NA (frame shorter than the signal)
  fr(10, 0x0CF00400, F_EXT, [0, 0, 0, 0x40, 0x1f, 0, 0, 0]);   // EEC1 from SA 0x00: 0x1F40 * 0.125 = 1000
  fr(20, 0x0CF00403, F_EXT, [0, 0, 0, 0x80, 0x0c, 0, 0, 0]);   // EEC1 from SA 0x03: 400
  const file: SignalFile = {
    fileId: 1, name: "log.asc", store, shift: 5e9,
    resolve: (ch, id, ext) => set.resolve(`1:${ch}`, id, ext),
    resolveSession: (s) => set.resolveFields(`1:${s.ch}`, sessionFields(s)),
  };
  return { file, store };
}

test("catalogue: one entry per definition and identifier, and per sender on J1939 matching", () => {
  const { file } = setup("pgn");
  const c = catalogue([file]);
  assert.equal(c.waiting, 0);
  const labels = c.messages.map((m) => [msgLabel(m), m.frames]);
  assert.deepEqual(labels, [["EEC1 SA 0x00", 1], ["EEC1 SA 0x03", 1], ["Engine 0x100", 4]]);
  const eng = c.messages.find((m) => m.msgName === "Engine")!;
  assert.deepEqual(eng.signals.map((s) => [s.name, s.states, s.mux]), [["Speed", false, false], ["Mode", true, false], ["Sel", false, false], ["A", false, true], ["B", false, true]]);
});

test("decodeSeries: physical values on the shared time line, NA kept, multiplexed signals only where carried", () => {
  const { file } = setup("pgn");
  const c = catalogue([file]);
  const eng = c.messages.find((m) => m.msgName === "Engine")!;
  const ref = (signal: string): SigRef => ({ file: 1, ch: 1, pid: eng.pid, sa: null, id: 0x100, ext: false, signal });
  const out = decodeSeries(file, [ref("Speed"), ref("Mode"), ref("A"), ref("B")]);
  const [sp, mo, a, b] = out.map((o) => o.series!);
  assert.deepEqual([...sp.t], [5e9, 5.1e9, 5.2e9]);
  assert.deepEqual([...sp.v], [15, 20, 25]);
  assert.equal(sp.key, "log.asc:1/Engine 0x100/Speed");
  assert.equal(sp.factor, 0.5);
  assert.equal(sp.offset, 10);
  assert.equal(sp.unit, "rpm");
  assert.deepEqual([...mo.v].map((x) => (Number.isNaN(x) ? "NA" : x)), [1, -1, "NA"]);
  assert.deepEqual(mo.values, [["0", "Off"], ["1", "On"]]);
  assert.equal(mo.factor, 2);
  assert.equal(mo.offset, -1);
  assert.deepEqual([...a.t, ...a.v], [5e9, 7]);
  assert.deepEqual([...b.t, ...b.v], [5.1e9, 9]);
  // Each sample's frame (its place in the file): Speed from frames 0, 1 and 3, A from frame 0, B from frame 1 (E2).
  assert.deepEqual([...out[0].frames!], [0, 1, 3]);
  assert.deepEqual([...out[2].frames!], [0]);
  assert.deepEqual([...out[3].frames!], [1]);
});

test("decodeSeries: J1939 senders stay apart", () => {
  const { file } = setup("pgn");
  const c = catalogue([file]);
  const e0 = c.messages.find((m) => m.msgName === "EEC1" && m.sa === 0)!;
  const e3 = c.messages.find((m) => m.msgName === "EEC1" && m.sa === 3)!;
  const out = decodeSeries(file, [
    { file: 1, ch: 1, pid: e0.pid, sa: 0, id: null, ext: true, signal: "Rpm" },
    { file: 1, ch: 1, pid: e3.pid, sa: 3, id: null, ext: true, signal: "Rpm" },
    { file: 1, ch: 1, pid: e3.pid, sa: 3, id: null, ext: true, signal: "Nope" },
  ]);
  assert.deepEqual([...out[0].series!.v], [1000]);
  assert.deepEqual([...out[1].series!.v], [400]);
  assert.equal(out[1].series!.key, "log.asc:1/EEC1 SA 0x03/Rpm");
  assert.equal(out[2].series, null);
  assert.match(out[2].note!, /no signal "Nope"/);
});

test("decodeSeries: whole-identifier matching gives no J1939 sender split; backwards times are sorted and counted", () => {
  const { file, store } = setup("id");
  const c = catalogue([file]);
  assert.deepEqual(c.messages.map((m) => msgLabel(m)), ["Engine 0x100"]); // EEC1 is 0x8CFxxxxx in the DBC: no exact match
  store.frame(50e6, 0x100, 1, 0, 8, Uint8Array.from([40, 0, 0, 0, 0, 0, 0, 0]), 0, 8);
  const r = decodeSeries(file, [{ file: 1, ch: 1, pid: c.messages[0].pid, sa: null, id: 0x100, ext: false, signal: "Speed" }])[0];
  assert.deepEqual([...r.series!.t], [5e9, 5.05e9, 5.1e9, 5.2e9]);
  assert.deepEqual([...r.series!.v], [15, 30, 20, 25]);
  assert.equal(r.reordered, 3);
  assert.deepEqual([...r.frames!], [0, 6, 1, 3]); // frame numbers move with their samples
});

// Found by the independent check of 23 December 2026: frames and sessions can arrive between the steps of long work
// while a file is still being read.
test("steps: sessions put into the middle of the list while the work pauses change nothing", () => {
  const { file, store } = setup("pgn");
  for (let i = 0; i < 70000; i++) store.frame(1e9 + i * 1e5, 0x0CF00400, 1, F_EXT, 8, new Uint8Array(8), 0, 8);
  const session = (k: number, after: number) => store.addSession({
    ch: 1, sa: 0, da: 255, pgn: 0xF004, kind: "bam", size: 9, packets: 2, start: k, end: k, status: "complete",
    data: Uint8Array.from([0, 0, 0, k * 8, 0, 0, 0, 0, 0]), frames: [after - 1, after],
  } as Parameters<FrameStore["addSession"]>[0]);
  for (let k = 0; k < 10; k++) session(k, 100 + 100 * k);
  const ref: SigRef = { file: 1, ch: 1, pid: catalogue([file]).messages.find((m) => m.msgName === "EEC1" && m.sa === 0)!.pid, sa: 0, id: null, ext: true, signal: "Rpm" };
  const whole = decodeSeries(file, [ref])[0].series!;
  const opts = { channels: [1], isJ: () => true, dm1GapNs: 5e9, cycleMultiple: 2 };
  const steps = decodeSeriesSteps(file, [ref]), diag = diagnoseSteps(1, "x", 0, store, opts);
  const n = store.count;
  let a = steps.next(), d = diag.next();
  assert.ok(!a.done && !d.done);
  session(15, 50);
  store.frame(9e9, 0x0CF00400, 1, F_EXT, 8, new Uint8Array(8), 0, 8);
  while (!a.done) a = steps.next();
  while (!d.done) { assert.ok(d.value <= 2 * n); d = diag.next(); }
  assert.deepEqual([...a.value[0].series!.v], [...whole.v]);
  assert.equal(d.value.health.rows.filter((r) => r.kind === "id").reduce((x, r) => x + r.count, 0), n);
});
