// What someone chose, kept in the page address so it can be bookmarked or shared.
import { BODIES, FOODS, type BodyId, type Place } from "./data.ts";

export interface State { tab: "one" | "all"; food: string; place: Place; country: BodyId | "" }
export const start = (): State => ({ tab: "one", food: "leftovers", place: "fridge", country: "" });

export function read(query: string): State {
  const q = new URLSearchParams(query), s = start();
  if (q.get("tab") === "all") s.tab = "all";
  if (q.get("in") === "freezer") s.place = "freezer";
  if (FOODS.some((f) => f.id === q.get("food"))) s.food = q.get("food")!;
  s.country = BODIES.find((b) => b.id === q.get("country"))?.id ?? "";
  return s;
}
export function write(s: State): string {
  const q = new URLSearchParams(), d = start();
  if (s.tab !== d.tab) q.set("tab", s.tab);
  if (s.food !== d.food) q.set("food", s.food);
  if (s.place !== d.place) q.set("in", s.place);
  if (s.country) q.set("country", s.country);
  return q.size ? `?${q}` : "";
}
