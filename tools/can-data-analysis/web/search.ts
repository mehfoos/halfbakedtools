// The trace's search: what a query matches, in which places ("scopes"), with match case and whole word. Pure: the
// worker runs it over the rows of the current view (worker.ts, runSearch), and the page uses it to check a query
// before sending it.
//
// Rules (also on the methods page):
//  - Identifiers, J1939 PGN and addresses, and data bytes are hexadecimal and matched in any case.
//  - An identifier or PGN matches when the query's hex digits appear in it as the trace shows it (11-bit: 3 digits,
//    29-bit: 8); with whole word, when the query's value equals it (leading zeros do not matter). A leading 0x is
//    ignored.
//  - Data bytes: spaces in the query are ignored, so "DE AD" and "dead" are the same; the match starts at the start
//    of a byte and may run across bytes. An odd number of digits matches the first digit of the last byte. With whole
//    word, the match must also end at the end of a byte. A remote frame has no data to match.
//  - Names, value-table text, J1939 words and event text: the query is found anywhere in the text, in any case unless
//    "Match case" is ticked. With whole word, the characters just before and after the match must not be a letter,
//    a digit or "_".
//  - Physical values: the value as the trace shows it (15 significant digits, NA when missing). With whole word, the
//    whole value must equal the query, so 12 does not find 12.5.

export type Scope = "id" | "data" | "msg" | "sig" | "val" | "j1939" | "text";
export const SCOPES: Scope[] = ["id", "data", "msg", "sig", "val", "j1939", "text"];

/** Words for each scope (tick box labels and the status line). */
export const SCOPE_WORD: Record<Scope, string> = {
  id: "identifiers",
  data: "data bytes",
  msg: "message names",
  sig: "signal names",
  val: "signal values",
  j1939: "J1939 fields",
  text: "event and error text",
};

/** Signal values are off by default: every frame with a message has to be decoded, and numbers match often. */
export const DEFAULT_SCOPES: Record<Scope, boolean> = { id: true, data: true, msg: true, sig: true, val: false, j1939: true, text: true };

export interface SearchSpec {
  query: string;
  scopes: Record<Scope, boolean>;
  matchCase: boolean;
  wholeWord: boolean;
}

export interface CompiledSearch {
  /** Scopes that can match this query (identifier, data and J1939 numbers need hex digits). */
  scopes: Record<Scope, boolean>;
  /** The query is hexadecimal (after spaces and a leading 0x are taken out). */
  isHex: boolean;
  /** Names, value-table text, J1939 words, event text. */
  text(s: string): boolean;
  /** A physical value as shown (fmtPhys). */
  value(s: string): boolean;
  /** A hexadecimal number as shown (identifier, PGN, address). */
  hex(shown: string): boolean;
  /** Data bytes. */
  bytes(data: ArrayLike<number>, len?: number): boolean;
  /** Some scope needs the frame's signals decoded. */
  needDecode: boolean;
}

const WORD_CHAR = /[\p{L}\p{N}_]/u;

/** Hex digits of the query for identifiers and numbers: spaces and one leading 0x taken out; null when not hex. */
export function hexDigits(query: string): string | null {
  let q = query.replace(/\s+/g, "");
  if (/^0x/i.test(q)) q = q.slice(2);
  return /^[0-9a-f]+$/i.test(q) ? q.toUpperCase() : null;
}

/** Nibbles of the query for data bytes: spaces taken out; null when not hex. "DE AD" and "dead" give the same. */
export function dataNibbles(query: string): number[] | null {
  const q = query.replace(/\s+/g, "");
  if (!q || !/^[0-9a-f]+$/i.test(q)) return null;
  return [...q].map((c) => parseInt(c, 16));
}

/**
 * Whether the nibbles appear in the bytes, starting at the start of a byte (and, with `whole`, ending at the end of
 * one).
 */
