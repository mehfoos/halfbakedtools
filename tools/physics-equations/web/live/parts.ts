// Small parts that several adjustable drawings share.
import { path, range } from "../pictures/draw.ts";

export type P = [number, number];
export const TAU = 2 * Math.PI;
export const curve = (x1: number, x2: number, y: (x: number) => number, cls: string, k = 120): string => path(range(x1, x2, k).map((x): P => [x, y(x)]), cls);
/** Only what lies inside the box is shown. */
export const clip = (id: string, x: number, y: number, w: number, h: number, s: string): string => `<clipPath id="live-${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#live-${id})">${s}</g>`;
/** The part of a line from (x1, y1) towards (x2, y2) that reaches the edge of the box. */
export function toEdge(x1: number, y1: number, dx: number, dy: number, w: number, h: number): P {
  const u = Math.min(dx > 0 ? (w - x1) / dx : dx < 0 ? -x1 / dx : Infinity, dy > 0 ? (h - y1) / dy : dy < 0 ? -y1 / dy : Infinity);
  return [x1 + dx * u, y1 + dy * u];
}
