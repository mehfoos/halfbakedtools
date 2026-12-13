// Finds the face points and the person's outline with MediaPipe, entirely in the browser. The engine
// (WebAssembly) and the two model files are served by this site (tool.json "vendor" and public/models/), so the
// photo never leaves the device. Loaded on first use.
import type { Face, Pt } from "./geometry.ts";

export interface Found { faces: number; face: Face | null; mask: Float32Array | null }

let ready: Promise<{ lm: any; seg: any; FL: any }> | null = null;

function load(base: string) {
  ready ??= (async () => {
    const { FilesetResolver, FaceLandmarker, ImageSegmenter } = await import("@mediapipe/tasks-vision");
    const files = await FilesetResolver.forVisionTasks(`${base}vendor/mediapipe/wasm`);
    const lm = await FaceLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: `${base}models/face_landmarker.task`, delegate: "CPU" },
      runningMode: "IMAGE", numFaces: 2,
    });
    const seg = await ImageSegmenter.createFromOptions(files, {
      baseOptions: { modelAssetPath: `${base}models/selfie_multiclass_256x256.tflite`, delegate: "CPU" },
      runningMode: "IMAGE", outputConfidenceMasks: true, outputCategoryMask: false,
    });
    return { lm, seg, FL: FaceLandmarker };
  })();
  ready.catch(() => { ready = null; });
  return ready;
}

// Face points: the eye centres are the average of each eye's outline points and the chin is the lowest point of the
// face outline (furthest below the eye line), using the point lists MediaPipe itself publishes
// (FaceLandmarker.FACE_LANDMARKS_LEFT_EYE, _RIGHT_EYE and _FACE_OVAL), so no point number is hard-coded here.
export async function findFace(base: string, img: HTMLCanvasElement): Promise<Found> {
  const { lm, seg, FL } = await load(base);
  const w = img.width, h = img.height;
  const res = lm.detect(img);
  const faces = res.faceLandmarks?.length ?? 0;
  let face: Face | null = null;
  if (faces >= 1) {
    const p = res.faceLandmarks[0], at = (i: number) => ({ x: p[i].x * w, y: p[i].y * h });
    const ids = (conns: { start: number; end: number }[]) => [...new Set(conns.flatMap((c) => [c.start, c.end]))];
    const centre = (list: number[]) => { const q = list.map(at); return { x: q.reduce((a, b) => a + b.x, 0) / q.length, y: q.reduce((a, b) => a + b.y, 0) / q.length }; };
    const e1 = centre(ids(FL.FACE_LANDMARKS_LEFT_EYE)), e2 = centre(ids(FL.FACE_LANDMARKS_RIGHT_EYE));
    const eyeL = e1.x <= e2.x ? e1 : e2, eyeR = e1.x <= e2.x ? e2 : e1;
    face = { eyeL, eyeR, chin: lowestBelowEyes(ids(FL.FACE_LANDMARKS_FACE_OVAL).map(at), eyeL, eyeR), crown: null };
  }
  let mask: Float32Array | null = null;
  const out = seg.segment(img);
  try {
    const ms = out.confidenceMasks ?? [];
    if (ms.length === 1) mask = resample(ms[0].getAsFloat32Array(), ms[0].width, ms[0].height, w, h);
    else if (ms.length > 1) {   // several classes: the first is background, so person = 1 - background
      const bg = resample(ms[0].getAsFloat32Array(), ms[0].width, ms[0].height, w, h);
      for (let i = 0; i < bg.length; i++) bg[i] = 1 - bg[i];
      mask = bg;
    }
  } finally { out.close?.(); }
  return { faces, face, mask };
}

/** Bilinear resize of a mask (only used if the engine returns a mask at a size other than the picture's). */
export function resample(src: Float32Array, sw: number, sh: number, w: number, h: number): Float32Array {
  if (sw === w && sh === h) return new Float32Array(src);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const fy = Math.min(sh - 1, Math.max(0, ((y + 0.5) * sh) / h - 0.5)), y0 = Math.floor(fy), y1 = Math.min(sh - 1, y0 + 1), ty = fy - y0;
    for (let x = 0; x < w; x++) {
      const fx = Math.min(sw - 1, Math.max(0, ((x + 0.5) * sw) / w - 0.5)), x0 = Math.floor(fx), x1 = Math.min(sw - 1, x0 + 1), tx = fx - x0;
      const a = src[y0 * sw + x0] * (1 - tx) + src[y0 * sw + x1] * tx, b = src[y1 * sw + x0] * (1 - tx) + src[y1 * sw + x1] * tx;
      out[y * w + x] = a * (1 - ty) + b * ty;
    }
  }
  return out;
}

/** The point furthest below the eye line, measured square to it. */
export function lowestBelowEyes(pts: Pt[], eyeL: Pt, eyeR: Pt): Pt {
  const a = Math.atan2(eyeR.y - eyeL.y, eyeR.x - eyeL.x), down = { x: -Math.sin(a), y: Math.cos(a) };
  return pts.reduce((best, q) => (q.x * down.x + q.y * down.y > best.x * down.x + best.y * down.y ? q : best));
}
