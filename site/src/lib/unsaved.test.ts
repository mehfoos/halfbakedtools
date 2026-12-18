import { test } from "node:test";
import assert from "node:assert/strict";
import { leavesPage, plainClick } from "./unsaved.ts";

const HERE = "https://halfbakedtools.com/tools/pdf-tools/merge/?a=1";

test("links to other pages leave the page", () => {
  assert.equal(leavesPage("/", HERE), true);
  assert.equal(leavesPage("../split/", HERE), true);
  assert.equal(leavesPage("https://example.org/", HERE), true);
  assert.equal(leavesPage("?a=2", HERE), true);
  assert.equal(leavesPage(HERE, HERE), true);   // the same address again reloads it
});

test("links within the page, new tabs, downloads and non-web links don't", () => {
  assert.equal(leavesPage("#options", HERE), false);
  assert.equal(leavesPage("/tools/pdf-tools/merge/?a=1#x", HERE), false);
  assert.equal(leavesPage("/", HERE, { target: "_blank" }), false);
  assert.equal(leavesPage("/", HERE, { target: "_self" }), true);
  assert.equal(leavesPage("blob:https://halfbakedtools.com/1", HERE), false);
  assert.equal(leavesPage("/file.pdf", HERE, { download: true }), false);
  assert.equal(leavesPage("mailto:a@example.org", HERE), false);
});

test("only plain left clicks are caught", () => {
  const base = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false };
  assert.equal(plainClick(base), true);
  assert.equal(plainClick({ ...base, ctrlKey: true }), false);
  assert.equal(plainClick({ ...base, metaKey: true }), false);
  assert.equal(plainClick({ ...base, button: 1 }), false);
  assert.equal(plainClick({ ...base, defaultPrevented: true }), false);
});
