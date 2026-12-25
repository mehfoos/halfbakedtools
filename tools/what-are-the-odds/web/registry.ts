// The calculators that exist: every file in calcs/ except types, tests and files starting "_". Adding one needs no edit here.
import type { Calculator } from "./calcs/types.ts";

const found = import.meta.glob<Calculator>(["./calcs/*.ts", "!./calcs/*.test.ts", "!./calcs/_*.ts", "!./calcs/types.ts"], { eager: true, import: "default" });
export const REGISTRY: Record<string, Calculator> = Object.fromEntries(Object.entries(found).map(([path, c]) => {
  const id = path.split("/").at(-1)!.replace(/\.ts$/, "");
  if (c?.id !== id) throw new Error(`${path} must default-export a calculator with id "${id}"`);
  return [id, c];
}));
