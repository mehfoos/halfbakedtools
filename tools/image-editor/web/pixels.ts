// The heavy pixel work of drawing a picture, as jobs that can run anywhere: in a background worker (web/offpage.ts),
// so the page keeps responding, or on the page itself where a worker can't start. Pure arithmetic, no DOM. The same
// code runs in both places, so the result is the same.
import { applyAdjust, isNeutral as noAdjust, type Adjust } from "./adjust.ts";
import { applyLook, isNeutralLook, type Look } from "./look.ts";
import { applyHeals, applyLocalAdjusts, applyLens, type Local, type LensBlur } from "./local.ts";
import { blurRgba, pixelate } from "./marks.ts";
import { warp } from "./warp.ts";

export type Job =
  | { op: "warp"; v: number; h: number }
  /** Healing, sliders, looks, painted and placed adjustments, background blur. `view`: see render.ts. */
  | { op: "colour"; adj: Adjust; look: Look; local: Local[]; lens: LensBlur | null; view: number }
  | { op: "pixelate"; block: number }
  | { op: "blur"; radius: number };

/** Runs a job on w x h RGBA pixels and gives the new ones. The pixels passed in must not be used afterwards (they are
 *  handed over to the worker, not copied). */
export type Runner = (job: Job, px: Uint8ClampedArray, w: number, h: number) => Promise<Uint8ClampedArray>;

export function runJob(job: Job, src: Uint8ClampedArray, w: number, h: number): Uint8ClampedArray {
  switch (job.op) {
    case "warp": return warp(src, w, h, job.v, job.h);
    case "pixelate": return pixelate(src, w, h, job.block);
    case "blur": return blurRgba(src, w, h, job.radius);
    case "colour": {
      const { local, look, view } = job;
      let px = local.some((l) => l.kind === "heal") ? applyHeals(src, w, h, local) : src;
      // Sharpening works on neighbouring pixels, so on a smaller preview its strength is scaled to look the same.
      const adj = job.adj.sharpen && view < 1 ? { ...job.adj, sharpen: job.adj.sharpen * Math.max(0.35, view) } : job.adj;
      if (!noAdjust(adj)) px = applyAdjust(px, w, h, adj);
      if (!isNeutralLook(look)) px = applyLook(px, w, h, look, view);
      if (local.some((l) => l.kind !== "heal")) px = applyLocalAdjusts(px, w, h, local);
      if (job.lens) px = applyLens(px, w, h, job.lens);
      return px;
    }
  }
}

/** Runs jobs right here, holding up whatever called it (small pictures, tests, browsers without workers). */
export const here: Runner = async (job, px, w, h) => runJob(job, px, w, h);
