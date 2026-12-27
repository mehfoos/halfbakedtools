// Everything a visitor reads about probability, as data: the finder's questions, the calculators' texts, the examples
// and the traps. The wording is the design's; change it there first. {...} marks a value filled in when shown.
import type { Patch } from "./state.ts";

/* ---------- The finder ---------- */

export interface Option {
  label: string; hint?: string;
  /** Leads to a calculator or an ending ... */
  to?: string;
  /** ... opened with these values instead of the defaults ... */
  state?: Record<string, Patch>;
  /** ... or to another question. */
  next?: Question;
  /** Shown under the calculator's own description when it is reached this way. */
  extra?: string;
}
export interface Question { ask: string; options: Option[] }
/** An answer whose next question only chooses between uses of one calculator counts as leading to that calculator. */
export function direct(o: Option): Option {
  const first = o.next?.options[0];
  return first?.to && o.next!.options.every((x) => x.to === first.to) ? { label: o.label, to: first.to, state: first.state } : o;
}

const NEXT_PART = "This calculator's 'What to expect next' part answers your question.";
const NOT_WHETHER = "This doesn't give the chance that it's true. It shows how often luck alone would do it.";

export const TREE: Question = {
  ask: "What do you want to know?",
  options: [
    { label: "Is something true?", hint: "The test came back positive. Is it right?", next: {
      ask: "How many explanations are there?",
      options: [
        { label: "Two: it's true or it isn't", hint: "There's a fault, or there isn't", next: {
          ask: "What do you have to go on?",
          options: [
            { label: "A clue that can be wrong: a test, a sign, a report", hint: "The alarm sometimes goes off by mistake", to: "clue" },
            { label: "A run of results that might be luck", hint: "8 heads out of 10. Is the coin bent?", to: "luck", extra: NOT_WHETHER },
            { label: "Counts for two groups", hint: "A did better than B in a trial. Is A really better?", to: "compare" },
            { label: "Nothing yet, only a hunch", to: "noclue" },
          ] } },
        { label: "Several, and I want the likeliest", hint: "It won't start: battery, fuel or starter motor?", to: "causes" },
      ] } },
    { label: "How often does something really happen?", hint: "3 of 40 parts failed. What's the true failure rate?", next: {
      ask: "What have you counted?",
      options: [
        { label: "How many times out of a total", hint: "3 failed out of 40", to: "rate" },
        { label: "How many times in a stretch of time, with no total", hint: "7 breakdowns in a year", to: "period" },
        { label: "Counts for two groups, to compare them", hint: "3 of 40 here, 1 of 50 there", to: "compare" },
        { label: "Nothing yet, only a feeling", hint: "It seems to happen a lot", to: "nodata" },
        { label: "Counts over two stretches of time, to compare them", hint: "7 breakdowns last year, 3 this year. Is the rate really lower?", to: "compare", state: { kind: "time" } },
        { label: "Nothing yet: I'm planning how many to check", hint: "How many to test to show that under 1% fail?", to: "rate", state: { ask: "plan", limit: "1%" } },
        { label: "Nothing yet: I'm planning how long to watch", hint: "How long with no breakdowns to show it's under 1 a year?", to: "period", state: { ask: "plan" } },
      ] } },
    { label: "Will something happen?", hint: "Will it happen at least once this year?", next: {
      ask: "What do you know about the chance?",
      options: [
        { label: "The chance each time, and it stays the same", hint: "About 1 in 100 each time, like rolling a dice again", next: {
          ask: "What are you asking about?",
          options: [
            { label: "It happening at least once, or a certain number of times", hint: "At least one flood in 25 years", to: "repeat" },
            { label: "How many tries it will take", hint: "How many packs until I get the rare card?", to: "repeat", state: { ask: "tries" } },
            { label: "How good each try has to be", hint: "How reliable must each part be for all 20 to work?", to: "repeat", state: { name: "A part works", ask: "needed", n: 20, need: 20, target: "95%" } },
            { label: "How many to allow for", hint: "200 are invited: how many seats?", to: "repeat", state: { ask: "allow" } },
            { label: "A run of them in a row", hint: "Six losses in a row", to: "streak" },
            { label: "How many tries until a run in a row is likely", hint: "How many coin tosses until six heads in a row is likely?", to: "streak", state: { ask: "tries" } },
          ] } },
        { label: "The average number per day, month or year", hint: "About 2 power cuts a year", next: {
          ask: "What are you asking about?",
          options: [
            { label: "It happening at least once, not at all, or a certain number of times", hint: "A year with no power cuts", to: "count" },
            { label: "How many to allow for", hint: "How many power cuts should I be ready for this year?", to: "count", state: { ask: "allow" } },
            { label: "How long until it's likely", hint: "How long until a power cut is likely?", to: "count", state: { ask: "long" } },
          ] } },
        { label: "Several different things, each with its own chance", hint: "Five steps that all have to go right", to: "several" },
        { label: "Either of two things that can happen together", hint: "Rain, a late train, or both", to: "overlap" },
        { label: "Things picked from a fixed pool and not put back", hint: "Cards, raffle tickets, a batch of parts", next: {
          ask: "What are you asking about?",
          options: [
            { label: "What will be among the ones I pick", hint: "Are any of the 20 parts I check faulty?", to: "draw" },
            { label: "How many I need to pick", hint: "How many parts must I check to be likely to find a faulty one?", to: "draw", state: { ask: "draws" } },
          ] } },
        { label: "Dice", hint: "A total of 10 or more with three dice", to: "dice" },
        { label: "I'm collecting a whole set", hint: "How many packs until I have every sticker?", to: "set" },
        { label: "A coincidence: two things matching", hint: "Two people here share a birthday", to: "match" },
        { label: "Only counts from the past", hint: "It failed 3 times in 40", next: {
          ask: "What kind of counts?",
          options: [
            { label: "Times out of a total", hint: "3 failed out of 40", to: "rate", extra: NEXT_PART },
            { label: "Times in a stretch of time", hint: "7 breakdowns in a year", to: "period", extra: NEXT_PART },
          ] } },
        { label: "Nothing: it has never been tried", hint: "A first attempt at something new", to: "oneoff" },
        { label: "The chance changes as you go, and it isn't a fixed pool", hint: "Parts wear out", to: "changing" },
      ] } },
    { label: "Was that just chance?", hint: "Five wins in a row. Two colleagues with the same birthday.", next: {
      ask: "What surprised you?",
      options: [
        { label: "A count that looks too high or too low", hint: "8 heads out of 10", to: "luck", extra: NOT_WHETHER },
        { label: "The same result several times in a row", hint: "Five reds in a row at roulette", to: "streak" },
        { label: "Two things turned out the same", hint: "Two people in the room share a birthday", to: "match" },
        { label: "A busy or quiet spell", hint: "12 complaints in a month when 4 is usual", to: "count", state: { ask: "number", which: "least" },
          extra: "This shows how often a spell like that comes along at the usual rate. It doesn't give the chance that something has changed." },
        { label: "A measurement far from the usual", hint: "A bag that weighs 5 g less than the average", to: "unusual" },
        { label: "Nothing yet: I want to know what count would be unusual", hint: "How many heads out of 10 would be surprising?", to: "luck", state: { ask: "rare" } },
      ] } },
    { label: "What should I do?", hint: "Is the extended warranty worth paying for?", to: "choice" },
    { label: "What does this figure mean?", hint: "A headline says it doubles the risk", next: {
      ask: "What kind of figure?",
      options: [
        { label: "A change in risk: \"doubles\", \"30% higher\", \"halves\"", to: "risk" },
        { label: "Odds or a 1-in-so-many figure: \"5 to 1\", \"1 in 20\", \"evens\"", to: "convert" },
        { label: "A measurement against its average and spread", hint: "The average is 62 with a standard deviation of 9. How good is 80?", to: "unusual" },
      ] } },
    { label: "Something else", next: {
      ask: "Which is closest?",
      options: [
        { label: "The true value of something measured several times", hint: "Three scales give three different weights", to: "measure" },
        { label: "A total made of parts I can only guess", hint: "What will the new floor cost?", to: "estimate" },
        { label: "None of these", to: "none" },
      ] } },
  ],
};

export interface Ending { heading: string; text: string; button?: { label: string; to: string; state?: Record<string, Patch> } }

/** Where the finder ends when no calculator fits. */
export const ENDINGS: Record<string, Ending> = {
  noclue: { heading: "Nothing to calculate yet", text: "Without a clue, the best answer is simply how common it is in cases like yours. Look for that number first. Once you have a test, sign or report, come back and see how far it should move you." },
  nodata: { heading: "Count a few first", text: "A feeling can't be turned into a rate, but a small count can. Even seeing none in 20 tells you something.",
    button: { label: "See what none in 20 tells you", to: "rate", state: { k: 0, n: 20 } } },
  oneoff: { heading: "No calculation can answer this directly", text: "There's nothing to count yet. The nearest honest step is to find a group of similar attempts and count how many worked. That gives you a rate to start from.",
    button: { label: "Work out a rate from a count", to: "rate" } },
  changing: { heading: "No calculator here fits", text: "When each try changes the chance of the next, and it isn't a simple matter of drawing from a fixed pool, the calculators here give a wrong answer. Wear and tear, learning and fatigue need records of how the chance changes over time." },
  measure: { heading: "Not built yet", text: "Combining several measurements of the same thing, trusting the more precise ones more, is planned but not built. For one measurement set against a known average and spread, there is a calculator.",
    button: { label: "See how unusual one measurement is", to: "unusual" } },
  estimate: { heading: "Not built yet", text: "Adding up parts you can only guess, to get a realistic range for the total, is planned but not built." },
  none: { heading: "This tool may not cover it", text: "The calculators here cover yes-or-no chances, counts, dice and a single measurement on a bell curve. They don't cover averages of several measurements, predictions from trends, or anything that needs data you don't have. The list of every calculator at the bottom of the page shows what is here." },
};

/* ---------- The calculators ---------- */

export interface CalculatorText {
  id: string; name: string;
  /** The usual technical name: "Also called ...". */
  also: string;
  what: string; lede: string;
  /** Asked before the answer is shown (for `luck`, `askFewer` when it is about "or fewer", and `askAll` and `askNone` at the two ends). `traps` holds what is said afterwards, one per kind of question ("any" when there is one). */
  guess: { ask: string; askFewer?: string; askAll?: string; askNone?: string; traps: Record<string, string> } | null;
  /** The last line of every answer. */
  assumption: string;
  assumes: string[]; misleads: string[];
  /** "A different question needs a different method": what is different, and where to go. */
  related: { label: string; ids: string[] }[];
  /** For the methods page. Formulas are LaTeX between $ signs. `cite` lists what was read in a source (VERIFICATION.md says where); `unchecked` lists what was not, and shows as "Not yet checked"; `convention` is a choice the sources leave open, and shows as "Assumption". */
  method: { formula: string; symbols: string; more: string[]; cite: { id: string; note?: string }[]; unchecked?: string[]; convention?: string[] };
}

