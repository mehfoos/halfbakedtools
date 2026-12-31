// Every statement the tool makes. {id} or {id,id} in a text marks the references for the words before it, and <b> is
// the only HTML used. A rule's `when` says which ticks bring it up, so the methods page can print the rules as they are.
import { ANSWERS, type Answer, type OptionId } from "./options.ts";

/** Shown when all of `all`, at least one of `any` and none of `none` apply (see Answer in options.ts). */
export interface When { all?: Answer[]; any?: Answer[]; none?: Answer[] }
export interface Rule { when?: When; text: string }
export type CardId = "type" | "form" | "conditioner" | "temperature";

export const CARDS: { id: CardId; label: string; rules: Rule[] }[] = [
  { id: "type", label: "Detergent", rules: [
    { when: { none: ["only-wool"] }, text: "Enzymes, the “bio” part, remove more stains. No non-bio detergent was a Which? Best Buy in its latest tests{which-detergents}." },
    { when: { all: ["food"], none: ["only-wool"] }, text: "This matters most for you: enzymes break down protein, fat and starch, which is what food and blood stains are made of{which-detergents}." },
    { when: { all: ["wool"] }, text: "<b>Wool and silk:</b> no bio, and no bleach of any kind. Both are protein, which enzymes can break down{woolmark,which-detergents}." },
    { when: { all: ["skin"] }, text: "<b>Eczema:</b> use a small amount and add an extra rinse{allergy-uk,nes}. Allergy UK says there is no evidence that either bio or non-bio irritates less{allergy-uk}. Some hospitals still advise non-bio{chelwest}. If yours does, follow it." },
    { when: { all: ["child"] }, text: "The Irish health service says there is no evidence that bio irritates a baby's skin. For a child with sensitive skin, it says a doctor or nurse may suggest non-bio{hse}." },
    { when: { all: ["skin"] }, text: "<b>Fire risk:</b> skin creams soak into clothes and bedding and make them burn more easily, and washing may not remove them all. Keep them away from cigarettes and flames{mhra}." },
    { when: { all: ["skin"] }, text: "<b>Avoid laundry sanitiser</b> with benzalkonium chloride. It has caused rashes{ajgp-2022,robinson-2017}." },
    { when: { all: ["hard"] }, text: "<b>Hard water</b> needs a bit more detergent, so use the hard water line on the pack{uba}. Powder has ingredients that deal with the minerals{which-detergents}." },
    { when: { any: ["cost", "eco"] }, text: "<b>Try using less.</b> CHOICE, in Australia, found that half the dose on the pack often cleaned just as well{choice-forms}." },
    { when: { any: ["cost", "eco"] }, text: "Skip laundry balls. CHOICE found none that cleaned better than plain water{choice-worse}." },
  ] },
  { id: "form", label: "Powder, liquid or capsules", rules: [
    { when: { any: ["powder", "no-form"] }, text: "<b>Ordinary powder</b> usually contains oxygen bleach (check the pack), so it is best for whites, tea and wine. It fades colours a little{which-detergents}." },
    { when: { all: ["colour"] }, text: "<b>For colours, avoid bleach.</b> Liquid has none{which-detergents}. Powders made for colours are another way, and did better than liquid ones in a German test{vz-detergents}. We haven't checked how easy they are to find in the UK." },
    { when: { all: ["grease"] }, text: "Liquid is very good at dissolving oil and grease{which-detergents}." },
    { when: { all: ["sport"] }, text: "Powder can leave marks in the cool wash that sportswear needs{which-sportswear}." },
    { when: { all: ["cool"] }, text: "At 30 and 20 °C, liquid lifted tough stains more easily than powder{which-costs}." },
    { when: { all: ["rain"] }, text: "Gore-Tex says to use a little liquid on its jackets, and no powder, conditioner or bleach{goretex}." },
    { when: { all: ["ill"] }, text: "In a laboratory, a detergent with bleach dealt with a virus like norovirus, and ordinary liquid wasn't enough{konkol-2025}. Some of the authors work for a detergent maker." },
    { when: { all: ["ill", "colour"] }, text: "Bleach can fade colours, so use it only for the ill person's load." },
    { when: { all: ["cost"] }, text: "Powder is the cheapest per wash in New Zealand{consumernz-detergents}." },
    { when: { all: ["eco"] }, text: "<b>For the environment, bodies differ.</b> Germany's environment agency says powder is kinder{uba}. CHOICE says liquid is{choice-detergents}." },
    { when: { all: ["child"] }, text: "<b>No capsules in your home.</b> In Italy, 13% of young children exposed to one had moderate or serious effects, against under 1% for other laundry detergents{settimi-2018}. Of 17 deaths reported worldwide, 13 were adults, and nine of the people who died had a cognitive impairment{day-2019}. Lock detergents away{rospa}." },
    { when: { all: ["small"], none: ["child"] }, text: "<b>Not capsules.</b> You can't use less for a small load{choice-forms}." },
    { when: { none: ["child", "small"] }, text: "Capsules clean well in some tests, but often cost more, and you can't change the dose{consumernz-detergents,choice-forms}." },
  ] },
  { id: "conditioner", label: "Fabric conditioner", rules: [
    { when: { all: ["skin"] }, text: "Allergy UK advises against it for eczema{allergy-uk}. Small trials didn't find harm, so it isn't settled{pierard-1994,hermanns-2001}." },
    { when: { all: ["skin", "soft"] }, text: "If you do try it, choose one without fragrance, and stop if your skin gets worse." },
    { text: "It does soften, but it leaves a coating. In a test by CHOICE, the best at softening scored 68% for absorbency, against 90% for plain water{choice-softeners}." },
    { when: { all: ["towel"] }, text: "Towels washed with it left about three to five times as much water on the skin, in a study by a company that makes it{igarashi-2021}." },
    { when: { all: ["sport"] }, text: "The coating stops sportswear drawing sweat away{which-softener}." },
    { when: { all: ["wool"] }, text: "<b>Wool:</b> go easy. Which? says it can wear wool out{which-softener}. Woolmark allows a very small amount{woolmark}." },
    { when: { all: ["night"] }, text: "In one study, polyester washed with it 25 times no longer passed the US fire test for children's sleepwear{guo-2003}." },
    { when: { all: ["colour"] }, text: "Germany's product testers found that most conditioners made colours fade a little faster over time{warentest}." },
    { when: { all: ["eco"] }, text: "Germany's environment agency says to do without it{uba}." },
    { when: { any: ["soft", "towel"] }, text: "<b>Free ways to soften:</b> use less detergent, add a rinse, and shake things out before drying{which-towels}." },
    { when: { any: ["soft", "towel"] }, text: "<b>For line-dried towels:</b> about 10 minutes in a tumble dryer softens them{which-towels}." },
    { when: { any: ["soft", "hard"] }, text: "<b>Vinegar is disputed.</b> CHOICE and Miele suggest half a cup in the rinse{choice-softener-guide,miele}, in Miele's case because of hard water. Which? and Whirlpool say to keep it out of the machine, because it can damage rubber parts{which-towels,whirlpool}. They say soaking things in it first is fine if you rinse them well. Check your machine's manual. <b>Never use it with bleach:</b> that makes toxic gas{health-canada}." },
  ] },
  { id: "temperature", label: "Temperature", rules: [
    { when: { none: ["only-wool"] }, text: "30 °C used 38% less energy than 40 °C{which-costs}. It doesn't kill germs{which-temperature}." },
    { when: { all: ["white"] }, text: "Whites usually come clean at 40 °C{uba}." },
    { when: { all: ["tea"] }, text: "Bleach works better in a warmer wash. That is our reasoning, not a test result." },
    { when: { all: ["towel"] }, text: "Towels: 40 °C with bio powder is usually enough{which-towels}." },
    { when: { all: ["bed"] }, text: "Which? suggests 60 °C for cotton sheets. It quotes the NHS as saying 60 °C for underwear and household linen, or 40 °C with a product that contains bleach, such as ordinary bio powder{which-temperature}." },
    { when: { all: ["bed"] }, text: "On kitchen towels, 60 °C removed food poisoning germs far better than 40 °C{cuk-2026}." },
    { when: { all: ["colour"] }, text: "A shorter, cooler wash (30 minutes at 25 °C) cut dye loss by up to 74%, in a study part-funded by a detergent maker{leeds-2020}." },
    { when: { all: ["mite"] }, text: "60 °C killed all dust mites. 40 °C killed about 1 in 10, but still washed out most of what causes the allergy{choi-2008}." },
    { when: { all: ["ill"] }, text: "With a stomach bug, wash anything with vomit or poo on it separately, at 60 °C{nhs-norovirus}." },
    { when: { all: ["ill"] }, text: "Athlete's foot fungus survived 30 °C but not 60 °C, so wash socks hot too{hammer-2011}." },
    { when: { all: ["wool"], none: ["only-wool"] }, text: "Wool and silk: follow the care label." },
    { when: { all: ["wool"], any: ["ill", "mite"] }, text: "Wool and silk can't usually take 60 °C or bleach, so keep them apart." },
    { text: "Once a month, run a 60 °C wash with ordinary powder, to clear out germs and smells{uba,vz-detergents}." },
  ] },
];

