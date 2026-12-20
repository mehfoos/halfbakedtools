import { test } from "node:test";
import assert from "node:assert/strict";
import { FrameStore } from "./store.ts";
import { F_EXT, F_RTR } from "./frames.ts";
import { J1939Log, MAX_CLAIM_SEGS } from "./j1939log.ts";

const ms = 1e6;
function run(frames: [number, number, number, number[]][], flags = F_EXT) {
  const s = new FrameStore({ chunkFrames: 4 });
  const log = new J1939Log(s);
  s.tap = (i, t, ch, id, fl, d, off, len) => log.frame(i, t, ch, id, fl, d, off, len);
  for (const [t, id, ch, d] of frames) s.frame(t * ms, id, ch, id > 0x7ff ? flags : 0, d.length, new Uint8Array(d), 0, d.length);
  log.end();
  return { s, log };
}

test("transport sessions go to the store as they close; open ones at the end; orphans are listed", () => {
  const { s, log } = run([
    [0, 0x1cecff00, 1, [32, 10, 0, 2, 0xff, 0xca, 0xfe, 0]],   // BAM on channel 1
    [1, 0x1cecff00, 2, [32, 9, 0, 2, 0xff, 0xcb, 0xfe, 0]],    // BAM on channel 2: never finished
    [2, 0x1cebff00, 1, [1, 1, 2, 3, 4, 5, 6, 7]],
    [3, 0x1cebff00, 1, [2, 8, 9, 10, 0xff, 0xff, 0xff, 0xff]],
    [4, 0x1cebff33, 1, [1, 0, 0, 0, 0, 0, 0, 0]],              // no session from 0x33
  ]);
  assert.equal(log.sessions, 2);
  assert.deepEqual(s.sessions.map((x) => [x.ch, x.pgn, x.status, x.after]), [[2, 0xfecb, "incomplete at end of file", 1], [1, 0xfeca, "complete", 3]]);
  assert.deepEqual([...s.sessions[1].data!], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual([...log.byStatus], [["complete", 1], ["incomplete at end of file", 1]]);
  assert.deepEqual(log.orphans().map((o) => o.index), [4]);
  assert.ok([0, 1, 2, 3].every((i) => s.isTp(i)) && !s.isTp(4));
});

test("address claims: one stretch per NAME per source address and channel, with first and last time", () => {
  const nameA = [1, 0, 0, 0, 0, 0, 0, 0x80], nameB = [2, 0, 0, 0, 0, 0, 0, 0x80];
  const { log } = run([
    [0, 0x18eeff10, 1, nameA],
    [5, 0x18eeff10, 1, nameA],
    [6, 0x18eeff10, 1, nameB],
    [7, 0x18eeff10, 2, nameA],
    [8, 0x18eeff20, 1, [1, 2, 3]],    // too short
  ]);
  const t = log.claims.get(1 * 256 + 0x10)!;
  assert.deepEqual(t.segs.map((g) => [g.name.hex, g.first / ms, g.last / ms, g.count]), [["8000000000000001", 0, 5, 2], ["8000000000000002", 6, 6, 1]]);
  assert.equal(t.segs[0].name.arbitraryAddressCapable, 1);
  assert.equal(log.claims.get(2 * 256 + 0x10)!.segs.length, 1);
  assert.equal(log.shortClaims, 1);
  assert.ok(MAX_CLAIM_SEGS >= 1000);
});

test("remote frames and 11-bit frames are not J1939 transport or claims", () => {
  const { log } = run([[0, 0x18eeff10, 1, [1, 0, 0, 0, 0, 0, 0, 0]], [1, 0x1cecff00, 1, [32, 10, 0, 2, 0xff, 0xca, 0xfe, 0]]], F_EXT | F_RTR);
  assert.equal(log.claims.size, 0);
  assert.equal(log.sessions, 0);
});

test("every frame's time reaches the transport time rule: a session left open 2 s before the last frame is timed out", () => {
  const { s, log } = run([
    [0, 0x1cecff00, 1, [32, 10, 0, 2, 0xff, 0xca, 0xfe, 0]],   // BAM, never finished
    [2000, 0x123, 1, [1, 2, 3]],                                // an 11-bit frame 2 s later
  ]);
  assert.deepEqual(s.sessions.map((x) => x.status), ["timed out"]);
  assert.deepEqual([...log.byStatus], [["timed out", 1]]);
});
