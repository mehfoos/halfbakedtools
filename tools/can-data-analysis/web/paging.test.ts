// Logs larger than the memory budget: frames packed into less memory, data bytes let go and read again from the file,
// and views built without lists. Every result is compared with a store that had room for everything.
import { test } from "node:test";
import assert from "node:assert/strict";
import { FrameStore, Budget, readBlob } from "./store.ts";
import type { ReadAgain } from "./store.ts";
import { FORMATS } from "./formats.ts";
import { WRITERS } from "./writers.ts";
import type { WriteFrame } from "./writers.ts";
import { F_BRS, F_DIR_KNOWN, F_ERR, F_EXT, F_FD, F_RTR, F_TX, DLC_TO_LEN } from "./frames.ts";
import { buildView, compileFilter, defaultFilter, rowTime, isSess, sessIdx, sessOf } from "./trace.ts";
import type { FilterSpec, ViewFile } from "./trace.ts";

/** Seeded numbers in [0, 1), so that a failure can be repeated. */
function random(seed: number): () => number {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };
}

function madeUp(n: number, seed: number, fd: boolean): WriteFrame[] {
  const r = random(seed), out: WriteFrame[] = [];
  let t = 0;
  for (let i = 0; i < n; i++) {
    t += Math.floor(r() * 2000) * 1000 + (r() < 0.01 ? 6e9 : 0); // now and then more than 32 bits of ns
    const ext = r() < 0.5, isFd = fd && r() < 0.3, remote = !isFd && r() < 0.05;
    const dlc = Math.floor(r() * (isFd ? 16 : 9)), len = remote ? 0 : DLC_TO_LEN[dlc];
    const data = new Uint8Array(len).map(() => Math.floor(r() * 256));
    const flags = (ext ? F_EXT : 0) | (isFd ? F_FD | (r() < 0.5 ? F_BRS : 0) : 0) | (remote ? F_RTR : 0) | F_DIR_KNOWN | (r() < 0.3 ? F_TX : 0);
    out.push({ t, id: Math.floor(r() * 40) + (ext ? 0x18fe0000 : 0x100), ch: 1 + Math.floor(r() * 2), flags, dlc, data, len });
  }
  return out;
}

const START = { text: "", ms: Date.UTC(2026, 0, 2, 3, 4, 5), utc: true };

function fileOf(format: string, frames: WriteFrame[]): Uint8Array {
  const w = WRITERS[format as "asc"].create({ start: START });
  const parts: Uint8Array[] = [];
  for (let i = 0; i < frames.length; i += 50) parts.push(w.push(frames.slice(i, i + 50)));
  parts.push(w.end());
  const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { all.set(p, o); o += p.length; }
  const head = w.header();
  if (head) all.set(head, 0);
  return all;
}

const rowOf = (s: FrameStore, i: number) => `${s.t(i)} ${s.id(i)} ${s.ch(i)} ${s.flags(i)} ${s.dlc(i)} ${s.len(i)} ${s.key(i)} ${[...s.data(i)]}`;

async function open(bytes: Uint8Array, format: string, budget: Budget, piece: number, again: boolean): Promise<FrameStore> {
  const s = new FrameStore({ chunkFrames: 64, budget });
  const readAgain: ReadAgain = (a, b) => bytes.subarray(a, b);
  await readBlob(new Blob([bytes as BlobPart]), FORMATS.find((f) => f.id === format)!.read, s, { piece, ...(again ? { readAgain } : {}) });
  return s;
}

