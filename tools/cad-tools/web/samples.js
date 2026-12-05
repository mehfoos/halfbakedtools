// Test models with known dimensions, built by the CAD engine itself (so no files are shipped or downloaded).
// Plain JavaScript: this file is also pasted into the background worker (see main.ts), so it imports nothing.
// `k` is an occt-wasm OcctKernel. Each function returns STEP text, written and then read back like a real file.
export const SAMPLE_FACTS = {
  plate: "Envelope 100 × 60 × 10 mm; four through holes Ø6 and one Ø10, 10 deep; a blind hole Ø8, 5 deep; corners rounded R5 (90°); volume 57,617.699 mm³.",
  assembly: "The plate plus four Ø6 pins, 20 long, through its small holes; envelope 100 × 60 × 20 mm.",
  inch: "The plate, saved in inches; it should read back as 100 × 60 × 10 mm.",
  housing: "A closed 60 mm box, hollow inside (a 40 mm cavity), with a 10 mm cube loose in the cavity. Shrink-wrap should keep only the 6 outside faces (outer skin), or give one solid 60 mm cube of 216,000 mm³ (filled solid).",
  stress500: "100 plates with 4 pins each (500 parts); envelope 1180 × 780 × 20 mm.",
};
function samplePlate(k) {
  const solid = (s) => k.getSubShapes(s, "solid")[0];
  let p = k.makeBox(100, 60, 10);
  const vertical = k.getSubShapes(p, "edge").filter((e) => { const b = k.getBoundingBox(e); return b.zmax - b.zmin > 9; });
  p = solid(k.fillet(p, vertical, 5));
  for (const [x, y, r] of [[15, 15, 3], [85, 15, 3], [15, 45, 3], [85, 45, 3], [50, 30, 5]]) p = solid(k.cut(p, k.translate(k.makeCylinder(r, 30), x, y, -10)));
  return solid(k.cut(p, k.translate(k.makeCylinder(4, 5), 50, 50, 5)));
}
function samplePins(k, dx, dy, n) {
  return [[15, 15], [85, 15], [15, 45], [85, 45]].map(([x, y], i) => ({ name: `Pin ${i + 1}${n ? " of plate " + n : ""}`, color: [0.85, 0.55, 0.1], shape: k.translate(k.makeCylinder(3, 20), x + dx, y + dy, -5) }));
}
function sampleStep(k, name, parts, unit) {
  const doc = k.createXCAFDocument();
  try {
    doc.setLengthUnit("mm");
    if (parts.length === 1) doc.addShape(parts[0].shape, { name: parts[0].name, color: parts[0].color });
    else {
      const root = doc.addShape(k.makeCompound(parts.map((p) => p.shape)), { assembly: true, name });
      doc.getChildren(root).forEach((c, i) => { const r = doc.getReferredLabel(c) ?? c; doc.setName(r, parts[i].name); doc.setColor(r, parts[i].color); });
    }
    return doc.exportSTEP(unit ? { unit } : undefined);
  } finally { doc.close(); }
}
export function makeSample(k, which) {
  const plate = samplePlate(k), grey = [0.6, 0.65, 0.75];
  if (which === "plate") return sampleStep(k, "Test plate", [{ name: "Test plate", color: grey, shape: plate }]);
  if (which === "inch") return sampleStep(k, "Test plate (inches)", [{ name: "Test plate (inches)", color: grey, shape: plate }], "inch");
  if (which === "assembly") return sampleStep(k, "Test assembly", [{ name: "Base plate", color: grey, shape: plate }, ...samplePins(k, 0, 0)]);
  if (which === "housing") {
    const shell = k.getSubShapes(k.cut(k.makeBox(60, 60, 60), k.translate(k.makeBox(40, 40, 40), 10, 10, 10)), "solid")[0];
    return sampleStep(k, "Closed housing", [{ name: "Housing", color: grey, shape: shell }, { name: "Hidden part", color: [0.8, 0.2, 0.2], shape: k.translate(k.makeBox(10, 10, 10), 25, 25, 25) }]);
  }
  if (which === "stress500") {
    const parts = []; let n = 0;
    for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { n++; parts.push({ name: `Plate ${n}`, color: grey, shape: k.translate(plate, i * 120, j * 80, 0) }, ...samplePins(k, i * 120, j * 80, n)); }
    return sampleStep(k, "Stress test, 500 parts", parts);
  }
  throw new Error(`Unknown sample: ${which}`);
}
