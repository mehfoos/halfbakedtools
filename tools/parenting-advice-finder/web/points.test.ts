// How a body and a point are shown: names, never the modules' codes, and an age limit before the advice.
import { test } from "node:test";
import assert from "node:assert/strict";
import { AGE_PAGES } from "./ages.ts";
import { helpers, plainName, shownText, type Body } from "./points.ts";

test("a body's plain name drops its bracketed extra and its second publication", () => {
  assert.equal(plainName({ name: "Danish Health Authority (Sundhedsstyrelsen)" }), "Danish Health Authority");
  assert.equal(plainName({ name: "Health New Zealand (Te Whatu Ora), with the Ministry of Health poster" }), "Health New Zealand");
  assert.equal(plainName({ name: "1177" }), "1177");
});

test("'Bodies differ' names countries, and names bodies that are international or share a country", () => {
  const body = (code: string, name: string, country: string): Body => ({ code, name, country, refs: [] });
  const h = helpers([body("SST", "Danish Health Authority (Sundhedsstyrelsen)", "Denmark"), body("WHO", "World Health Organization", "International"),
    body("HNZ", "Health New Zealand (Te Whatu Ora)", "New Zealand"), body("KH", "KidsHealth (Paediatric Society of New Zealand)", "New Zealand")]);
  assert.equal(h.labelFor({ id: "x", section: "s", text: "t", says: { SST: true, WHO: true, HNZ: true, KH: true },
    differ: [{ text: "a", bodies: ["SST", "WHO"] }, { text: "b", bodies: ["HNZ", "KH"] }] }),
    "Bodies differ · Denmark, World Health Organization vs Health New Zealand, KidsHealth");
});

test("an age limit at the end of a point is shown first", () => {
  assert.equal(shownText("Say goodbye in the same way each time (agreed for 1-year-olds)."), "Agreed for 1-year-olds: Say goodbye in the same way each time.");
  assert.equal(shownText("Keep breaks (agreed for 6 to 12 years)."), "Agreed for ages 6 to 12: Keep breaks.");
  assert.equal(shownText("Keep consequences reasonable (agreed from age 6)."), "Agreed from age 6: Keep consequences reasonable.");
  assert.equal(shownText("Stay calm."), "Stay calm.");
});

test("no page shows a body's code in a label, and an age comes first in a point", () => {
  const codes = new Set(AGE_PAGES.flatMap((a) => a.topics.flatMap((t) => t.bodies.map((b) => b.code))).filter((c) => !["NHS", "1177", "UNICEF"].includes(c)));
  for (const a of AGE_PAGES) for (const t of a.topics) for (const p of t.points) {
    for (const w of t.labelFor(p)!.split(/[ ,]+/)) assert.ok(!codes.has(w), `${a.band.id} ${t.id} ${p.id}: label shows the code ${w}`);
    assert.ok(!shownText(p.text).includes("(agreed "), `${a.band.id} ${t.id} ${p.id}: age not moved`);
  }
});

test("notes, details, ranges and intros use each body's name, not its code or a short form", () => {
  const short = /\b(HSE|AAP|CPS|RCN|NL|SST|AEP|NZFH|HPB|HNZ|TWN|UY|CFA|KH|NZ)\b|Germany's centre/;
  // NJi is explained where it is used on the pages up to 3 years.
  const older = ["3-5y", "5-12y", "13-17y"];
  for (const a of AGE_PAGES) for (const t of a.topics) {
    const check = (x: string, where: string) => {
      assert.doesNotMatch(x, short, where);
      if (older.includes(a.band.id)) assert.doesNotMatch(x, /\bNJi\b/, where);
    };
    for (const s of t.sections) check(s.intro ?? "", `${a.band.id} ${t.id} section ${s.id}`);
    for (const p of t.points) for (const x of [p.text, p.note ?? "", ...Object.values(p.detail ?? {}), ...Object.values(p.range ?? {}), ...(p.differ ?? []).map((d) => d.text)])
      check(x as string, `${a.band.id} ${t.id} ${p.id}`);
  }
});

test("every body listed for a topic has a page in use: on a point, or in a link box", () => {
  for (const a of AGE_PAGES) for (const t of a.topics) for (const b of t.bodies) {
    assert.ok(b.refs.length > 0, `${a.band.id} ${t.id}: ${b.code} has no page`);
    assert.ok(t.points.some((p) => b.code in p.says) || t.signposts.some((g) => b.code in g.says), `${a.band.id} ${t.id}: ${b.code} isn't used`);
  }
});
