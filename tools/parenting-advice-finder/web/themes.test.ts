// Checks the age page's themes: every point is shown, under every theme it's filed in, with unique anchors.
import { test } from "node:test";
import assert from "node:assert/strict";
import { THEMES, buildPage } from "./themes.ts";
import { TOPIC } from "./crying-0-3m.ts";

const topics = [TOPIC];
const themeIds = THEMES.map((t) => t.id);

test("every section belongs to a known theme, and alsoIn names other known themes", () => {
  for (const t of topics) {
    for (const s of t.sections) assert.ok(themeIds.includes(s.theme), `${t.id} ${s.id}: unknown theme ${s.theme}`);
    for (const p of t.points) {
      const home = t.sections.find((s) => s.id === p.section)!.theme;
      for (const a of p.alsoIn ?? []) {
        assert.ok(themeIds.includes(a), `${p.id}: unknown theme ${a}`);
        assert.notEqual(a, home, `${p.id}: alsoIn repeats its own section's theme`);
      }
    }
  }
});

test("every point is shown once as its own, and once under each extra theme", () => {
  const page = buildPage(topics);
  const shown = page.flatMap(({ theme, groups }) => groups.flatMap((g) => g.items.map((i) => ({ theme: theme.id, ...i }))));
  for (const t of topics) for (const p of t.points) {
    const mine = shown.filter((s) => s.point === p);
    assert.equal(mine.filter((s) => s.primary).length, 1, `${p.id}: not shown exactly once as its own`);
    const home = t.sections.find((s) => s.id === p.section)!.theme;
    assert.deepEqual(mine.map((s) => s.theme).sort(), [home, ...(p.alsoIn ?? [])].sort(), `${p.id}: wrong themes`);
  }
  const anchors = shown.map((s) => s.anchor);
  assert.equal(new Set(anchors).size, anchors.length, "duplicate anchors");
});