for (const format of ["asc", "trc", "blf", "candump"]) {
  test(`paging: a ${format} log larger than the budget gives the same frames, in any order`, async () => {
    const bytes = fileOf(format, madeUp(3000, 7, true));
    const ref = await open(bytes, format, new Budget(), 997, false);
    assert.equal(ref.full, false);
    assert.ok(ref.count > 2500);
    let data = 0;
    for (let i = 0; i < ref.count; i++) data += ref.len(i);
    const fixed = ref.bytes - data;
    for (const piece of [311, 4096, 1 << 20]) {
      const budget = new Budget(fixed + 64 * 40 + Math.floor(data / 4));
      const s = await open(bytes, format, budget, piece, true);
      assert.equal(s.full, false);
      assert.equal(s.count, ref.count);
      assert.ok(s.goneChunks > 10, `chunks let go: ${s.goneChunks}`);
      assert.ok(budget.used <= budget.limit && budget.used === s.bytes);
      for (let i = 0; i < s.count; i++) assert.equal(rowOf(s, i), rowOf(ref, i));
      const r = random(piece);
      for (let k = 0; k < 60; k++) { const i = Math.floor(r() * s.count); assert.equal(rowOf(s, i), rowOf(ref, i)); }
      for (let i = s.count - 1; i >= 0; i -= 37) assert.equal(rowOf(s, i), rowOf(ref, i));
      assert.ok(s.loads > 10);
      assert.ok(budget.used <= budget.limit && budget.used === s.bytes, "reading back stays within the budget");
      s.release();
      assert.equal(budget.used, 0);
      assert.equal(budget.pages.size, 0);
    }
  });
}

test("paging: chunks asked for in order are read from the file in one go", async () => {
  const bytes = fileOf("candump", madeUp(3000, 3, false));
  const s = new FrameStore({ chunkFrames: 64, budget: new Budget(28000) });
  let read = 0;
  await readBlob(new Blob([bytes as BlobPart]), FORMATS.find((f) => f.id === "candump")!.read, s, { piece: 1000, readAgain: (a, b) => { read += b - a; return bytes.subarray(a, b); } });
  assert.ok(s.goneChunks > 10);
  const need = s.chunks.findLastIndex((c) => c.gone);
  for (let i = 0; i < s.count; i++) s.data(i);
  assert.ok(read <= s.chunks[need].byteTo * 1.5, `${read} bytes read again of ${bytes.length}`);
});

test("paging: a file that changed or can't be read says so and gives no bytes", async () => {
  const bytes = fileOf("candump", madeUp(2000, 5, false));
  for (const again of [() => { throw new Error("not found"); }, (a: number, b: number) => fileOf("candump", madeUp(2000, 6, false)).subarray(a, b)] as ReadAgain[]) {
    const s = new FrameStore({ chunkFrames: 64, budget: new Budget(20000) });
    await readBlob(new Blob([bytes as BlobPart]), FORMATS.find((f) => f.id === "candump")!.read, s, { piece: 1000, readAgain: again });
    const c = s.chunks.findIndex((x) => x.gone);
    assert.ok(c >= 0);
    assert.throws(() => s.data(c * 64), /open it again/);
    assert.throws(() => s.data(c * 64), /open it again/, "asking again fails again");
    assert.ok(s.t(c * 64) >= 0, "the rest of the frame stays readable");
  }
});

test("paging: with ASC relative times and several trigger blocks, reading again starts from the right state", async () => {
  const lines = ["date Fri Jan 2 03:04:05 2026", "base dec timestamps relative", "Begin Triggerblock Fri Jan 2 03:04:05 2026"];
  for (let i = 0; i < 900; i++) {
    lines.push(`0.0100 1 ${100 + (i % 7)} Rx d 8 ${[i & 255, i >> 8, 1, 2, 3, 4, 5, 6].join(" ")}`);
    if (i === 400) lines.push("End TriggerBlock", "Begin Triggerblock Fri Jan 2 03:14:05 2026");
  }
  const bytes = new TextEncoder().encode(lines.join("\r\n"));
  const ref = await open(bytes, "asc", new Budget(), 1 << 20, false);
  const s = await open(bytes, "asc", new Budget(10500), 300, true);
  assert.equal(s.count, 900);
  assert.ok(s.goneChunks > 3);
  for (let i = 899; i >= 0; i--) assert.equal(rowOf(s, i), rowOf(ref, i));
});