/** What each tick adds to the headline of the powder/liquid, conditioner and temperature cards. */
export const POWDER_FOR: [OptionId, string][] = [["white", "whites"], ["tea", "tea and wine stains"], ["ill", "washing after illness"]];
export const LIQUID_FOR: [OptionId, string][] = [["grease", "greasy stains"], ["sport", "sportswear"], ["rain", "waterproofs"], ["cool", "tough stains in a cool wash"]];
export const NO_CONDITIONER: [OptionId, string][] = [["towel", "towels"], ["sport", "sportswear"], ["rain", "waterproofs"], ["night", "children's nightwear or flame-resistant items"]];
export const AT_60: [OptionId, string][] = [["bed", "bedding, underwear and kitchen cloths"], ["mite", "bedding"], ["ill", "anything the ill person used"]];
export const AT_40: [OptionId, string][] = [["white", "whites"], ["tea", "tea and wine stains"], ["towel", "towels"]];

export type Verdict = "agree" | "split" | "weak";
export interface Claim { claim: string; verdict: Verdict; label: string; answer: string; who: [string, string][] }
const TRUE = { verdict: "agree", label: "Experts agree: true" } as const, FALSE = { verdict: "agree", label: "Experts agree: false" } as const;
const SPLIT = { verdict: "split", label: "Experts disagree" } as const, WEAK = { verdict: "weak", label: "Little evidence" } as const;

