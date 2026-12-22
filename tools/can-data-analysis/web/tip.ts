// Tooltips, "?" help pop-ups and small menus for the tool's toolbars. Modelled on the site's reference pop-up
// (site/src/components/RefPopup.astro): Escape closes and gives the focus back, a click outside closes, nothing is
// fetched. A tooltip is never the only place for something important: every control it describes also has its name
// (aria-label or visible text), and the "?" pop-ups hold the how-to text and keyboard shortcuts.
//  - Tooltip: an element with data-tip shows that text after 400 ms of mouse hover, and at once when it receives the
//    focus from the keyboard (:focus-visible). For a radio or tick-box, its label carries data-tip. Escape (which also
//    closes an open menu or help pop-up the focus is in), any other key but Tab, a click, leaving the element or
//    scrolling hides it. Not on touch screens, where controls keep their text instead. The
//    tooltip is hidden from screen readers (aria-hidden): the control's own name is already read.
//  - Help pop-up ("toggletip"): a button.helpbtn with aria-controls shows or hides the element it names (placed right
//    after it in the page, so the Tab key goes on into it); a click or Enter opens it, Escape or a click outside closes.
//  - Menu: a details.menu shows its body as a pop-up under its summary; Escape or a click outside closes it.
// placeTip is pure (tested in tip.test.ts); initTips needs a browser.

export interface Box { left: number; top: number; width: number; height: number }
export interface Size { width: number; height: number }

/**
 * Where a tooltip of size `tip` goes for a control at `anchor`, in a window of size `view` (CSS pixels from the
 * window's top-left corner): above the control, centred, kept inside the window; below it when there is no room above.
 */
export function placeTip(anchor: Box, tip: Size, view: Size, margin = 6, gap = 6): { left: number; top: number; above: boolean } {
  const centred = anchor.left + anchor.width / 2 - tip.width / 2;
  const left = Math.max(margin, Math.min(centred, view.width - tip.width - margin));
  const aboveTop = anchor.top - gap - tip.height;
  const above = aboveTop >= margin;
  return { left, top: above ? aboveTop : anchor.top + anchor.height + gap, above };
}

export const TIP_DELAY_MS = 400;

/** Sets up tooltips, help pop-ups and menus for the whole page. Call once. */
export function initTips(): void {
  const tip = document.createElement("div");
  tip.className = "tip";
  tip.setAttribute("aria-hidden", "true");
  tip.hidden = true;
  document.body.append(tip);
  let owner: HTMLElement | null = null;
  let timer = 0;

  const hide = () => { clearTimeout(timer); tip.hidden = true; owner = null; };
  const show = (el: HTMLElement) => {
    const text = el.dataset.tip;
    if (!text || !el.isConnected || !el.getClientRects().length) return;
    owner = el;
    tip.textContent = text;
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const at = placeTip({ left: r.left, top: r.top, width: r.width, height: r.height }, { width: tip.offsetWidth, height: tip.offsetHeight },
      { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight });
    tip.style.left = `${at.left + scrollX}px`;
    tip.style.top = `${at.top + scrollY}px`;
  };
  /** The element whose tooltip applies to a target: itself or its label (radios and tick-boxes). */
  const tipOf = (t: EventTarget | null): HTMLElement | null => {
    const el = t instanceof Element ? t : null;
    return (el?.closest("[data-tip]") as HTMLElement | null) ?? null;
  };

  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    const el = tipOf(e.target);
    if (!el || el === owner) return;
    clearTimeout(timer);
    if (owner) hide();
    timer = window.setTimeout(() => show(el), TIP_DELAY_MS);
  });
  document.addEventListener("pointerout", (e) => {
    const el = tipOf(e.target);
    if (!el) return;
    if (e.relatedTarget instanceof Node && el.contains(e.relatedTarget)) return;
    if (el.contains(document.activeElement) && document.activeElement?.matches(":focus-visible")) return;
    hide();
  });
  document.addEventListener("focusin", (e) => {
    const t = e.target as HTMLElement;
    const el = tipOf(t);
    if (!el) { if (owner) hide(); return; }
    let keyboard = false;
    try { keyboard = t.matches(":focus-visible"); } catch { keyboard = false; }
    if (keyboard) { clearTimeout(timer); show(el); }
  });
  document.addEventListener("focusout", () => hide());
  document.addEventListener("pointerdown", () => hide(), true);
  addEventListener("scroll", () => { if (owner) hide(); }, { passive: true });

  // ---------------------------------------------------------------- help pop-ups and menus

  const openHelp = new Set<HTMLElement>();
  const helpOf = (b: HTMLElement) => document.getElementById(b.getAttribute("aria-controls") ?? "");
  const setHelp = (b: HTMLElement, open: boolean) => {
    const pop = helpOf(b);
    if (!pop) return;
    b.setAttribute("aria-expanded", String(open));
    pop.hidden = !open;
    if (open) openHelp.add(b); else openHelp.delete(b);
  };
  for (const b of document.querySelectorAll<HTMLElement>("button.helpbtn[aria-controls]")) {
    b.setAttribute("aria-expanded", "false");
    const pop = helpOf(b);
    if (pop) pop.hidden = true;
  }

  document.addEventListener("click", (e) => {
    const t = e.target as Element;
    const b = t.closest?.("button.helpbtn[aria-controls]") as HTMLElement | null;
    if (b) {
      const open = b.getAttribute("aria-expanded") !== "true";
      for (const o of [...openHelp]) if (o !== b) setHelp(o, false);
      setHelp(b, open);
      return;
    }
    for (const o of [...openHelp]) if (!helpOf(o)?.contains(t)) setHelp(o, false);
    for (const d of document.querySelectorAll<HTMLDetailsElement>("details.menu[open]")) if (!d.contains(t)) d.open = false;
  });

  document.addEventListener("keydown", (e) => {
    // Any key but those that move the focus (which show the next control's tooltip) hides the tooltip.
    if (e.key !== "Tab" && e.key !== "Shift") hide();
    if (e.key !== "Escape") return;
    const a = document.activeElement;
    for (const o of [...openHelp]) {
      if (o === a || helpOf(o)?.contains(a)) { e.preventDefault(); setHelp(o, false); o.focus(); return; }
    }
    const menu = a?.closest?.("details.menu[open]") as HTMLDetailsElement | null;
    if (menu) { e.preventDefault(); menu.open = false; (menu.querySelector("summary") as HTMLElement | null)?.focus(); return; }
    for (const o of [...openHelp]) setHelp(o, false);
  });
}
