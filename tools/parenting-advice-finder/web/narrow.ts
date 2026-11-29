// "Narrow it down": which sections and points to move up and highlight. Pure, so it can be tested.
// Answers never hide anything (scope doc, page structure).
export type Answers = { focus: "" | "calm" | "cope" | "help"; seen: "" | "yes" | "no" };

const FOCUS_SECTIONS = { calm: ["soothing", "feeding"], cope: ["yourself", "safety"], help: ["help"] } as const;

export function parse(search: string): Answers {
  const q = new URLSearchParams(search);
  const focus = q.get("focus"), seen = q.get("seen");
  return {
    focus: focus === "calm" || focus === "cope" || focus === "help" ? focus : "",
    seen: seen === "yes" || seen === "no" ? seen : "",
  };
}

export function toSearch(a: Answers): string {
  const q = new URLSearchParams();
  if (a.focus) q.set("focus", a.focus);
  if (a.seen) q.set("seen", a.seen);
  const s = q.toString();
  return s ? `?${s}` : "";
}

/** Section ids to move to the top, in order, and point ids to highlight. */
export function plan(a: Answers, points: { id: string; focus?: string }[]): { first: string[]; highlight: string[] } {
  const first: string[] = a.focus ? [...FOCUS_SECTIONS[a.focus]] : [];
  const highlight = a.focus ? points.filter((p) => p.focus === a.focus).map((p) => p.id) : [];
  if (a.seen === "no") {
    if (!first.includes("help")) first.push("help");
    if (!highlight.includes("H1")) highlight.push("H1");
  }
  return { first, highlight };
}
