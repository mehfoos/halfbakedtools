# What are the odds?: requirements

What the tool shall do, written from what it did on 2 January 2027. Requirements shared with other tools are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Reasons are in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Help someone with a real question about chance find the calculation that fits it, do it, and see what the
answer assumes.

**Not in scope.** Averages of several measurements, trends, rough estimates from guessed parts, and advice on what to
do with an answer.

## 1. Finding the method

- **ODDS-101** The home page shall ask plain questions until one calculator fits. Every answer shall lead to a
  question, a calculator or an ending. ✓
- **ODDS-102** Where nothing fits, the ending shall say so instead of forcing a method.
- **ODDS-103** The visitor shall also be able to start from a worked example, a common trap, or a list of every
  calculator with its usual names. ✓ (they lead somewhere)
- **ODDS-104** Each calculator shall name the questions that would have led to another one.

## 2. Calculators

- **ODDS-201** The calculators shall cover: a clue that can be wrong; several explanations; a rate from a count; a
  count over time; whether A is better than B; whether it could be luck; a repeated chance; runs; several chances; how
  many in a period; drawing without putting back; coincidences; dice; a full set; weighing up a choice; relative and
  absolute risk; converting odds; an unusual measurement; and two things that overlap. ✓
- **ODDS-202** Calculators that can sensibly work backwards (the chance, size or time needed for a target) or plan
  ahead shall do so. ✓
- **ODDS-203** Each shall open with a working example. ✓
- **ODDS-204** Chances shall be accepted in the usual ways of writing them, and read exactly. Input that could mean two
  things shall be refused with a reason. ✓
- **ODDS-205** "I'm not sure" on an input shall take a low and a high value and carry the range through to the answer.

## 3. Answers

- **ODDS-301** The visitor shall be asked to guess first, and be able to skip guessing for the rest of the visit.
- **ODDS-302** Every answer shall be given in words, with what it assumes, when it would mislead and the working.
- **ODDS-303** A chance that isn't 0 or certain shall never be shown as 0% or 100%. ✓
- **ODDS-304** A figure that has to be "at least" something shall be rounded up. ✓
- **ODDS-305** Estimates from a count shall show a range, with a classical figure beside it as a second opinion, and
  say what starting view they use.
- **ODDS-306** Where there is too little to go on, such as few events in two counts over time, the page shall say so
  instead of giving a figure.

## 4. Accuracy

- **ODDS-401** Every formula shall come from a source or be marked as the site's own step on the methods page.
- **ODDS-402** Results shall match a stored set of reference answers worked out by separate programs. ✓

## Known gaps

- A chance can't be typed as "3 in 1,000", and a "try" can't be given its own name.
- Screen readers, real phones and browsers other than Chrome are untested.