export function bytesMatch(nib: number[], data: ArrayLike<number>, len: number, whole: boolean): boolean {
  const n = nib.length;
  if (!n || (whole && n % 2)) return false;
  const need = (n + 1) >> 1;
  for (let b = 0; b + need <= len; b++) {
    let k = 0;
    for (; k < n; k++) {
      const byte = data[b + (k >> 1)];
      if ((k & 1 ? byte & 15 : byte >> 4) !== nib[k]) break;
    }
    if (k === n) return true;
  }
  return false;
}

/** Finds the query in s with whole-word boundaries: no letter, digit or _ just before or after. */
function wholeIn(s: string, q: string): boolean {
  if (!q) return false;
  for (let at = s.indexOf(q); at >= 0; at = s.indexOf(q, at + 1)) {
    const before = at > 0 ? s[at - 1] : "";
    const after = at + q.length < s.length ? s[at + q.length] : "";
    if ((!before || !WORD_CHAR.test(before)) && (!after || !WORD_CHAR.test(after))) return true;
  }
  return false;
}

/** Checks a search and builds its tests, or says in words why it cannot run. */
export function compileSearch(spec: SearchSpec): CompiledSearch | string {
  const query = spec.query.trim();
  if (!query) return "Type what to find.";
  const asked = SCOPES.filter((s) => spec.scopes[s]);
  if (!asked.length) return "Tick at least one place to search in.";
  const hx = hexDigits(query);
  const nib = dataNibbles(query);
  const scopes = { ...spec.scopes };
  if (!hx) scopes.id = false;
  if (!nib) scopes.data = false;
  if (!SCOPES.some((s) => scopes[s])) {
    return `"${query}" is not hexadecimal, so it cannot match ${asked.map((s) => SCOPE_WORD[s]).join(" or ")}. Tick another place to search in.`;
  }
  const fold = (s: string) => (spec.matchCase ? s : s.toLowerCase());
  const q = fold(query);
  const text = spec.wholeWord ? (s: string) => wholeIn(fold(s), q) : (s: string) => fold(s).includes(q);
  const value = spec.wholeWord ? (s: string) => fold(s) === q : (s: string) => fold(s).includes(q);
  const hexVal = hx && hx.length <= 13 ? parseInt(hx, 16) : null;
  const hex = (shown: string): boolean => {
    if (!hx) return false;
    if (spec.wholeWord) return hexVal !== null && /^[0-9a-f]+$/i.test(shown) && parseInt(shown, 16) === hexVal;
    return shown.toUpperCase().includes(hx);
  };
  const bytes = (data: ArrayLike<number>, len = data.length) => !!nib && bytesMatch(nib, data, len, spec.wholeWord);
  return { scopes, isHex: !!hx, text, value, hex, bytes, needDecode: scopes.sig || scopes.val };
}

/** The scopes in words, for the summary line ("identifiers, data bytes and signal names"). */
export function scopesText(scopes: Record<Scope, boolean>): string {
  const on = SCOPES.filter((s) => scopes[s]).map((s) => SCOPE_WORD[s]);
  if (!on.length) return "nothing ticked";
  if (on.length === SCOPES.length) return "everywhere";
  return on.length === 1 ? on[0] : `${on.slice(0, -1).join(", ")} and ${on[on.length - 1]}`;
}

/**
 * The row to start from and the rows to look at, in order, for "find next" (dir 1) or "find previous" (dir -1) from
 * row `from` in a view of n rows (from = -1 or n: start from the first or the last row). Wrapping is the page's
 * choice: it asks again from -1 or n.
 */
export function searchRange(n: number, from: number, dir: 1 | -1): { start: number; count: number } {
  const start = from + dir;
  if (start < 0 || start >= n) return { start, count: 0 };
  return { start, count: dir > 0 ? n - start : start + 1 };
}

/** Words for each kind of event, as the trace shows them (and as event text is searched). */
export const EVENT_WORD: Record<string, string> = { error: "Error", status: "Status", stats: "Statistics", marker: "Marker", comment: "Comment", j1939tp: "J1939 transport", other: "Other" };
