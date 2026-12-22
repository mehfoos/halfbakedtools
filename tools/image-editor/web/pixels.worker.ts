// Background worker for pixel jobs (web/pixels.ts). Started from memory by web/offpage.ts, so the page's security
// policy binds it. It makes no requests: pixels come in and go out as messages within the page.
import { runJob, type Job } from "./pixels.ts";
import { serve } from "./serve.ts";

serve({
  run: ([job, px, w, h]: [Job, Uint8ClampedArray, number, number]) => { const out = runJob(job, px, w, h); return [out, [out.buffer]]; },
});
self.postMessage("ready");
