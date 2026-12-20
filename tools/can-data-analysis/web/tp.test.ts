import { test } from "node:test";
import assert from "node:assert/strict";
import { TpAssembler } from "./tp.ts";
import type { TpOrphan } from "./tp.ts";
import { decodeDm } from "./dm.ts";
import { F_EXT, F_RTR, F_FD, F_ERR } from "./frames.ts";
import type { TpSession } from "./j1939types.ts";

// Identifiers, priority 7 (0x1C000000): TP.CM = 0x1CEC_DA_SA, TP.DT = 0x1CEB_DA_SA.
const CM = (sa: number, da: number) => 0x1cec0000 | (da << 8) | sa;
const DT = (sa: number, da: number) => 0x1ceb0000 | (da << 8) | sa;
// TP.CM bytes: control, size low, size high, packets, byte 5, PGN low, middle, high.
const bam = (size: number, packets: number, pgn: number) =>
  [32, size & 0xff, size >> 8, packets, 0xff, pgn & 0xff, (pgn >> 8) & 0xff, pgn >> 16];
const rts = (size: number, packets: number, pgn: number) =>
  [16, size & 0xff, size >> 8, packets, 0xff, pgn & 0xff, (pgn >> 8) & 0xff, pgn >> 16];
// CTS bytes: control 17, packets that may be sent, next packet number, 2 x 0xFF, PGN. EOMA: control 19, size, packets.
const cts = (next: number, pgn: number, count = 1) => [17, count, next, 0xff, 0xff, pgn & 0xff, (pgn >> 8) & 0xff, pgn >> 16];
const eoma = (size: number, packets: number, pgn: number) =>
  [19, size & 0xff, size >> 8, packets, 0xff, pgn & 0xff, (pgn >> 8) & 0xff, pgn >> 16];

type F = { id: number; b: number[]; ch?: number; flags?: number };
const f = (id: number, b: number[], ch = 1, flags = F_EXT): F => ({ id, b, ch, flags });

/** Frames 1 ms apart, unless a frame gives its own time `t` (ns). */
function run(frames: (F & { t?: number })[]): { s: TpSession[]; o: TpOrphan[] } {
  const s: TpSession[] = [];
  const tp = new TpAssembler((x) => s.push(x));
  frames.forEach((fr, i) => {
    // Each frame's bytes at offset 3 of a larger buffer, to check that `off` is used.
    const buf = new Uint8Array(3 + fr.b.length + 2).fill(0xee);
    buf.set(fr.b, 3);
    tp.frame(i, fr.t ?? i * 1_000_000, fr.ch ?? 1, fr.id, fr.flags ?? F_EXT, buf, 3, fr.b.length);
  });
  tp.end();
  return { s, o: tp.orphans() };
}
const hex = (d: Uint8Array | null) => (d ? Array.from(d, (x) => x.toString(16).padStart(2, "0")).join(" ") : null);

test("tp: BAM carrying a DM1 with two DTCs (10 bytes in 2 packets; the last 4 bytes 0xFF padding are cut)", () => {
  // 10 bytes = 7 in packet 1 + 3 in packet 2; packet 2's other 4 bytes are 0xFF padding.
  // Payload: lamps 04 FF, DTC 6E 00 03 01 (SPN 110, FMI 3, OC 1), DTC BE 00 64 02 (SPN 196798, FMI 4, OC 2).
  const { s, o } = run([
    f(CM(0x0b, 0xff), bam(10, 2, 0xfeca)),
    f(DT(0x0b, 0xff), [1, 0x04, 0xff, 0x6e, 0x00, 0x03, 0x01, 0xbe]),
    f(DT(0x0b, 0xff), [2, 0x00, 0x64, 0x02, 0xff, 0xff, 0xff, 0xff]),
  ]);
  assert.deepEqual(o, []);
  assert.equal(s.length, 1);
  const x = s[0];
  assert.deepEqual({ ...x, data: hex(x.data) }, {
    ch: 1, sa: 0x0b, da: 0xff, pgn: 0xfeca, kind: "bam", size: 10, packets: 2, start: 0, end: 2_000_000,
    status: "complete", data: "04 ff 6e 00 03 01 be 00 64 02", frames: [0, 1, 2],
  });
  const d = decodeDm(x.data!, x.size);
  assert.deepEqual(d.dtcs.map((k) => [k.spn, k.fmi, k.oc]), [[110, 3, 1], [196798, 4, 2]]);
});

