// Warn before leaving a page that holds unsaved work (an edited photo, PDF pages being rearranged...).
//
// A tool calls warnIfUnsaved(() => <has unsaved work>) once. Then:
//  - Clicking a link on this site that would load another page shows the site's own box, with
//    "Stay" and "Discard changes and leave".
//  - Refreshing, closing the tab, going Back or typing an address shows the browser's own box. Browsers
//    don't let a page choose its wording, only show it after the visitor has clicked or typed on the page,
//    and don't always show it on phones (MDN, "Window: beforeunload event").
// Nothing is stored or sent: the check only asks the tool, in this tab, whether it has unsaved work.

type Check = () => boolean;
const checks = new Set<Check>();
let installed = false;
let leaving = false;   // the visitor chose "Discard changes and leave": don't ask a second time

/** Whether following `href` from the page at `here` would load another page (and so lose what is on this one).
 *  Pure, for tests. Links that open a new tab or window, download a file, or only move within this page
 *  (#section) leave the page as it is. */
export function leavesPage(href: string, here: string, opts: { target?: string; download?: boolean } = {}): boolean {
  if (opts.download) return false;
  const target = (opts.target ?? "").toLowerCase();
  if (target && target !== "_self" && target !== "_top" && target !== "_parent") return false;
  let to: URL, from: URL;
  try { to = new URL(href, here); from = new URL(here); } catch { return false; }
  if (to.protocol !== "http:" && to.protocol !== "https:") return false;   // mailto:, blob:, javascript: ...
  const sameDoc = to.origin === from.origin && to.pathname === from.pathname && to.search === from.search;
  return !(sameDoc && to.hash !== "");
}

/** Whether a click is a plain left click that the browser would follow in this tab. */
export function plainClick(e: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; defaultPrevented: boolean }): boolean {
  return !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

const dirty = () => !leaving && [...checks].some((c) => { try { return c(); } catch { return false; } });

let box: HTMLDialogElement | null = null;
function ask(go: () => void) {
  if (!box) {
    box = document.createElement("dialog");
    box.className = "unsaved";
    box.setAttribute("aria-labelledby", "unsavedTitle");
    const h = Object.assign(document.createElement("h2"), { id: "unsavedTitle", textContent: "Leave this page?" });
    const p = Object.assign(document.createElement("p"), { textContent: "You have changes that are not saved. If you leave, they will be lost." });
    const stay = Object.assign(document.createElement("button"), { type: "button", className: "primary", textContent: "Stay" });
    const leave = Object.assign(document.createElement("button"), { type: "button", textContent: "Discard changes and leave" });
    stay.dataset.act = "stay"; leave.dataset.act = "leave";
    const row = Object.assign(document.createElement("p"), { className: "row" });
    row.append(stay, leave);
    box.append(h, p, row);
    document.body.append(box);
  }
  const b = box;
  b.onclick = (e) => {
    const act = (e.target as HTMLElement).closest<HTMLElement>("[data-act]")?.dataset.act;
    if (act === "stay") b.close();
    if (act === "leave") { b.close(); go(); }
  };
  b.showModal();
  b.querySelector<HTMLButtonElement>('[data-act="stay"]')!.focus();
}

function install() {
  installed = true;
  document.addEventListener("click", (e) => {
    if (!plainClick(e)) return;
    const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a || !leavesPage(a.href, location.href, { target: a.target, download: a.hasAttribute("download") })) return;
    if (!dirty()) return;
    e.preventDefault();
    const href = a.href;
    ask(() => { leaving = true; location.assign(href); setTimeout(() => (leaving = false), 3000); });
  });
  window.addEventListener("beforeunload", (e) => {
    if (!dirty()) return;
    e.preventDefault();
    e.returnValue = true;   // older browsers (Chrome and Edge before 119) need this as well
  });
  window.addEventListener("pageshow", () => (leaving = false));
}

/** Ask before the page is left while `check()` says there is unsaved work. Returns a function that stops asking. */
export function warnIfUnsaved(check: Check): () => void {
  checks.add(check);
  if (!installed && typeof window !== "undefined") install();
  return () => { checks.delete(check); };
}
