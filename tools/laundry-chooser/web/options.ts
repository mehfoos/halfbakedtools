// What someone can tick, and the few facts worked out from it.
export const GROUPS = [
  { title: "What do you wash?", options: [
    { id: "white", label: "White things" }, { id: "colour", label: "Colours you want to keep bright" }, { id: "food", label: "Food, grass or blood stains" },
    { id: "tea", label: "Tea or wine stains" }, { id: "grease", label: "Oily or greasy stains" }, { id: "towel", label: "Towels" },
    { id: "bed", label: "Bedding, underwear or kitchen cloths" }, { id: "sport", label: "Sportswear" }, { id: "wool", label: "Wool or silk" },
    { id: "rain", label: "Waterproof jackets" }, { id: "night", label: "Children's nightwear, or flame-resistant items" }] },
  { title: "Who is at home?", options: [
    { id: "child", label: "A young child, or an adult with dementia or a learning disability" }, { id: "skin", label: "Someone with eczema or sensitive skin" },
    { id: "mite", label: "Someone allergic to dust mites" }, { id: "ill", label: "Someone with a stomach bug, or athlete's foot" }] },
  { title: "What matters to you?", options: [
    { id: "soft", label: "Softer clothes" }, { id: "cost", label: "Low cost" }, { id: "eco", label: "The environment" },
    { id: "cool", label: "Washing at 30 °C or cooler" }, { id: "small", label: "Mostly small loads" }, { id: "hard", label: "We have hard water" }] },
] as const;
export type OptionId = (typeof GROUPS)[number]["options"][number]["id"];
export const OPTION_IDS: OptionId[] = GROUPS.flatMap((g) => g.options.map((o) => o.id));
export const WASH_IDS: OptionId[] = GROUPS[0].options.map((o) => o.id);
export const START: OptionId[] = ["white", "colour", "towel", "soft"];

/** Worked out from the ticks: wool is the only thing washed; powder has a job; nothing points to powder or liquid. */
export type Derived = "only-wool" | "powder" | "no-form";
export type Answer = OptionId | Derived;
export const ANSWERS = {
  ...Object.fromEntries(GROUPS.flatMap((g) => g.options.map((o) => [o.id, o.label]))),
  "only-wool": "Wool or silk is the only thing ticked under “What do you wash?”",
  powder: "Something is ticked that powder suits best",
  "no-form": "Nothing is ticked that decides between powder and liquid",
} as Record<Answer, string>;

export const MACHINE_OPTIONS = [
  { id: "room", label: "I have room for two machines" }, { id: "often", label: "I'd tumble dry most weeks" }, { id: "batch", label: "I wash big loads" },
] as const;
export type MachineOption = (typeof MACHINE_OPTIONS)[number]["id"];
export const MACHINE_START: MachineOption[] = ["room", "often"];
