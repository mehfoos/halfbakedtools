import { test } from "node:test";
import assert from "node:assert/strict";
import { FrameStore, Budget, readBlob, idKey, splitKey, FRAME_BYTES } from "./store.ts";
import { F_EXT, F_ERR, F_FD } from "./frames.ts";
import type { ReaderFactory } from "./frames.ts";

const bytes = (...b: number[]) => new Uint8Array(b);

test("store: frames cross chunk boundaries and read back unchanged", () => {
  const s = new FrameStore({ chunkFrames: 4 });
  for (let i = 0; i < 10; i++) s.frame(i * 1000, 0x100 + i, 1, i === 9 ? F_FD : 0, i % 9, bytes(9, 9, i, i + 1, 9).subarray(0), 2, i % 3);
  assert.equal(s.count, 10);
  assert.equal(s.chunks.length, 3);
  assert.deepEqual(s.chunks.map((c) => c.n), [4, 4, 2]);
  for (let i = 0; i < 10; i++) {
    assert.equal(s.t(i), i * 1000);
    assert.equal(s.id(i), 0x100 + i);
    assert.equal(s.dlc(i), i % 9);
    assert.deepEqual([...s.data(i)], [i, i + 1].slice(0, i % 3));
  }
  assert.equal(s.flags(9), F_FD);
  assert.equal(s.chunks[1].tMin, 4000);
  assert.equal(s.chunks[1].tMax, 7000);
});

test("store: data bytes are copied, so the reader may reuse its buffer", () => {
  const s = new FrameStore({ chunkFrames: 2 });
  const buf = bytes(1, 2, 3);
  s.frame(0, 1, 1, 0, 3, buf, 0, 3);
  buf[0] = 99;
  s.frame(1, 1, 1, 0, 3, buf, 0, 3);
  assert.deepEqual([...s.data(0)], [1, 2, 3]);
  assert.deepEqual([...s.data(1)], [99, 2, 3]);
});

test("store: a chunk's data array grows for long frames (CAN FD)", () => {
  const s = new FrameStore({ chunkFrames: 2 });
  const big = new Uint8Array(64).map((_, k) => k);
  s.frame(0, 1, 1, F_FD, 15, big, 0, 64);
  s.frame(1, 2, 1, F_FD, 15, big, 0, 64);
  assert.deepEqual([...s.data(1)], [...big]);
  assert.ok(s.chunks[0].data.length >= 128);
});

test("store: per-identifier summaries with smallest, mean and largest gap", () => {
  const s = new FrameStore({ chunkFrames: 2 });
  const d = bytes();
  // 0x100 on channel 1 at 0, 10, 30, 60 ms: gaps 10, 20, 30.
  for (const t of [0, 10, 30, 60]) s.frame(t * 1e6, 0x100, 1, 0, 0, d, 0, 0);
  // Same number as a 29-bit identifier, and on another channel: separate rows.
  s.frame(5e6, 0x100, 1, F_EXT, 0, d, 0, 0);
  s.frame(6e6, 0x100, 2, 0, 0, d, 0, 0);
  const a = s.ids.get(idKey(1, 0x100, 0))!;
  assert.equal(a.count, 4);
  assert.equal(a.first, 0);
  assert.equal(a.last, 60e6);
  assert.equal(a.gapMin, 10e6);
  assert.equal(a.gapMax, 30e6);
  assert.equal(a.gapSum / (a.count - 1), 20e6);
  const b = s.ids.get(idKey(1, 0x100, F_EXT))!;
  assert.equal(b.count, 1);
  assert.equal(b.gapMin, Infinity, "one occurrence has no gap");
  assert.ok(s.ids.has(idKey(2, 0x100, 0)));
  assert.equal(s.ids.size, 3);
  assert.deepEqual([...s.channels].sort(), [1, 2]);
  assert.equal(s.backwards, 1, "5 ms comes after 60 ms in the file: one step back");
});

