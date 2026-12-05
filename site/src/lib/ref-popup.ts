// Where the in-place reference pop-up goes (components/RefPopup.astro): under the citation that was tapped, or above
// it when there is no room below, and always inside the visible width. Pure, so it can be tested without a browser.
export type Rect = { left: number; top: number; width: number; height: number };
export type Size = { width: number; height: number };
export type Placement = { left: number; top: number; above: boolean };

/**
 * Position for a pop-up of size `pop`, for a citation at `anchor`, in a window of size `view`.
 * All values are CSS pixels measured from the window's top-left corner.
 */
export function place(anchor: Rect, pop: Size, view: Size, margin = 8, gap = 6): Placement {
  // Centred on the citation, then pushed back inside the window. A pop-up wider than the window starts at the margin.
  const centred = anchor.left + anchor.width / 2 - pop.width / 2;
  const left = Math.max(margin, Math.min(centred, view.width - pop.width - margin));
  const below = anchor.top + anchor.height + gap;
  const aboveTop = anchor.top - gap - pop.height;
  // Above only when it doesn't fit below and does fit above; otherwise below, where the page can scroll to show it.
  const above = below + pop.height > view.height - margin && aboveTop >= margin;
  return { left, top: above ? aboveTop : below, above };
}