export const CLAIMS: Claim[] = [
  { claim: "Fabric conditioner makes towels less absorbent", ...TRUE, answer: "It works by coating the fibres, and the coating also keeps water out.", who: [
    ["Tested", "Plain water scored 22% for softness and 90% for absorbency. The best conditioner scored 82% and 68%{choice-softeners}."],
    ["A maker found the same", "Kao: treated towels left about three to five times as much water on the skin{igarashi-2021}."],
    ["Also say so", "Consumer NZ, Which? and Consumer Reports{consumernz-softeners,which-softener,consumer-reports}."]] },
  { claim: "Fabric conditioner builds up in the machine", ...WEAK, answer: "Likely, but we found no laboratory study that measured it.", who: [
    ["Say it does", "CHOICE, Consumer NZ and Consumer Reports describe a waxy or mouldy build-up{choice-softener-guide,consumernz-softeners,consumer-reports}."]] },
  { claim: "Fabric conditioner is bad for sensitive skin", ...SPLIT, answer: "Not settled. UK advice for eczema is to avoid it. Small trials point slightly the other way, but one was by a maker, and the men in it didn't feel any better.", who: [
    ["Say to avoid it", "Allergy UK, and a London hospital's leaflet for children with eczema{allergy-uk,chelwest}. CHOICE, Which? and Germany's consumer advice centres say it can irritate or cause allergies{choice-softener-guide,which-softener,vz-detergents}."],
    ["Found no harm, or a small benefit", "Trials in 24 babies, 20 adults prone to eczema, and 40 men with dry skin{pierard-1994,hermanns-2001,isoda-2011}."],
    ["Says it's OK for babies", "The Irish health service: no evidence that it irritates their skin{hse}."],
    ["Approves one", "The US National Eczema Association gives its Seal of Acceptance to a conditioner without fragrance{nea}."],
    ["Mixed", "The UK's National Eczema Society says some people tolerate it and others don't{nes}."]] },
  { claim: "Fabric conditioner makes clothes burn more easily", verdict: "split", label: "Some evidence", answer: "Take it seriously for children's nightwear. The study was small and old, but the advice is consistent.", who: [
    ["Tested", "Liquid conditioner made cotton and polyester more flammable. Dryer sheets made no clear difference{guo-2003}."],
    ["Say to keep it off flame-resistant items", "Which?, CHOICE and Consumer NZ{which-softener,choice-softener-guide,consumernz-softeners}."],
    ["If you already have", "Consumer NZ says washing again without it may bring the flame resistance back{consumernz-softeners}."]] },
  { claim: "Vinegar is a good replacement for conditioner", ...SPLIT, answer: "We found no test of whether a small dose harms a machine, or of how much it softens. Follow your machine's manual. It makes most sense in hard water, where it dissolves the minerals that stiffen cloth.", who: [
    ["For", "CHOICE and Miele suggest half a cup in the rinse{choice-softener-guide,choice-towels,miele}."],
    ["Against", "Whirlpool advises against it{whirlpool}. Which? says it can damage a machine “if used to excess”{which-vinegar}, and not to pour it straight in{which-towels}. Bosch, Consumer Reports and Germany's consumer advice centres say it can attack rubber, but they are writing about removing limescale and smells from the machine{bosch,consumer-reports,vz-smells}."],
    ["A middle way", "Which? and Whirlpool say you can soak things in it first, if you rinse them well before they go in{which-towels,whirlpool}."],
    ["Not tested", "Germany's product testers say they haven't tested it, so can't say how well it works or how risky it is{warentest}."],
    ["Does it soften?", "Which? says it can{which-vinegar}. Two of its writers tried it on towels: one saw little difference, and the other found them a bit softer but not worth the effort{which-towels}."],
    ["Does it kill germs?", "Not at this dose. It took far more in a laboratory test{zinn-2020}."],
    ["With bleach", "Never. It makes toxic gas{health-canada}."]] },
  { claim: "Dryer balls soften clothes and save time", ...SPLIT, answer: "Don't expect much. The two consumer bodies that measured drying time saw no saving.", who: [
    ["No faster", "CHOICE and Consumer NZ: the same, or slightly slower{choice-balls,consumernz-balls}."],
    ["No softer", "Consumer NZ. CHOICE didn't test softness{consumernz-balls,choice-balls}."],
    ["Faster and softer", "Expert Reviews, one reviewer with a few loads. Times ranged from no difference to 34 minutes faster{expert-reviews}."]] },
  { claim: "Bio detergent irritates skin", ...SPLIT, answer: "Most research says no, though much of it comes from people with ties to the industry.", who: [
    ["No", "A 2008 review, a two-year study by a maker, and the Irish health service{basketter-2008,cormier-2004,hse}. Allergy UK and Which? say there is little or no evidence for it{allergy-uk,which-detergents}. In 738 skin patients, under 1% reacted to detergent{belsito-2002}."],
    ["Yes, it could", "CHOICE says to avoid enzymes if your skin is easily irritated{choice-detergents}. Detergent harmed mouse skin in a laboratory study{tanzer-2022}."],
    ["In between", "The UK's National Eczema Society: many people report it, but there is no scientific reason for it{nes}. Some hospitals still advise non-bio{chelwest}."]] },
  { claim: "Capsules clean best", ...SPLIT, answer: "It depends on the country and the machine.", who: [
    ["Mostly", "Consumer NZ on average. Four of CHOICE's top five in front loaders were capsules, though a powder came first{consumernz-detergents,choice-forms}."],
    ["No", "Which? finds powders better on stains and whites{which-detergents}. CHOICE recommends no capsule for top loaders{choice-forms}. In a German test, gel capsules washed worse than other types{vz-detergents}."]] },
  { claim: "More detergent means cleaner clothes", ...FALSE, answer: "It costs more and can leave more behind.", who: [
    ["Say so", "Germany's environment agency{uba}. CHOICE found that half the dose often cleaned just as well{choice-detergents,choice-forms}."]] },
  { claim: "Laundry balls clean without detergent", ...FALSE, answer: "They did about as well as plain water.", who: [
    ["Tested", "CHOICE and Consumer NZ{choice-worse,consumernz-balls}."],
    ["Also say so", "Germany's environment agency, from a university study{uba-cleaning}."]] },
  { claim: "Laundry sheets are a good swap", ...FALSE, answer: "They did badly in every test we could read. Which? has tested some too, but its results are for members only.", who: [
    ["Tested in Australia", "None of the sheets did well. One scored 44% in a top loader, and plain water scored 45%{choice-forms}."],
    ["Tested in New Zealand", "Two of the bottom three detergents were sheets{consumernz-detergents}."],
    ["Tested in Germany", "One sheet, and the testers weren't happy with it{vz-detergents}."]] },
  { claim: "You need laundry sanitiser", ...FALSE, answer: "An occasional 60 °C wash is enough in most homes, and some sanitisers have caused rashes.", who: [
    ["Not needed", "Germany's consumer advice centres. If someone has a weak immune system or an infection, they say to ask a doctor{vz-detergents}."],
    ["Rashes", "Reported with benzalkonium chloride in rinse products{ajgp-2022,robinson-2017}."]] },
];