/** In the order of the list on the index page. */
export const CALCULATORS: CalculatorText[] = [
  {
    id: "clue", name: "A clue that can be wrong", also: "Bayes' rule",
    what: "Starts with how common something is, then works out how far a test result, sign or report should move you.",
    lede: "A positive test, a warning light, a witness: clues are sometimes wrong. This works out how likely the thing is once you've seen the clue.",
    guess: { ask: "Before you see the answer: how likely does it feel?", traps: {
      one: "It's tempting to answer {hit}, because the clue shows up that often when it's true. That leaves out how common it was to begin with, and how often the clue shows up anyway.",
      several: "Each clue moves the answer on from where the last one left it. That's why the starting point matters, and why the same clue shouldn't be counted twice.",
      missing: "It's tempting to treat a missing clue as proof that it isn't true. But the clue is sometimes missing when it is true, so some chance remains. How much depends on how likely it was to begin with.",
      ratio: "What you saw multiplies the odds you started with. Something that was rare to begin with can stay unlikely even after strong evidence.",
      backwards: "It's tempting to answer {almost}, by reading “{wrong} if it isn't true” as “{wrong} that it isn't true”. That figure says how rarely the clue turns up when it isn't true. It doesn't say how rarely it isn't true when the clue has turned up. How rare the thing was to begin with counts just as much.",
    } },
    assumption: "Assumes your starting figure fits cases like yours, and that the clue behaves in your case as it did in the figures you entered.",
    assumes: [
      "The thing is either true or not, with nothing in between.",
      "Your starting figure (how often it's true before the clue) is for cases like yours. A figure for the whole population can be far off for someone who already has symptoms, or a machine that is already making a noise.",
      "The clue's two figures were measured on cases like yours.",
      "With several clues: each is a separate check, given whether the thing is true. Two clues that tend to be wrong together count for less than the calculator gives them.",
    ],
    misleads: [
      "When the starting figure is a guess. The answer often depends on it more than on anything else: give it a range with \"I'm not sure\".",
      "When a rate comes from a tiny count. None in 5 is then treated as about 14%, which comes more from the starting point than from the count.",
      "When the same clue is counted twice: a repeated test that fails for the same reason, or two news reports copying one source.",
      "When you only looked for the clue because you already suspected the answer, or only noticed the clues that pointed one way.",
      "When the clue's figures come from a different setting. A test checked on very ill hospital patients can do worse on people with no symptoms.",
    ],
    related: [
      { label: "More than two possible explanations", ids: ["causes"] },
      { label: "Work out how often a clue is right from counts", ids: ["rate"] },
      { label: "The evidence is a run of results, not a single clue", ids: ["luck"] },
    ],
    method: {
      formula: String.raw`$P(H \mid E) = \dfrac{P(H)\,P(E \mid H)}{P(H)\,P(E \mid H) + P(\text{not } H)\,P(E \mid \text{not } H)}$; several clues: multiply each side by every clue's chance. Odds form: $\dfrac{P(H \mid E)}{P(\text{not } H \mid E)} = \dfrac{P(H)}{P(\text{not } H)} \times \dfrac{P(E \mid H)}{P(E \mid \text{not } H)}$.`,
      symbols: "H the thing that might be true; E what was seen; P(H) how often it's true before the clue; P(E | H) how often the clue shows up when it's true; P(E | not H) how often it shows up when it isn't.",
      more: [String.raw`Break-even false-alarm rate for a target t: $P(E \mid \text{not } H) = \dfrac{P(H)\,P(E \mid H)\,(1 - t)}{t\,(1 - P(H))}$. This is the odds form solved for $P(E \mid \text{not } H)$. The rearrangement is this site's own; putting its answer back into the first formula returns the target.`,
        "When a rate is given as a count, c times out of n, the rate used is $(c + 1)/(n + 2)$. That is the chance of seeing the clue in one more case, averaged over every rate the count leaves plausible from a flat start. It is the figure Bayes' rule needs, because the rule asks about one more case."],
      cite: [{ id: "openintro", note: "Bayes' theorem" }, { id: "grinstead-snell", note: "Bayes' formula" }, { id: "openstax-stats", note: "tree diagrams and the multiplication rule" },
        { id: "mit-1805-odds", note: "the odds form: the odds afterwards are the odds before multiplied by the ratio of the two chances of the clue" },
        { id: "mit-1805-prediction", note: "the chance in one more case as an average over the plausible rates" }, { id: "bda3", note: "that average from a flat start, (c + 1)/(n + 2) (section 2.1)" }],
    },
  },
  {
    id: "causes", name: "Several possible explanations", also: "Bayes' rule with more than two answers",
    what: "Shares out 100% between several explanations, from how common each is and how well each fits what you saw.",
    lede: "The car won't start. Is it the battery, the fuel or the starter motor? Give each explanation a starting weight and say how well it fits what you've seen.",
    guess: { ask: "Before you see the answer: how likely is “{first explanation}”?", traps: {
      any: "It's tempting to go by which explanation fits best, or by which was most common to begin with. The answer needs both: how common each one is, times how well it fits.",
    } },
    assumption: "Assumes the list covers every possible explanation and that exactly one of them is true.",
    assumes: [
      "Exactly one of the listed explanations is true. Add a \"something else\" line if you might have missed one.",
      "The \"how common\" figures are for cases like yours, before what you saw.",
      "With several things seen: each is a separate clue, given the explanation.",
    ],
    misleads: [
      "When the real explanation isn't on the list. Its share gets handed to the others.",
      "When two explanations can be true together. This shares 100% between explanations that exclude each other.",
      "When every \"how well it fits\" figure is a guess of about the same size. Then the answer just repeats your starting weights.",
    ],
    related: [
      { label: "Only two possibilities: true or not", ids: ["clue"] },
    ],
    method: {
      formula: String.raw`$P(A_i \mid B) = \dfrac{P(A_i)\,P(B \mid A_i)}{\sum_j P(A_j)\,P(B \mid A_j)}$.`,
      symbols: "A_i the explanations, exactly one of which is true; B what was seen; P(A_i) how common explanation i is beforehand; P(B | A_i) how often explanation i produces what was seen.",
      more: [],
      cite: [{ id: "openintro", note: "Bayes' theorem with several possible outcomes" }, { id: "grinstead-snell", note: "Bayes' formula with several hypotheses, and the Monty Hall problem" }],
    },
  },
  {
    id: "rate", name: "A rate from a count", also: "estimating a proportion",
    what: "Turns \"3 out of 40\" into the range the true rate could plausibly be in, and what to expect next. It can also plan how many to check.",
    lede: "You've seen it happen some number of times out of a total. The true rate is probably near what you saw, but not exactly. This shows how near.",
    guess: null,
    assumption: "Assumes every try had the same chance and that, before you counted, any rate was as plausible as any other.",
    assumes: [
      "Every try has the same underlying chance, and one try doesn't affect another.",
      "The tries you counted are a fair sample of the ones you care about, not picked because of how they turned out.",
      "With no starting view: before you counted, every rate from 0% to 100% was equally plausible. With plenty of data this hardly matters. With a handful of tries it pulls the answer towards 50%. The second figure given under the answer doesn't use this starting point.",
      "The number of tries wasn't decided by watching the results, such as stopping as soon as it looked good.",
      "With a starting view: that it is about the same thing as what you then counted. A rate from a different product, place or time may not carry over.",
    ],
    misleads: [
      "When the count is small. Try \"2 out of 2\" to see how wide the range is.",
      "When conditions change. Last year's rate may not be this year's.",
      "When the cases were hand-picked, or only the memorable ones were counted.",
      "When tries come in clumps. Ten parts from one bad batch are closer to one try than to ten.",
      "When a starting view is given more weight than it deserves. A hunch counted as 1,000 observations will drown out a real count of 50.",
      "When a starting view of a low rate is worth only a few observations. The answer then sits above the rate you typed, because some weight stays on every other rate. The page says what the start averages on its own.",
      "When a plan to check is changed after seeing the results. Stopping as soon as the figures look good, or checking more because they don't, makes the assurance weaker than it says.",
    ],
    related: [
      { label: "A count over time, with no total", ids: ["period"] },
      { label: "Two groups to compare", ids: ["compare"] },
      { label: "You already know the chance each time", ids: ["repeat"] },
    ],
    method: {
      formula: String.raw`with every rate equally plausible beforehand, after k in n the rate θ follows $\text{Beta}(k + 1,\; n - k + 1)$; chance on the next try $\dfrac{k + 1}{n + 2}$; chance of j in the next m tries $\dbinom{m}{j}\dfrac{B(k + 1 + j,\; n - k + 1 + m - j)}{B(k + 1,\; n - k + 1)}$.`,
      symbols: "k times it happened; n tries; θ the true rate; B the beta function; z 1.645, 1.960 or 2.576 for 90%, 95% or 99%.",
      more: [String.raw`Wilson's interval: $\dfrac{\hat p + \frac{z^2}{2n} \pm z\sqrt{\frac{\hat p(1 - \hat p)}{n} + \frac{z^2}{4n^2}}}{1 + \frac{z^2}{n}}$, $\hat p = k/n$.`, String.raw`$1 - (1 - L)^{1/n}$ (none seen: the classical one-sided limit at level L). It solves the exact one-sided equation with no events counted, $(1 - p)^n = 1 - L$.`,
        String.raw`With a starting view: an expected rate $r_0$ counted as $w_0$ observations is added to the flat start as if it were earlier counts, giving $\text{Beta}(1 + r_0 w_0 + k,\ 1 + (1 - r_0) w_0 + n - k)$. The range, the chance on the next try and the forecast for further tries are read from that curve in the same way.`,
        String.raw`Because the flat start stays in, the expected rate $r_0$ is the peak of the starting curve, not its average. Before any count the average is $(1 + r_0 w_0)/(2 + w_0)$, which lies between $r_0$ and 50%: for 4% counted as 100 observations it is 4.9%. The page states this figure whenever it differs from the rate you typed. Another accepted choice, $\text{Beta}(r_0 w_0,\ (1 - r_0) w_0)$, averages exactly $r_0$, but it gives no usable range when the view is worth very little and it does not join up with the answer given without a starting view. Choosing the first is this site's own decision.`,
        "With none seen the range is given as “below”, and with every one seen as “above”, whatever the starting view, so that it can be set beside the range from the count alone.",
        "How many to check: the smallest $n$ at which, after $c$ in $n$, the chance that the rate is at or below the limit reaches the chosen level. The classical figure is the smallest $n$ at which $c$ or fewer in $n$ would have a chance of at most 100% minus the level if the rate were exactly the limit."],
      cite: [{ id: "mit-1805", note: "the beta distribution from a flat start" }, { id: "siegrist", note: "the range from the updated distribution, the chance on the next try and the beta-binomial distribution" }, { id: "nist-handbook", note: "Wilson's interval and the exact binomial limits" },
        { id: "bda3", note: "a starting view as earlier counts added to the flat start (section 2.4)" }, { id: "thulin", note: "the equation for the exact one-sided limit, which the limit with none seen and the classical number of checks both solve (equation 5)" }],
    },
  },
  {
    id: "period", name: "A count over time", also: "estimating a Poisson rate",
    what: "Turns \"7 in a year\" into the range the true yearly rate could be in, and how many to expect next year. It can also plan how long to watch.",
    lede: "You've counted how often something happened over a stretch of time: breakdowns in a year, calls in an hour. This shows what the true rate could be and what to expect next.",
    guess: null,
    assumption: "Assumes events come independently at a steady average rate and that, before you counted, any rate was as plausible as any other.",
    assumes: [
      "Events happen one at a time and independently: one doesn't make another more or less likely soon after.",
      "The average rate is steady across the time you counted and the time ahead: no trend, no seasons, no change in conditions.",
      "With no starting view: before you counted, every rate was equally plausible. That starting point pulls the rate up, as if one more event had been counted. With a handful of events that matters. The second range (the classical one) doesn't use it.",
      "With a starting view: that it is about the same thing as what you then counted. A rate from a different product, place or time may not carry over.",
    ],
    misleads: [
      "When events come in clusters: storms, outbreaks, a fault that causes more faults. Real counts then swing more than this shows.",
      "When the rate is drifting. A count from five years ago may describe a different world.",
      "When the stretch you counted was picked because it looked unusual.",
      "When there's a ceiling. If only 10 machines can break down, use \"A rate from a count\" instead.",
      "When a starting view is given more weight than it deserves. A hunch counted as 1,000 observations will drown out a real count over a year.",
      "When a plan to check is changed after seeing the results. Stopping as soon as the figures look good, or checking more because they don't, makes the assurance weaker than it says.",
    ],
    related: [
      { label: "A count out of a total", ids: ["rate"] },
      { label: "You already know the average rate", ids: ["count"] },
    ],
    method: {
      formula: String.raw`with every rate equally plausible beforehand, after k events in time T the rate λ follows $\text{Gamma}(k + 1,\; T)$; the number N in a coming time t has $P(N = j) = \dbinom{j + k}{j}\left(\dfrac{T}{T + t}\right)^{k + 1}\left(\dfrac{t}{T + t}\right)^{j}$.`,
      symbols: "k events counted; T how long you counted; λ the true rate per unit of time; t the coming stretch; α 1 minus the level.",
      more: [String.raw`Classical range: lower end the $\alpha/2$ point of $\text{Gamma}(k, T)$, upper end the $1 - \alpha/2$ point of $\text{Gamma}(k + 1, T)$.`,
        "The flat start is a gamma curve with shape 1 and rate 0: no earlier events in no earlier time. On its own that is not a proper distribution, but it becomes one as soon as any time has been counted. The formula for the number in a coming stretch is the source's negative binomial distribution with shape $k + 1$.",
        String.raw`With a starting view: an expected rate $r_0$ counted as a record of length $w_0$ gives $\text{Gamma}(1 + r_0 w_0 + k,\ w_0 + T)$. Because the flat start stays in, $r_0$ is the peak of the starting curve, not its average: before any count the average is $r_0 + 1/w_0$, and the page states it. With none seen the range is given as “below”, whatever the starting view.`,
        String.raw`How long to watch: the chance that the rate is at or below the limit, after $c$ events in a time $T$, reaches the level $L$ when $(w_0 + T) \times \text{limit}$ equals the $L$ quantile of a gamma curve with shape $1 + r_0 w_0 + c$ and rate 1. From the flat start this is the same length as the classical test plan.`],
      cite: [{ id: "siegrist", note: "the gamma distribution for a rate of events, and the range from it" }, { id: "nist-handbook", note: "the classical limits, and the limit when none were seen" },
        { id: "bda3", note: "a gamma starting view as earlier counts and time, and the negative binomial distribution for the number still to come (section 2.6); the same with a length of time (section 2.7); starting views that are not proper distributions (section 2.8)" }, { id: "nist-handbook", note: "how long a test must run for a given number of failures (section 8.3.1.1), and a gamma starting view built from earlier results (sections 8.2.5 and 8.4.6)" }],
    },
  },
  {
    id: "compare", name: "Is A really better than B?", also: "comparing two rates",
    what: "Takes a count for each of two groups, out of a total or over a stretch of time, and shows how likely it is that one truly has the higher rate, and by how much.",
    lede: "Two sellers, two routes, two versions of a page: each has a count out of a total, or a count over a stretch of time. The one that looks better in a small sample isn't always better. This shows how sure you can be.",
    guess: { ask: "Before you see the answer: how likely is it that “{nameA}” really has the higher rate?", traps: {
      any: "Two counts rarely come out equal, even when nothing differs. How much a gap means depends on how many tries are behind it.",
      time: "Two counts rarely come out equal, even when nothing differs. How much a gap means depends on how large the counts are.",
      small: "The bigger percentage isn't always the safer bet. A small sample can look perfect by luck, and a large one pins its rate down far more tightly.",
    } },
    assumption: "Assumes the two groups differ only in the thing you're comparing, that each count is a fair sample and that, before you counted, any rate was as plausible as any other.",
    assumes: [
      "Within each group, every try has the same underlying chance and tries don't affect each other.",
      "Each count is a fair sample of its group.",
      "The two groups are separate: nothing is counted in both.",
      "Before you counted, every rate was equally plausible for each group.",
      "You didn't stop counting at the moment one side pulled ahead.",
      "For counts over time: events happen one at a time and independently, at a steady rate within each stretch.",
    ],
    misleads: [
      "When the counts are tiny. The answer then comes mostly from the starting point: 1 of 1 against 0 of 1 already gives 83%.",
      "When the groups differ in other ways. If seller A ships only small items and seller B ships furniture, a gap in reviews may come from that and not from the seller. A real difference is not proof of a cause.",
      "When you compare many pairs and report only the one with the biggest gap.",
      "When a real gap is too small to matter. \"Almost certainly higher\" can still mean higher by a hair: look at the size of the gap, not only the chance.",
      "When a hidden split reverses the picture. One group can do better inside every subgroup and still worse overall, if the subgroups are mixed differently. This is called Simpson's paradox.",
      "When the two stretches of time differ in more than length: a busy season against a quiet one.",
      "When the stretches are of very different length and a count is small. A short stretch with no events says little: nothing happening in a month is what you would expect of something that happens twice a year. The calculator then says there are too few events, and gives no figure.",
    ],
    related: [
      { label: "One group only", ids: ["rate"] },
      { label: "Compare one count with a known chance", ids: ["luck"] },
    ],
    method: {
      formula: String.raw`$\theta_A \sim \text{Beta}(k_A + 1, n_A - k_A + 1)$ and $\theta_B \sim \text{Beta}(k_B + 1, n_B - k_B + 1)$, independent; $P(\theta_A > \theta_B) = \int_0^1 f_A(x)\,F_B(x)\,dx$; $P(\theta_A - \theta_B \le d) = \int_0^1 f_B(y)\,F_A(y + d)\,dy$.`,
      symbols: "f the density and F the cumulative distribution of each group's rate; d a gap.",
      more: ["The first integral has no general short form, so it is worked out by computer. The second, for the gap, is the same definition applied to the difference of the two rates. It is this site's own, and is checked as described under “What has been checked”.",
        String.raw`Counts over time: each rate follows $\text{Gamma}(k + 1, T)$ from a flat start, so $T_A\lambda_A$ and $T_B\lambda_B$ are independent gamma quantities on the same scale. For two such quantities $X$ and $Y$, $X / (X + Y)$ follows a beta curve, which gives $P(\lambda_A > \lambda_B) = 1 - I_{T_A/(T_A+T_B)}(k_A + 1,\ k_B + 1)$, and the range for $\lambda_A / \lambda_B$ as $\dfrac{T_B}{T_A} \cdot \dfrac{v}{1 - v}$ with $v$ a quantile of $\text{Beta}(k_A + 1, k_B + 1)$.`,
        String.raw`The flat start counts as one extra event on each side however long each stretch was, so with a small count and stretches of different length it can decide the answer. As a guard the chance is worked out a second time with no extra event, $1 - I_{T_A/(T_A+T_B)}(k_A,\ k_B)$, which is 0% for a side that saw none against one that saw some. If the two differ by more than 5 percentage points, or neither side saw any events, the calculator gives no figure and says there are too few events. The guard and its 5 points are this site's own choice. The independent reviewer tried it on 16,359 combinations of counts up to 1,000 and stretches up to 100,000 times apart: wherever a figure is given, it does not point against the rates that were counted by more than 60 to 40.`],
      cite: [{ id: "mit-1805", note: "the beta distribution for each group's rate" }, { id: "siegrist", note: "the same, and ranges from it" }, { id: "siegrist", note: "the ratio X / (X + Y) of two gamma quantities follows a beta distribution (section 5.17)" }, { id: "cook-beta", note: "the chance that one rate is above the other as this integral, with no short form in general (equation 1)" }],
    },
  },
  {
    id: "luck", name: "Could it just be luck?", also: "a binomial test, a p-value",
    what: "Shows how often chance alone would give a count as high as yours, or as low, and which counts would be unusual.",
    lede: "Eight heads in ten tosses. A coin doing nothing special will do that now and then. This shows how often, so you can judge whether \"just luck\" is a believable explanation.",
    guess: { ask: "Before you see the answer: if nothing special is going on, how often would you see {k} or more out of {n}?",
      askFewer: "Before you see the answer: if nothing special is going on, how often would you see {k} or fewer out of {n}?",
      askAll: "Before you see the answer: if nothing special is going on, how often would you see all {n}?",
      askNone: "Before you see the answer: if nothing special is going on, how often would you see none out of {n}?", traps: {
      any: "Lopsided results are more common than they feel, especially in short runs. And however rare, this figure is not the chance that it was luck.",
    } },
    assumption: "Assumes each try is independent with the same chance, and that you chose what to test before seeing the result.",
    assumes: [
      "Each try is independent and has the same chance.",
      "You know the chance when nothing special is going on.",
      "You chose this result, and which direction counts, before seeing it.",
    ],
    misleads: [
      "When you noticed the pattern first and tested it afterwards. Among enough coins, players or days, something will always look remarkable.",
      "When the figure is read as \"the chance it was luck\" or \"the chance the coin is fair\". It is neither.",
      "When you kept going until the result looked striking, then stopped.",
      "When a tiny, unimportant effect is measured over a huge number of tries. Rare under \"nothing special\" doesn't mean large.",
      "When the cut-off is chosen after seeing the result. Decide what would count as unusual before you look.",
    ],
    related: [
      { label: "What is the true rate, then?", ids: ["rate"] },
      { label: "How likely is it that something special is going on?", ids: ["clue"] },
      { label: "The surprise is a run in a row", ids: ["streak"] },
    ],
    method: {
      formula: String.raw`$P(X \ge k) = \sum_{j = k}^{n} \dbinom{n}{j} p_0^{\,j} (1 - p_0)^{n - j}$.`,
      symbols: "X the number of hits in n tries when the chance each time is p_0; k the number seen.",
      more: [String.raw`$P(|X - np_0| \ge |k - np_0|)$ (both directions).`,
        "What result would be unusual: the smallest count whose \"this many or more\" chance is no more than half the chosen figure, and the largest count whose \"this many or fewer\" chance is no more than the other half."],
      cite: [{ id: "openintro", note: "the binomial distribution and the meaning of a p-value" }, { id: "openstax-stats", note: "conditions for the binomial distribution" }, { id: "fay", note: "the different ways of working out a both-directions figure" }],
      convention: ["There is more than one accepted way to work out the both-directions figure. The source describes three and says there are others, one of which ranks results by a standard score. The figure here uses that one: it counts every result at least as far from the average as yours. When the chance each time is 50% all of these agree. When it isn't, other software can give a slightly different figure.",
        "“What result would be unusual?” uses another of those ways, which the source calls central: it splits the chosen figure evenly between the two ends. So for a count near the edge the two questions can disagree. With a chance of 1 in 4 each time and 20 tries, 1 or fewer is listed as unusual at 5% (its chance is 2.4%, under the 2.5% for that end), while entering 1 of 20 as a result gives 6.5% in both directions."],
    },
  },
  {
    id: "repeat", name: "A chance, repeated", also: "the binomial method",
    what: "Works out how a chance builds up over many tries: at least once, a number of times, or how many tries it takes. It also works backwards: the chance needed each time, or how many to allow for.",
    lede: "A small chance, taken many times, stops being small. Enter the chance each time and the number of tries.",
    guess: { ask: "Before you see the answer: how likely does it feel?", traps: {
      once: "It's tempting to multiply the chance by the number of tries. That counts the times it would happen twice or more as extra chances, and it can even pass 100%. The right way is to work out the chance it never happens, and take that from 100%.",
      number: "The single most likely count is often quite unlikely itself, because the chance is spread over many possible counts.",
    } },
    assumption: "Assumes the chance is the same every time and that one try doesn't affect the next.",
    assumes: [
      "The chance is the same on every try.",
      "Tries are independent: the result of one doesn't change the chance on another.",
      "You know the chance. If it comes from a count, use \"A rate from a count\", which carries the uncertainty through.",
    ],
    misleads: [
      "When tries share a cause. Twenty flights through one storm aren't twenty separate chances.",
      "When the chance changes with wear, practice or fatigue.",
      "When a yearly chance is read as a schedule. A \"1-in-100-year\" flood can come two years running.",
      "When things are drawn from a small fixed pool and not put back. Use \"Drawing without putting back\".",
      "When \"how many to allow for\" is read as a promise. Allowing for the 95% figure still leaves 1 time in 20 when it isn't enough.",
      "When tries go together. Guests who come in pairs or families turn up or stay away together, so the number who come swings more than this says.",
    ],
    related: [
      { label: "The chance comes from a count", ids: ["rate"] },
      { label: "The chances differ from try to try", ids: ["several"] },
      { label: "A run in a row", ids: ["streak"] },
      { label: "A fixed pool, nothing put back", ids: ["draw"] },
      { label: "An average rate over time, not a number of tries", ids: ["count"] },
    ],
    method: {
      formula: String.raw`$P(\text{at least once}) = 1 - (1 - p)^n$; $P(X = k) = \dbinom{n}{k} p^k (1 - p)^{n - k}$; fewest tries for a target t of at least once: the smallest whole n with $1 - (1 - p)^n \ge t$; average wait for the first $1/p$.`,
      symbols: "p the chance each time; n the number of tries; X how many times it happens.",
      more: ["Between a and b: the same formula added up for every count from a to b.",
        "Working backwards: the chance needed each time is the p at which the chance of at least k in n equals the target, found by a search (for all n of n it is the n-th root of the target). \"How many to allow for\" is the smallest m at which the chance of m or fewer reaches the target."],
      cite: [{ id: "openintro", note: "the complement rule, the binomial distribution and the average wait" }, { id: "openstax-stats", note: "conditions for the binomial and geometric distributions" }],
    },
  },
  {
    id: "streak", name: "A run in a row", also: "runs in a series of tries",
    what: "Works out the chance of a streak, such as six wins in a row, turning up somewhere in a longer series, or how long a series makes one likely.",
    lede: "Streaks feel as if they mean something. But in a long enough series, chance alone produces them more often than most people expect.",
    guess: { ask: "Before you see the answer: how likely does it feel?", traps: {
      any: "Streaks are far more common than they feel. In a long series, it's the absence of streaks that would be odd.",
      rare: "Not every streak is likely. How likely depends sharply on its length and on how long the series is: compare the other lengths below.",
    } },
    assumption: "Assumes the chance is the same every time and that one try doesn't affect the next.",
    assumes: [
      "The chance of a hit is the same on every try.",
      "Tries are independent: a hit doesn't make the next hit more or less likely.",
    ],
    misleads: [
      "When it's read backwards. If chance alone often produces a streak like this, the streak is weak evidence of a “hot hand” or a fixed game. It doesn't rule one out either.",
      "When you only start counting after noticing a streak.",
      "When the chance drifts with form, fatigue or conditions.",
    ],
    related: [
      { label: "How many hits in total, not in a row", ids: ["repeat"] },
      { label: "Is the overall count surprising?", ids: ["luck"] },
    ],
    method: {
      formula: String.raw`with $a_i$ the chance of no run of r hits in i tries: $a_i = 1$ for $i < r$, $a_r = 1 - p^r$, $a_i = a_{i-1} - (1 - p)\,p^r\,a_{i-r-1}$ for $i > r$; the answer is $1 - a_n$. Average wait $\dfrac{p^{-r} - 1}{1 - p}$.`,
      symbols: "p the chance of a hit; r the streak length; n the number of tries.",
      more: [String.raw`Why the step works: a first streak ending exactly at try i needs no streak in the first i − r − 1 tries, then a miss, then r hits.`,
        "How many tries: the same steps, stopped at the first length where the chance of a streak reaches the target."],
      cite: [{ id: "villarino", note: "the step-by-step formula (equation 1)" }, { id: "mane", note: "the average wait (equation 11)" }, { id: "openintro", note: "the two rules the step is built from: adding the chances of outcomes that can't happen together, and multiplying the chances of independent ones" }],

    },
  },
  {
    id: "several", name: "Several different chances", also: "combining independent events",
    what: "Combines things that each have their own chance: all of them happening, at least one, none, or so many of them.",
    lede: "A plan with steps that must all go right. Backups, any one of which would do. Each has its own chance. This combines them, and shows how much the answer depends on their being truly separate.",
    guess: { ask: "Before you see the answer: how likely does it feel?", traps: {
      all: "Chances multiply. Several “probably fine” steps make an “often not fine” whole, and several unlikely things all happening together is far rarer than any one of them.",
      any: "Separate chances build up faster than they feel.",
      number: "Chances for separate things combine in ways that are hard to feel. The chart shows how the chance is spread over the possible counts.",
    } },
    assumption: "Assumes the items are independent: one happening doesn't change the chance of another.",
    assumes: [
      "The items are independent: knowing that one happened tells you nothing about the others.",
      "Each chance is for the same occasion or period.",
    ],
    misleads: [
      "When the items share a cause. If one late delivery makes the others late too, good and bad outcomes both come in bunches, and the multiplied figure is off. The \"anywhere from\" range shows how far the answer can move.",
      "When the chances are hopeful guesses. Errors multiply along with the chances.",
      "When a failed step can be retried or worked around. Then \"all must go right\" is too strict.",
    ],
    related: [
      { label: "The same chance every time", ids: ["repeat"] },
      { label: "One thing is evidence for another", ids: ["clue"] },
    ],
    method: {
      formula: String.raw`independent events: $P(\text{all}) = \prod_i p_i$; $P(\text{at least one}) = 1 - \prod_i (1 - p_i)$. Whatever the dependence: $\max\!\left(0, \sum_i p_i - (m - 1)\right) \le P(\text{all}) \le \min_i p_i$ and $\max_i p_i \le P(\text{at least one}) \le \min\!\left(1, \sum_i p_i\right)$.`,
      symbols: "p_i the chance of item i; m the number of items.",
      more: [],
      cite: [{ id: "openintro", note: "the multiplication rule for independent events and the complement rule" }, { id: "siegrist", note: "the limits whatever the dependence: Boole's and Bonferroni's inequalities and the increasing property" }, { id: "openstax-stats", note: "independent events" }],
    },
  },
  {
    id: "count", name: "How many in a period", also: "the Poisson method",
    what: "From an average rate, such as 2 a year, works out the chance of none, of at least one, or of any number in a period. It also works backwards: how many to allow for, or how long until one is likely.",
    lede: "Something happens about twice a year on average. What's the chance of none next year, or of five? This works it out from the average alone.",
    guess: { ask: "Before you see the answer: how likely does it feel?", traps: {
      any: "An average isn't a schedule. Quiet stretches and busy ones are both normal, and a long gap doesn't make the next one due.",
    } },
    assumption: "Assumes events come independently at a steady average rate.",
    assumes: [
      "Events happen one at a time and independently: one doesn't make another more or less likely soon after.",
      "The average rate is steady over the period.",
      "You know the average. If it comes from a count, use \"A count over time\", which carries the uncertainty through.",
    ],
    misleads: [
      "When you ask because a count already struck you as high. Among many months, one will look like this.",
      "When events come in clusters, or one sets off another.",
      "When the rate has seasons or a trend and the period isn't a typical one.",
      "When there's a ceiling on how many can happen. With only a few chances for it to happen, use \"A chance, repeated\".",
    ],
    related: [
      { label: "The average comes from a count", ids: ["period"] },
      { label: "A fixed number of tries, each with a chance", ids: ["repeat"] },
    ],
    method: {
      formula: String.raw`$P(X = k) = \dfrac{\mu^k e^{-\mu}}{k!}$, $\mu = \text{rate} \times \text{time}$; $P(\text{none}) = e^{-\mu}$.`,
      symbols: "μ the average number in the period; X the number that happen.",
      more: ["Between a and b: the same formula added up for every count from a to b.",
        "Working backwards: \"how many to allow for\" is the smallest m at which the chance of m or fewer reaches the target. \"How long\" finds the average μ at which the chance of at least k equals the target (for at least one, μ = −ln(1 − target)), then the period that has that average."],
      cite: [{ id: "openintro", note: "the Poisson distribution" }, { id: "openstax-stats", note: "conditions for the Poisson distribution" }],
    },
  },
  {
    id: "draw", name: "Drawing without putting back", also: "the hypergeometric method",
    what: "For picking from a fixed pool where each pick changes what's left: cards, raffle tickets, lottery balls, samples from a batch. It also shows how many to draw to be fairly sure of finding one.",
    lede: "When things are drawn from a fixed pool and not put back, each draw changes the chances for the next. Say how big the pool is, how many of it you care about, and how many are drawn.",
    guess: { ask: "Before you see the answer: how likely does it feel?", traps: {
      any: "With a small pool, each draw changes what's left. When only a small share of the pool is drawn it barely does, and the answer comes close to the figure for putting each one back.",
    } },
    assumption: "Assumes every item in the pool is equally likely to be drawn.",
    assumes: [
      "Every item in the pool is equally likely to be drawn each time: the pool is well mixed and the draw is blind.",
      "You know how many are in the pool and how many of them are the kind you're looking for.",
      "Nothing is put back.",
    ],
    misleads: [
      "When the draw isn't random: the top of the pile, the easiest to reach, the ones someone chose to show you.",
      "When you don't know how many of the kind are in the pool. A sample can estimate that, but that's a different question: see \"A rate from a count\".",
    ],
    related: [
      { label: "Each one is put back, or the pool is practically endless", ids: ["repeat"] },
      { label: "Estimate how many of the kind there are from a sample", ids: ["rate"] },
    ],
    method: {
      formula: String.raw`$P(X = k) = \dfrac{\dbinom{K}{k}\dbinom{N - K}{n - k}}{\dbinom{N}{n}}$.`,
      symbols: "N the pool; K how many of the kind are in it; n how many are drawn; X how many of the kind are drawn.",
      more: ["Between a and b: the same formula added up for every count from a to b.",
        "How many to draw: the chance of at least k rises with every extra draw. The answer is the first number of draws at which it reaches the target."],
      cite: [{ id: "siegrist", note: "the hypergeometric distribution" }, { id: "openstax-stats", note: "conditions for the hypergeometric distribution" }],
    },
  },
  {
    id: "match", name: "A coincidence: two the same", also: "the birthday problem",
    what: "Works out the chance that at least two in a group share something: a birthday, a PIN, a ticket number.",
    lede: "In a group of 23 people, do two share a birthday? More often than not. A match between any two is far likelier than a match with one particular person.",
    guess: { ask: "Before you see the answer: how likely does it feel?", traps: {
      any: "It's tempting to picture someone matching you. That is a much rarer event. A match between any two has many more ways to happen, because every pair is a chance.",
    } },
    assumption: "Assumes every value is equally likely and each one in the group is independent of the others.",
    assumes: [
      "Every value is equally likely.",
      "Each one in the group has its value independently of the others.",
    ],
    misleads: [
      "When some values are more popular than others, as with chosen PINs or passwords. A match is then more likely than shown here, never less.",
      "When the group isn't a random mix: twins, or a club for people born in June.",
      "When you go looking for any coincidence at all. With enough things that could match, something will.",
    ],
    related: [
      { label: "A match with one particular value", ids: ["repeat"] },
      { label: "Drawing from a pool", ids: ["draw"] },
    ],
    method: {
      formula: String.raw`$P(\text{at least one match}) = 1 - \prod_{i=0}^{n-1}\left(1 - \dfrac{i}{d}\right)$; one particular value among n others: $1 - \left(1 - \dfrac{1}{d}\right)^{n}$; average number of matching pairs $\dbinom{n}{2}\dfrac{1}{d}$.`,
      symbols: "n the size of the group; d the number of equally likely values.",
      more: [],
      cite: [{ id: "grinstead-snell", note: "the birthday problem" }, { id: "siegrist", note: "the birthday problem with any number of values, and the chance that one particular value is missing from a group (section 12.6)" },
        { id: "mcs", note: "the average number of matching pairs (section 19.4.2)" }, { id: "fadnavis", note: "that a match is least likely when every value is equally common" }],
    },
  },
  {
    id: "dice", name: "Dice totals", also: "the distribution of a sum of dice",
    what: "For the total of several dice, or the highest or lowest single roll, with any number of sides.",
    lede: "Some totals can be made in many ways and some in only one. Say which dice you roll and what you're hoping for.",
    guess: { ask: "Before you see the answer: how likely does it feel?", traps: {
      total: "Totals in the middle can be made in more ways than totals near the ends, so they come up far more often. With two six-sided dice there are six ways to make 7 and only one way to make 12.",
      high: "Every extra dice is another chance of a high roll, so the highest roll climbs quickly as dice are added.",
      low: "Every extra dice is another chance of a low roll, so the lowest roll drops quickly as dice are added.",
    } },
    assumption: "Assumes fair dice that don't affect each other.",
    assumes: [
      "Every face of each dice is equally likely.",
      "The dice don't affect each other.",
    ],
    misleads: [
      "When the question is about several rolls. This is the chance for one roll of the dice. For \"at least once in several rolls\", take this answer to \"A chance, repeated\".",
      "When dice are rerolled or dropped after rolling: \"roll four and keep the best three\" is a different sum, which this doesn't cover.",
      "When a dice, or the way it is thrown, isn't fair.",
    ],
    related: [
      { label: "The same roll, tried several times", ids: ["repeat"] },
      { label: "Cards or tiles drawn and not put back", ids: ["draw"] },
    ],
    method: {
      formula: String.raw`$P(S_n = t) = \dfrac{1}{s} \sum_{f=1}^{s} P(S_{n-1} = t - f)$; $P(\text{highest} \le x) = \prod_i \dfrac{\min(x,\ s_i)}{s_i}$; $P(\text{lowest} \ge x) = \prod_i \dfrac{\max(0,\ s_i - x + 1)}{s_i}$; average total $= \sum_i \dfrac{s_i + 1}{2}$.`,
      symbols: "S_n the total of the first n dice; s the number of sides of the dice being added; the products and the last sum run over every dice, s_i being its number of sides.",
      more: [],
      cite: [{ id: "siegrist", note: "the distribution of a sum of independent quantities, and of the highest and the lowest of them (section 3.7)" }, { id: "openintro", note: "the average of a quantity with equally likely values (expected value)" }],
    },
  },
  {
    id: "set", name: "Collecting a full set", also: "the coupon collector's problem",
    what: "For collecting every kind of something that comes at random: stickers, toys in boxes, cards in packs.",
    lede: "The first few kinds come quickly. The last ones don't, because most picks are kinds you already have. Say how many kinds there are.",
    guess: { ask: "Before you see the answer: how likely does it feel?", traps: {
      any: "The first kinds come quickly, because almost every pick is new. The last few take most of the picks, because most picks are kinds you already have.",
    } },
    assumption: "Assumes each pick is one item at random, whatever you already hold.",
    assumes: [
      "Each pick is one item, and what it is doesn't depend on earlier picks or on what you already hold.",
      "Every kind is equally likely, or the kinds fall into two groups, common and rare, as you describe.",
      "Nothing is swapped, bought separately or given away.",
    ],
    misleads: [
      "When you can swap doubles with other people. That shortens the wait a great deal, and this doesn't allow for it.",
      "When items come in packs that never hold two of the same kind. Then the picks in a pack aren't independent, and the wait is somewhat shorter than this says.",
      "When some kinds are scarcer than others and you treat them as equal. Choose \"some kinds are rarer\" to see how much longer it takes.",
      "When the average is read as a promise. The wait varies a lot: the table shows how many picks it takes to be fairly sure.",
    ],
    related: [
      { label: "Waiting for one particular thing", ids: ["repeat"] },
      { label: "Whether two in a group match", ids: ["match"] },
    ],
    method: {
      formula: String.raw`Average picks for $k$ kinds of $m$: $\sum_{i=1}^{k} \dfrac{m}{m - i + 1}$. Chance of holding $j$ kinds after $n$ picks: $P_n(j) = P_{n-1}(j)\,\dfrac{j}{m} + P_{n-1}(j-1)\,\dfrac{m - j + 1}{m}$. With unequal chances $p_i$, the average for the whole set is $\sum_i \dfrac{1}{p_i} - \sum_{i<j} \dfrac{1}{p_i + p_j} + \dots + (-1)^{m-1} \dfrac{1}{p_1 + \dots + p_m}$.`,
      symbols: "m the number of kinds; k how many are wanted; n the number of picks; p_i the chance per pick of kind i.",
      more: [
        "The step formula is the multiplication and addition rules applied one pick at a time: to hold j kinds after a pick, either you held j and drew one of them again, or you held j − 1 and drew a new one. The source gives the same chances as a single sum.",
        "With rarer kinds the calculator takes the same steps, keeping count of the common and the rare kinds held. Its average agrees with the formula above.",
      ],
      cite: [{ id: "siegrist", note: "the coupon collector problem: the wait for each new kind, its average and spread, and the chance of holding a given number of kinds (sections 12.6 and 12.7)" }, { id: "pandey", note: "the average with unequal chances (theorem 3)" }],
    },
  },
  {
    id: "choice", name: "Weighing up a choice", also: "expected value",
    what: "Multiplies each outcome by its chance to compare options on average, and shows the spread the average hides.",
    lede: "Pay 80 for the warranty, or risk a 400 repair? List what could happen under each option and how likely it is. This compares the options on average and shows what the average hides.",
    guess: null,
    assumption: "Assumes you've listed every outcome that matters and that the average is what matters to you.",
    assumes: [
      "The outcomes listed for each option cover everything that could happen, and only one of them does.",
      "The values include everything you care about.",
      "The average is the right yardstick. It is for choices you'll face many times with losses you can absorb.",
    ],
    misleads: [
      "When one outcome would be ruinous. Insurance usually loses on average, and can still be the right call if you couldn't absorb the loss. The average says nothing about that.",
      "When the choice is made only once. The average is what you'd get per go over many goes, not what you'll get this time.",
      "When the chances are guesses. Look at the break-even figure: if your guess is far from it, the choice is clear. If it's close, the calculation can't settle it.",
      "When money isn't the whole story. Hassle, time and peace of mind don't appear unless you put a value on them.",
    ],
    related: [
      { label: "Work out one of the chances first", ids: ["repeat", "clue", "rate"] },
    ],
    method: {
      formula: String.raw`$E = \sum_i x_i\,P(x_i)$.`,
      symbols: "x_i the value of outcome i; P(x_i) its chance.",
      more: [],
      cite: [{ id: "openintro", note: "expected value" }, { id: "openstax-stats", note: "expected value as the long-term average" }],
    },
  },
  {
    id: "risk", name: "Relative and absolute risk", also: "relative risk, absolute risk, number needed to treat",
    what: "Turns \"doubles the risk\" or \"30% lower\" into real numbers: how many more or fewer cases in every thousand.",
    lede: "\"Doubles the risk\" sounds alarming. Doubling 1 in 10,000 gives 2 in 10,000. The same headline on a risk of 1 in 5 would matter far more. Enter the starting risk and the change.",
    guess: null,
    assumption: "Assumes the change applies to people like you, starting from a risk like yours, over the same period.",
    assumes: [
      "The starting risk is yours, or at least that of people like you, over a stated period.",
      "The relative change is the same at your starting risk as in the study that measured it.",
      "The change causes the difference. A study that only finds two things going together can't promise that.",
    ],
    misleads: [
      "When the headline gives no starting risk. Without it a relative change can't be turned into real numbers.",
      "When the periods differ: a lifetime risk set beside a yearly one.",
      "When two things only go together. \"Linked to double the risk\" doesn't mean that stopping it would halve yours.",
      "When an odds ratio is read as \"times the risk\". For common outcomes that overstates the change: choose \"As an odds ratio\" to convert it.",
    ],
    related: [
      { label: "Convert between odds, percentages and 1 in N", ids: ["convert"] },
      { label: "How likely is it, given a test result?", ids: ["clue"] },
    ],
    method: {
      formula: String.raw`relative risk $RR = r_1 / r_0$; absolute change $r_1 - r_0$; number of people for one extra or fewer case $1 / |r_1 - r_0|$; odds $= r / (1 - r)$; from an odds ratio: $r_1 = \dfrac{OR \times r_0}{1 - r_0 + OR \times r_0}$.`,
      symbols: "r_0 the starting risk; r_1 the new risk; OR the odds ratio.",
      more: [],
      cite: [{ id: "cochrane-handbook", note: "risk ratio, risk difference, odds, number needed to treat and the new risk from an odds ratio" }],
    },
  },
  {
    id: "convert", name: "Odds, chances and \"1 in N\"", also: "converting between ways of stating a chance",
    what: "Converts between a percentage, \"1 in N\", odds for and against, and betting odds.",
    lede: "A 20% chance, 1 in 5, 4 to 1 against and decimal odds of 5 all say the same thing. Type any one to see the rest.",
    guess: null,
    assumption: "None is needed: these are different ways of writing the same chance.",
    assumes: [
      "Nothing: these are different ways of writing the same chance.",
    ],
    misleads: [
      "When \"1 in 5\" and \"5 to 1\" are mixed up. Odds of 5 to 1 against are a chance of 1 in 6.",
      "When betting odds are read as true chances. They include the bookmaker's margin.",
    ],
    related: [
      { label: "A change in risk: “doubles”, “30% higher”", ids: ["risk"] },
    ],
    method: {
      formula: String.raw`$\text{odds in favour} = \dfrac{p}{1 - p}$, $p = \dfrac{\text{odds}}{1 + \text{odds}}$; “a to b against”: $p = \dfrac{b}{a + b}$; decimal betting odds $D = 1/p$; fractional $= (1 - p)/p$; moneyline $= -100p/(1-p)$ above evens, $+100(1-p)/p$ at or below.`,
      symbols: "p the chance.",
      more: [],
      cite: [{ id: "cochrane-handbook", note: "odds and how to turn them into a chance and back" }, { id: "wheatcroft", note: "decimal betting odds, the chance they imply and the bookmaker's margin (section 2.1)" },
        { id: "siegrist", note: "odds that pay n to m, and when a bet is fair (section 13.1)" }, { id: "qureshi-zaman", note: "moneyline odds (section 3.1)" }],
    },
  },
  {
    id: "unusual", name: "How unusual is a measurement?", also: "the normal distribution and standard scores (z-scores)",
    what: "For a measurement that follows a bell curve: how rare a value is, what share falls in a range, or where a cut-off lies.",
    lede: "On a bell curve most values sit near the average, and each step further out is much rarer than the last. Give the average and the usual spread.",
    guess: { ask: "Before you see the answer: how likely does it feel?", traps: {
      any: "Values bunch around the average, so each extra standard deviation away is far rarer than the one before. About 1 value in 6 is more than one standard deviation above the average, 1 in 44 more than two, and 1 in 740 more than three.",
    } },
    assumption: "Assumes the measurement follows a bell curve (a normal distribution) with that average and spread.",
    assumes: [
      "The measurements follow a bell curve: most are near the average, with matching tails on both sides.",
      "The average and the spread are known, not rough guesses from a handful of measurements.",
      "The value comes from the same source as the average and the spread: the same machine, the same group, the same conditions.",
    ],
    misleads: [
      "When the measurement doesn't follow a bell curve: for example when it can't go below zero but can sometimes be several times the average. Then this can be badly wrong.",
      "Far from the average. There the answer is very sensitive: a spread that is out by a twentieth changes a \"1 in a million\" figure about threefold.",
      "When the average and spread come from a small sample. They are uncertain too, and this takes them as exact.",
      "When you ask because a value already struck you as extreme. Among many measurements, a few will always be far out.",
    ],
    related: [
      { label: "A count out of a total that looks too high or too low", ids: ["luck"] },
      { label: "How often something happens, from a count", ids: ["rate"] },
    ],
    method: {
      formula: String.raw`$z = \dfrac{x - \mu}{\sigma}$; $P(X \le x) = \Phi(z) = \dfrac{1}{\sqrt{2\pi}} \displaystyle\int_{-\infty}^{z} e^{-t^2/2}\,dt$; the value with a share $p$ below it is $\mu + \sigma\,\Phi^{-1}(p)$.`,
      symbols: "μ the average; σ the standard deviation; x the value; z its standard score; Φ the standard normal distribution function.",
      more: [],
      cite: [{ id: "siegrist", note: "the normal distribution and the standard score (section 5.6)" }, { id: "nist-handbook", note: "the normal distribution (section 1.3.6.6.1)" }, { id: "mit-1805-normal", note: "the rule of thumb for 1, 2 and 3 standard deviations" }],
    },
  },
  {
    id: "overlap", name: "Two things that overlap", also: "the addition rule and conditional probability",
    what: "For two things that can both happen: the chance of either, of both, and of one when the other happens.",
    lede: "The chance of one thing or another isn't the two chances added up, because that counts the times both happen twice. Say what you know about the two.",
    guess: { ask: "Before you see the answer: how likely does it feel?", traps: {
      any: "Adding the two chances counts the times both happen twice. Take the chance of both off once.",
    } },
    assumption: "Assumes your figures are right. If you said the two don't affect each other, it assumes that too.",
    assumes: [
      "The figures all describe the same occasions: the same day, the same group, the same period.",
      "If you say the two don't affect each other, that they really don't. Things with a shared cause, such as two alarms on one power supply, do.",
    ],
    misleads: [
      "When \"both\" is confused with \"the second when the first happens\". The chance of rain and a late train on the same day is not the chance of a late train on a rainy day.",
      "When a chance of one given the other is read backwards. \"Most late trains are on rainy days\" is not \"most rainy days have a late train\".",
      "When going together is read as one causing the other. Something else may cause both.",
      "When the two are assumed not to affect each other because that makes the sum easy.",
    ],
    related: [
      { label: "More than two things, each with its own chance", ids: ["several"] },
      { label: "A clue that changes how likely something is", ids: ["clue"] },
      { label: "Counts for two groups, and how sure the difference is", ids: ["compare"] },
    ],
    method: {
      formula: String.raw`$P(A \cup B) = P(A) + P(B) - P(A \cap B)$; $P(B \mid A) = \dfrac{P(A \cap B)}{P(A)}$; the two are independent when $P(A \cap B) = P(A)\,P(B)$.`,
      symbols: "A ∪ B: at least one of the two happens; A ∩ B: both happen; B | A: B, given that A happens.",
      more: [],
      cite: [{ id: "siegrist", note: "the addition rule for two events (section 2.3), conditional probability (section 2.4) and independence (section 2.5)" }],
    },
  },
];

