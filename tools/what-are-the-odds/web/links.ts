// Addresses within this tool. "g=0" means the visitor has skipped the guessing; links carry it to the next page.
import { FIELDS } from "./fields.ts";
import { encode, queryText, withPatch, type Patch } from "./state.ts";

const BASE = `${import.meta.env.BASE_URL}tools/what-are-the-odds/`;
export const indexHref = BASE;
export const methodsHref = `${BASE}methods/`;

/** A calculator's page, opened with an example's values if given. */
export const calcHref = (id: string, state: Record<string, Patch> = {}): string => `${BASE}${id}/${queryText(encode(FIELDS[id], withPatch(FIELDS[id], state)))}`;

/** Adds g=0 to every link on the page that leads to the finder or a calculator. */
export function carrySkip(root: ParentNode = document) {
  for (const a of root.querySelectorAll<HTMLAnchorElement>("main a[href], a.calc-link")) {
    const u = new URL(a.href);
    if (u.origin !== location.origin || !u.pathname.startsWith(BASE) || u.pathname === methodsHref || a.getAttribute("href")!.startsWith("#") || u.searchParams.get("g") === "0") continue;
    a.setAttribute("href", `${u.pathname}${u.search ? `${u.search}&` : "?"}g=0${u.hash}`);
  }
}
