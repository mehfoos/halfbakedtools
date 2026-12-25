// The inputs of all fifteen calculators: labels, limits and starting values, as in the design's "Inputs" tables.
// state.ts turns them into defaults, checks and page addresses; a calculator's form reads its labels from here.
import type { ChanceField, ChoiceField, Fields, NumberField, TextField } from "./state.ts";

const text = (label: string, value: string, help?: string): TextField => ({ type: "text", label, default: value, help });
const whole = (label: string, value: number | null, min: number, max: number, more: Partial<NumberField> = {}): NumberField => ({ type: "number", whole: true, label, default: value, min, max, ...more });
const positive = (label: string, value: number, help?: string): NumberField => ({ type: "number", label, default: value, above: 0, help });
const stretch = (label: string, value: number): NumberField => ({ type: "number", label, default: value, min: 1e-6, max: 1e9 });
const chance = (label: string, value: string, more: Partial<ChanceField> = {}): ChanceField => ({ type: "chance", label, default: value, ...more });
const choice = (label: string, value: string, options: [string, string][]): ChoiceField => ({ type: "choice", label, default: value, options });

const MILLION = 1e6;
const level = (label: string) => choice(label, "95", [["90", "90%"], ["95", "95%"], ["99", "99%"]]);
const which = (value: string) => choice("Exactly, at least or at most?", value, [["exactly", "Exactly"], ["least", "At least"], ["most", "At most"]]);
const ASK = "What do you want to know?";

