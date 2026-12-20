// Signal decoder: turns a frame's bytes into raw and physical signal values using a DbMessage from a DBC file.
//
// The bit layout, the scaling and the multiplexing rules follow cantools closely, read at commit 0d07870 and checked
// against the released cantools 46.0.0. cantools' copyright and permission notice apply to the parts that follow it:
//   Copyright (c) 2015-2019 Erik Moqvist
//   Licensed under the MIT License; the full licence text, as in cantools' LICENSE file at that commit, is in
//   tools/can-data-analysis/public/licenses/cantools-LICENSE.txt (served with the site at
//   /tools/can-data-analysis/licenses/cantools-LICENSE.txt and linked from the methods page).
// - Bit positions: src/cantools/database/utils.py, start_bit() (line 63) and sawtooth_to_network_bitnum() (line 374).
//   Intel (little-endian, @1): the start bit is the least significant bit, bit k = bit (k mod 8) of byte k div 8.
//   Motorola (big-endian, @0): the start bit is the most significant bit, numbered in the "sawtooth" way (byte 0 holds
//   bits 7..0, byte 1 bits 15..8); its position in network order (byte 0 bit 7 = 0, byte 0 bit 0 = 7, byte 1 bit 7 =
//   8, ...) is 8 * (start div 8) + 7 - (start mod 8), and the signal runs on from there in network order.
// - Frames shorter than the signal: utils.py decode_data() lines 183-196 drop a signal when its first network bit
//   (Intel: the start bit) plus its length passes the end of the bytes received. Here the signal is reported with no
//   value and the note "frame shorter than the signal"; it is never read from missing bytes or taken as 0.
// - Scaling: src/cantools/database/conversion.py, BaseConversion.factory() lines 50-65 and raw_to_scaled() of
//   IdentityConversion (125-130), LinearIntegerConversion (156-161) and LinearConversion (194-199). cantools scales
//   with Python numbers: exact integers when factor and offset are both whole numbers (and the signal is not a float),
//   otherwise 64-bit floats, raw * factor + offset, rounded after each step. This file does the same, so results match
//   to the last bit; a whole-number result above 2^53 cannot be held exactly in a 64-bit float and gets a note.
// - Floats: SIG_VALTYPE_ 1 and 2 make the raw bits an IEEE 754 single or double (dbc_loader.py get_signal_is_float()
//   line 975; utils.py get_format_string_type() line 261).
// - Value tables: conversion.py NamedSignalConversion.raw_to_scaled() lines 243-255 (at 0d07870): a float raw value
//   has a text only when it is a whole number.
// - Multiplexing: src/cantools/database/can/formats/dbc/dbc_loader.py lines 1242-1253 (the message's multiplexor is
//   its single signal marked M; with several, SG_MUL_VAL_ decides) and get_signal_multiplexer_ids() lines 913-940;
//   message.py _create_codec() lines 147-214 and _decode() lines 994-1036 (a multiplexed signal is decoded only when
//   its multiplexor is decoded and has one of the signal's values); get_multiplexer_signal_name() lines 942-955 (any
//   multiplexing marker on the SG_ line, even a plain M, lets SG_MUL_VAL_ tie the signal to its multiplexor; with no
//   marker the signal is in every frame). One deliberate difference: when a signal has SG_MUL_VAL_ ranges, the
//   ranges alone decide (cantools also adds the m<k> value of the SG_ line when the message has a single M).
//
// Speed: each message and signal is turned once into a plan (byte span, shift, mask, scaling kind), kept in a
// WeakMap. Signals whose bytes span at most 6 bytes (48 bits) are read with plain numbers, which are exact to 2^53;
// only longer ones use BigInt.

import type { DbMessage, DbSignal, DecodedSignal } from "./dbtypes.ts";