export const calculatorText = (id: string): CalculatorText => {
  const c = CALCULATORS.find((x) => x.id === id);
  if (!c) throw new Error(`Unknown calculator: ${id}`);
  return c;
};

/* ---------- Examples ---------- */

export interface Example {
  id: string; calculator: string; title: string;
  /** What differs from the calculator's starting values (fields.ts). Chances are text: "2%", "1 in 200", "2% (1 to 5)". */
  state: Record<string, Patch>;
  /** Shown above the form until the visitor changes something. */
  note?: string;
  /** false: show the answer without asking for a guess first. */
  guess?: false;
}

export const GROUPS: { title: string; calculators: string[] }[] = [
  { title: "New information", calculators: ["clue", "causes"] },
  { title: "From counts to a rate", calculators: ["rate", "period", "compare", "luck"] },
  { title: "A known chance, repeated", calculators: ["repeat", "streak", "several", "count"] },
  { title: "A fixed pool, or a match", calculators: ["draw", "match"] },
  { title: "Dice and collections", calculators: ["dice", "set"] },
  { title: "Deciding and reading risk", calculators: ["choice", "risk", "convert"] },
  { title: "Measurements and overlaps", calculators: ["unusual", "overlap"] },
];

const screening = { label: "The screening test is positive", hit: "90%", wrong: "9%" };
const monty = (saw: string, fits: string[]) => ({ saw: [saw], causes: ["The car is behind door 1, your pick", "The car is behind door 2", "The car is behind door 3"].map((name, i) => ({ name, common: 1, fit: [fits[i]] })) });

