/**
 * Text file to PDF: plain text laid out in lines on pages. No styling: every character is drawn in one built-in
 * font, line breaks are kept, long lines are wrapped at spaces (or inside a word too long for the line).
 */
export type TextLayout = { width: number; height: number; margin: number; fontSize: number; lineGap: number; tab: number };
export const TEXT_DEFAULTS: TextLayout = { width: 595.28, height: 841.89, margin: 56.7, fontSize: 11, lineGap: 1.3, tab: 4 };
export const FONT_SIZE_MIN = 4, FONT_SIZE_MAX = 72;

/** Thai, Lao, Burmese and Khmer (written without spaces between words) and Tibetan (a mark, the tsheg, between syllables). */
const NO_SPACES = /[\u0E01-\u0EDF\u0F00-\u0FFF\u1000-\u109F\u1780-\u17FF\u19E0-\u19FF\uA9E0-\uA9FE\uAA60-\uAA7F]/u;
const segmenter = (granularity: "word" | "grapheme") => (typeof Intl.Segmenter === "function" ? new Intl.Segmenter("th", { granularity }) : null);
const words = segmenter("word"), letters = segmenter("grapheme");
/** The parts of a line it may be broken between: after a space; in the scripts above, also between words as the
 *  browser's own dictionary finds them (Tibetan: after a tsheg). Punctuation stays with the word before it. */
export function breakable(line: string): string[] {
  return line.split(/(?<= )/).flatMap((piece) => {
    if (!NO_SPACES.test(piece)) return [piece];
    return piece.split(/(?<=[\u0F0B\u0F0D])(?![\u0F0B-\u0F14 ])/u).flatMap((part) => {
      if (!words || /[\u0F00-\u0FFF]/u.test(part)) return [part];
      const out: string[] = [];
      for (const w of words.segment(part)) if (out.length && !w.isWordLike) out[out.length - 1] += w.segment; else out.push(w.segment);
      return out;
    });
  });
}

/** Wraps each line of `text` to `maxWidth` (as measured by `measure`). Blank lines are kept. */
export function wrapText(text: string, measure: (s: string) => number, maxWidth: number, tab = 4): string[] {
  const out: string[] = [];
  for (const raw of text.replace(/\r\n?/g, "\n").replace(/\t/g, " ".repeat(tab)).split("\n")) {
    // leading spaces are kept: they are often the layout
    let line = "";
    for (const piece of breakable(raw)) {
      if (measure((line + piece).trimEnd()) <= maxWidth) { line += piece; continue; }
      if (line) { out.push(line.trimEnd()); line = ""; }
      let rest = piece;
      while (measure(rest.trimEnd()) > maxWidth && rest.length > 1) {   // a single word longer than the line
        // cut between whole letters, so a vowel sign or accent is never parted from the letter it belongs to
        const ends = letters ? [...letters.segment(rest)].map((g) => g.index + g.segment.length) : Array.from({ length: rest.length }, (_, i) => i + 1);
        if (ends.length < 2) break;
        let k = ends.length - 2; while (k > 0 && measure(rest.slice(0, ends[k])) > maxWidth) k--;
        out.push(rest.slice(0, ends[k])); rest = rest.slice(ends[k]);
      }
      line = rest;
    }
    out.push(line.trimEnd());
  }
  while (out.length > 1 && out[out.length - 1] === "") out.pop();   // a final newline is not an extra blank line
  return out;
}

export const linesPerPage = (l: TextLayout): number => Math.max(1, Math.floor((l.height - 2 * l.margin) / (l.fontSize * l.lineGap)));
export function paginate(lines: string[], per: number): string[][] {
  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += per) pages.push(lines.slice(i, i + per));
  return pages.length ? pages : [[]];
}
/** Characters (as code points) not in `has`, each listed once, ignoring line breaks. */
export function missingChars(text: string, has: Set<number>): { chars: string[]; count: number } {
  const seen = new Set<string>(); let count = 0;
  for (const ch of text) { const cp = ch.codePointAt(0)!; if (cp === 10 || cp === 13 || cp === 9 || has.has(cp)) continue; count++; seen.add(ch); }
  return { chars: [...seen], count };
}
/** `text` with every character not in `has` replaced by "?" (tabs and line breaks stay). */
export const replaceMissing = (text: string, has: Set<number>): string => [...text].map((ch) => { const cp = ch.codePointAt(0)!; return cp === 10 || cp === 13 || cp === 9 || has.has(cp) ? ch : "?"; }).join("");