export type MachineId = "two" | "washer-dryer" | "condenser";
/** Yearly running cost in pounds: Which?, four 40 °C cotton washes and three dries a week, electricity at 32.69p per kWh. */
export const COSTS = { washer: 80, heatPumpDryer: 68, condenserDryer: 174, washerDryerWash: 99, washerDryerDry: 169 };
export const MACHINES: { id: MachineId; name: string; cost: number; points: string[] }[] = [
  { id: "two", name: "Washing machine and heat pump dryer", cost: COSTS.washer + COSTS.heatPumpDryer, points: [
    "Dries well", "Can wash one load while drying another", "Heat pump dryers cost more to buy{which-machines,consumernz-combos}"] },
  { id: "washer-dryer", name: "Washer-dryer", cost: COSTS.washerDryerWash + COSTS.washerDryerDry, points: [
    "Takes one machine's space", "Cheapest to buy: from £319, against £429 for two", "Most dry poorly compared with a separate dryer, and most use extra water to dry{which-machines}", "Usually dries only about half of what it washes{choice-combos,consumernz-combos}"] },
  { id: "condenser", name: "Washing machine and condenser dryer", cost: COSTS.washer + COSTS.condenserDryer, points: [
    "Dries well", "Cheaper to buy than a heat pump dryer, but costs much more to run{which-machines}"] },
];

const MARK = /\{([^}]+)\}/g;
export const refsIn = (text: string): string[] => [...text.matchAll(MARK)].flatMap((m) => m[1].split(","));
/** The text as HTML, with `cite` turning each mark into its citation. */
export const withRefs = (text: string, cite: (ids: string[]) => string) => text.replace(MARK, (_, ids: string) => cite(ids.split(",")));

export const allTexts = (): string[] => [...CARDS.flatMap((c) => c.rules.map((r) => r.text)), ...CLAIMS.flatMap((c) => [c.answer, ...c.who.map((w) => w[1])]), ...MACHINES.flatMap((m) => m.points)];
/** Each reference once, in the order the tool first cites it. */
export const citationOrder = (): string[] => [...new Set(allTexts().flatMap(refsIn))];

/** A rule's condition in words, for the methods page. */
export function whenText(w?: When): string {
  const name = (a: Answer) => `“${ANSWERS[a]}”`, parts: string[] = [];
  if (w?.all) parts.push(w.all.map(name).join(" and "));
  if (w?.any) parts.push(w.any.map(name).join(" or "));
  if (w?.none) parts.push(`not ${w.none.map(name).join(" or ")}`);
  return parts.length ? parts.join(", and ") : "Always";
}
