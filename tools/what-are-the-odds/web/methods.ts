// Build-time only, for the methods page: formulas drawn with KaTeX, and each calculator's inputs listed from fields.ts.
import katex from "katex";
import { given } from "./format.ts";
import type { Field, Fields } from "./state.ts";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const capital = (s: string) => (/^[a-z]/.test(s) ? s[0].toUpperCase() + s.slice(1) : s);

/** Text with LaTeX between $ signs, as HTML. A formula wider than the page scrolls on its own. */
export const formulaHtml = (text: string): string => capital(text).split("$").map((part, i, all) => {
  if (i % 2 === 0) return esc(i ? part.replace(/^[.,;]/, "") : part);
  // The punctuation after a formula stays on its line.
  return `<span class="tex">${katex.renderToString(part, { throwOnError: true, displayMode: false })}${/^[.,;]/.exec(all[i + 1])?.[0] ?? ""}</span>`;
}).join("");

/** A symbols line as written (never capitalised: k and K differ), with p_0 and A_i written with real subscripts. */
export const symbolsHtml = (text: string): string => esc(text).replace(/\b([A-Za-z]{1,2})_([A-Za-z0-9])\b/g, "$1<sub>$2</sub>");

export interface InputRow { label: string; start: string; range: string }
function rowOf(f: Field, start: unknown): InputRow {
  const label = (f.label ?? "").replace("“{saw}”", "what you saw");
  switch (f.type) {
    case "text": return { label, start: String(start) || "empty", range: "any text" };
    case "choice": return { label, start: f.options.find(([v]) => v === start)![1], range: f.options.map(([, t]) => t).join("; ") };
    case "chance": return { label, start: String(start).replace(/ \((\S+) to (\S+)\)/, ", not sure: $1 to $2").replace(/^1 in (\d+)$/, (_, n) => `1 in ${given(Number(n))}`) || "empty", range: `${f.open ? "above 0% and below 100%" : "0% to 100%"}, or 1 in so many${f.optional ? "; may be empty" : ""}` };
    case "number": case "amount": {
      const kind = f.type === "number" && f.whole ? "whole number" : "number";
      const range = f.above !== undefined ? ` above ${given(f.above)}${f.max !== undefined ? `, up to ${given(f.max)}` : ""}` : f.min !== undefined && f.max !== undefined ? ` from ${given(f.min)} to ${given(f.max)}` : f.min !== undefined ? ` of ${given(f.min)} or more` : "";
      return { label, start: start === null ? "empty" : typeof start === "number" ? given(start) : String(start), range: kind + range + (f.type === "number" && f.optional ? "; may be empty" : "") };
    }
    default: return { label, start: "", range: "" };
  }
}
/** Every input with its starting value and range. Fields inside a list show what a new item starts with. */
export function inputRows(fields: Fields): InputRow[] {
  const out: InputRow[] = [];
  const walk = (f: Field, start: unknown) => {
    if (f.type === "flag") return;
    if (f.type === "group") for (const g of Object.values(f.fields)) walk(g, "default" in g ? g.default : undefined);
    else if (f.type === "list") walk(f.item, "default" in f.item ? f.item.default : undefined);
    else out.push(rowOf(f, start));
  };
  walk({ type: "group", fields }, undefined);
  return out;
}
