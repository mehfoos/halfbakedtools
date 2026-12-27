import { test } from "node:test";
import assert from "node:assert/strict";
import { advise, adviseMachine } from "./advise.ts";
import { OPTION_IDS, START, WASH_IDS, type MachineOption, type OptionId } from "./options.ts";
import { read, write } from "./state.ts";

const cards = (...ids: OptionId[]) => Object.fromEntries(advise(new Set(ids)).map((c) => [c.id, c]));
const heading = (id: string, ...ids: OptionId[]) => cards(...ids)[id]?.heading;
const text = (id: string, ...ids: OptionId[]) => cards(...ids)[id].texts.join(" ");

test("the starting ticks, and none", () => {
  assert.deepEqual(advise(new Set(START)).map((c) => c.heading), ["Bio", "Powder for whites, liquid or a colour powder for colours", "Never on towels. Elsewhere, try these first", "40 °C for whites and towels, 30 °C for everyday clothes"]);
  assert.deepEqual(advise(new Set()).map((c) => c.heading), ["Bio", "Powder or liquid", "Skip it", "30 °C for everyday clothes"]);
});

test("wool on its own never gets bio, bleach or a hot wash", () => {
  assert.equal(heading("type", "wool"), "A wool detergent");
  assert.equal(cards("wool").form, undefined);
  assert.equal(heading("temperature", "wool"), "As the care label says");
  assert.doesNotMatch(text("type", "wool"), /remove more stains/);
  assert.equal(heading("type", "wool", "white"), "Bio, plus a wool detergent");
  assert.match(text("temperature", "wool", "ill"), /keep them apart/);
});

test("clashing wishes: the safer one wins", () => {
  assert.equal(heading("conditioner", "skin", "soft"), "Skip it");
  assert.match(heading("conditioner", "night", "soft"), /^Never on children's nightwear/);
  for (const other of ["small", "skin", "cost"] as OptionId[]) assert.match(text("form", "child", other), /No capsules in your home/);
  assert.equal((text("form", "child", "small").match(/capsules/gi) ?? []).length, 1);
  assert.equal(cards("child").form.label, "Powder or liquid");
  assert.match(text("form", "ill", "colour"), /only for the ill person's load/);
  assert.match(heading("form", "ill", "colour"), /^Powder for washing after illness/);
});

test("bleach powder is never named for colours", () => {
  for (const extra of [[], ["cost"], ["eco"], ["white"], ["grease"], ["cool", "tea"]] as OptionId[][]) {
    const h = heading("form", "colour", ...extra).toLowerCase();
    assert.match(h, /(liquid or a colour powder for colours|a colour powder for colours|liquid for colours and)/, h);
  }
});

test("every single tick and pair gives complete cards with no repeated statement", () => {
  for (const a of OPTION_IDS) for (const b of OPTION_IDS) for (const c of advise(new Set([a, b]))) {
    assert.ok(c.heading && c.texts.length, `${a}, ${b}, ${c.id}`);
    assert.doesNotMatch(c.heading, /undefined|false|and and|, ,/);
    assert.equal(new Set(c.texts).size, c.texts.length);
  }
  assert.ok(WASH_IDS.length > 1);
});

test("machines", () => {
  const best = (...m: MachineOption[]) => adviseMachine(new Set(m)).best;
  assert.deepEqual([best("room", "often"), best("room", "batch"), best("room"), best(), best("often")], ["two", "two", "line", "washer-dryer", "washer-dryer"]);
});

test("the page address keeps every choice, and ignores what it doesn't know", () => {
  assert.equal(write(read("")), "");
  for (const q of ["?for=", "?for=white,wool", "?tab=claims", "?tab=machines&machine=", "?tab=machines&for=skin&machine=batch"]) assert.equal(write(read(q)), q);
  assert.deepEqual([...read("?for=wool,nonsense,<b>&tab=other").ticks], ["wool"]);
});