const score = { name: "Test score", unit: "marks", mean: 62, sd: 9 };

export const EXAMPLES: Example[] = [
  { id: "clue-light", calculator: "clue", title: "The warning light is on", state: {} },
  { id: "clue-screening", calculator: "clue", title: "A positive screening test", state: { name: "I have the condition", common: "1%", clues: [screening] } },
  { id: "clue-second", calculator: "clue", title: "A second, different test is positive too", state: { name: "I have the condition", common: "1%", clues: [screening, { label: "A second, different test is positive", hit: "95%", wrong: "2%" }] } },
  { id: "clue-negative", calculator: "clue", title: "The test came back negative", state: { name: "I have the condition", common: "30%", clues: [{ label: "The test", seen: "no", hit: "80%", wrong: "5%" }] } },
  { id: "clue-million", calculator: "clue", title: "A one-in-a-million match", state: { name: "This person left the sample", common: "1 in 1000000", clues: [{ label: "The sample matches", hit: "100%", wrong: "1 in 1000000" }] },
    note: "Suppose about a million people could have left the sample, this person is one of them, and nothing else points at this person more than at any of the others." },
  { id: "clue-spam", calculator: "clue", title: "Flagged, but how reliable is the flag?", state: { name: "The email is spam", common: "40%", clues: [{ label: "The filter flagged it", know: "unknown", hit: "95%" }] } },
  { id: "clue-spam-sure", calculator: "clue", title: "How good must the filter be for 9 in 10 flagged emails to be spam?", state: { name: "The email is spam", common: "40%", clues: [{ label: "The filter flagged it", know: "unknown", hit: "95%", target: "90%" }] } },
  { id: "clue-counts", calculator: "clue", title: "A test kit whose leaflet gives trial counts", state: { name: "I have the condition", common: "5%", clues: [{ label: "The test is positive", know: "counts" }] } },

  { id: "causes-car", calculator: "causes", title: "The car won't start", state: {} },
  { id: "causes-monty", calculator: "causes", title: "Monty Hall: should you switch doors?", state: monty("The host, who knows where the car is, must open one of the other two doors and must show a goat. He opens door 3", ["50%", "100%", "0%"]),
    note: "You picked door 1 of three. If the car is behind your door, the host can open door 2 or door 3, and this assumes he picks between them at random, so door 3 half the time. If it's behind door 2, he has to open door 3. If it's behind door 3, he can't open it." },
  { id: "causes-monty-random", calculator: "causes", title: "Monty Hall, with a host who doesn't know", state: monty("The host opens door 3 at random, without knowing where the car is, and it happens to show a goat", ["50%", "50%", "0%"]),
    note: "A host who doesn't know opens door 3 half the time wherever the car is, and it shows a goat only if the car isn't there. The answer depends on how the clue came about, not only on what it showed." },
  { id: "causes-machines", calculator: "causes", title: "Which machine made the faulty part?", state: { saw: ["The part is faulty"], causes: [
    { name: "Machine A (makes 60% of the parts)", common: 60, fit: ["1%"] }, { name: "Machine B (makes 30%)", common: 30, fit: ["2%"] }, { name: "Machine C (makes 10%)", common: 10, fit: ["5%"] }] } },

  { id: "rate-parts", calculator: "rate", title: "3 of 40 parts failed", state: {} },
  { id: "rate-none", calculator: "rate", title: "None in 20", state: { name: "Times it happened", k: 0, n: 20, limit: "" } },
  { id: "rate-reviews", calculator: "rate", title: "A seller with 12 good reviews out of 12", state: { name: "Good reviews", k: 12, n: 12, limit: "90%", m: null } },
  { id: "rate-more", calculator: "rate", title: "The same rate from sixteen times the data", state: { name: "Parts that fail", k: 48, n: 640 } },
  { id: "rate-two", calculator: "rate", title: "2 out of 2", state: { name: "Successes", k: 2, n: 2, limit: "", m: null } },
  { id: "rate-poll", calculator: "rate", title: "520 of 1,000 people polled said yes", state: { name: "People who say yes", k: 520, n: 1000, limit: "50%", m: null },
    note: "This treats the 1,000 as picked at random from everyone you care about. Real polls adjust for who answers, which adds uncertainty this doesn't show." },
  { id: "rate-earlier", calculator: "rate", title: "None in 30, when similar parts fail about 4% of the time", state: { k: 0, n: 30, start: "earlier", r0: "4%", w0: 100, limit: "", m: null } },
  { id: "rate-plan", calculator: "rate", title: "How many to test to show that under 1% fail?", state: { ask: "plan", limit: "1%" } },

  { id: "period-breakdowns", calculator: "period", title: "7 breakdowns in a year", state: {} },
  { id: "period-none", calculator: "period", title: "No accidents in 5 years", state: { name: "Accidents", k: 0, T: 5, m: 1 } },
  { id: "period-cuts", calculator: "period", title: "3 power cuts in 2 years", state: { name: "Power cuts", k: 3, T: 2, m: 4 } },
  { id: "period-earlier", calculator: "period", title: "7 breakdowns this year, after two years at about 5 a year", state: { start: "earlier", w0: 2 } },
  { id: "period-plan", calculator: "period", title: "How long with no breakdowns to show it's under 1 a year?", state: { ask: "plan" } },

  { id: "compare-sellers", calculator: "compare", title: "49 of 50 good reviews, or 1,900 of 2,000?", state: {} },
  { id: "compare-parts", calculator: "compare", title: "3 of 40 against 1 of 50", state: { what: "Failures", nameA: "Old supplier", kA: 3, nA: 40, nameB: "New supplier", kB: 1, nB: 50 } },
  { id: "compare-routes", calculator: "compare", title: "Late 6 times in 25, or 3 times in 20?", state: { what: "Late arrivals", nameA: "The main road", kA: 6, nA: 25, nameB: "The back road", kB: 3, nB: 20 } },
  { id: "compare-pages", calculator: "compare", title: "30 of 100 against 20 of 100", state: { what: "Sign-ups", nameA: "New page", kA: 30, nA: 100, nameB: "Old page", kB: 20, nB: 100 } },
  { id: "compare-machines", calculator: "compare", title: "Two machines: 7 breakdowns in a year against 3", state: { kind: "time", what: "Breakdowns", nameA: "Machine A", eA: 7, nameB: "Machine B", eB: 3 } },
  { id: "compare-months", calculator: "compare", title: "12 complaints in 3 months, then 5 in the next 6", state: { kind: "time", what: "Complaints", nameA: "First 3 months", eA: 12, TA: 3, nameB: "Next 6 months", eB: 5, TB: 6, unit: "month" } },

  { id: "luck-coin", calculator: "luck", title: "8 heads in 10 tosses", state: {} },
  { id: "luck-coin100", calculator: "luck", title: "60 heads in 100 tosses", state: { k: 60, n: 100 } },
  { id: "luck-taste", calculator: "luck", title: "14 of 20 prefer the new recipe", state: { name: "People who prefer the new recipe", k: 14, n: 20 } },
  { id: "luck-cards", calculator: "luck", title: "9 of 25 cards guessed, with a 1 in 5 chance each", state: { name: "Correct guesses", k: 9, n: 25, p0: "1 in 5" } },
  { id: "luck-quiz", calculator: "luck", title: "Passing a 20-question quiz by guessing", state: { name: "Right answers", k: 10, n: 20, p0: "1 in 4" }, note: "Each question has four choices and the pass mark is 10." },
  { id: "luck-howmany", calculator: "luck", title: "How many heads in 100 tosses would be suspicious?", state: { n: 100, ask: "rare", cut: "5" } },

  { id: "repeat-1pc", calculator: "repeat", title: "A part that fails 1 time in 100, used 100 times", state: { name: "A failure" } },
  { id: "repeat-flood", calculator: "repeat", title: "A “1-in-100-year” flood during a 25-year mortgage", state: { name: "A flood that size", p: "1 in 100", n: 25 } },
  { id: "repeat-checks", calculator: "repeat", title: "Twenty checks, each with a 5% false alarm", state: { name: "A false alarm", p: "5%", n: 20 } },
  { id: "repeat-six", calculator: "repeat", title: "At least one six in four rolls of a dice", state: { name: "A six", p: "1 in 6", n: 4 } },
  { id: "repeat-penalties", calculator: "repeat", title: "8 or more of 10 penalties, scoring 70% of the time", state: { name: "A goal", p: "70%", n: 10, ask: "number", k: 8, which: "least" } },
  { id: "repeat-heads", calculator: "repeat", title: "Exactly 5 heads in 10 tosses", state: { name: "Heads", p: "50%", n: 10, ask: "number", k: 5, which: "exactly" } },
  { id: "repeat-packs", calculator: "repeat", title: "How many packs until the 1-in-20 card?", state: { name: "The rare card", p: "1 in 20", ask: "tries", target: "90%", need: 1 } },
  { id: "repeat-lottery", calculator: "repeat", title: "A lottery ticket every week for 50 years", state: { name: "A jackpot", p: "1 in 45057474", n: 2600 },
    note: "For a draw of 6 numbers from 59, there are 45,057,474 ways to pick six, so one ticket has 1 chance in 45,057,474. Fifty years of weekly draws is 2,600 tickets." },
  { id: "repeat-series", calculator: "repeat", title: "Winning a best-of-seven when you win 60% of the games", state: { name: "A win", p: "60%", n: 7, ask: "number", k: 4, which: "least" },
    note: "A best-of-seven stops once one side has four wins. The chance of winning it is the same as the chance of at least 4 wins if all 7 were played." },
  { id: "repeat-between", calculator: "repeat", title: "Between 45 and 55 heads in 100 tosses", state: { name: "Heads", p: "50%", n: 100, ask: "number", which: "between", lo: 45, hi: 55 } },
  { id: "repeat-all20", calculator: "repeat", title: "Twenty parts that must all work", state: { name: "A part works", ask: "needed", n: 20, need: 20, target: "95%" } },
  { id: "repeat-seats", calculator: "repeat", title: "200 invited, 9 in 10 turn up: how many seats?", state: { name: "A guest turns up", p: "90%", n: 200, ask: "allow", target: "95%" } },

  { id: "streak-heads", calculator: "streak", title: "Six heads in a row in 100 tosses", state: {} },
  { id: "streak-either", calculator: "streak", title: "The same side six times in a row in 100 tosses", state: { kind: "either" } },
  { id: "streak-shooter", calculator: "streak", title: "Four in a row for a 60% shooter in 82 attempts", state: { name: "Shots made", p: "60%", r: 4, n: 82 } },
  { id: "streak-losses", calculator: "streak", title: "Eight losses in a row in 200 bets", state: { name: "Losing bets", p: "52%", r: 8, n: 200 } },
  { id: "streak-howlong", calculator: "streak", title: "How long until six heads in a row is likely?", state: { ask: "tries" } },

  { id: "several-plan", calculator: "several", title: "A plan with four things that must go right", state: {} },
  { id: "several-six", calculator: "several", title: "A recipe with six steps, each 95% likely to go right", state: { items: [1, 2, 3, 4, 5, 6].map((i) => ({ name: `Step ${i}`, p: "95%" })) } },
  { id: "several-backups", calculator: "several", title: "Three backups, failing 1%, 2% and 3% of the time: all fail together", state: { items: [{ name: "Backup A fails", p: "1%" }, { name: "Backup B fails", p: "2%" }, { name: "Backup C fails", p: "3%" }] } },
  { id: "several-risks", calculator: "several", title: "Four things that could go wrong on a trip", state: { items: [{ name: "Heavy rain", p: "30%" }, { name: "The flight is delayed over an hour", p: "20%" }, { name: "A bag goes missing", p: "2%" }, { name: "Someone falls ill", p: "10%" }], ask: "any" } },
  { id: "several-rain", calculator: "several", title: "Rain on at least one of three days", state: { items: [{ name: "Rain on Friday", p: "30%" }, { name: "Rain on Saturday", p: "40%" }, { name: "Rain on Sunday", p: "20%" }], ask: "any" },
    note: "Weather on neighbouring days is linked, so treat the answer as rough. The limits whatever the link show how far it could move." },
  { id: "several-trains", calculator: "several", title: "At least two of three trains on time", state: { items: [{ name: "The 7:15", p: "90%" }, { name: "The 8:02", p: "80%" }, { name: "The 8:40", p: "70%" }], ask: "number", k: 2, which: "least" } },
  { id: "several-between", calculator: "several", title: "Two or three of four things go to plan", state: { ask: "number", which: "between", lo: 2, hi: 3 } },

  { id: "count-cuts", calculator: "count", title: "Two power cuts a year on average: none next year?", state: {} },
  { id: "count-flood", calculator: "count", title: "A “1-in-100-year” event over 30 years", state: { name: "An event that size", rate: 1, per: 100, t: 30, ask: "any" } },
  { id: "count-complaints", calculator: "count", title: "Usually 4 complaints a month, 12 this month", state: { name: "Complaints", rate: 4, unit: "month", ask: "number", k: 12, which: "least" },
    note: "This is how often a month this busy would come along if nothing had changed. It is not the chance that nothing has changed. And if you looked because this month already stood out, remember that among many months one will look like this." },
  { id: "count-shop", calculator: "count", title: "Three customers every 10 minutes: none in the next 5", state: { name: "Customers", rate: 3, per: 10, unit: "minute", t: 5 } },
  { id: "count-between", calculator: "count", title: "Between 1 and 3 power cuts in a year", state: { ask: "number", which: "between", lo: 1, hi: 3 } },
  { id: "count-spares", calculator: "count", title: "How many spare parts to keep for a year?", state: { name: "Failures", rate: 4, ask: "allow", target: "95%" } },
  { id: "count-howlong", calculator: "count", title: "How long until a power cut is likely?", state: { ask: "long", need: 1, target: "90%" } },

  { id: "draw-batch", calculator: "draw", title: "A batch of 200 with 10 faulty: test 20 and find none?", state: {} },
  { id: "draw-lottery", calculator: "draw", title: "Match all six numbers in a 6-from-59 lottery", state: { name: "Your numbers", N: 59, K: 6, n: 6, ask: "number", k: 6, which: "exactly" } },
  { id: "draw-lottery3", calculator: "draw", title: "Match exactly three in the same lottery", state: { name: "Your numbers", N: 59, K: 6, n: 6, ask: "number", k: 3, which: "exactly" } },
  { id: "draw-ace", calculator: "draw", title: "At least one ace in a five-card hand", state: { name: "Aces", N: 52, K: 4, n: 5, ask: "any" } },
  { id: "draw-raffle", calculator: "draw", title: "Five of 200 raffle tickets, three prizes", state: { name: "Your tickets", N: 200, K: 5, n: 3, ask: "any" } },
  { id: "draw-between", calculator: "draw", title: "One or two aces in a five-card hand", state: { name: "Aces", N: 52, K: 4, n: 5, ask: "number", which: "between", lo: 1, hi: 2 } },
  { id: "draw-sample", calculator: "draw", title: "How many to sample to find a fault?", state: { ask: "draws", need: 1, target: "95%" } },

  { id: "match-birthday", calculator: "match", title: "Two of 23 people share a birthday", state: {} },
  { id: "match-70", calculator: "match", title: "Two of 70 people share a birthday", state: { n: 70, target: "" } },
  { id: "match-pin", calculator: "match", title: "Two of 120 staff have the same 4-digit PIN", state: { thing: "PIN", n: 120, d: 10000 }, note: "This is for PINs handed out at random. PINs that people choose match more often." },
  { id: "match-million", calculator: "match", title: "Thirty devices each pick a random ID from 1 to 1,000,000", state: { thing: "ID", n: 30, d: 1000000, target: "" } },

  { id: "dice-seven", calculator: "dice", title: "A total of 7 with two dice", state: {} },
  { id: "dice-ten", calculator: "dice", title: "10 or more with three dice", state: { dice: [{ count: 3 }], which: "least", k: 10 } },
  { id: "dice-six", calculator: "dice", title: "At least one six with four dice", state: { dice: [{ count: 4 }], look: "high", k: 6 }, note: "At least one six is the same as the highest roll being a six." },
  { id: "dice-twenty", calculator: "dice", title: "Roll a 20-sided dice twice and keep the higher", state: { dice: [{ count: 2, sides: 20 }], look: "high", which: "least", k: 15 } },
  { id: "dice-mixed", calculator: "dice", title: "A six-sided and a four-sided dice together", state: { dice: [{}, { sides: 4 }], which: "least", k: 8 } },
  { id: "dice-ten-dice", calculator: "dice", title: "Between 30 and 40 with ten dice", state: { dice: [{ count: 10 }], which: "between", lo: 30, hi: 40 } },

  { id: "set-toys", calculator: "set", title: "All six toys from cereal boxes", state: { thing: "toys" } },
  { id: "set-album", calculator: "set", title: "A 50-sticker album, one sticker at a time", state: { m: 50, target: "50%" } },
  { id: "set-rare", calculator: "set", title: "Six cards, one of them ten times rarer", state: { thing: "cards", rare: "rare" } },
  { id: "set-most", calculator: "set", title: "45 of the 50 stickers", state: { m: 50, want: 45 } },
  { id: "set-faces", calculator: "set", title: "Every face of a dice in ten rolls", state: { thing: "faces", ask: "chance", n: 10 } },

  { id: "choice-warranty", calculator: "choice", title: "Is the extended warranty worth it?", state: {} },
  { id: "choice-lottery", calculator: "choice", title: "A 2 ticket for a 1-in-a-million chance of a million", state: { options: [
    { name: "Buy a ticket", outcomes: [{ label: "Win", value: 999998, chance: "1 in 1000000" }, { label: "Otherwise", value: -2 }] }, { name: "Don't", outcomes: [{ label: "Otherwise", value: 0 }] }] } },
  { id: "choice-phone", calculator: "choice", title: "Phone insurance at 95 a year", state: { options: [
    { name: "Insure", outcomes: [{ label: "Otherwise", value: -95 }] },
    { name: "Don't insure", outcomes: [{ label: "Lost or stolen", value: -1200, chance: "2%" }, { label: "Needs a repair", value: -150, chance: "20%" }, { label: "Otherwise", value: 0 }] }] } },

  { id: "risk-doubles", calculator: "risk", title: "“Doubles the risk”, starting from 1 in 10,000", state: {} },
  { id: "risk-18", calculator: "risk", title: "“18% higher”, starting from 5%", state: { r0: "5%", how: "percent", pc: 18, dir: "up" } },
  { id: "risk-halves", calculator: "risk", title: "“Halves the risk”, starting from 20%", state: { r0: "20%", how: "times", times: 0.5 } },
  { id: "risk-or", calculator: "risk", title: "An odds ratio of 2 on a 50% risk", state: { r0: "50%", how: "or", or: 2 } },
  { id: "risk-both", calculator: "risk", title: "From 5% to 5.9%", state: { r0: "5%", how: "both", r1: "5.9%" } },

  { id: "convert-4to1", calculator: "convert", title: "4 to 1 against", state: {} },
  { id: "convert-evens", calculator: "convert", title: "Evens", state: { from: "against", a: 1, b: 1 } },
  { id: "convert-decimal", calculator: "convert", title: "Decimal odds of 1.5", state: { from: "decimal", a: 1.5 } },
  { id: "convert-half", calculator: "convert", title: "A 0.5% chance", state: { from: "percent", a: 0.5 } },

  { id: "unusual-flour", calculator: "unusual", title: "A bag of flour under its stated weight", state: {} },
  { id: "unusual-test", calculator: "unusual", title: "A score of 80 when the class averages 62", state: { ...score, x: 80 } },
  { id: "unusual-bolts", calculator: "unusual", title: "What share of bolts is within tolerance?", state: { name: "Bolt diameter", unit: "mm", mean: 10.02, sd: 0.04, ask: "between", lo: 9.9, hi: 10.1 } },
  { id: "unusual-top", calculator: "unusual", title: "What mark puts a student in the top 10%?", state: { ...score, ask: "cut", share: "90%" } },

  { id: "overlap-rain", calculator: "overlap", title: "Rain, a late train, or both", state: {} },
  { id: "overlap-checks", calculator: "overlap", title: "Two checks that each catch most faults", state: { nameA: "The first check catches the fault", nameB: "The second check catches the fault", how: "indep", pA: "80%", pB: "70%" } },
  { id: "overlap-alarms", calculator: "overlap", title: "Two alarms that tend to fail together", state: { nameA: "Alarm A fails", nameB: "Alarm B fails", pA: "2%", pB: "2%", pBoth: "1.5%" } },
  { id: "overlap-given", calculator: "overlap", title: "A late train on a rainy day", state: { how: "given" } },
  { id: "overlap-tally", calculator: "overlap", title: "A tally of 120 days", state: { how: "counts" } },
];

