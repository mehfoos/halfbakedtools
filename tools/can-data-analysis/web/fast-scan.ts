// Byte scanning shared by the readers' fast paths. Only the space (0x20) separates fields here: a line with any other
// blank is left to the string code, which knows them all.

/** Value of a hex digit byte, or -1. */
export const HEX = new Int8Array(256).fill(-1);
for (let i = 0; i < 16; i++) {
  const c = i.toString(16);
  HEX[c.charCodeAt(0)] = i;
  HEX[c.toUpperCase().charCodeAt(0)] = i;
}

/** The value of the digits last read by digits(); exact up to 15 of them, which callers check. */
export let num = 0;

/** End of the run of decimal digits at b[i..e). */
export function digits(b: Uint8Array, i: number, e: number): number {
  let v = 0;
  for (; i < e; i++) {
    const d = b[i] - 48;
    if (d < 0 || d > 9) break;
    v = v * 10 + d;
  }
  num = v;
  return i;
}

/** End of the run of spaces at b[i..e). */
export function spaces(b: Uint8Array, i: number, e: number): number {
  while (i < e && b[i] === 32) i++;
  return i;
}

/** End of the run of printable ASCII, not space, at b[i..e). */
export function word(b: Uint8Array, i: number, e: number): number {
  while (i < e && b[i] > 32 && b[i] < 127) i++;
  return i;
}

/** True when the word `w` stands at b[i..], followed by a space or the end of the line. */
export function wordIs(b: Uint8Array, i: number, e: number, w: string): boolean {
  if (i + w.length > e || (i + w.length < e && b[i + w.length] !== 32)) return false;
  for (let k = 0; k < w.length; k++) if (b[i + k] !== w.charCodeAt(k)) return false;
  return true;
}