const NOTE_SHORT = "frame shorter than the signal";
const NOTE_RAW_BIG = "raw value above 2^53: physical value rounded";
const NOTE_PHYS_BIG = "physical value above 2^53: rounded";
const NOTE_PHYS_BIG_MAY = "physical value above 2^53: may be rounded";
const NOTE_NAN = "IEEE value is not a number (NaN): no physical value";
const NOTE_INF = "IEEE value is infinite: no physical value";
const NOTE_OVER = "physical value beyond the 64-bit float range: not shown";
const NOTE_NO_MUX = "marked as multiplexed, but the message has no single multiplexor: decoded in every frame";

const BIG53 = 1n << 53n;
const POW2: number[] = [];
for (let i = 0; i <= 64; i++) POW2.push(2 ** i);

/** Scaling kinds, as cantools' BaseConversion.factory() chooses them. */
const CONV_IDENTITY = 0; // factor 1, offset 0: physical = raw
const CONV_INTEGER = 1; // whole-number factor and offset, integer signal: exact integer arithmetic
const CONV_LINEAR = 2; // anything else: 64-bit floats

const VT_INT = 0;
const VT_F32 = 1;
const VT_F64 = 2;

interface SigPlan {
  sig: DbSignal;
  /** -1 when the signal cannot be read at all (length below 1, negative start bit, float of the wrong length). */
  firstByte: number;
  lastByte: number;
  /** Bytes the frame must hold: lastByte + 1. */
  need: number;
  /** Read bytes most significant first (Motorola) or last byte first (Intel). */
  motorola: boolean;
  /** Right shift after the bytes are joined into one big-endian number. */
  shift: number;
  len: number;
  /** The byte span fits in 48 bits, so plain numbers are exact. */
  small: boolean;
  signed: boolean;
  vt: number;
  conv: number;
  factor: number;
  offset: number;
  factorBig: bigint;
  offsetBig: bigint;
  /** Factor written as a whole number (cantools then multiplies exactly, as a Python int). */
  factorIsInt: boolean;
  shiftBig: bigint;
  maskBig: bigint;
  signBig: bigint;
  modBig: bigint;
  choices: Map<string, string> | null;
  unit: string;
  /** Why the signal can never be decoded, when firstByte is -1. */
  badNote: string;
}

const PY_INT = /^\s*[+-]?\d+\s*$/;

function makePlan(sig: DbSignal): SigPlan {
  const len = sig.length;
  const vt = sig.valueType === "float32" ? VT_F32 : sig.valueType === "float64" ? VT_F64 : VT_INT;
  const p: SigPlan = {
    sig, firstByte: -1, lastByte: -1, need: 0, motorola: sig.byteOrder === "motorola", shift: 0, len,
    small: false, signed: sig.signed, vt, conv: CONV_LINEAR, factor: sig.factor, offset: sig.offset,
    factorBig: 0n, offsetBig: 0n, factorIsInt: false, shiftBig: 0n, maskBig: 0n, signBig: 0n, modBig: 0n,
    choices: null, unit: sig.unit, badNote: "",
  };
  const start = sig.startBit;
  if (!Number.isInteger(len) || len < 1) p.badNote = `signal length ${len} cannot be decoded`;
  else if (!Number.isInteger(start) || start < 0) p.badNote = `start bit ${start} cannot be decoded`;
  else if (vt === VT_F32 && len !== 32) p.badNote = `marked as a 32-bit float but is ${len} bits long: not decoded`;
  else if (vt === VT_F64 && len !== 64) p.badNote = `marked as a 64-bit float but is ${len} bits long: not decoded`;
  if (!p.badNote) {
    // Division, not >> and &, which would cut a start bit of 2^31 or more to 32 bits.
    if (p.motorola) {
      // cantools utils.py start_bit(): the most significant bit's position in network order.
      const msbNet = 8 * Math.floor(start / 8) + 7 - (start % 8);
      const lsbNet = msbNet + len - 1;
      p.firstByte = Math.floor(msbNet / 8);
      p.lastByte = Math.floor(lsbNet / 8);
      p.shift = 7 - (lsbNet % 8);
    } else {
      p.firstByte = Math.floor(start / 8);
      p.lastByte = Math.floor((start + len - 1) / 8);
      p.shift = start % 8;
    }
    p.need = p.lastByte + 1;
    p.small = p.lastByte - p.firstByte + 1 <= 6;
    p.shiftBig = BigInt(p.shift);
    p.maskBig = (1n << BigInt(len)) - 1n;
    p.signBig = 1n << BigInt(len - 1);
    p.modBig = 1n << BigInt(len);
  }
  const f = sig.factor;
  const o = sig.offset;
  if (f === 1 && o === 0) p.conv = CONV_IDENTITY;
  else if (vt === VT_INT && Number.isInteger(f) && Number.isInteger(o)) p.conv = CONV_INTEGER;
  else p.conv = CONV_LINEAR;
  if (Number.isInteger(f)) p.factorBig = BigInt(f);
  if (Number.isInteger(o)) p.offsetBig = BigInt(o);
  p.factorIsInt = Number.isInteger(f) && PY_INT.test(sig.factorText ?? "");
  if (sig.values && sig.values.length) {
    p.choices = new Map();
    for (const [k, v] of sig.values) {
      let key = k.trim();
      try { key = BigInt(key).toString(); } catch { /* keep as written */ }
      p.choices.set(key, v);
    }
  }
  return p;
}

