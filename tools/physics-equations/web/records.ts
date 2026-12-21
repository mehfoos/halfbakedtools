// All the records, gathered from web/records/. Everything the tool shows is generated from these and from
// ../references.json (cited by id). See README.md, "Adding an equation".
import type { Entry } from "./records/types.ts";
import { MECHANICS } from "./records/mechanics.ts";
import { RELATIVITY } from "./records/relativity.ts";

export type * from "./records/types.ts";
export { CONSTANTS } from "./records/constants.ts";
export { QUANTITIES } from "./records/quantities.ts";
export { FAMILIES } from "./records/families.ts";
export { SUBJECTS, LEVELS } from "./records/subjects.ts";
export type { Subject, Topic } from "./records/subjects.ts";

export const ENTRIES: Entry[] = [...MECHANICS, ...RELATIVITY];

export const byId = <T extends { id: string }>(list: T[]): Record<string, T> => Object.fromEntries(list.map((x) => [x.id, x]));