test("store: times that don't fit the packed form come back exactly", () => {
  const s = new FrameStore({ chunkFrames: 4 });
  const t = [0, 9e15, 5, 1.5, -3e9, -1, 4e9, 2 ** 32, 7, 7, 7, 7];
  t.forEach((x, i) => s.frame(x, i, 1, 0, 0, new Uint8Array(0), 0, 0));
  assert.deepEqual(t.map((_, i) => s.t(i)), t);
});

/** The rows of a view by its definition: every row tested on its own, then all files' rows put in time order. */
function slowView(files: ViewFile[], spec: FilterSpec, isJ: (ch: number) => boolean, hideTp: boolean): string[] {
  const filt = compileFilter(spec);
  const lists = files.map((f, slot) => {
    const s = f.store, out: { t: number; row: string }[] = [];
    const ev = (j: number) => { const e = s.events[j], t = s.eventTime(j) + f.shift; if (e.attached < 0 && filt.event(e.ch, t)) out.push({ t, row: `${slot}:${-1 - j}` }); };
    let j = 0, q = 0;
    for (let i = 0; i < s.count; i++) {
      for (; j < s.events.length && s.events[j].seq <= i; j++) ev(j);
      const t = s.t(i) + f.shift;
      if (!(hideTp && isJ(s.ch(i)) && s.isTp(i)) && filt.frame(s.id(i), s.flags(i), s.ch(i), t, slot)) out.push({ t, row: `${slot}:${i}` });
      for (; q < s.sessions.length && s.sessions[q].after <= i; q++) {
        const x = s.sessions[q];
        if (isJ(x.ch) && filt.session(x, x.end + f.shift, s.flags(i), slot, q)) out.push({ t: x.end + f.shift, row: `${slot}:${sessIdx(q)}` });
      }
    }
    for (; j < s.events.length; j++) ev(j);
    return out;
  });
  const pos = lists.map(() => 0), out: string[] = [];
  for (;;) {
    let best = -1;
    lists.forEach((l, k) => { if (pos[k] < l.length && (best < 0 || l[pos[k]].t < lists[best][pos[best]].t)) best = k; });
    if (best < 0) return out;
    out.push(lists[best][pos[best]++].row);
  }
}

test("views: one to six files, with events, sessions, filters and shifts, equal the row by row definition", () => {
  const r = random(11);
  for (let round = 0; round < 120; round++) {
    const files: ViewFile[] = [];
    const nf = 1 + Math.floor(r() * 6);
    for (let f = 0; f < nf; f++) {
      const s = new FrameStore({ chunkFrames: 16 });
      let t = r() < 0.3 ? f * 3e8 : 0;
      const n = Math.floor(r() * 120), plain = r() < 0.4;
      for (let i = 0; i < n; i++) {
        t += Math.floor(r() * 4) * 1e6 - (r() < 0.02 ? 3e6 : 0);
        const x = r();
        const flags = x < 0.5 ? F_EXT : x < 0.55 && !plain ? F_ERR : 0;
        s.frame(t, flags & F_ERR ? 0 : 0x100 + Math.floor(r() * 5), 1 + Math.floor(r() * 2), flags, 2, new Uint8Array([i, f]), 0, flags & F_ERR ? 0 : 2);
        if (flags & F_ERR && r() < 0.5) s.event({ t, ch: s.ch(i), kind: "error", text: "e" });
        if (!plain && r() < 0.05) s.event({ t: r() < 0.5 ? t : null, ch: r() < 0.5 ? 1 : null, kind: "comment", text: "c" });
        if (!plain && i > 3 && r() < 0.05) s.addSession({ ch: 1 + Math.floor(r() * 2), sa: 1, da: 255, pgn: 65226, kind: "bam", size: 9, packets: 2, start: t, end: t, status: "complete", data: new Uint8Array(9), frames: [i - 2, i - Math.floor(r() * 2)] } as Parameters<FrameStore["addSession"]>[0]);
      }
      files.push({ store: s, shift: Math.floor(r() * 5) * 1e6 });
    }
    const spec = defaultFilter();
    if (r() < 0.4) spec.ids = r() < 0.5 ? "101, 103" : "00000102";
    if (r() < 0.5) spec.idMode = "exclude";
    if (r() < 0.3) spec.channels = [1];
    if (r() < 0.3) { spec.from = r() * 0.1; spec.to = spec.from + r() * 0.2; }
    if (r() < 0.2) spec.types.event = false;
    const isJ = (ch: number) => ch === (round % 3), hideTp = r() < 0.5;
    const v = buildView(files, spec, undefined, { j1939: (_s, ch) => isJ(ch), hideTp });
    const got = Array.from({ length: v.n }, (_, k) => `${v.slot(k)}:${v.row(k)}`);
    assert.deepEqual(got, slowView(files, spec, isJ, hideTp), `round ${round}`);
    for (let k = 0; k < v.n; k++) if (isSess(v.row(k))) assert.equal(rowTime(files, v, k), files[v.slot(k)].store.sessions[sessOf(v.row(k))].end + files[v.slot(k)].shift);
  }
});