const sigPlans = new WeakMap<DbSignal, SigPlan>();
function planOf(sig: DbSignal): SigPlan {
  let p = sigPlans.get(sig);
  if (!p) { p = makePlan(sig); sigPlans.set(sig, p); }
  return p;
}

/**
 * The unsigned bits of the signal as a number when the byte span is small, else as a bigint. The caller has checked
 * that the frame holds the bytes.
 */
function readBits(p: SigPlan, data: Uint8Array): number | bigint {
  const a = p.firstByte;
  const b = p.lastByte;
  if (p.small) {
    let v = 0;
    if (p.motorola) for (let i = a; i <= b; i++) v = v * 256 + data[i];
    else for (let i = b; i >= a; i--) v = v * 256 + data[i];
    // Exact: v < 2^48, and dividing by a power of two and flooring is exact.
    if (p.shift) v = Math.floor(v / POW2[p.shift]);
    return p.len >= 48 ? v : v % POW2[p.len];
  }
  let v = 0n;
  if (p.motorola) for (let i = a; i <= b; i++) v = (v << 8n) | BigInt(data[i]);
  else for (let i = b; i >= a; i--) v = (v << 8n) | BigInt(data[i]);
  return (v >> p.shiftBig) & p.maskBig;
}

/** Two's complement for a signed signal. */
function toSigned(p: SigPlan, u: number | bigint): number | bigint {
  if (typeof u === "number") return u >= POW2[p.len - 1] ? u - POW2[p.len] : u;
  return u >= p.signBig ? u - p.modBig : u;
}

/**
 * The signal's raw integer bits, sign applied for a signed integer signal (for a float signal: the IEEE bit pattern,
 * unsigned). null when the frame (its first `len` bytes) is too short to hold the signal, or the signal cannot be
 * read at all.
 */
export function extractRaw(sig: DbSignal, data: Uint8Array, len: number): bigint | null {
  const p = planOf(sig);
  if (p.firstByte < 0) return null;
  const have = len < data.length ? len : data.length;
  if (p.need > have) return null;
  const u = readBits(p, data);
  const v = p.vt === VT_INT && p.signed ? toSigned(p, u) : u;
  return typeof v === "bigint" ? v : BigInt(v);
}

const fbuf = new DataView(new ArrayBuffer(8));

/** Shortest decimal of a float, as Python's repr would give it for -0 too. */
function floatText(x: number): string {
  return Object.is(x, -0) ? "-0" : String(x);
}

/**
 * Whether the 64-bit float x, made from the exact whole number e, differs from it. A value beyond the float range is
 * Infinity: not compared here (BigInt(Infinity) throws); the caller then reports it as too large.
 */
