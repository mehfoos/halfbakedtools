// Nuclei and radioactivity. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const UP3 = "https://openstax.org/books/university-physics-volume-3/pages/";
const S101 = { ref: "openstax-up3", section: "10.1 Properties of Nuclei", url: UP3 + "10-1-properties-of-nuclei" };
const S102 = { ref: "openstax-up3", section: "10.2 Nuclear Binding Energy", url: UP3 + "10-2-nuclear-binding-energy" };
const S103 = { ref: "openstax-up3", section: "10.3 Radioactive Decay", url: UP3 + "10-3-radioactive-decay" };
const S104 = { ref: "openstax-up3", section: "10.4 Nuclear Reactions", url: UP3 + "10-4-nuclear-reactions" };
const S107 = { ref: "openstax-up3", section: "10.7 Medical Applications and Biological Effects of Nuclear Radiation", url: UP3 + "10-7-medical-applications-and-biological-effects-of-nuclear-radiation" };

const MEV_C2 = 1.602176634e-13 / 299792458 ** 2; // kg in 1 MeV/c²: the source gives the masses of the deuteron example in this unit

const ONLY_DECAY = "The number of nuclei changes only because they decay. No new nuclei of the same kind are being made or added.";
const MANY = "There are a great many nuclei, so that their number can be treated as falling smoothly.";
const ONE_KIND = "All the nuclei counted are of one kind, with one decay constant.";
const NUCLEI_NOW = "number of nuclei of this kind that have not yet decayed";
const DECAY_CONSTANT = "decay constant of this kind of nucleus";
const DOSE_LETTERS = "The source gives this in words. Only the answer to one of its problems writes a formula, Gy = Sv/RBE. The letters are the usual ones.";

