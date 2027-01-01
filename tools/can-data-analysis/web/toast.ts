// A short message at the foot of the window with buttons (Undo, Back), and times in the page written as buttons that
// lead to that moment in the trace. Browser only.
import { $, esc } from "./ui-common.ts";

let timer = 0;

/**
 * Shows a message with buttons for a while; a newer message replaces it. It stays while the pointer or the keyboard
 * is on it. Undoing is never the only way back: the file or signal can also be opened or added again by hand.
 */
export function toast(text: string, actions: [label: string, run: () => void][] = [], ms = 10_000): void {
  const el = $("toast");
  const hide = () => { el.hidden = true; clearTimeout(timer); };
  el.innerHTML = `<span>${esc(text)}</span>`;
  for (const [label, run] of actions) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.addEventListener("click", () => { hide(); run(); });
    el.append(b);
  }
  const x = document.createElement("button");
  x.type = "button"; x.className = "x"; x.textContent = "×";
  x.setAttribute("aria-label", "Close this message");
  x.addEventListener("click", hide);
  el.append(x);
  el.hidden = false;
  clearTimeout(timer);
  const later = () => { if (el.matches(":hover, :focus-within")) timer = window.setTimeout(later, 2000); else el.hidden = true; };
  timer = window.setTimeout(later, ms);
}

/** A time (ns on the time line the open files share) as a button that shows that moment in the trace (main.ts). */
export function timeLink(ns: number, words: string): string {
  return `<button type="button" class="tlink" data-t="${ns}" data-tip="Show this moment in the trace">${words}</button>`;
}