function roundedFrom(x: number, e: bigint): boolean {
  return Number.isFinite(x) && BigInt(x) !== e;
}

function decodeOne(p: SigPlan, data: Uint8Array, have: number, out: DecodedSignal[], extraNote: string): void {
  const sig = p.sig;
  if (p.firstByte < 0) {
    out.push({ name: sig.name, raw: "", phys: null, unit: p.unit, note: p.badNote });
    return;
  }
  if (p.need > have) {
    out.push({ name: sig.name, raw: "", phys: null, unit: p.unit, note: extraNote ? `${NOTE_SHORT}; ${extraNote}` : NOTE_SHORT });
    return;
  }
  const u = readBits(p, data);
  let rawText: string;
  let phys: number | null;
  let note = "";
  let key: string;
  if (p.vt === VT_INT) {
    const r = p.signed ? toSigned(p, u) : u;
    rawText = r.toString();
    key = rawText;
    if (typeof r === "number") {
      if (p.conv === CONV_IDENTITY) phys = r;
      else if (p.conv === CONV_INTEGER) {
        const m = r * p.factor;
        const s = m + p.offset;
        if (Number.isSafeInteger(m) && Number.isSafeInteger(s)) phys = s;
        else {
          const e = BigInt(r) * p.factorBig + p.offsetBig;
          phys = Number(e);
          if (roundedFrom(phys, e)) note = NOTE_PHYS_BIG;
        }
      } else {
        // Python: int * float converts the int to a float first (exact here, |r| < 2^53); an int factor multiplies
        // exactly as integers before the float offset is added.
        if (p.factorIsInt) {
          const m = r * p.factor;
          if (Number.isSafeInteger(m)) phys = m + p.offset;
          else {
            const e = BigInt(r) * p.factorBig;
            const mn = Number(e);
            if (roundedFrom(mn, e)) note = NOTE_PHYS_BIG;
            phys = mn + p.offset;
          }
        } else phys = r * p.factor + p.offset;
        // Above 2^53 a 64-bit float holds no fraction and not every whole number.
        if (!note && Math.abs(phys) > 2 ** 53) note = NOTE_PHYS_BIG_MAY;
      }
    } else {
      if (r > BIG53 || r < -BIG53) note = NOTE_RAW_BIG;
      if (p.conv === CONV_IDENTITY) phys = Number(r);
      else if (p.conv === CONV_INTEGER) {
        const e = r * p.factorBig + p.offsetBig;
        phys = Number(e);
        if (!note && roundedFrom(phys, e)) note = NOTE_PHYS_BIG;
      } else {
        if (p.factorIsInt) {
          const m = r * p.factorBig;
          const mn = Number(m);
          if (!note && roundedFrom(mn, m)) note = NOTE_PHYS_BIG;
          phys = mn + p.offset;
        } else phys = Number(r) * p.factor + p.offset;
        if (!note && Math.abs(phys) > 2 ** 53) note = NOTE_PHYS_BIG_MAY;
      }
    }
  } else {
    let x: number;
    if (p.vt === VT_F32) {
      fbuf.setUint32(0, u as number);
      x = fbuf.getFloat32(0);
    } else {
      fbuf.setBigUint64(0, typeof u === "bigint" ? u : BigInt(u));
      x = fbuf.getFloat64(0);
    }
    rawText = floatText(x);
    key = Number.isInteger(x) ? BigInt(x).toString() : "";
    if (x !== x) { phys = null; note = NOTE_NAN; }
    else if (x === Infinity || x === -Infinity) { phys = null; note = NOTE_INF; }
    else phys = p.conv === CONV_IDENTITY ? x : x * p.factor + p.offset;
  }
  if (phys !== null && !Number.isFinite(phys)) { phys = null; note = NOTE_OVER; }
  const d: DecodedSignal = { name: sig.name, raw: rawText, phys, unit: p.unit };
  if (p.choices && key) {
    const t = p.choices.get(key);
    if (t !== undefined) d.text = t;
  }
  if (extraNote) note = note ? `${note}; ${extraNote}` : extraNote;
  if (note) d.note = note;
  out.push(d);
}

