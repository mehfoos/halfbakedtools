# Supplement planner: requirements

What the tool shall do, written from what it did on 2 January 2027. Requirements shared with other tools are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Reasons are in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Tell an adult who takes supplements what to space out, what can go together and which form to buy.

**Not in scope.** Whether someone needs a supplement, doses, children, and saying that any medicine is safe with one.

## 1. What the visitor chooses

- **SUPP-101** The visitor shall be able to tick single supplements (vitamins, minerals and omega-3).
- **SUPP-102** They shall be able to add a multivitamin or other combined tablet, starting from a likely guess at its
  contents, and change what it holds.
- **SUPP-103** Where the form matters (calcium, selenium), they shall be able to say which one they have, or that they
  don't know. ✓ (an unknown form is treated carefully)
- **SUPP-104** Nothing shall be ticked at the start, with ready-made examples to try.
- **SUPP-105** They shall be able to choose how strict the plan is: "Fewest sittings" (the default) or "Best
  absorption".

## 2. The plan

- **SUPP-201** The plan shall sort everything into the fewest sittings that keep the rules, and lose nothing. ✓
- **SUPP-202** "Fewest sittings" shall separate only pairs that the NIH or NHS says to take apart, or names as not
  mixing well. "Best absorption" shall also separate pairs that only studies suggest. ✓
- **SUPP-203** Vitamin C shall go with iron where that costs no extra sitting. ✓
- **SUPP-204** Contents that clash inside one tablet shall be reported, because the plan can't separate them. ✓
- **SUPP-205** Each sitting shall say whether to take it with food, and shall have its own title. ✓ (the titles)
- **SUPP-206** Hours apart shall be shown only where a source gives them.
- **SUPP-207** The headline shall say "as far as we checked", and never that a plan is fine, enough or settled. ✓

## 3. Pairs

- **SUPP-301** Every possible pair shall be accounted for: something was found, or it was searched for and nothing was.
  ✓
- **SUPP-302** Pairs shall be shown in groups: keep apart, apart if you want to be careful, not settled, no study
  found, and no reason found to separate.
- **SUPP-303** "No study found" shall never be worded or placed so that it reads as "fine together".
- **SUPP-304** Every pair always kept apart shall rest on an NIH or NHS page. ✓

## 4. Each supplement

- **SUPP-401** The page shall show food, amounts and warnings for what was ticked, and which form is better.
- **SUPP-402** Conditions that matter, such as pregnancy, shall be listed in plain view under "Check first if any of
  these is you", and the list shall say that it isn't complete.

## 5. Medicines

- **SUPP-501** The visitor shall be able to tick medicines and see what the NIH and NHS say about each with their
  supplements.
- **SUPP-502** Medicines shall never change the plan. The page shall say so, and tell the visitor to ask a pharmacist.
  The one exception is that the "before breakfast" example is dropped for medicines that must be taken alone in the
  morning. ✓ (the exception)
- **SUPP-503** No note shall call a combination safe. ✓
- **SUPP-504** Medicines shall never be put in the page address. ✓

## 6. Sources

- **SUPP-601** Every statement shall have a reference, unless it only says that nothing was found, and every reference
  shall be used. ✓

## Known gaps

- Some studies were read only as abstracts (listed in `VERIFICATION.md`).
- Iodine, biotin, potassium and probiotics aren't covered.
- Doses aren't asked for, so the iron and zinc rule may be stricter than needed for small amounts of iron.
