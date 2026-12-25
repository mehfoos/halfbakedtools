// Starts the page: the finder on the index page, or one calculator on its own page.
import { mountFinder } from "./finder.ts";
import { REGISTRY } from "./registry.ts";
import { mountCalculator } from "./ui.ts";

export const startFinder = (root: HTMLElement) => mountFinder(root);
export function startCalculator(root: HTMLElement) {
  const calc = REGISTRY[root.dataset.calculator ?? ""];
  if (calc) mountCalculator(root, calc);
}