// ---- multiplexing --------------------------------------------------------------------------------------------------

interface Cond {
  /**
   * Index of the selector signal in msg.signals. -1: the selector named is not in the message (or is the signal
   * itself), so whether the signal is in a frame is not known: it is listed with no value and a note.
   */
  sel: number;
  /** The selector's name, for notes. */
  name: string;
  /** Flat list of inclusive ranges: lo0, hi0, lo1, hi1, ... */
  ranges: number[];
}

interface MsgPlan {
  sigs: SigPlan[];
  /** Per signal: conditions that must all hold, or null for a signal present in every frame. */
  conds: (Cond[] | null)[];
  /** Per signal: a note added to every value (e.g. a multiplexed signal with no multiplexor). */
  notes: string[];
  muxed: boolean;
  /** Scratch, per call: presence state of each signal (see presence()). */
  state: Int8Array;
  /** Scratch, per call: why a signal's presence is not known (state UNKNOWN). */
  why: string[];
}

const msgPlans = new WeakMap<DbMessage, MsgPlan>();

function makeMsgPlan(msg: DbMessage): MsgPlan {
  const n = msg.signals.length;
  const sigs = msg.signals.map(planOf);
  const conds: (Cond[] | null)[] = new Array(n).fill(null);
  const notes: string[] = new Array(n).fill("");
  const byName = new Map<string, number>();
  msg.signals.forEach((s, i) => { if (!byName.has(s.name)) byName.set(s.name, i); });
  const selectors: number[] = [];
  msg.signals.forEach((s, i) => { if (s.mux.selector) selectors.push(i); });
  let muxed = false;
  msg.signals.forEach((s, i) => {
    // No marker on the SG_ line: present in every frame, even if SG_MUL_VAL_ names it (as cantools).
    if (s.mux.when === null && !s.mux.selector) return;
    if (s.muxRanges && s.muxRanges.length) {
      // SG_MUL_VAL_ ranges decide (also for a multiplexor marked plain "M", as cantools-written files have).
      conds[i] = s.muxRanges.map((r) => {
        const sel = byName.get(r.selector);
        return { sel: sel === undefined || sel === i ? -1 : sel, name: r.selector, ranges: r.ranges.flat() };
      });
      muxed = true;
    } else if (s.mux.when === null) {
      return; // a multiplexor with no value of its own: present in every frame
    } else if (selectors.length === 1 && selectors[0] !== i) {
      conds[i] = [{ sel: selectors[0], name: msg.signals[selectors[0]].name, ranges: [s.mux.when, s.mux.when] }];
      muxed = true;
    } else {
      // cantools decodes such a signal in every frame (no multiplexor to tie it to); say so. This includes an m<k>M
      // signal in a message with several multiplexors and no SG_MUL_VAL_ line for it.
      notes[i] = NOTE_NO_MUX;
    }
  });
  // A signal that lies beyond the message's length in the database is read from the frame's own bytes when the
  // frame has them (the file is inconsistent and lists a problem); its values say so.
  sigs.forEach((p, i) => {
    if (p.firstByte >= 0 && p.need > msg.length) {
      const nb = `beyond the message's length in the database (${msg.length} bytes)`;
      notes[i] = notes[i] ? `${notes[i]}; ${nb}` : nb;
    }
  });
  return { sigs, conds, notes, muxed, state: new Int8Array(n), why: new Array(n).fill("") };
}

function msgPlanOf(msg: DbMessage): MsgPlan {
  let p = msgPlans.get(msg);
  if (!p || p.sigs.length !== msg.signals.length) { p = makeMsgPlan(msg); msgPlans.set(msg, p); }
  return p;
}

// Presence states: 0 not worked out, 1 working (cycle guard), then PRESENT, ABSENT or UNKNOWN.
const PRESENT = 2;
const ABSENT = 3;
const UNKNOWN = 4;

