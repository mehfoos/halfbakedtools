// What someone chose, kept in the page address so it can be bookmarked or shared.
import { MACHINE_OPTIONS, MACHINE_START, OPTION_IDS, START, type MachineOption, type OptionId } from "./options.ts";

export const TABS = ["find", "claims", "machines"] as const;
export type Tab = (typeof TABS)[number];
export interface State { tab: Tab; ticks: Set<OptionId>; machine: Set<MachineOption> }

const MACHINE_IDS = MACHINE_OPTIONS.map((o) => o.id);
/** The ids named in a comma-separated value, in our order; the default if the address doesn't mention it. */
const pick = <T extends string>(value: string | null, ids: readonly T[], start: readonly T[]) =>
  new Set(value === null ? start : ids.filter((id) => value.split(",").includes(id)));

export function read(query: string): State {
  const q = new URLSearchParams(query);
  return { tab: TABS.find((t) => t === q.get("tab")) ?? "find", ticks: pick(q.get("for"), OPTION_IDS, START), machine: pick(q.get("machine"), MACHINE_IDS, MACHINE_START) };
}

export function write(s: State): string {
  const ticks = OPTION_IDS.filter((id) => s.ticks.has(id)).join(), machine = MACHINE_IDS.filter((id) => s.machine.has(id)).join();
  const parts = [s.tab !== "find" && `tab=${s.tab}`, ticks !== START.join() && `for=${ticks}`, machine !== MACHINE_START.join() && `machine=${machine}`].filter(Boolean);
  return parts.length ? `?${parts.join("&")}` : "";
}