export const FIELDS: Record<string, Fields> = {
  clue: {
    name: text("What might be true?", "There is a real fault"),
    common: chance("Before the clue, how often is it true in cases like this?", "2% (1 to 5)", { unsure: true }),
    clues: {
      type: "list", min: 1, max: 4, default: [{ label: "The warning light is on" }],
      item: { type: "group", fields: {
        label: text("What's the clue?", ""),
        seen: choice("What did you see?", "yes", [["yes", "The clue is there"], ["no", "The clue is missing"]]),
        know: choice("What do you know about the clue?", "rates", [["rates", "How often it shows up, as percentages"], ["counts", "Counts from a trial or a record"], ["ratio", "Only how much more often it shows up when it's true"], ["unknown", "Not how often it shows up by mistake"]]),
        hit: chance("When it's true, how often does the clue show up?", "90%", { unsure: true, help: "For a medical test this is its sensitivity." }),
        wrong: chance("When it isn't true, how often does the clue show up anyway?", "10%", { unsure: true, help: "For a medical test this is 100% minus its specificity." }),
        nT: whole("Cases where it was true", 120, 1, MILLION), cT: whole("Of those, how many showed the clue", 108, 0, MILLION),
        nF: whole("Cases where it wasn't true", 400, 1, MILLION), cF: whole("Of those, how many showed the clue", 20, 0, MILLION),
        ratio: positive("How many times as likely", 9, "Below 1 means it points the other way."),
      } },
    },
  },

  causes: {
    saw: { type: "list", label: "What did you see?", min: 1, max: 3, default: ["The engine doesn't turn over at all"], item: text("What did you see?", "") },
    causes: {
      type: "list", min: 2, max: 8,
      default: [
        { name: "A flat battery", common: 50, fit: ["95%"] }, { name: "A failed starter motor", common: 15, fit: ["80%"] },
        { name: "No fuel", common: 25, fit: ["2%"] }, { name: "Something else", common: 10, fit: ["30%"] }],
      item: { type: "group", fields: {
        name: text("Explanation", ""),
        common: { type: "number", label: "How common is it?", help: "Any scale works: the figures are shared out to add up to 100%.", default: 0, min: 0 },
        // One figure for each thing seen: always as many as `saw` has.
        fit: { type: "list", label: "If this is the explanation, how often would you see “{saw}”?", min: 1, max: 3, default: ["0%"], item: chance("If this is the explanation, how often would you see “{saw}”?", "0%") },
      } },
    },
  },

  rate: {
    name: text("What are you counting?", "Parts that fail"),
    k: whole("How many times did it happen?", 3, 0, MILLION),
    n: whole("Out of how many?", 40, 1, MILLION),
    more: { type: "flag", default: false },
    k2: whole("How many more times?", 2, 0, MILLION),
    n2: whole("Out of how many more?", 100, 1, MILLION),
    limit: chance("Compare with a limit (optional)", "10%", { optional: true }),
    m: whole("How many more tries are coming? (optional)", 10, 1, 1e5, { optional: true }),
    level: level("How sure should the range be?"),
  },

  period: {
    name: text("What are you counting?", "Breakdowns"),
    k: whole("How many happened?", 7, 0, MILLION),
    T: stretch("Over how long?", 1),
    unit: text("Unit of time (singular: year, month, hour)", "year"),
    t: stretch("How long is the coming stretch? (same unit)", 1),
    m: whole("Chance of this many or more (optional)", 12, 0, MILLION, { optional: true }),
    level: level("How sure should the ranges be?"),
  },

  compare: {
    what: text("What are you counting?", "Good reviews"),
    nameA: text("First group", "Seller A"),
    kA: whole("How many times?", 49, 0, 1e5), nA: whole("Out of how many?", 50, 1, 1e5),
    nameB: text("Second group", "Seller B"),
    kB: whole("How many times?", 1900, 0, 1e5), nB: whole("Out of how many?", 2000, 1, 1e5),
    level: level("How sure should the ranges be?"),
  },

  luck: {
    name: text("What counts as a hit?", "Heads"),
    k: whole("How many hits did you see?", 8, 0, MILLION),
    n: whole("Out of how many tries?", 10, 1, MILLION),
    p0: chance("If nothing special is going on, what's the chance of a hit each time?", "50%", { open: true }),
  },

  repeat: {
    name: text("What might happen?", "It fails"),
    p: chance("The chance each time", "1%", { unsure: true }),
    n: whole("How many tries?", 100, 1, MILLION),
    ask: choice(ASK, "once", [["once", "At least once"], ["number", "A number of times"], ["tries", "How many tries it takes"]]),
    k: whole("How many times?", 2, 0, MILLION), which: which("least"),
    target: chance("How sure do you want to be?", "95%", { open: true }),
    need: whole("That it happens at least this many times", 1, 1, 1000),
  },

  streak: {
    name: text("What counts as a hit?", "Heads"),
    p: chance("The chance of a hit each time", "50%", { open: true }),
    r: whole("How long a streak?", 6, 1, 1000),
    n: whole("In how many tries?", 100, 1, MILLION),
    kind: choice("Which streaks count?", "success", [["success", "Hits only"], ["either", "Hits or misses"]]),
  },

  several: {
    items: {
      type: "list", min: 2, max: 20,
      default: [{ name: "The supplier delivers on time", p: "90%" }, { name: "The weather holds", p: "80%" }, { name: "The permit arrives", p: "85%" }, { name: "Nobody is off sick", p: "95%" }],
      item: { type: "group", fields: { name: text("Name", ""), p: chance("Chance it happens", "", { unsure: true }) } },
    },
    ask: choice(ASK, "all", [["all", "All of them happen"], ["any", "At least one happens"], ["none", "None happens"], ["number", "A number of them"]]),
    k: whole("How many?", 2, 0, 20), which: which("least"),
  },

  count: {
    name: text("What are you counting?", "Power cuts"),
    rate: { type: "amount", label: "Average number", default: "2", unsure: true, min: 0 },
    per: positive("per", 1),
    unit: text("Unit of time (singular: year, month, hour)", "year"),
    t: positive("How long a period? (same unit)", 1),
    ask: choice(ASK, "none", [["any", "At least one"], ["none", "None"], ["number", "A number"]]),
    k: whole("How many?", 5, 0, 1e5), which: which("least"),
  },

  draw: {
    name: text("What are you looking for?", "Faulty parts"),
    N: whole("How many in the pool?", 200, 1, 1e9),
    K: whole("How many of those are the kind you're looking for?", 10, 0, 1e9),
    n: whole("How many are drawn?", 20, 1, MILLION),
    ask: choice(ASK, "none", [["any", "At least one"], ["none", "None"], ["number", "A number"]]),
    k: whole("How many?", 2, 0, MILLION), which: which("least"),
  },

  match: {
    thing: text("What might match?", "birthday"),
    n: whole("How many in the group?", 23, 1, MILLION),
    d: whole("How many possible values?", 365, 1, 1e12),
    target: chance("How big a group for this chance of a match? (optional)", "50%", { open: true, optional: true }),
  },

  choice: {
    unit: text("Unit (optional)", "£"),
    options: {
      type: "list", min: 2, max: 4,
      default: [
        { name: "Buy the warranty", outcomes: [{ label: "Otherwise", value: -80 }] },
        { name: "Go without", outcomes: [{ label: "It needs a repair", value: -400, chance: "15%" }, { label: "Otherwise", value: 0 }] }],
      item: { type: "group", fields: {
        name: text("Option", ""),
        // The last outcome is always "Otherwise": it takes whatever chance is left, so its own `chance` is never used.
        outcomes: { type: "list", min: 1, max: 6, default: [{ label: "Otherwise" }], item: { type: "group", fields: {
          label: text("What could happen?", ""),
          value: { type: "number", label: "What is it worth?", help: "Use a minus sign for a cost.", default: 0 },
          chance: chance("How likely?", "0%"),
        } } },
      } },
    },
  },

  risk: {
    name: text("Risk of what?", "the condition"),
    r0: chance("The starting risk, without the change", "1 in 10000", { unsure: true }),
    how: choice("How is the change stated?", "times", [["times", "It's multiplied: “doubles”, “3 times”"], ["percent", "A percentage up or down: “30% higher”"], ["both", "I know both risks"], ["or", "As an odds ratio"]]),
    times: positive("Multiplied by", 2),
    pc: { type: "number", label: "By how much? (%)", default: 30, min: 0 },
    dir: choice("Higher or lower?", "up", [["up", "Higher"], ["down", "Lower"]]),
    r1: chance("The new risk", "1 in 5000"),
    or: positive("Odds ratio", 2),
  },

  convert: {
    from: choice("What do you have?", "against", [["percent", "A percentage"], ["onein", "1 in N"], ["against", "Odds against: “4 to 1”"], ["for", "Odds in favour: “1 to 4”"], ["decimal", "Decimal betting odds: “5.0”"], ["fractional", "Fractional betting odds: “4/1”"], ["moneyline", "Moneyline odds: “+400”"]]),
    // One or two numbers, whichever the chosen form needs; their limits depend on the form, so the calculator checks them.
    a: { type: "number", label: "First number", default: 4 },
    b: { type: "number", label: "Second number", default: 1, above: 0 },
  },
};
