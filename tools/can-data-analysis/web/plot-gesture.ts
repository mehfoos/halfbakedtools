// What the mouse wheel and touch gestures do on a plot. Pure, so the rules are tested (plot-gesture.test.ts).
//
// The wheel scrolls the page by default, so that scrolling past a plot never zooms it by accident (as on map
// widgets). Ctrl+wheel (or ⌘+wheel; a trackpad pinch arrives as Ctrl+wheel in browsers) zooms the time axis around
// the pointer. Shift+wheel, and a sideways trackpad swipe, pan the time axis. On touch, a vertical drag scrolls the
// page (the canvas has touch-action: pan-y), a sideways drag pans, and two fingers zoom the time axis.

import type { View } from "./plot.ts";

export interface WheelLike { deltaX: number; deltaY: number; deltaMode: number; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }

export type WheelAction =
  /** Leave the event to the browser: the page scrolls. */
  | { kind: "page" }
  /** Zoom the time axis by this factor around the pointer (above 1 zooms out). */
  | { kind: "zoom"; factor: number }
  /** Pan the time axis by this many pixels (positive: to later times). */
  | { kind: "pan"; px: number };

/** Wheel deltas in CSS pixels (deltaMode 0 pixels, 1 lines, 2 pages). */
function px(d: number, mode: number, pageH: number): number {
  return mode === 1 ? d * 16 : mode === 2 ? d * pageH : d;
}

export function wheelAction(e: WheelLike, pageH = 800): WheelAction {
  const dx = px(e.deltaX, e.deltaMode, pageH), dy = px(e.deltaY, e.deltaMode, pageH);
  if (e.ctrlKey || e.metaKey) {
    if (dy === 0) return { kind: "page" };
    // A mouse wheel notch (about 100 px) zooms by about 1.27; a pinch's many small steps zoom smoothly.
    const c = Math.max(-60, Math.min(60, dy));
    return { kind: "zoom", factor: Math.exp(c * 0.004) };
  }
  if (e.shiftKey) {
    // Browsers turn Shift+wheel into a sideways delta on some systems and not on others.
    const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    return d === 0 ? { kind: "page" } : { kind: "pan", px: d };
  }
  if (Math.abs(dx) > Math.abs(dy)) return { kind: "pan", px: dx };
  return { kind: "page" };
}

/**
 * The view after a two-finger pinch: the time under the fingers' starting midpoint (mid0, px) stays under their
 * midpoint now (mid), and the time span changes by the ratio of the distances between the fingers (d0 then d).
 * plotX0 and plotX1: the plot area's left and right edges (px).
 */
export function pinchView(v0: View, plotX0: number, plotX1: number, mid0: number, d0: number, mid: number, d: number): View {
  const w = plotX1 - plotX0;
  const span0 = v0.t1 - v0.t0;
  const span = span0 * Math.max(d0, 10) / Math.max(d, 10);
  const at = v0.t0 + ((mid0 - plotX0) / w) * span0;
  const t0 = at - ((mid - plotX0) / w) * span;
  return { t0, t1: t0 + span };
}

/** Pans a view by a fraction of its span (positive: to later times). */
export function shiftView(v: View, fraction: number): View {
  const d = (v.t1 - v.t0) * fraction;
  return { t0: v.t0 + d, t1: v.t1 + d };
}
