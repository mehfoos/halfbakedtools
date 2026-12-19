// The age bands the tool covers, in order. A band is "live" once its page exists; until then the first page lists it
// as being prepared. Each live band has a page file (pages/<page>.astro), an entry in tool.json and a module
// web/age-<id>.ts with its topics, and is added to AGE_PAGES in web/ages.ts.
export type BandId = "0-3m" | "3-6m" | "6-12m" | "1-3y" | "3-5y" | "5-12y" | "13-17y";
export interface Band { id: BandId; page: string; title: string; short: string; live: boolean }

export const BANDS: Band[] = [
  { id: "0-3m", page: "0-3-months", title: "Babies, 0 to 3 months", short: "0 to 3 months", live: true },
  { id: "3-6m", page: "3-6-months", title: "Babies, 3 to 6 months", short: "3 to 6 months", live: true },
  { id: "6-12m", page: "6-12-months", title: "Babies, 6 to 12 months", short: "6 to 12 months", live: true },
  { id: "1-3y", page: "1-3-years", title: "Toddlers, 1 to 3 years", short: "1 to 3 years", live: true },
  { id: "3-5y", page: "3-5-years", title: "Preschoolers, 3 to 5 years", short: "3 to 5 years", live: true },
  { id: "5-12y", page: "5-12-years", title: "School-age children, 5 to 12 years", short: "5 to 12 years", live: true },
  { id: "13-17y", page: "13-17-years", title: "Teenagers, 13 to 17 years", short: "13 to 17 years", live: true },
];

export const bandById = (id: BandId): Band => BANDS.find((b) => b.id === id)!;