/**
 * Whether signal i is in this frame. Absent when any condition is known to fail (a selector absent, too short to
 * read, or outside the ranges); otherwise unknown when a selector is missing from the message (or its own presence
 * is unknown); otherwise present.
 */
function presence(mp: MsgPlan, i: number, data: Uint8Array, have: number): number {
  const st = mp.state[i];
  if (st >= PRESENT) return st;
  if (st === 1) return ABSENT;
  const cs = mp.conds[i];
  if (!cs) { mp.state[i] = PRESENT; return PRESENT; }
  mp.state[i] = 1;
  let res = PRESENT;
  let why = "";
  for (const c of cs) {
    if (c.sel < 0) {
      if (!why) why = c.name === mp.sigs[i].sig.name ? "named as its own multiplexor: presence not known" : `its multiplexor ${c.name} is not in the database: presence not known`;
      res = UNKNOWN;
      continue;
    }
    const ps = presence(mp, c.sel, data, have);
    if (ps === ABSENT) { res = ABSENT; break; }
    if (ps === UNKNOWN) {
      if (!why) why = `the presence of its multiplexor ${c.name} is not known, so neither is its own`;
      res = UNKNOWN;
      continue;
    }
    const v = selectorValue(mp, c.sel, data, have);
    if (v !== v) { res = ABSENT; break; }
    let inRange = false;
    const r = c.ranges;
    for (let k = 0; k < r.length; k += 2) if (v >= r[k] && v <= r[k + 1]) { inRange = true; break; }
    if (!inRange) { res = ABSENT; break; }
  }
  mp.state[i] = res;
  if (res === UNKNOWN) mp.why[i] = why;
  return res;
}

/** A selector's raw value (whole number, as cantools' int(mux)); NaN when the frame is too short for it. */
function selectorValue(mp: MsgPlan, i: number, data: Uint8Array, have: number): number {
  const p = mp.sigs[i];
  let r = NaN;
  if (p.firstByte >= 0 && p.need <= have) {
    const u = readBits(p, data);
    if (p.vt === VT_INT) r = Number(p.signed ? toSigned(p, u) : u);
    else if (p.vt === VT_F32) { fbuf.setUint32(0, u as number); r = Math.trunc(fbuf.getFloat32(0)); }
    else { fbuf.setBigUint64(0, typeof u === "bigint" ? u : BigInt(u)); r = Math.trunc(fbuf.getFloat64(0)); }
  }
  return r;
}

/**
 * Decode one frame: every signal present under multiplexing, in DBC order. `len` is the frame's length in bytes
 * (only data[0 .. len-1] is used). A signal the frame is too short for is listed with no value (phys null) and the
 * note "frame shorter than the signal". When a multiplexor cannot be read, the signals it selects are left out. A
 * signal whose multiplexor is not in the message (a damaged file) is listed with no value and a note saying so.
 */
export function decodeMessage(msg: DbMessage, data: Uint8Array, len: number): DecodedSignal[] {
  const mp = msgPlanOf(msg);
  const have = len < data.length ? len : data.length;
  const out: DecodedSignal[] = [];
  const n = mp.sigs.length;
  if (!mp.muxed) {
    for (let i = 0; i < n; i++) decodeOne(mp.sigs[i], data, have, out, mp.notes[i]);
    return out;
  }
  mp.state.fill(0);
  for (let i = 0; i < n; i++) {
    const ps = presence(mp, i, data, have);
    if (ps === ABSENT) continue;
    if (ps === UNKNOWN) {
      const note = mp.notes[i] ? `${mp.why[i]}; ${mp.notes[i]}` : mp.why[i];
      out.push({ name: mp.sigs[i].sig.name, raw: "", phys: null, unit: mp.sigs[i].unit, note });
      continue;
    }
    decodeOne(mp.sigs[i], data, have, out, mp.notes[i]);
  }
  return out;
}
