// The inputs of every calculator: labels, limits and starting values, as in the design's "Inputs" tables.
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
const which = (value: string) => choice("Exactly, at least, at most or between?", value, [["exactly", "Exactly"], ["least", "At least"], ["most", "At most"], ["between", "Between"]]);
/** The two ends for "between", with the same limits as the single count. */
const span = (lo: number, hi: number, max: number) => ({ lo: whole("From how many?", lo, 0, max), hi: whole("To how many?", hi, 0, max) });
const target = (value: string, label = "How sure do you want to be?") => chance(label, value, { open: true });
const ASK = "What do you want to know?";
const start = choice("What did you know before this count?", "none", [["none", "Nothing: any rate was as plausible as any other"], ["earlier", "Something: earlier figures or a rough idea"]]);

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
        target: target("50%", "How sure do you want to be that it's true?"),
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
    ask: choice(ASK, "count", [["count", "The true rate, from a count"], ["plan", "How many to check, to be sure enough"]]),
    name: text("What are you counting?", "Parts that fail"),
    k: whole("How many times did it happen?", 3, 0, MILLION),
    n: whole("Out of how many?", 40, 1, MILLION),
    more: { type: "flag", default: false },
    k2: whole("How many more times?", 2, 0, MILLION),
    n2: whole("Out of how many more?", 100, 1, MILLION),
    start,
    r0: chance("About what rate did you expect?", "10%"),
    w0: { type: "number", label: "How many observations is that worth?", default: 20, above: 0, max: MILLION, help: "If it comes from a record, use the size of that record, or less if the record is from a different setting. If it is a rough idea, a small number such as 10 keeps it from outweighing what you count." },
    limit: chance("Compare with a limit (optional)", "10%", { optional: true }),
    m: whole("How many more tries are coming? (optional)", 10, 1, 1e5, { optional: true }),
    c: whole("How many times may it happen during the check?", 0, 0, 1000),
    level: level("How sure should the range be?"),
  },

  period: {
    ask: choice(ASK, "count", [["count", "The true rate, from a count"], ["plan", "How long to watch, to be sure enough"]]),
    name: text("What are you counting?", "Breakdowns"),
    k: whole("How many happened?", 7, 0, MILLION),
    T: stretch("Over how long?", 1),
    unit: text("Unit of time (singular: year, month, hour)", "year"),
    start,
    r0: { type: "number", label: "About what rate did you expect? (per unit of time)", default: 5, min: 0 },
    w0: { ...stretch("How long a record is that worth? (same unit)", 1), help: "If it comes from a record, use the length of that record, or less if the record is from a different setting." },
    t: stretch("How long is the coming stretch? (same unit)", 1),
    m: whole("Chance of this many or more (optional)", 12, 0, MILLION, { optional: true }),
    limit: stretch("The rate has to be below (per unit of time)", 1),
    c: whole("How many may happen while you watch?", 0, 0, 1000),
    level: level("How sure should the ranges be?"),
  },

  compare: {
    kind: choice("What did you count?", "share", [["share", "How many times out of a total"], ["time", "How many times in a stretch of time"]]),
    what: text("What are you counting?", "Good reviews"),
    nameA: text("First group", "Seller A"),
    kA: whole("How many times?", 49, 0, 1e5), nA: whole("Out of how many?", 50, 1, 1e5), eA: whole("How many times?", 7, 0, 1e5), TA: stretch("Over how long?", 1),
    nameB: text("Second group", "Seller B"),
    kB: whole("How many times?", 1900, 0, 1e5), nB: whole("Out of how many?", 2000, 1, 1e5), eB: whole("How many times?", 3, 0, 1e5), TB: stretch("Over how long?", 1),
    unit: text("Unit of time (singular: year, month, hour)", "year"),
    level: level("How sure should the ranges be?"),
  },

  luck: {
    name: text("What counts as a hit?", "Heads"),
    k: whole("How many hits did you see?", 8, 0, MILLION),
    n: whole("Out of how many tries?", 10, 1, MILLION),
    p0: chance("If nothing special is going on, what's the chance of a hit each time?", "50%", { open: true }),
    ask: choice(ASK, "seen", [["seen", "How unusual is a result I saw?"], ["rare", "What result would be unusual?"]]),
    cut: choice("How unusual?", "5", [["5", "Luck alone does it less than 1 time in 20"], ["1", "Less than 1 time in 100"], ["0.1", "Less than 1 time in 1,000"]]),
  },

  repeat: {
    name: text("What might happen?", "It fails"),
    p: chance("The chance each time", "1%", { unsure: true }),
    n: whole("How many tries?", 100, 1, MILLION),
    ask: choice(ASK, "once", [["once", "At least once"], ["number", "A number of times"], ["tries", "How many tries it takes"], ["needed", "What chance each time is needed"], ["allow", "How many to allow for"]]),
    k: whole("How many times?", 2, 0, MILLION), which: which("least"), ...span(1, 3, MILLION),
    target: target("95%"),
    need: whole("That it happens at least this many times", 1, 1, 1000),
  },

  streak: {
    name: text("What counts as a hit?", "Heads"),
    p: chance("The chance of a hit each time", "50%", { open: true }),
    r: whole("How long a streak?", 6, 1, 1000),
    n: whole("In how many tries?", 100, 1, MILLION),
    kind: choice("Which streaks count?", "success", [["success", "Hits only"], ["either", "Hits or misses"]]),
    ask: choice(ASK, "chance", [["chance", "The chance of a streak in a number of tries"], ["tries", "How many tries until a streak is likely"]]),
    target: target("50%"),
  },

  several: {
    items: {
      type: "list", min: 2, max: 20,
      default: [{ name: "The supplier delivers on time", p: "90%" }, { name: "The weather holds", p: "80%" }, { name: "The permit arrives", p: "85%" }, { name: "Nobody is off sick", p: "95%" }],
      item: { type: "group", fields: { name: text("Name", ""), p: chance("Chance it happens", "", { unsure: true }) } },
    },
    ask: choice(ASK, "all", [["all", "All of them happen"], ["any", "At least one happens"], ["none", "None happens"], ["number", "A number of them"]]),
    k: whole("How many?", 2, 0, 20), which: which("least"), ...span(2, 3, 20),
  },

  count: {
    name: text("What are you counting?", "Power cuts"),
    rate: { type: "amount", label: "Average number", default: "2", unsure: true, min: 0 },
    per: positive("per", 1),
    unit: text("Unit of time (singular: year, month, hour)", "year"),
    t: positive("How long a period? (same unit)", 1),
    ask: choice(ASK, "none", [["any", "At least one"], ["none", "None"], ["number", "A number"], ["allow", "How many to allow for"], ["long", "How long until it's likely"]]),
    k: whole("How many?", 5, 0, 1e5), which: which("least"), ...span(1, 3, 1e5),
    target: target("95%"),
    need: whole("At least this many", 1, 1, 1000),
  },

  draw: {
    name: text("What are you looking for?", "Faulty parts"),
    N: whole("How many in the pool?", 200, 1, 1e9),
    K: whole("How many of those are the kind you're looking for?", 10, 0, 1e9),
    n: whole("How many are drawn?", 20, 1, MILLION),
    ask: choice(ASK, "none", [["any", "At least one"], ["none", "None"], ["number", "A number"], ["draws", "How many to draw"]]),
    k: whole("How many?", 2, 0, MILLION), which: which("least"), ...span(1, 2, MILLION),
    target: target("95%"),
    need: whole("At least this many of them", 1, 1, MILLION),
  },

  match: {
    thing: text("What might match?", "birthday"),
    n: whole("How many in the group?", 23, 1, MILLION),
    d: whole("How many possible values?", 365, 1, 1e12),
    target: chance("How big a group for this chance of a match? (optional)", "50%", { open: true, optional: true }),
  },

  dice: {
    dice: {
      type: "list", min: 1, max: 4, default: [{ count: 2, sides: 6 }],
      item: { type: "group", fields: { count: whole("How many dice?", 1, 1, 50), sides: whole("How many sides each?", 6, 2, 100) } },
    },
    look: choice("What about them?", "total", [["total", "The total"], ["high", "The highest single roll"], ["low", "The lowest single roll"]]),
    which: choice("Exactly, at least, at most or between?", "exactly", [["exactly", "Exactly"], ["least", "At least"], ["most", "At most"], ["between", "Between"]]),
    // 5,000 is the largest total there can be: no more than 50 dice in all, with up to 100 sides each.
    k: whole("What number?", 7, 0, 5000),
    lo: whole("From what number?", 6, 0, 5000), hi: whole("To what number?", 8, 0, 5000),
  },

  set: {
    thing: text("What are you collecting?", "stickers"),
    m: whole("How many different kinds are there?", 6, 1, 1000),
    rare: choice("Are all kinds equally common?", "equal", [["equal", "Yes, as far as I know"], ["rare", "No: some kinds are rarer"]]),
    m2: whole("How many of the kinds are rare?", 1, 1, 30),
    times: { type: "number", label: "How many times less often does a rare kind turn up than a common one?", default: 10, min: 1, max: 100 },
    want: whole("How many different kinds do you want? (leave empty for all of them)", null, 1, 1000, { optional: true }),
    ask: choice(ASK, "picks", [["picks", "How many picks it takes"], ["chance", "My chance after a number of picks"]]),
    target: chance("How sure do you want to be?", "95%", { open: true }),
    n: whole("How many picks?", 20, 0, 1e5),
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

  unusual: {
    name: text("What is measured?", "Weight of a bag of flour"),
    unit: text("Unit (optional)", "g"),
    mean: { type: "number", label: "The average", default: 1005 },
    sd: positive("The usual spread (standard deviation)", 4, "About two in three values lie within one standard deviation of the average, and about 19 in 20 within two."),
    ask: choice(ASK, "value", [["value", "How unusual is one value?"], ["between", "What share lies between two values?"], ["cut", "What value cuts off a given share?"]]),
    x: { type: "number", label: "The value", default: 1000 },
    lo: { type: "number", label: "From", default: 1000 }, hi: { type: "number", label: "To", default: 1010 },
    share: chance("What share of values should be below it?", "95%", { open: true }),
  },

  overlap: {
    nameA: text("First thing", "It rains"), nameB: text("Second thing", "The train is late"),
    how: choice("What do you know?", "both", [["both", "The chance of each, and of both together"], ["given", "The chance of each, and of the second when the first happens"], ["indep", "The chance of each, and they don't affect each other"], ["counts", "Counts of how often each happened"]]),
    pA: chance("Chance of the first", "30%"), pB: chance("Chance of the second", "20%"),
    pBoth: chance("Chance of both together", "10%"),
    pBA: chance("When the first happens, the chance of the second", "50%"),
    nBoth: whole("Times both happened", 12, 0, MILLION), nA: whole("Times only the first happened", 24, 0, MILLION),
    nB: whole("Times only the second happened", 9, 0, MILLION), nNone: whole("Times neither happened", 75, 0, MILLION),
  },
};