export const examplesOf = (calculator: string): Example[] => EXAMPLES.filter((e) => e.calculator === calculator);
export const exampleById = (id: string): Example => {
  const e = EXAMPLES.find((x) => x.id === id);
  if (!e) throw new Error(`Unknown example: ${id}`);
  return e;
};

/* ---------- Common traps (index page) ---------- */

export const TRAPS: { title: string; text: string; example: string }[] = [
  { title: "Forgetting how rare it was to begin with", text: "A test that's right 90% of the time doesn't make a positive result 90% likely to be true. When the thing is rare, most positives come from the many cases that don't have it.", example: "clue-screening" },
  { title: "Reading a chance backwards", text: "\"The chance of this match if he's innocent is one in a million\" is not \"the chance he's innocent is one in a million\". Which way round a chance is stated changes everything.", example: "clue-million" },
  { title: "Multiplying a small chance by the number of tries", text: "A 1% chance taken 100 times is not a 100% chance. Work out the chance it never happens, and take that from 100%.", example: "repeat-1pc" },
  { title: "Thinking it's due", text: "After five tails in a row, heads is no more likely than before. A coin has no memory, and nor does anything else whose tries don't affect each other.", example: "repeat-packs" },
  { title: "Reading a yearly chance as a schedule", text: "A \"1-in-100-year\" flood isn't booked for once a century. It has the same chance every year, including the year after it last happened.", example: "repeat-flood" },
  { title: "Seeing meaning in streaks", text: "Six heads in a row looks like a pattern. In a hundred tosses it's about as likely as not.", example: "streak-heads" },
  { title: "Trusting a near-perfect score from a small sample", text: "49 good reviews out of 50 beats 1,900 out of 2,000 on percentage. It says less than it seems: the big sample pins its rate down far more tightly.", example: "compare-sellers" },
  { title: "Being amazed by coincidences", text: "A match with you in particular is rare. A match between any two in the room is not, because every pair is a chance.", example: "match-birthday" },
  { title: "Testing many things and reporting the striking one", text: "Each check has a 5% chance of a false alarm. Run twenty and a false alarm somewhere is more likely than not.", example: "repeat-checks" },
  { title: "A chain of safe steps", text: "Six steps that are each 95% sure don't make a plan that's 95% sure. Chances multiply.", example: "several-six" },
  { title: "A frightening relative risk", text: "\"Doubles the risk\" says nothing until you know the starting risk. Double a tiny risk is still tiny.", example: "risk-doubles" },
  { title: "Reading \"rare by luck\" as \"unlikely to be luck\"", text: "\"Luck alone would do this 1 time in 20\" is not \"there's a 1 in 20 chance it was luck\".", example: "luck-coin" },
  { title: "Ignoring how the clue came about", text: "In the Monty Hall game, the same open door means different things depending on whether the host knew where the car was.", example: "causes-monty" },
  { title: "Mixing up \"1 in 5\" and \"5 to 1\"", text: "Odds of 5 to 1 against are a chance of 1 in 6, not 1 in 5.", example: "convert-4to1" },
  { title: "Expecting a collection to fill up steadily", text: "The first kinds come quickly and the last few take most of the picks, because by then most picks are ones you already have.", example: "set-toys" },
];
