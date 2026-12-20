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
// CTS and EOMA bytes: the assembler reads only the control byte (byte 1) of these.
const cts = (next: number, pgn: number) => [17, 1, next, 0xff, 0xff, pgn & 0xff, (pgn >> 8) & 0xff, pgn >> 16];
const eoma = (size: number, packets: number, pgn: number) =>
  [19, size & 0xff, size >> 8, packets, 0xff, pgn & 0xff, (pgn >> 8) & 0xff, pgn >> 16];

type F = { id: number; b: number[]; ch?: number; flags?: number };
const f = (id: number, b: number[], ch = 1, flags = F_EXT): F => ({ id, b, ch, flags });

function run(frames: F[]): { s: TpSession[]; o: TpOrphan[] } {
  const s: TpSession[] = [];
  const tp = new TpAssembler((x) => s.push(x));
  frames.forEach((fr, i) => {
    // Each frame's bytes at offset 3 of a larger buffer, to check that `off` is used.
    const buf = new Uint8Array(3 + fr.b.length + 2).fill(0xee);
    buf.set(fr.b, 3);
    tp.frame(i, i * 1_000_000, fr.ch ?? 1, fr.id, fr.flags ?? F_EXT, buf, 3, fr.b.length);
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

test("tp: abort from the receiver keeps the frame raw; abort from the sender of a BAM", () => {
  const { s, o } = run([
    f(CM(0x00, 0xf9), rts(20, 3, 0xfeda)),
    f(CM(0xf9, 0x00), cts(1, 0xfeda)),
    f(DT(0x00, 0xf9), [1, 1, 2, 3, 4, 5, 6, 7]),
    f(CM(0xf9, 0x00), [255, 3, 0xff, 0xff, 0xff, 0xda, 0xfe, 0x00]),
    f(CM(0x0b, 0xff), bam(9, 2, 0xfeca)),
    f(CM(0x0b, 0xff), [255, 1, 0xff, 0xff, 0xff, 0xca, 0xfe, 0x00]),
  ]);
  assert.deepEqual(o, []);
  assert.equal(s[0].status, "aborted");
  assert.equal(s[0].data, null);
  assert.deepEqual(s[0].frames, [0, 1, 2, 3]);
  assert.equal(s[0].note, "connection abort from 0xF9, bytes FF 03 FF FF FF DA FE 00");
  assert.equal(s[1].status, "aborted");
  assert.deepEqual(s[1].frames, [4, 5]);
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
  assert.equal(s[0].note, "sent again from packet 2 after a clear to send");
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
  assert.equal(s[0].note, "1 of 3 packets had arrived when a new announce came (frame 2)");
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
    f(CM(0x0b, 0x21), bam(9, 3, 0xfeca)),
    f(DT(0x0b, 0x21), [1, 1, 2, 3, 4, 5, 6, 7]),
    f(DT(0x0b, 0x21), [2, 8, 9, 0, 0, 0, 0, 0]),
    f(DT(0x0b, 0x21), [3, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff]),
  ]);
  assert.equal(s[0].status, "complete");
  assert.equal(s[0].da, 0x21);
  assert.deepEqual(Array.from(s[0].data!), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal(s[0].note,
    "BAM sent to 0x21, not to the global address 0xFF; 3 packets announced; 2 would hold 9 bytes; " +
    "the bytes after the announced size in the last packet are not all 0xFF");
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
