import { test } from "node:test";
import assert from "node:assert/strict";
import { LineSplitter } from "./lines.ts";

const run = (pieces: string[]) => {
  const out: [string, number][] = [];
  const s = new LineSplitter((l, n) => out.push([l, n]));
  for (const p of pieces) s.push(Uint8Array.from(p, (c) => c.charCodeAt(0)));
  s.end();
  return out;
};

test("lines: \\n, \\r\\n and \\r endings, split anywhere, last line without an ending", () => {
  const whole = "a\r\nbb\nccc\rd\r\n\r\ne";
  const want = [["a", 1], ["bb", 2], ["ccc", 3], ["d", 4], ["", 5], ["e", 6]];
  assert.deepEqual(run([whole]), want);
  for (let i = 0; i <= whole.length; i++) assert.deepEqual(run([whole.slice(0, i), whole.slice(i)]), want, `split at ${i}`);
  assert.deepEqual(run([...whole]), want);
});

test("lines: bytes above 127 are kept one byte to one character", () => {
  assert.deepEqual(run(["\xb0C\xe9\n"]), [["\xb0C\xe9", 1]]);
});
