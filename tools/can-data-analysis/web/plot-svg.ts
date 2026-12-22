// A drawing context that writes SVG instead of pixels, for "Export plots" as SVG: the plot engine (plot.ts) draws into
// it exactly as into a canvas, using only the calls of its Ctx2D interface. Pure; text widths come from a function the
// page gives (a canvas's measureText), so the layout matches the picture on screen.
//
// Canvas rules kept: the path is built in the coordinates of the transform in force when each point is added;
// clip() narrows the clip until restore(); save() and restore() keep styles, dash, transform and clip.
import type { Ctx2D } from "./plot.ts";

type M = [number, number, number, number, number, number];
interface State {
  strokeStyle: unknown; fillStyle: unknown; lineWidth: number; lineJoin: string; font: string; textAlign: string; textBaseline: string;
  globalAlpha: number; dash: number[]; m: M; clip: string | null;
}

const num = (x: number) => (Math.abs(x) < 1e-9 ? "0" : String(Math.round(x * 100) / 100));
const escText = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const colour = (c: unknown) => escText(typeof c === "string" ? c : "#000");

const BASELINE: Record<string, string> = { top: "text-before-edge", hanging: "hanging", middle: "central", bottom: "text-after-edge", ideographic: "ideographic" };
const ANCHOR: Record<string, string> = { left: "start", start: "start", center: "middle", right: "end", end: "end" };

export class SvgCtx implements Ctx2D {
  strokeStyle: unknown = "#000";
  fillStyle: unknown = "#000";
  lineWidth = 1;
  lineJoin = "miter";
  font = "10px sans-serif";
  textAlign = "start";
  textBaseline = "alphabetic";
  globalAlpha = 1;
  private dash: number[] = [];
  private m: M = [1, 0, 0, 1, 0, 0];
  private clipId: string | null = null;
  private stack: State[] = [];
  private d: string[] = [];
  private body: string[] = [];
  private defs: string[] = [];
  private nClip = 0;
  private measure: (text: string, font: string) => number;
  readonly width: number;
  readonly height: number;

  constructor(width: number, height: number, measure: (text: string, font: string) => number) {
    this.width = width; this.height = height; this.measure = measure;
  }

  private pt(x: number, y: number): string {
    const [a, b, c, d, e, f] = this.m;
    return `${num(a * x + c * y + e)} ${num(b * x + d * y + f)}`;
  }