test("store: identifier keys keep channel, size and error flag apart and decode back", () => {
  const k = idKey(65535, 0x1fffffff, F_EXT | F_ERR);
  assert.ok(Number.isSafeInteger(k));
  assert.deepEqual(splitKey(k), { ch: 65535, id: 0x1fffffff, ext: true, err: true });
  assert.deepEqual(splitKey(idKey(3, 0x7ff, 0)), { ch: 3, id: 0x7ff, ext: false, err: false });
  assert.notEqual(idKey(1, 5, 0), idKey(1, 5, F_EXT));
});

test("store: events, skipped lines by kind with the first samples", () => {
  const s = new FrameStore({ chunkFrames: 2 });
  s.frame(0, 1, 1, 0, 0, bytes(), 0, 0);
  s.event({ t: 5, ch: 2, kind: "error", text: "ErrorFrame" });
  s.event({ t: null, ch: null, kind: "comment", text: "hello" });
  for (let n = 1; n <= 7; n++) s.skipped("unknown line", n, `line ${n}`);
  s.skipped("bad", 99, "x".repeat(200));
  assert.equal(s.events.length, 2);
  assert.equal(s.events[0].seq, 1);
  assert.equal(s.eventCounts.get("error"), 1);
  assert.equal(s.eventTime(1), 0, "an event with no time is placed at the frame before it");
  assert.equal(s.skippedTotal, 8);
  const u = s.skips.get("unknown line")!;
  assert.equal(u.count, 7);
  assert.equal(u.samples.length, 5);
  assert.deepEqual(u.samples[0], { where: 1, sample: "line 1" });
  assert.equal(s.skips.get("bad")!.samples[0].sample.length, 120);
  assert.ok(s.channels.has(2));
});

test("store: the memory budget stops the store and says where", () => {
  const budget = new Budget(2 * (4 * FRAME_BYTES + 4 * 8)); // room for two chunks of 4 frames
  const s = new FrameStore({ chunkFrames: 4, budget });
  for (let i = 0; i < 12; i++) s.frame(i * 1e6, 1, 1, 0, 8, new Uint8Array(8), 0, 8);
  assert.equal(s.full, true);
  assert.equal(s.count, 8);
  assert.deepEqual(s.stoppedAt, { t: 7e6, frames: 8 });
  for (let i = 0; i < 8; i++) assert.equal(s.data(i).length, 8, "without the file to read again, no bytes are let go");
  // Removing the file gives its memory back.
  s.release();
  assert.equal(budget.used, 0);
});

test("store: two stores share one budget", () => {
  // Room for the two packed chunks of the first store and one chunk being filled, not for a second one.
  const budget = new Budget(3 * (2 * FRAME_BYTES + 2 * 8));
  const a = new FrameStore({ chunkFrames: 2, budget });
  const b = new FrameStore({ chunkFrames: 2, budget });
  for (let i = 0; i < 4; i++) a.frame(i, 1, 1, 0, 0, bytes(), 0, 0);
  assert.equal(budget.used, a.bytes);
  for (let i = 0; i < 40; i++) b.frame(i, 1, 1, 0, 0, bytes(), 0, 0);
  assert.equal(a.full, false);
  assert.equal(b.full, true);
  assert.ok(b.count >= 2 && b.count < 40);
  assert.equal(budget.used, a.bytes + b.bytes);
  assert.ok(budget.used <= budget.limit);
});

// A fake reader: one frame per text line "t id", any split of the input.
const fakeReader: ReaderFactory = (sink) => {
  let rest = "";
  let line = 0;
  const one = (l: string) => {
    line++;
    const m = /^(\d+) ([0-9A-F]+)$/.exec(l);
    if (!m) { if (l) sink.skipped("not a frame", line, l); return; }
    sink.frame(Number(m[1]), parseInt(m[2], 16), 1, 0, 1, bytes(line & 255), 0, 1);
  };
  return {
    push(b) { rest += String.fromCharCode(...b); const parts = rest.split("\n"); rest = parts.pop()!; parts.forEach(one); },
    end() { if (rest) one(rest); rest = ""; },
  };
};

