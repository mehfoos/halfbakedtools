// The maps: layered layout for a set of boxes joined by downward links. Pure: it takes sizes and returns positions and
// SVG paths, so it can be used for any map and tested without a browser. Layers are rows; links run from a row to
// a lower row; long links pass between the boxes of the rows they cross.
export type LNode = { id: string; layer: number; w: number; h: number };
export type LEdge = { from: string; to: string; kind?: string };
export type LPath = { from: string; to: string; kind?: string; d: string; head: string };
export type LResult = {
  width: number; height: number;
  pos: Record<string, { x: number; y: number }>;   // top-left corner of each box
  paths: LPath[];
  layerTop: number[]; layerBottom: number[];
};

export function layered(input: LNode[], links: LEdge[], opt: { gap?: number; rowGap?: number; gutter?: number } = {}): LResult {
  const GAP = opt.gap ?? 14, ROWGAP = opt.rowGap ?? 64, GUTTER = opt.gutter ?? 0;
  type N = { id: string; real: boolean; layer: number; w: number; h: number; x: number; up: string[]; down: string[] };
  const nodes: Record<string, N> = {};
  // Rows are renumbered 0..n-1 in order, so missing layer numbers leave no empty rows.
  const used = [...new Set(input.map((n) => n.layer))].sort((a, b) => a - b);
  const row = new Map(used.map((l, i) => [l, i]));
  const layers: string[][] = used.map(() => []);
  for (const n of input) { const l = row.get(n.layer)!; nodes[n.id] = { id: n.id, real: true, layer: l, w: n.w, h: n.h, x: 0, up: [], down: [] }; layers[l].push(n.id); }
  const edges = links.filter((e) => nodes[e.from] && nodes[e.to] && nodes[e.from].layer < nodes[e.to].layer).map((e) => ({ ...e, chain: [] as string[] }));
  edges.forEach((ed, k) => {
    const a = nodes[ed.from].layer, b = nodes[ed.to].layer;
    ed.chain = [ed.from];
    for (let l = a + 1; l < b; l++) { const id = `~${k}-${l}`; nodes[id] = { id, real: false, layer: l, w: 6, h: 0, x: 0, up: [], down: [] }; layers[l].push(id); ed.chain.push(id); }
    ed.chain.push(ed.to);
    for (let i = 0; i + 1 < ed.chain.length; i++) { nodes[ed.chain[i]].down.push(ed.chain[i + 1]); nodes[ed.chain[i + 1]].up.push(ed.chain[i]); }
  });
  const index = (): Record<string, number> => { const m: Record<string, number> = {}; for (const l of layers) l.forEach((id, i) => (m[id] = i)); return m; };
  const sortBy = (l: string[], near: (n: N) => string[]): void => {
    const pos = index();
    const keyed = l.map((id, i) => { const ns = near(nodes[id]); return { id, i, k: ns.length ? ns.reduce((s, x) => s + pos[x], 0) / ns.length : i }; });
    keyed.sort((p, q) => p.k - q.k || p.i - q.i);
    l.splice(0, l.length, ...keyed.map((x) => x.id));
  };
  for (let it = 0; it < 6; it++) {
    for (let d = 1; d < layers.length; d++) sortBy(layers[d], (n) => n.up);
    for (let d = layers.length - 2; d >= 0; d--) sortBy(layers[d], (n) => n.down);
  }
  const pack = (l: string[], want: (n: N) => number): void => {
    let prev: N | null = null;
    const wanted = l.map((id) => want(nodes[id]));
    l.forEach((id, i) => {
      const n = nodes[id];
      n.x = prev ? Math.max(wanted[i], prev.x + (prev.w + n.w) / 2 + (prev.real && n.real ? GAP : prev.real || n.real ? 12 : 5)) : wanted[i];
      prev = n;
    });
    if (!l.length) return;
    const shift = l.reduce((s, id, i) => s + (wanted[i] - nodes[id].x), 0) / l.length;
    for (const id of l) nodes[id].x += shift;
  };
  for (const l of layers) pack(l, () => 0);
  for (let it = 0; it < 24; it++) {
    const order = it % 2 ? [...layers].reverse() : layers;
    for (const l of order) pack(l, (n) => { const ns = [...n.up, ...n.down]; return ns.length ? ns.reduce((s, x) => s + nodes[x].x, 0) / ns.length : n.x; });
  }
  let minX = Infinity, maxX = -Infinity;
  for (const n of Object.values(nodes)) { minX = Math.min(minX, n.x - n.w / 2); maxX = Math.max(maxX, n.x + n.w / 2); }
  if (!Number.isFinite(minX)) { minX = 0; maxX = 0; }
  const top: number[] = [], bottom: number[] = [];
  let y = 4;
  layers.forEach((l, d) => { top[d] = y; bottom[d] = y + Math.max(0, ...l.map((id) => nodes[id].h)); y = bottom[d] + ROWGAP; });
  const width = GUTTER + (maxX - minX) + 4, height = Math.max(0, y - ROWGAP + 8);
  const cx = (id: string): number => GUTTER + nodes[id].x - minX;
  const pos: LResult["pos"] = {};
  for (const n of Object.values(nodes)) if (n.real) pos[n.id] = { x: cx(n.id) - n.w / 2, y: top[n.layer] };
  const f = (v: number): string => v.toFixed(1);
  const paths: LPath[] = edges.map((ed) => {
    const a = nodes[ed.from], b = nodes[ed.to];
    const pts: [number, number][] = [[cx(a.id), top[a.layer] + a.h]];
    for (const id of ed.chain.slice(1, -1)) { const n = nodes[id]; pts.push([cx(id), top[n.layer] - 6], [cx(id), bottom[n.layer] + 6]); }
    pts.push([cx(b.id), top[b.layer] - 6]);
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
      if (x1 === x2) d += ` L${f(x2)} ${f(y2)}`;
      else { const k = (y2 - y1) / 2; d += ` C${f(x1)} ${f(y1 + k)} ${f(x2)} ${f(y2 - k)} ${f(x2)} ${f(y2)}`; }
    }
    const [x2, y2] = pts[pts.length - 1];
    return { from: ed.from, to: ed.to, kind: ed.kind, d, head: `M${f(x2 - 5)} ${f(y2 - 3)} L${f(x2)} ${f(y2 + 5)} L${f(x2 + 5)} ${f(y2 - 3)} Z` };
  });
  return { width, height, pos, paths, layerTop: top, layerBottom: bottom };
}