  save(): void {
    this.stack.push({ strokeStyle: this.strokeStyle, fillStyle: this.fillStyle, lineWidth: this.lineWidth, lineJoin: this.lineJoin, font: this.font, textAlign: this.textAlign, textBaseline: this.textBaseline, globalAlpha: this.globalAlpha, dash: [...this.dash], m: [...this.m] as M, clip: this.clipId });
  }
  restore(): void {
    const s = this.stack.pop();
    if (!s) return;
    this.strokeStyle = s.strokeStyle; this.fillStyle = s.fillStyle; this.lineWidth = s.lineWidth; this.lineJoin = s.lineJoin; this.font = s.font;
    this.textAlign = s.textAlign; this.textBaseline = s.textBaseline; this.globalAlpha = s.globalAlpha; this.dash = s.dash; this.m = s.m; this.clipId = s.clip;
  }
  beginPath(): void { this.d = []; }
  closePath(): void { this.d.push("Z"); }
  moveTo(x: number, y: number): void { this.d.push(`M${this.pt(x, y)}`); }
  lineTo(x: number, y: number): void { this.d.push(`${this.d.length ? "L" : "M"}${this.pt(x, y)}`); }
  rect(x: number, y: number, w: number, h: number): void {
    this.d.push(`M${this.pt(x, y)}L${this.pt(x + w, y)}L${this.pt(x + w, y + h)}L${this.pt(x, y + h)}Z`);
  }
  arc(x: number, y: number, r: number, a0: number, a1: number): void {
    // Rotations and moves only (the engine never scales), so a circle stays a circle of radius r.
    const at = (a: number) => this.pt(x + r * Math.cos(a), y + r * Math.sin(a));
    this.d.push(`${this.d.length ? "L" : "M"}${at(a0)}`);
    let span = a1 - a0;
    if (span >= Math.PI * 2 - 1e-9) {
      const mid = a0 + Math.PI;
      this.d.push(`A${num(r)} ${num(r)} 0 0 1 ${at(mid)}`, `A${num(r)} ${num(r)} 0 0 1 ${at(a0 + Math.PI * 2)}`);
      return;
    }
    if (span < 0) span += Math.PI * 2;
    this.d.push(`A${num(r)} ${num(r)} 0 ${span > Math.PI ? 1 : 0} 1 ${at(a0 + span)}`);
  }
  private common(): string {
    return `${this.globalAlpha < 1 ? ` opacity="${num(this.globalAlpha)}"` : ""}${this.clipId ? ` clip-path="url(#${this.clipId})"` : ""}`;
  }
  stroke(): void {
    if (!this.d.length) return;
    const dash = this.dash.length ? ` stroke-dasharray="${this.dash.map(num).join(" ")}"` : "";
    const join = this.lineJoin !== "miter" ? ` stroke-linejoin="${escText(this.lineJoin)}"` : "";
    this.body.push(`<path d="${this.d.join("")}" fill="none" stroke="${colour(this.strokeStyle)}" stroke-width="${num(this.lineWidth)}"${dash}${join}${this.common()}/>`);
  }
  fill(): void {
    if (!this.d.length) return;
    this.body.push(`<path d="${this.d.join("")}" fill="${colour(this.fillStyle)}"${this.common()}/>`);
  }
  clip(): void {
    const id = `c${++this.nClip}`;
    this.defs.push(`<clipPath id="${id}"${this.clipId ? ` clip-path="url(#${this.clipId})"` : ""}><path d="${this.d.join("")}"/></clipPath>`);
    this.clipId = id;
  }
  fillRect(x: number, y: number, w: number, h: number): void {
    this.body.push(`<path d="M${this.pt(x, y)}L${this.pt(x + w, y)}L${this.pt(x + w, y + h)}L${this.pt(x, y + h)}Z" fill="${colour(this.fillStyle)}"${this.common()}/>`);
  }
  private text(t: string, x: number, y: number, paint: string): void {
    const [a, b, c, d, e, f] = this.m;
    const tr = a === 1 && b === 0 && c === 0 && d === 1 ? (e || f ? ` transform="translate(${num(e)} ${num(f)})"` : "") : ` transform="matrix(${[a, b, c, d, e, f].map(num).join(" ")})"`;
    const base = BASELINE[this.textBaseline];
    this.body.push(`<text x="${num(x)}" y="${num(y)}" style="font:${escText(this.font)};white-space:pre" text-anchor="${ANCHOR[this.textAlign] ?? "start"}"${base ? ` dominant-baseline="${base}"` : ""}${tr} ${paint}${this.common()}>${escText(t)}</text>`);
  }
  fillText(t: string, x: number, y: number): void { this.text(t, x, y, `fill="${colour(this.fillStyle)}"`); }
  strokeText(t: string, x: number, y: number): void {
    this.text(t, x, y, `fill="none" stroke="${colour(this.strokeStyle)}" stroke-width="${num(this.lineWidth)}"${this.lineJoin !== "miter" ? ` stroke-linejoin="${escText(this.lineJoin)}"` : ""}`);
  }
  measureText(t: string): { width: number } { return { width: this.measure(t, this.font) }; }
  setLineDash(seg: number[]): void { this.dash = [...seg]; }
  translate(x: number, y: number): void { const [a, b, c, d, e, f] = this.m; this.m = [a, b, c, d, a * x + c * y + e, b * x + d * y + f]; }
  rotate(r: number): void {
    const [a, b, c, d, e, f] = this.m, co = Math.cos(r), si = Math.sin(r);
    this.m = [a * co + c * si, b * co + d * si, c * co - a * si, d * co - b * si, e, f];
  }

  /** The SVG document drawn so far. */
  toString(): string {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${num(this.width)}" height="${num(this.height)}" viewBox="0 0 ${num(this.width)} ${num(this.height)}">` +
      `${this.defs.length ? `<defs>${this.defs.join("")}</defs>` : ""}${this.body.join("")}</svg>`;
  }
}