test("readBlob: reads a Blob in pieces, records each chunk's byte range, reports progress", async () => {
  const lines: string[] = [];
  for (let i = 0; i < 20; i++) lines.push(`${i * 10} ${(0x100 + i).toString(16).toUpperCase()}`);
  lines.splice(5, 0, "junk");
  const text = lines.join("\n");
  const s = new FrameStore({ chunkFrames: 8 });
  const progress: number[] = [];
  const out = await readBlob(new Blob([text]), fakeReader, s, { piece: 7, onProgress: (b) => progress.push(b) });
  assert.equal(out, "done");
  assert.equal(s.count, 20);
  assert.equal(s.skippedTotal, 1);
  assert.equal(progress.at(-1), text.length);
  assert.equal(s.id(19), 0x113);
  // Each chunk's frames end inside its byte range; ranges are in file order.
  for (const c of s.chunks) assert.ok(c.byteFrom >= 0 && c.byteTo > c.byteFrom && c.byteTo <= text.length);
  assert.ok(s.chunks[1].byteFrom >= s.chunks[0].byteFrom);
  const firstOfChunk1 = text.indexOf(`80 108`);
  assert.ok(s.chunks[1].byteFrom <= firstOfChunk1 + 6 && s.chunks[1].byteTo > firstOfChunk1);
});

test("readBlob: cancelling stops between pieces; a full budget stops reading", async () => {
  const text = Array.from({ length: 100 }, (_, i) => `${i} 7FF`).join("\n");
  let pieces = 0;
  const s = new FrameStore({ chunkFrames: 8 });
  const out = await readBlob(new Blob([text]), fakeReader, s, { piece: 50, onProgress: () => pieces++, isCancelled: () => pieces >= 2 });
  assert.equal(out, "cancelled");
  assert.ok(s.count > 0 && s.count < 100);

  const budget = new Budget(3 * (8 * FRAME_BYTES + 8 * 8));
  const s2 = new FrameStore({ chunkFrames: 8, budget });
  let read = 0;
  const out2 = await readBlob(new Blob([text]), fakeReader, s2, { piece: 50, onProgress: (b) => (read = b) });
  assert.equal(out2, "budget");
  assert.ok(s2.count >= 16 && s2.count < 100);
  for (let i = 0; i < s2.count; i++) assert.equal(s2.t(i), i);
  assert.ok(read < text.length, "stopped before the end of the file");
});

test("store: an error event right after its error frame is attached to it; any other error event stays alone", () => {
  const s = new FrameStore({ chunkFrames: 2 });
  const f = (t: number, ch: number, flags: number) => s.frame(t, 0, ch, flags, 0, bytes(), 0, 0);
  f(10, 1, F_ERR);                                                   // frame 0
  s.event({ t: 10, ch: 1, kind: "error", text: "details", fields: { a: 1 } }); // attached to frame 0
  s.event({ t: 10, ch: 1, kind: "error", text: "second" });          // frame 0 already has one
  f(20, 1, F_ERR);                                                   // frame 1
  s.event({ t: 20, ch: 2, kind: "error", text: "other channel" });
  f(30, 1, F_ERR);                                                   // frame 2
  s.event({ t: 31, ch: 1, kind: "error", text: "other time" });
  f(40, 1, F_ERR);                                                   // frame 3
  s.event({ t: 40, ch: 1, kind: "status", text: "not an error event" });
  s.event({ t: 40, ch: 1, kind: "error", text: "not directly after" });
  f(50, 1, 0);                                                       // frame 4, not an error frame
  s.event({ t: 50, ch: 1, kind: "error", text: "plain frame" });
  s.event({ t: 60, ch: 1, kind: "error", text: "no frame at all" });
  assert.deepEqual(s.events.map((e) => e.attached), [0, -1, -1, -1, -1, -1, -1, -1]);
  assert.equal(s.errorEventOf.get(0), 0);
  assert.equal(s.errorEventOf.size, 1);
  assert.equal(s.eventCounts.get("error"), 7, "attached events are still counted");
  assert.equal(s.events[0].text, "details");
});

test("store: a length code the file does not give (-1) comes back as -1, never 0", () => {
  const s = new FrameStore({ chunkFrames: 4 });
  s.frame(0, 0x123, 1, 16, -1, new Uint8Array(0), 0, 0);
  assert.equal(s.dlc(0), -1);
});