test("tp: RTS/CTS session, with CTS and end-of-message acknowledgement sent by the receiver", () => {
  // 0x00 sends 16 bytes (3 packets: 7 + 7 + 2) of PGN 0xFEDA to 0xF9.
  const { s, o } = run([
    f(CM(0x00, 0xf9), rts(16, 3, 0xfeda)),
    f(CM(0xf9, 0x00), cts(1, 0xfeda)),
    f(DT(0x00, 0xf9), [1, 1, 2, 3, 4, 5, 6, 7]),
    f(DT(0x00, 0xf9), [2, 8, 9, 10, 11, 12, 13, 14]),
    f(DT(0x00, 0xf9), [3, 15, 16, 0xff, 0xff, 0xff, 0xff, 0xff]),
    f(CM(0xf9, 0x00), eoma(16, 3, 0xfeda)),
  ]);
  assert.deepEqual(o, []);
  assert.equal(s.length, 1);
  assert.equal(s[0].status, "complete");
  assert.equal(s[0].kind, "rts");
  assert.equal(s[0].da, 0xf9);
  assert.deepEqual(s[0].frames, [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(Array.from(s[0].data!), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
  assert.equal(s[0].end, 5_000_000);
  assert.equal(s[0].note, undefined);
});

test("tp: three sessions interleaved on different source and destination addresses, and the same pair on two channels", () => {
  const { s, o } = run([
    f(CM(0x0b, 0xff), bam(9, 2, 0xfeca)),            // 0
    f(CM(0x00, 0xf9), rts(8, 2, 0xef00)),            // 1
    f(CM(0x17, 0xff), bam(14, 2, 0xfecb)),           // 2
    f(CM(0x0b, 0xff), bam(9, 2, 0xfeca), 2),         // 3: channel 2, same addresses
    f(DT(0x17, 0xff), [1, 0x31, 0x32, 0x33, 0x34, 0x35, 0x36, 0x37]), // 4
    f(CM(0xf9, 0x00), cts(1, 0xef00)),               // 5
    f(DT(0x0b, 0xff), [1, 0xa1, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7]), // 6
    f(DT(0x0b, 0xff), [1, 0xc1, 0xc2, 0xc3, 0xc4, 0xc5, 0xc6, 0xc7], 2), // 7
    f(DT(0x00, 0xf9), [1, 0xb1, 0xb2, 0xb3, 0xb4, 0xb5, 0xb6, 0xb7]), // 8
    f(DT(0x0b, 0xff), [2, 0xa8, 0xa9, 0xff, 0xff, 0xff, 0xff, 0xff]), // 9: 0x0B ch 1 complete
    f(DT(0x17, 0xff), [2, 0x38, 0x39, 0x3a, 0x3b, 0x3c, 0x3d, 0x3e]), // 10: 0x17 complete
    f(DT(0x00, 0xf9), [2, 0xb8, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff]), // 11
    f(DT(0x0b, 0xff), [2, 0xc8, 0xc9, 0xff, 0xff, 0xff, 0xff, 0xff], 2), // 12: 0x0B ch 2 complete
    f(CM(0xf9, 0x00), eoma(8, 2, 0xef00)),           // 13: RTS complete
  ]);
  assert.deepEqual(o, []);
  assert.deepEqual(s.map((x) => [x.ch, x.sa, x.da, x.pgn, x.status, x.frames.join(",")]), [
    [1, 0x0b, 0xff, 0xfeca, "complete", "0,6,9"],
    [1, 0x17, 0xff, 0xfecb, "complete", "2,4,10"],
    [2, 0x0b, 0xff, 0xfeca, "complete", "3,7,12"],
    [1, 0x00, 0xf9, 0xef00, "complete", "1,5,8,11,13"],
  ]);
  assert.equal(hex(s[0].data), "a1 a2 a3 a4 a5 a6 a7 a8 a9");
  assert.equal(hex(s[2].data), "c1 c2 c3 c4 c5 c6 c7 c8 c9");
  assert.equal(hex(s[3].data), "b1 b2 b3 b4 b5 b6 b7 b8");
});

test("tp: abort from the receiver keeps the frame raw; an abort sent to 0xFF is not used", () => {
  const { s, o } = run([
    f(CM(0x00, 0xf9), rts(20, 3, 0xfeda)),
    f(CM(0xf9, 0x00), cts(1, 0xfeda)),
    f(DT(0x00, 0xf9), [1, 1, 2, 3, 4, 5, 6, 7]),
    f(CM(0xf9, 0x00), [255, 3, 0xff, 0xff, 0xff, 0xda, 0xfe, 0x00]),
    f(CM(0x0b, 0xff), bam(9, 2, 0xfeca)),
    f(CM(0x0b, 0xff), [255, 1, 0xff, 0xff, 0xff, 0xca, 0xfe, 0x00]),  // 5: abort to the global address
  ]);
  assert.deepEqual(o, [{ index: 5, reason: "connection abort (255) from 0x0B sent to the global address 0xFF: not used (the Linux kernel J1939 stack ignores it)" }]);
  assert.equal(s[0].status, "aborted");
  assert.equal(s[0].data, null);
  assert.deepEqual(s[0].frames, [0, 1, 2, 3]);
  assert.equal(s[0].note, "connection abort from 0xF9, reason byte 3, bytes FF 03 FF FF FF DA FE 00");
  assert.equal(s[1].status, "incomplete at end of file");
  assert.deepEqual(s[1].frames, [4]);
});

test("tp: a missing packet makes a BAM out of sequence; no data", () => {
  const { s } = run([
    f(CM(0x0b, 0xff), bam(20, 3, 0xfeca)),
    f(DT(0x0b, 0xff), [1, 1, 2, 3, 4, 5, 6, 7]),
    f(DT(0x0b, 0xff), [3, 15, 16, 17, 18, 19, 20, 0xff]),
  ]);
  assert.equal(s.length, 1);
  assert.equal(s[0].status, "out of sequence");
  assert.equal(s[0].data, null);
  assert.equal(s[0].note, "packet 3 came when packet 2 was expected");
  assert.deepEqual(s[0].frames, [0, 1, 2]);
});

test("tp: a repeated packet makes a BAM out of sequence (later frames still belong to it)", () => {
  const { s, o } = run([
    f(CM(0x0b, 0xff), bam(14, 2, 0xfeca)),
    f(DT(0x0b, 0xff), [1, 1, 2, 3, 4, 5, 6, 7]),
    f(DT(0x0b, 0xff), [1, 1, 2, 3, 4, 5, 6, 7]),
    f(DT(0x0b, 0xff), [2, 8, 9, 10, 11, 12, 13, 14]),
  ]);
  assert.deepEqual(o, []);
  assert.equal(s[0].status, "out of sequence");
  assert.deepEqual(s[0].frames, [0, 1, 2, 3]);
  assert.equal(s[0].note, "packet 1 came when packet 2 was expected");
});

test("tp: RTS/CTS retransmission after a CTS replaces the earlier copies", () => {
  const { s } = run([
    f(CM(0x00, 0xf9), rts(21, 3, 0xfeda)),
    f(CM(0xf9, 0x00), cts(1, 0xfeda)),
    f(DT(0x00, 0xf9), [1, 1, 1, 1, 1, 1, 1, 1]),
    f(DT(0x00, 0xf9), [2, 0, 0, 0, 0, 0, 0, 0]),    // to be sent again
    f(DT(0x00, 0xf9), [3, 3, 3, 3, 3, 3, 3, 3]),
    f(CM(0xf9, 0x00), cts(2, 0xfeda)),
    f(DT(0x00, 0xf9), [2, 2, 2, 2, 2, 2, 2, 2]),
    f(DT(0x00, 0xf9), [3, 4, 4, 4, 4, 4, 4, 4]),
    f(CM(0xf9, 0x00), eoma(21, 3, 0xfeda)),
  ]);
  assert.equal(s[0].status, "complete");
  assert.equal(hex(s[0].data), "01 01 01 01 01 01 01 02 02 02 02 02 02 02 04 04 04 04 04 04 04");
  assert.equal(s[0].note, "sent again from packet 2 after a clear to send; packet 2 was sent again with different bytes; " +
    "the later copy is used; packet 3 was sent again with different bytes; the later copy is used");
  assert.equal(s[0].frames.length, 9);
});

test("tp: RTS/CTS: a CTS asking for one old packet, then the next new one", () => {
  // Packets 1-3 of 4, a CTS, packet 2 again, a CTS, packet 4: every packet arrived, so complete.
  const { s } = run([
    f(CM(0x00, 0xf9), rts(28, 4, 0xfeda)),
    f(CM(0xf9, 0x00), cts(1, 0xfeda)),
    f(DT(0x00, 0xf9), [1, 1, 1, 1, 1, 1, 1, 1]),
    f(DT(0x00, 0xf9), [2, 0, 0, 0, 0, 0, 0, 0]),
    f(DT(0x00, 0xf9), [3, 3, 3, 3, 3, 3, 3, 3]),
    f(CM(0xf9, 0x00), cts(2, 0xfeda)),
    f(DT(0x00, 0xf9), [2, 2, 2, 2, 2, 2, 2, 2]),
    f(CM(0xf9, 0x00), cts(4, 0xfeda)),
    f(DT(0x00, 0xf9), [4, 4, 4, 4, 4, 4, 4, 4]),
    f(CM(0xf9, 0x00), eoma(28, 4, 0xfeda)),
  ]);
  assert.equal(s[0].status, "complete");
  assert.equal(hex(s[0].data), "01 01 01 01 01 01 01 02 02 02 02 02 02 02 03 03 03 03 03 03 03 04 04 04 04 04 04 04");
});

test("tp: RTS/CTS: a repeat without a CTS, a gap, and an early acknowledgement are out of sequence", () => {
  const repeat = run([
    f(CM(0x00, 0xf9), rts(14, 2, 0xfeda)),
    f(CM(0xf9, 0x00), cts(1, 0xfeda)),
    f(DT(0x00, 0xf9), [1, 1, 1, 1, 1, 1, 1, 1]),
    f(DT(0x00, 0xf9), [1, 1, 1, 1, 1, 1, 1, 1]),
    f(DT(0x00, 0xf9), [2, 2, 2, 2, 2, 2, 2, 2]),
    f(CM(0xf9, 0x00), eoma(14, 2, 0xfeda)),
  ]).s[0];
  assert.equal(repeat.status, "out of sequence");
  assert.equal(repeat.note, "packet 1 came when packet 2 was expected");
  assert.equal(repeat.frames.length, 6);
  // A gap is not recovered even if a CTS follows (conservative: the tool does not read the CTS bytes).
  const gap = run([
    f(CM(0x00, 0xf9), rts(21, 3, 0xfeda)),
    f(CM(0xf9, 0x00), cts(1, 0xfeda)),
    f(DT(0x00, 0xf9), [1, 1, 1, 1, 1, 1, 1, 1]),
    f(DT(0x00, 0xf9), [3, 3, 3, 3, 3, 3, 3, 3]),
    f(CM(0xf9, 0x00), cts(2, 0xfeda)),
    f(DT(0x00, 0xf9), [2, 2, 2, 2, 2, 2, 2, 2]),
    f(DT(0x00, 0xf9), [3, 3, 3, 3, 3, 3, 3, 3]),
    f(CM(0xf9, 0x00), eoma(21, 3, 0xfeda)),
  ]).s[0];
  assert.equal(gap.status, "out of sequence");
  assert.equal(gap.note, "packet 3 came when packet 2 was expected");
  const early = run([
    f(CM(0x00, 0xf9), rts(14, 2, 0xfeda)),
    f(CM(0xf9, 0x00), cts(1, 0xfeda)),
    f(DT(0x00, 0xf9), [1, 1, 1, 1, 1, 1, 1, 1]),
    f(CM(0xf9, 0x00), eoma(14, 2, 0xfeda)),
  ]).s[0];
  assert.equal(early.status, "out of sequence");
  assert.equal(early.note, "end-of-message acknowledgement came when packet 2 of 2 was expected");
});

test("tp: packet numbers 0 and above the count are out of sequence", () => {
  for (const n of [0, 3, 255]) {
    const { s } = run([
      f(CM(0x0b, 0xff), bam(14, 2, 0xfeca)),
      f(DT(0x0b, 0xff), [n, 1, 1, 1, 1, 1, 1, 1]),
    ]);
    assert.equal(s[0].status, "out of sequence");
    assert.equal(s[0].note, `packet number ${n} is outside 1 to 2; the file ended before the session closed`);
  }
});

test("tp: a new announce replaces an open session", () => {
  const { s } = run([
    f(CM(0x0b, 0xff), bam(20, 3, 0xfeca)),
    f(DT(0x0b, 0xff), [1, 1, 1, 1, 1, 1, 1, 1]),
    f(CM(0x0b, 0xff), bam(9, 2, 0xfecb)),
    f(DT(0x0b, 0xff), [1, 1, 2, 3, 4, 5, 6, 7]),
    f(DT(0x0b, 0xff), [2, 8, 9, 0xff, 0xff, 0xff, 0xff, 0xff]),
  ]);
  assert.equal(s.length, 2);
  assert.equal(s[0].status, "replaced by a new announce");
  assert.equal(s[0].note, "1 of 3 packets had arrived when a new announce came (frame 3)");
  assert.deepEqual(s[0].frames, [0, 1]);
  assert.equal(s[0].end, 1_000_000);
  assert.equal(s[1].status, "complete");
  assert.equal(s[1].pgn, 0xfecb);
  assert.deepEqual(Array.from(s[1].data!), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
});

test("tp: sessions still open at the end of the file", () => {
  const { s } = run([
    f(CM(0x0b, 0xff), bam(20, 3, 0xfeca)),
    f(DT(0x0b, 0xff), [1, 1, 1, 1, 1, 1, 1, 1]),
    f(CM(0x00, 0xf9), rts(14, 2, 0xfeda)),
    f(CM(0xf9, 0x00), cts(1, 0xfeda)),
    f(DT(0x00, 0xf9), [1, 1, 1, 1, 1, 1, 1, 1]),
    f(DT(0x00, 0xf9), [2, 2, 2, 2, 2, 2, 2, 2]),
  ]);
  assert.deepEqual(s.map((x) => [x.sa, x.status, x.data, x.note]), [
    [0x0b, "incomplete at end of file", null, "1 of 3 packets arrived"],
    [0x00, "incomplete at end of file", null, "all 2 packets arrived but no end-of-message acknowledgement was seen"],
  ]);
});

test("tp: frames that belong to no session are listed with a reason", () => {
  const { s, o } = run([
    f(DT(0x0b, 0xff), [1, 1, 1, 1, 1, 1, 1, 1]),                       // 0: no session
    f(CM(0xf9, 0x00), cts(1, 0xfeda)),                                  // 1: CTS, no session
    f(CM(0x0b, 0xff), bam(9, 2, 0xfeca)),                               // 2
    f(DT(0x0b, 0xff), [1, 1, 1, 1, 1, 1, 1, 1]),                       // 3
    f(DT(0x0b, 0xff), [2, 1, 1, 0xff, 0xff, 0xff, 0xff, 0xff]),        // 4: complete
    f(DT(0x0b, 0xff), [2, 1, 1, 0xff, 0xff, 0xff, 0xff, 0xff]),        // 5: after the session ended
    f(CM(0x22, 0x33), [255, 1, 0xff, 0xff, 0xff, 0, 0xef, 0]),         // 6: abort, no session
    f(CM(0x22, 0x33), [21, 0, 0, 0, 0, 0, 0, 0]),                      // 7: unknown control byte
    f(CM(0x22, 0xff), bam(20, 2, 0xfeca)),                              // 8: 20 bytes cannot fit 2 packets
    f(CM(0x22, 0xff), [32, 9, 0, 2, 0xff, 0xca, 0xfe]),                 // 9: 7 bytes
    f(CM(0x33, 0x22), eoma(9, 2, 0xef00)),                              // 10: EOMA, no session
    f(CM(0x0b, 0xff), [17, 1, 1, 0xff, 0xff, 0xca, 0xfe, 0]),          // 11: CTS from 0x0B to 0xFF: no RTS from 0xFF to 0x0B
  ]);
  assert.equal(s.length, 1);
  assert.deepEqual(o, [
    { index: 0, reason: "TP.DT packet 1 with no open session from 0x0B to 0xFF" },
    { index: 1, reason: "clear to send (17) with no open session from 0x00 to 0xF9" },
    { index: 5, reason: "TP.DT packet 2 with no open session from 0x0B to 0xFF (the last one ended: complete)" },
    { index: 6, reason: "connection abort (255) from 0x22 to 0x33 with no open session between them" },
    { index: 7, reason: "TP.CM control byte 21 is not handled" },
    { index: 8, reason: "BAM announcing 20 bytes in 2 packets of 7 bytes, which cannot hold them" },
    { index: 9, reason: "TP.CM with 7 data bytes, not 8" },
    { index: 10, reason: "end-of-message acknowledgement (19) with no open session from 0x22 to 0x33" },
    { index: 11, reason: "clear to send (17) with no open session from 0xFF to 0x0B" },
  ]);
});

test("tp: frames that are not classic 29-bit TP data frames are ignored, not listed", () => {
  const { s, o } = run([
    f(0x6ec, [32, 9, 0, 2, 0xff, 0xca, 0xfe, 0], 1, 0),                    // 11-bit
    f(CM(0x0b, 0xff), bam(9, 2, 0xfeca), 1, F_EXT | F_RTR),                // remote
    f(CM(0x0b, 0xff), bam(9, 2, 0xfeca), 1, F_EXT | F_ERR),                // error
    f(CM(0x0b, 0xff), bam(9, 2, 0xfeca), 1, F_EXT | F_FD),                 // CAN FD (J1939-22: out of scope)
    f(0x1dec_ff0b, bam(9, 2, 0xfeca)),                                       // DP = 1: PGN 0x1EC00, not TP.CM
    f(0x1ec8_ff0b, [20, 9, 0, 0, 0, 0xca, 0xfe, 0]),                        // ETP.CM (0xC800): left to the trace
    f(0x1cc7_ff0b, [1, 1, 1, 1, 1, 1, 1, 1]),                               // ETP.DT (0xC700)
    f(0x18fe_ca0b, [0, 0xff, 0, 0, 0, 0, 0xff, 0xff]),                      // an ordinary DM1
  ]);
  assert.deepEqual(s, []);
  assert.deepEqual(o, []);
});

test("tp: notes on odd announcements and on padding that is not 0xFF", () => {
  const { s } = run([
    f(CM(0x0b, 0xff), bam(9, 3, 0xfeca)),
    f(DT(0x0b, 0xff), [1, 1, 2, 3, 4, 5, 6, 7]),
    f(DT(0x0b, 0xff), [2, 8, 9, 0, 0, 0, 0, 0]),
    f(DT(0x0b, 0xff), [3, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff]),
    f(CM(0x0c, 0xff), bam(5, 1, 0xfeca)),            // fewer than 9 bytes
    f(DT(0x0c, 0xff), [1, 1, 2, 3, 4, 5, 0xff, 0xff]),
  ]);
  assert.equal(s[0].status, "complete");
  assert.deepEqual(Array.from(s[0].data!), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal(s[0].note,
    "3 packets announced; 2 would hold 9 bytes; the bytes after the announced size in the last packet are not all 0xFF");
  assert.equal(s[1].status, "complete");
  assert.equal(s[1].note, "only 5 bytes announced: the Linux kernel J1939 stack refuses announces of fewer than 9 bytes (it sends 8 or fewer in one frame)");
});

test("tp: the largest message, 1785 bytes in 255 packets", () => {
  const frames: F[] = [f(CM(0x0b, 0xff), bam(1785, 255, 0xfeca))];
  for (let p = 1; p <= 255; p++) {
    const b = [p];
    for (let k = 0; k < 7; k++) b.push(((p - 1) * 7 + k) & 0xff);
    frames.push(f(DT(0x0b, 0xff), b));
  }
  const { s } = run(frames);
  assert.equal(s[0].status, "complete");
  assert.equal(s[0].data!.length, 1785);
  for (let k = 0; k < 1785; k++) assert.equal(s[0].data![k], k & 0xff);
  assert.equal(s[0].frames.length, 256);
});

// ---- Checks added after the independent check of 20 Dec 2026 (findings F1-F5).

const MS = 1_000_000;

test("tp (F1): the time rule closes a BAM after 750 ms and an RTS/CTS session after 1250 ms without a frame", () => {
  // BAM: announce, packet 1, then packet 2 one hour later: timed out; packet 2 belongs to no session.
  const b = run([
    f(CM(0x0b, 0xff), bam(14, 2, 0xfeca)),
    f(DT(0x0b, 0xff), [1, 1, 2, 3, 4, 5, 6, 7]),
    { ...f(DT(0x0b, 0xff), [2, 8, 9, 10, 11, 12, 13, 14]), t: 3600_001 * MS },
  ]);
  assert.equal(b.s.length, 1);
  assert.equal(b.s[0].status, "timed out");
  assert.equal(b.s[0].data, null);
  assert.deepEqual(b.s[0].frames, [0, 1]);
  assert.equal(b.s[0].note, "3600.000 s passed after its last frame before the next frame between these addresses (frame 3); " +
    "this tool closes a BAM session after 750 ms without a frame (the Linux kernel J1939 stack's receive timer, used as the rule)");
  assert.deepEqual(b.o, [{ index: 2, reason: "TP.DT packet 2 with no open session from 0x0B to 0xFF (the last one ended: timed out)" }]);
  // Exactly at the limit is still in time; 1 ns more is not.
  const edge = (gapMs: number, extra: number) => run([
    f(CM(0x0b, 0xff), bam(14, 2, 0xfeca)),
    { ...f(DT(0x0b, 0xff), [1, 1, 2, 3, 4, 5, 6, 7]), t: 1 * MS },
    { ...f(DT(0x0b, 0xff), [2, 8, 9, 10, 11, 12, 13, 14]), t: (1 + gapMs) * MS + extra },
  ]).s[0].status;
  assert.equal(edge(750, 0), "complete");
  assert.equal(edge(750, 1), "timed out");
  // RTS/CTS: 1250 ms is in time, more is not (scenario of the check: a CTS and packets 10 minutes later).
  const rtsRun = (gapNs: number) => run([
    f(CM(0x0a, 0x0b), rts(14, 2, 0xd300)),
    f(CM(0x0b, 0x0a), cts(1, 0xd300, 2)),
    f(DT(0x0a, 0x0b), [1, 1, 2, 3, 4, 5, 6, 7]),
    { ...f(CM(0x0b, 0x0a), cts(1, 0xd300, 2)), t: 2 * MS + gapNs },
    { ...f(DT(0x0a, 0x0b), [1, 1, 2, 3, 4, 5, 6, 7]), t: 3 * MS + gapNs },
    { ...f(DT(0x0a, 0x0b), [2, 8, 9, 10, 11, 12, 13, 14]), t: 4 * MS + gapNs },
    { ...f(CM(0x0b, 0x0a), eoma(14, 2, 0xd300)), t: 5 * MS + gapNs },
  ]);
  assert.equal(rtsRun(1250 * MS).s[0].status, "complete");
  const late = rtsRun(600_000 * MS);
  assert.equal(late.s[0].status, "timed out");
  assert.match(late.s[0].note!, /^600\.000 s passed .* \(frame 4\); this tool closes an RTS\/CTS session after 1250 ms/);
  assert.equal(late.o.length, 4);
});

test("tp (F1): a session left open well before the end of the file is timed out, not incomplete at end of file", () => {
  const s: TpSession[] = [];
  const tp = new TpAssembler((x) => s.push(x));
  const b = new Uint8Array(bam(14, 2, 0xfeca));
  tp.frame(0, 0, 1, CM(0x0b, 0xff), F_EXT, b, 0, 8);
  tp.frame(1, 1 * MS, 1, CM(0x0c, 0xff), F_EXT, b, 0, 8);
  tp.frame(2, 700 * MS, 1, 0x123, 0, new Uint8Array(8), 0, 8); // an 11-bit frame: only its time counts
  tp.end();
  assert.deepEqual(s.map((x) => [x.sa, x.status]), [[0x0b, "incomplete at end of file"], [0x0c, "incomplete at end of file"]]);
  const s2: TpSession[] = [];
  const tp2 = new TpAssembler((x) => s2.push(x));
  tp2.frame(0, 0, 1, CM(0x0b, 0xff), F_EXT, b, 0, 8);
  tp2.frame(1, 2000 * MS, 1, 0x123, 0, new Uint8Array(8), 0, 8);
  tp2.end();
  assert.equal(s2[0].status, "timed out");
  assert.equal(s2[0].note, "no frame of this session in the last 2.000 s of the file; this tool closes a BAM session after 750 ms without one (the Linux kernel J1939 stack's receive timer, used as the rule)");
});

test("tp (F1): a CTS or end-of-message acknowledgement naming another PGN is not used for the session", () => {
  // The check's scenario without the long gap: the second message's RTS is missing from the log.
  const { s, o } = run([
    f(CM(0x0a, 0x0b), rts(14, 2, 0xd300)),
    f(CM(0x0b, 0x0a), cts(1, 0xd300, 2)),
    f(DT(0x0a, 0x0b), [1, 1, 2, 3, 4, 5, 6, 7]),
    f(CM(0x0b, 0x0a), cts(1, 0xfee3, 2)),                               // 3
    f(DT(0x0a, 0x0b), [1, 0xa1, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7]),
    f(DT(0x0a, 0x0b), [2, 0xa8, 0xa9, 0xaa, 0xab, 0xac, 0xad, 0xae]),
    f(CM(0x0b, 0x0a), eoma(14, 2, 0xfee3)),                              // 6
  ]);
  assert.equal(s.length, 1);
  assert.equal(s[0].pgn, 0xd300);
  assert.equal(s[0].status, "out of sequence");
  assert.equal(s[0].data, null);
  assert.equal(s[0].note, "packet 1 came when packet 2 was expected; a clear to send naming PGN 0xFEE3 (frame 4) was not used; " +
    "an end-of-message acknowledgement naming PGN 0xFEE3 (frame 7) was not used; the file ended before the session closed");
  assert.deepEqual(o, [
    { index: 3, reason: "clear to send (17) from 0x0B to 0x0A names PGN 0xFEE3, but the open session between them carries PGN 0xD300: not used" },
    { index: 6, reason: "end-of-message acknowledgement (19) from 0x0B to 0x0A names PGN 0xFEE3, but the open session between them carries PGN 0xD300: not used" },
  ]);
  // For a PDU1 PGN the low byte is not compared (as the Linux stack does).
  const pdu1 = run([
    f(CM(0x0a, 0x0b), rts(9, 2, 0xef00)),
    f(CM(0x0b, 0x0a), cts(1, 0xef0b, 2)),
    f(DT(0x0a, 0x0b), [1, 1, 2, 3, 4, 5, 6, 7]),
    f(DT(0x0a, 0x0b), [2, 8, 9, 0xff, 0xff, 0xff, 0xff, 0xff]),
    f(CM(0x0b, 0x0a), eoma(9, 2, 0xef0b)),
  ]);
  assert.equal(pdu1.s[0].status, "complete");
  assert.deepEqual(pdu1.o, []);
});

test("tp (F2): an abort closes the session whose PGN it names, in either direction", () => {
  // Sessions open both ways between 0x0A and 0x0B; the abort from 0x0B names 0x0A's PGN (0xD300), not its own.
  const base = [
    f(CM(0x0a, 0x0b), rts(14, 2, 0xd300)),                // 0: 0x0A -> 0x0B
    f(CM(0x0b, 0x0a), rts(14, 2, 0xd400)),                // 1: 0x0B -> 0x0A
    f(CM(0x0a, 0x0b), cts(1, 0xd400, 2)),                 // 2: CTS for 0x0B's session
  ];
  const a = run([...base,
    f(CM(0x0b, 0x0a), [255, 2, 0xff, 0xff, 0xff, 0x00, 0xd3, 0x00]), // 3: abort from 0x0B naming 0xD300
    f(DT(0x0b, 0x0a), [1, 1, 2, 3, 4, 5, 6, 7]),
    f(DT(0x0b, 0x0a), [2, 8, 9, 10, 11, 12, 13, 14]),
    f(CM(0x0a, 0x0b), eoma(14, 2, 0xd400)),
  ]);
  assert.deepEqual(a.o, []);
  assert.deepEqual(a.s.map((x) => [x.sa, x.pgn, x.status, x.frames.join(",")]), [
    [0x0a, 0xd300, "aborted", "0,3"],
    [0x0b, 0xd400, "complete", "1,2,4,5,6"],
  ]);
  // An abort naming neither, or a PGN both sessions carry, closes none.
  const none = run([...base, f(CM(0x0b, 0x0a), [255, 2, 0xff, 0xff, 0xff, 0x00, 0xd5, 0x00])]);
  assert.deepEqual(none.o, [{ index: 3, reason: "connection abort (255) from 0x0B to 0x0A names PGN 0xD500; no open session between them carries it: not used" }]);
  assert.deepEqual(none.s.map((x) => x.status), ["incomplete at end of file", "incomplete at end of file"]);
  const both = run([
    f(CM(0x0a, 0x0b), rts(14, 2, 0xd300)),
    f(CM(0x0b, 0x0a), rts(14, 2, 0xd300)),
    f(CM(0x0b, 0x0a), [255, 2, 0xff, 0xff, 0xff, 0x00, 0xd3, 0x00]),
  ]);
  assert.deepEqual(both.o, [{ index: 2, reason: "connection abort (255) from 0x0B to 0x0A names PGN 0xD300; both open sessions between them carry it, so it cannot tell which session: not used" }]);
});

test("tp (F3): a BAM not sent to 0xFF and an RTS sent to 0xFF open and replace nothing", () => {
  const { s, o } = run([
    f(CM(0x0a, 0x0b), rts(14, 2, 0xd300)),                 // 0
    f(CM(0x0a, 0x0b), bam(9, 2, 0xfeca)),                  // 1: BAM to 0x0B
    f(CM(0x0a, 0xff), bam(9, 2, 0xfeca)),                  // 2
    f(CM(0x0a, 0xff), rts(14, 2, 0xd300)),                 // 3: RTS to 0xFF
    f(DT(0x0a, 0xff), [1, 1, 2, 3, 4, 5, 6, 7]),
    f(DT(0x0a, 0xff), [2, 8, 9, 0xff, 0xff, 0xff, 0xff, 0xff]),
    f(CM(0x0b, 0x0a), cts(1, 0xd300, 2)),
    f(DT(0x0a, 0x0b), [1, 1, 2, 3, 4, 5, 6, 7]),
    f(DT(0x0a, 0x0b), [2, 8, 9, 10, 11, 12, 13, 14]),
    f(CM(0x0b, 0x0a), eoma(14, 2, 0xd300)),
  ]);
  assert.deepEqual(o, [
    { index: 1, reason: "BAM sent to 0x0B, not to the global address 0xFF: not used (the Linux kernel J1939 stack ignores it)" },
    { index: 3, reason: "RTS sent to the global address 0xFF: not used (an RTS needs one destination; the Linux kernel J1939 stack ignores it)" },
  ]);
  assert.deepEqual(s.map((x) => [x.kind, x.status, x.note]), [["bam", "complete", undefined], ["rts", "complete", undefined]]);
});

test("tp (F5): notes on a resend from another packet than the CTS asked for, a packet after a hold, and an acknowledgement with other numbers", () => {
  const { s, o } = run([
    f(CM(0x00, 0xf9), rts(21, 3, 0xfeda)),
    f(CM(0xf9, 0x00), cts(1, 0xfeda, 3)),
    f(DT(0x00, 0xf9), [1, 1, 1, 1, 1, 1, 1, 1]),
    f(DT(0x00, 0xf9), [2, 2, 2, 2, 2, 2, 2, 2]),
    f(CM(0xf9, 0x00), cts(1, 0xfeda, 0)),               // hold
    f(DT(0x00, 0xf9), [3, 3, 3, 3, 3, 3, 3, 3]),        // after a hold
    f(CM(0xf9, 0x00), cts(1, 0xfeda, 2)),               // asks for 1 again
    f(DT(0x00, 0xf9), [2, 2, 2, 2, 2, 2, 2, 2]),        // sends 2 (same bytes)
    f(CM(0xf9, 0x00), eoma(20, 3, 0xfeda)),             // 8: size 20, not 21: not used
    f(CM(0xf9, 0x00), eoma(21, 3, 0xfeda)),             // 9
  ]);
  assert.equal(s[0].status, "complete");
  assert.deepEqual(s[0].frames, [0, 1, 2, 3, 4, 5, 6, 7, 9]);
  assert.equal(s[0].note, "packet 3 came after a clear to send that asked for no packets (a hold); the clear to send asked for packet 1; packet 2 came; " +
    "sent again from packet 2 after a clear to send; an end-of-message acknowledgement for 20 bytes in 3 packets (frame 9) was not used");
  assert.deepEqual(o, [{ index: 8, reason: "end-of-message acknowledgement (19) from 0xF9 to 0x00 gives 20 bytes in 3 packets, but the open session between them announced 21 bytes in 3: not used" }]);
});
