// The worker's side of web/offpage.ts: answers { id, op, args } with { id, ok } or { id, error }.
type Handler = (args: any) => [result: unknown, handOver: ArrayBufferLike[]];

export function serve(ops: Record<string, Handler>) {
  self.addEventListener("message", (e: MessageEvent) => {
    const { id, op, args } = e.data as { id: number; op: string; args: unknown[] };
    try {
      const [ok, handOver] = ops[op](args);
      (self as unknown as Worker).postMessage({ id, ok }, handOver as ArrayBuffer[]);
    } catch (err) { self.postMessage({ id, error: (err as Error)?.message || String(err) }); }
  });
}