// Found by the independent check of 23 December 2026.
test("paging: the last frames of a file without a final line break, or cut off, can be read again", async () => {
  for (const format of ["asc", "trc", "blf", "candump"]) {
    let bytes = fileOf(format, madeUp(700, 3, false));
    if (format === "blf") bytes = bytes.slice(0, bytes.length - 40);
    else while (bytes[bytes.length - 1] === 10 || bytes[bytes.length - 1] === 13) bytes = bytes.slice(0, -1);
    const ref = await open(bytes, format, new Budget(), 997, false);
    const s = await open(bytes, format, new Budget(), 997, true);
    assert.ok(s.count > 0 && s.count === ref.count, format);
    for (const order of [[...s.chunks.keys()], [...s.chunks.keys()].reverse()]) {
      for (const c of s.chunks) s.drop(c);
      for (const ci of order) for (let i = ci * 64; i < Math.min(s.count, (ci + 1) * 64); i++) assert.equal(rowOf(s, i), rowOf(ref, i), `${format} frame ${i}`);
    }
  }
});

test("paging: reading again next to a chunk that still fills does not keep that chunk's half", async () => {
  const bytes = fileOf("candump", madeUp(400, 5, false));
  const read = FORMATS.find((f) => f.id === "candump")!.read;
  const ref = await open(bytes, "candump", new Budget(), 997, false);
  for (let cut = 200; cut < bytes.length; cut += 611) {
    const s = new FrameStore({ chunkFrames: 64, budget: new Budget() });
    s.canReadAgain(read, (a, b) => bytes.subarray(a, b), 5000);
    const reader = read(s);
    s.mark = { from: 0, frames: 0, state: null };
    s.readTo = cut;
    reader.push(bytes.subarray(0, cut));
    for (const c of s.chunks) if (c.packed) s.drop(c);
    for (let i = 0; i < s.count; i++) assert.equal(rowOf(s, i), rowOf(ref, i), `frame ${i}, read to ${cut}`);
    s.readTo = bytes.length;
    reader.push(bytes.subarray(cut));
    reader.end();
    s.seal();
    for (const c of s.chunks) s.drop(c);
    for (let i = 0; i < s.count; i++) assert.equal(rowOf(s, i), rowOf(ref, i), `frame ${i}, first read to ${cut}`);
  }
});

test("budget: with many files, each keeps a chunk in memory, so that a merged view does not read at every row", async () => {
  const budget = new Budget(1);
  const bytes = [1, 2, 3, 4, 5, 6, 7].map((k) => fileOf("candump", madeUp(300, k, false)));
  budget.limit = 1e9;
  const stores: FrameStore[] = [];
  for (const b of bytes) stores.push(await open(b, "candump", budget, 5000, true));
  budget.keepFor(stores.length);
  budget.limit = 0;
  budget.makeRoom(0);
  assert.equal(budget.pages.size, stores.length + 2);
  const before = stores.reduce((n, s) => n + s.loads, 0);
  for (let i = 0; i < 300; i++) for (const s of stores) s.data(i);
  assert.ok(stores.reduce((n, s) => n + s.loads, 0) - before <= 5 * stores.length);
});