export const NUCLEI: Entry[] = [
  {
    id: "mass-number", name: "Mass number", aka: [], kind: "definition", form: "calculable",
    subject: "nuclear", topic: "nuclei", level: 1,
    formula: "A = Z + N",
    statement: "The mass number counts everything in a nucleus: its protons and its neutrons together. Carbon with six of each has the mass number 12.",
    symbols: {
      A: { q: "mass-number", meaning: "mass number: the total number of protons and neutrons (nucleons) in the nucleus", min: 1, whole: "any" },
      Z: { q: "atomic-number", meaning: "atomic number: the number of protons, which decides which chemical element it is", min: 1, whole: "any" },
      N: { q: "neutron-number", meaning: "neutron number: the number of neutrons. It is 0 for ordinary hydrogen", min: 0, whole: "any" },
    },
    constants: [],
    assumptions: ["The nucleus is made of protons and neutrons only."],
    from: [],
    derivation: "The mass number is written at the upper left of the symbol of an element, as in ¹²C. Atoms with the same Z and a different N are isotopes of one element.",
    example: {
      title: "A carbon nucleus with six protons and six neutrons", where: "Section 10.1, under \"Counts of Nucleons\"",
      given: { Z: [6, ""], N: [6, ""] }, find: "A", answer: [12, ""], sig: 2,
    },
    source: { ...S101, eq: "10.1" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "nuclear-radius", name: "Radius of a nucleus", aka: [], kind: "derived", form: "calculable",
    subject: "nuclear", topic: "nuclei", level: 1,
    formula: "r = r_0*A^(1/3)",
    statement: "A nucleus grows only slowly with the number of particles in it: eight times as many protons and neutrons make it twice as wide. Every nucleus is therefore packed about equally tightly.",
    symbols: {
      r: { q: "distance", meaning: "radius of the nucleus", unit: "fm", min: 0 },
      r_0: { q: "nuclear-radius-constant", meaning: "constant found by experiment, about 1.2 fm. For A = 1 it is the radius of a single proton", unit: "fm", min: 0, exclusiveMin: true },
      A: { q: "mass-number", meaning: "mass number: the number of protons and neutrons in the nucleus", min: 1, whole: "any" },
    },
    constants: [],
    assumptions: [
      "The nucleus is treated as a ball of tightly packed protons and neutrons, so that its volume is proportional to their number.",
      "It is a general relation that fits a wide range of nuclei. Real nuclei can also be slightly longer in one direction.",
    ],
    from: [{ id: "mass-number", how: "The volume of the ball, (4/3)πr³, is a constant times the number A of protons and neutrons. Solve that for r." }],
    derivation: "The source checks the relation against scattering experiments. These also show that neutrons are about as large as protons. Because the volume and the mass both grow with A, all nuclei have about the same density, about 2.3 × 10¹⁷ kg/m³ in the source's example of iron.",
    example: {
      title: "Radius of an iron-56 nucleus", where: "Section 10.1, worked example \"The Iron Nucleus\"",
      given: { r_0: [1.2, "fm"], A: [56, ""] }, find: "r", answer: [4.6, "fm"], sig: 2,
    },
    source: { ...S101, eq: "10.3" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "mass-defect", name: "Mass defect", aka: [], kind: "definition", form: "calculable",
    subject: "nuclear", topic: "nuclei", level: 1,
    formula: "Delta_m = Z*m_p + (A - Z)*m_n - m_nuc",
    statement: "A nucleus has less mass than the protons and neutrons it is made of have when they are apart. The mass defect is the missing part.",
    symbols: {
      Delta_m: { q: "mass", meaning: "mass defect: how much less mass the nucleus has than its separate parts", unit: "u", min: 0 },
      Z: { q: "atomic-number", meaning: "atomic number: the number of protons", min: 1, whole: "any", noSolve: "Protons and neutrons have nearly the same mass, so the mass defect hardly depends on how many of the particles are protons." },
      A: { q: "mass-number", meaning: "mass number: the number of protons and neutrons together, so that A − Z is the number of neutrons", min: 1, whole: "any" },
      m_nuc: { q: "mass", meaning: "mass of the nucleus alone, not of the whole atom with its electrons", unit: "u", min: 0, exclusiveMin: true },
    },
    constants: ["m_p", "m_n"],
    assumptions: [
      "The protons and neutrons are compared as separate particles, far apart and at rest.",
      "The masses must be known to many figures, because a small difference is left between two nearly equal numbers.",
    ],
    from: [{ id: "mass-number", how: "The number of neutrons in the nucleus is A − Z." }],
    derivation: "That the nucleus has less mass than its parts is a result of experiments with nuclei.",
    example: {
      title: "Mass defect of the deuteron, a proton and a neutron bound together", where: "Section 10.2, worked example \"Mass Defect and Binding Energy of the Deuteron\"",
      given: { Z: [1, ""], A: [2, ""], m_nuc: [1875.61, "MeV/c²"] }, constants: { m_p: 938.28 * MEV_C2, m_n: 939.57 * MEV_C2 },
      find: "Delta_m", answer: [2.24, "MeV/c²"], sig: 3,
      note: "The source uses 938.28 MeV/c² for the proton and 939.57 MeV/c² for the neutron.",
    },
    source: { ...S102, eq: "10.4" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "nuclear-binding-energy", name: "Binding energy of a nucleus", aka: ["total binding energy"], kind: "derived", form: "calculable",
    subject: "nuclear", topic: "nuclei", level: 1,
    formula: "E_b = Delta_m*c^2",
    statement: "The energy needed to take a nucleus apart into separate protons and neutrons. The same amount is given off when the nucleus forms.",
    symbols: {
      E_b: { q: "energy", meaning: "binding energy of the whole nucleus", unit: "MeV", min: 0 },
      Delta_m: { q: "mass", meaning: "mass defect: how much less mass the nucleus has than its separate protons and neutrons", unit: "u", min: 0 },
    },
    constants: ["c"],
    assumptions: ["The mass defect is worked out for the nucleus and its own protons and neutrons, taken apart completely."],
    from: [
      { id: "mass-defect", how: "The mass defect is the mass that disappears when separate protons and neutrons form the nucleus." },
      { id: "rest-energy", how: "Mass measures energy, so the missing mass Δm is an energy of (Δm)c² given off." },
    ],
    example: {
      title: "Binding energy of the deuteron, a proton and a neutron bound together", where: "Section 10.2, worked example \"Mass Defect and Binding Energy of the Deuteron\"",
      given: { Delta_m: [2.24, "MeV/c²"] }, find: "E_b", answer: [2.24, "MeV"], sig: 3,
    },
    source: { ...S102, eq: "10.5" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "binding-energy-per-nucleon", name: "Binding energy per nucleon", aka: ["BEN"], kind: "definition", form: "calculable",
    subject: "nuclear", topic: "nuclei", level: 1,
    formula: "BEN = E_b/A",
    statement: "The energy it takes, on average, to pull one proton or neutron out of a nucleus. The larger it is, the more stable the nucleus. It is largest near iron, so light nuclei release energy when they join and heavy ones when they split.",
    symbols: {
      BEN: { q: "energy", meaning: "binding energy per nucleon: the share of one proton or neutron", unit: "MeV", min: 0 },
      E_b: { q: "energy", meaning: "binding energy of the whole nucleus", unit: "MeV", min: 0 },
      A: { q: "mass-number", meaning: "mass number: the number of protons and neutrons in the nucleus", min: 1, whole: "any" },
    },
    constants: [],
    assumptions: ["It is an average over all the protons and neutrons in the nucleus."],
    from: [
      { id: "nuclear-binding-energy", how: "This is the energy that is shared out." },
      { id: "mass-number", how: "It is shared among the A protons and neutrons of the nucleus." },
    ],
    derivation: "Typical values lie between 6 and 10 MeV, with an average of about 8 MeV. For comparison, removing the electron from a hydrogen atom takes only 13.6 eV.",
    source: { ...S102, eq: "10.6" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "decay-rate", name: "Rate of radioactive decay", aka: ["differential form of the radioactive decay law"], kind: "law", form: "statement",
    subject: "nuclear", topic: "nuclei", level: 2,
    formula: "-deriv(N, t) = lambda*N",
    statement: "The more unstable nuclei there are, the more of them decay each second. In equal short times, the same fraction of what is left decays.",
    symbols: {
      N: { q: "number-of-nuclei", meaning: NUCLEI_NOW + ", as a function of time" },
      t: { q: "time", meaning: "time" },
      lambda: { q: "decay-constant", meaning: DECAY_CONSTANT + ": for a short time, the fraction of the nuclei that decays divided by that time" },
    },
    constants: [],
    assumptions: [ONE_KIND, ONLY_DECAY, MANY],
    from: [],
    derivation: "The source states it as a property of radioactive decay. The minus sign is there because N gets smaller.",
    solved: [
      { entry: "radioactive-decay-law", when: "How many nuclei are left after a given time" },
      { entry: "activity", when: "How many nuclei decay each second, for a given number of nuclei" },
    ],
    source: { ...S103, eq: "10.7" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "radioactive-decay-law", name: "Radioactive decay law", aka: ["exponential decay"], kind: "derived", form: "calculable",
    subject: "nuclear", topic: "nuclei", level: 2,
    formula: "N = N_0*exp(-lambda*t)",
    statement: "The number of undecayed nuclei falls quickly at first and then ever more slowly. Comparing what is left with what was there at the start gives the age of a sample. That is how carbon-14 dating works.",
    symbols: {
      N: { q: "number-of-nuclei", meaning: NUCLEI_NOW + " at time t", min: 0 },
      N_0: { q: "number-of-nuclei", meaning: "number of these nuclei at the start, when t = 0", min: 0 },
      lambda: { q: "decay-constant", meaning: DECAY_CONSTANT, min: 0 },
      t: { q: "time", meaning: "time since the start", min: 0 },
    },
    constants: [],
    assumptions: [ONE_KIND, ONLY_DECAY, MANY],
    from: [{ id: "decay-rate", how: "Rearrange it to dN/N = −λ dt and integrate both sides from the start to the time t. That gives ln(N/N₀) = −λt." }],
    derivation: "Only the ratio N/N₀ matters for finding an age, so the two numbers may also be given as fractions, such as 1 and 0.80. After a whole number n of half-lives the law becomes N = N₀/2ⁿ, the source's equation 10.12.",
    source: { ...S103, eq: "10.11" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "half-life", name: "Half-life and decay constant", aka: ["decay constant from the half-life"], kind: "derived", form: "calculable",
    subject: "nuclear", topic: "nuclei", level: 1,
    formula: "lambda = 0.693/T_half",
    calc: { formula: "lambda = ln(2)/T_half", note: "The number 0.693 is the natural logarithm of 2, rounded. The calculator uses ln 2 itself." },
    statement: "The half-life is the time in which half of the nuclei decay. Nuclei with a large decay constant decay fast and have a short half-life.",
    symbols: {
      lambda: { q: "decay-constant", meaning: DECAY_CONSTANT, min: 0 },
      T_half: { q: "half-life", meaning: "half-life: the time after which half of the nuclei are left. The source writes it as T with the subscript 1/2", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The number of nuclei follows the radioactive decay law."],
    from: [{ id: "radioactive-decay-law", how: "After one half-life N is N₀/2, so ½ = e^(−λT). The natural logarithm of both sides gives λT = ln 2, which is 0.693." }],
    derivation: "The half-life is the same whenever the count begins: half of what is left decays in the next half-life too, and half of that in the one after.",
    source: { ...S103, eq: "10.15" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "mean-lifetime", name: "Mean lifetime", aka: ["lifetime of a radioactive substance"], kind: "derived", form: "calculable",
    subject: "nuclear", topic: "nuclei", level: 1,
    formula: "mean(T) = 1/lambda",
    calc: { formula: "T = 1/lambda", note: "In the calculator T stands for the mean lifetime, without its bar." },
    statement: "The time that a nucleus lasts, on average, before it decays. It is longer than the half-life, because a few nuclei last much longer than most.",
    symbols: {
      T: { q: "lifetime", meaning: "mean lifetime: the average time that a nucleus exists before it decays", show: "mean(T)", min: 0 },
      lambda: { q: "decay-constant", meaning: DECAY_CONSTANT, min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The number of nuclei follows the radioactive decay law."],
    from: [{ id: "radioactive-decay-law", how: "The law says how many nuclei last how long, and the lifetime is the average of those times. The source states the result and leaves the proof as a problem." }],
    source: { ...S103, eq: "10.16" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "activity", name: "Activity", aka: ["activity of a radioactive sample"], kind: "definition", form: "calculable",
    subject: "nuclear", topic: "nuclei", level: 1,
    formula: "A = lambda*N",
    statement: "Activity is the number of nuclei that decay each second. A sample is more active if it holds more unstable nuclei, or if they are of a kind that decays faster.",
    symbols: {
      A: { q: "activity", meaning: "activity: the number of decays in each unit of time", min: 0 },
      lambda: { q: "decay-constant", meaning: DECAY_CONSTANT, min: 0 },
      N: { q: "number-of-nuclei", meaning: NUCLEI_NOW, min: 0 },
    },
    constants: [],
    assumptions: [ONE_KIND],
    from: [{ id: "decay-rate", how: "The activity is defined as the size of the decay rate, −dN/dt, and the decay rate equals λN." }],
    derivation: "The source also puts the half-life in place of the decay constant: A = 0.693 N/T, with T the half-life.",
    example: {
      title: "Activity of 1.00 g of strontium-90", where: "Section 10.3, worked example \"Decay Constant and Activity of Strontium-90\", part (b)",
      given: { lambda: [7.61e-10, "1/s"], N: [6.70e21, ""] }, find: "A", answer: [5.10e12, "Bq"], sig: 3,
      note: "The source writes the unit as decays per second. One becquerel is one decay per second.",
    },
    source: { ...S103, eq: "10.17" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "activity-decay", name: "Activity after a given time", aka: ["decrease of activity with time"], kind: "derived", form: "calculable",
    subject: "nuclear", topic: "nuclei", level: 2,
    formula: "A = A_0*exp(-lambda*t)",
    statement: "A radioactive sample becomes less active as its nuclei are used up. Its activity falls in step with the number of nuclei left, so it halves in every half-life.",
    symbols: {
      A: { q: "activity", meaning: "activity at time t", min: 0 },
      A_0: { q: "activity", meaning: "activity at the start, when t = 0", min: 0 },
      lambda: { q: "decay-constant", meaning: DECAY_CONSTANT, min: 0 },
      t: { q: "time", meaning: "time since the start", min: 0 },
    },
    constants: [],
    assumptions: [ONE_KIND, ONLY_DECAY, MANY],
    from: [
      { id: "activity", how: "The activity is λN at every moment, and λN₀ at the start." },
      { id: "radioactive-decay-law", how: "Put in N = N₀e^(−λt)." },
    ],
    derivation: "The logarithm of both sides gives ln A = −λt + ln A₀, the source's equation 10.20. A graph of ln A against time is therefore a straight line, and its slope gives the decay constant.",
    source: { ...S103, eq: "10.18" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "nuclear-reaction-energy", name: "Energy released in a nuclear reaction", aka: ["Q value", "energy released in fission or fusion", "decay energy"], kind: "derived", form: "calculable",
    subject: "nuclear", topic: "nuclei", level: 1,
    formula: "E = Delta_m*c^2",
    statement: "When the products of a nuclear reaction have less mass together than what went in, the missing mass has become energy. This is the energy of radioactive decay, of nuclear power stations and of the Sun.",
    symbols: {
      E: { q: "energy", meaning: "energy released, mostly as the motion of the products and as radiation. A negative value means that energy is taken in", unit: "MeV" },
      Delta_m: { q: "mass", meaning: "total mass before the reaction minus total mass after it", unit: "u" },
    },
    constants: ["c"],
    assumptions: ["All the particles that go in and come out are counted, including any neutrons and electrons."],
    from: [{ id: "rest-energy", how: "Mass m corresponds to an energy mc², so a loss of mass Δm releases (Δm)c²." }],
    derivation: "The source uses the same formula for alpha decay (section 10.4), fission (10.5) and fusion (10.6). For fusion it calls the released energy the Q value.",
    example: {
      title: "Uranium-238 splitting into strontium-95, xenon-140 and three neutrons", where: "Section 10.5, worked example \"Calculating Energy Released by Fission\"",
      given: { Delta_m: [0.183791, "u"] }, find: "E", answer: [171.2, "MeV"], sig: 4,
    },
    source: { ...S104, eq: "not numbered (in the worked example \"Plutonium Alpha Decay\")" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "absorbed-dose", name: "Absorbed dose", aka: ["radiation dose"], kind: "definition", form: "calculable",
    subject: "nuclear", topic: "nuclei", level: 1,
    formula: "D = E/m",
    statement: "The dose is the energy that radiation leaves behind in each kilogram of tissue. The same energy spread over a larger body is a smaller dose.",
    symbols: {
      D: { q: "absorbed-dose", meaning: "absorbed dose", min: 0 },
      E: { q: "energy", meaning: "energy that the radiation deposits in the tissue", min: 0 },
      m: { q: "mass", meaning: "mass of the tissue that takes up the energy", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["It counts only energy. It does not say how much harm that energy does, which also depends on the kind of radiation and of tissue."],
    from: [],
    derivation: DOSE_LETTERS + " It measures the dose in rad. One rad is 0.01 J of energy in each kilogram of tissue, which is 0.01 Gy.",
    example: {
      title: "A 50.0 kg person who absorbs 1.00 J over the whole body", where: "Section 10.7, under \"Biological Effects\"",
      given: { E: [1.00, "J"], m: [50.0, "kg"] }, find: "D", answer: [2.00, "cGy"], sig: 3,
      note: "The source writes the answer as 0.0200 J/kg, or 2.00 rad. One rad is one centigray (cGy).",
    },
    source: { ...S107, eq: "not numbered (stated in words under \"Biological Effects\")" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "dose-equivalent", name: "Dose equivalent", aka: ["dose in rem or sievert"], kind: "definition", form: "calculable",
    subject: "nuclear", topic: "nuclei", level: 1,
    formula: "H = D*RBE",
    statement: "Some kinds of radiation harm living tissue more than others for the same energy. The dose equivalent allows for this by multiplying the absorbed dose by a number for the kind of radiation.",
    symbols: {
      H: { q: "dose-equivalent", meaning: "dose equivalent: the dose with the harm of this kind of radiation taken into account", min: 0 },
      D: { q: "absorbed-dose", meaning: "absorbed dose: the energy deposited in each kilogram of tissue", min: 0 },
      RBE: { q: "relative-biological-effectiveness", meaning: "relative biological effectiveness of this kind of radiation. It is 1 for X-rays and gamma rays", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The values of RBE are approximate and hard to determine. They depend on the kind and energy of the radiation, and on the tissue."],
    from: [{ id: "absorbed-dose", how: "The absorbed dose is multiplied by the relative biological effectiveness of the radiation." }],
    derivation: DOSE_LETTERS + " With the dose in rad the result is in rem, and 100 rem are 1 Sv. With the dose in gray the result is in sievert.",
    example: {
      title: "A whole-body dose of 2.00 rad of alpha radiation", where: "Section 10.7, under \"Biological Effects\"",
      given: { D: [2.00, "cGy"], RBE: [20, ""] }, find: "H", answer: [40.0, "cSv"], sig: 3,
      note: "The source gives the doses as 2.00 rad and 40.0 rem. One rad is one centigray (cGy), and one rem is one centisievert (cSv).",
    },
    source: { ...S107, eq: "not numbered (stated in words under \"Biological Effects\")" },
    checks: { reread: REREAD_2 },
  },
];
