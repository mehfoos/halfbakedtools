// Physical chemistry: electrochemistry. Typed from the source in the formula language of ../expr.ts.
import { REREAD_3 } from "./readings.ts";
import type { Entry } from "./types.ts";

const CH = "https://openstax.org/books/chemistry-2e/pages/";
const S173 = { ref: "openstax-chem", section: "17.3 Electrode and Cell Potentials", eq: "not numbered", url: CH + "17-3-electrode-and-cell-potentials" };
const S174 = { ref: "openstax-chem", section: "17.4 Potential, Free Energy, and Equilibrium", eq: "not numbered", url: CH + "17-4-potential-free-energy-and-equilibrium" };
const S177 = { ref: "openstax-chem", section: "17.7 Electrolysis", eq: "not numbered", url: CH + "17-7-electrolysis" };
const RIZ21 = { ref: "rizzello-chimie", section: "21 Électrochimie, \"Loi de Faraday\"", eq: "not numbered", url: "https://chimiegenerale.ch/" };

const N_E = "number of electrons that pass from one electrode to the other in the reaction as it is written";
const E_STD = "standard cell potential: the voltage of the cell when all its substances are in their standard states";
const STANDARD = "All substances are in their standard states: 1 mol/L for dissolved substances and 1 bar for gases.";
const SIGN_E = "A positive cell potential belongs to a reaction that runs by itself in the direction in which it is written.";
const T_ABS = "temperature, on the absolute scale (kelvin). The calculator also takes °C";

export const ELECTROCHEMISTRY: Entry[] = [
  {
    id: "cell-potential-standard", name: "Standard cell potential", aka: ["electromotive force of a galvanic cell", "voltage of a cell from two electrode potentials"], kind: "definition", form: "calculable",
    subject: "chemistry", topic: "electrochemistry", level: 1,
    formula: "E_cell_std = E_cathode_std - E_anode_std",
    statement: "A battery cell has two electrodes, and each has a potential that can be looked up in a table. The voltage of the cell is the difference between the two.",
    symbols: {
      E_cell_std: { q: "electrode-potential", meaning: E_STD },
      E_cathode_std: { q: "electrode-potential", meaning: "standard electrode potential of the cathode, the electrode where electrons are taken up (reduction)" },
      E_anode_std: { q: "electrode-potential", meaning: "standard electrode potential of the anode, the electrode where electrons are given off (oxidation)" },
    },
    constants: [],
    assumptions: [
      STANDARD + " The source gives the temperature as 298 K.",
      "Both electrode potentials are taken from a table of reductions, as they stand. The sign of the anode's value is not turned round first, because the formula already subtracts it.",
      "Electrode potentials are counted from the standard hydrogen electrode, which is given the value 0 V.",
      SIGN_E,
    ],
    from: [],
    derivation: "The same difference holds away from standard conditions, with the actual potentials of the two electrodes: E_cell = E_cathode − E_anode.",
    example: {
      title: "Cell with a silver and a copper electrode", where: "Section 17.3, worked example \"Calculating Standard Cell Potentials\"",
      given: { E_cathode_std: [0.7996, "V"], E_anode_std: [0.34, "V"] }, find: "E_cell_std", answer: [0.46, "V"], sig: 2,
    },
    source: { ...S173 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "maximum-electrical-work", name: "Greatest electrical work of a cell", aka: ["maximum work of a galvanic cell"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "electrochemistry", level: 1,
    formula: "w_max = -n*F*E_cell",
    statement: "The most work that a battery can do is the charge that it moves times its voltage. The minus sign shows that the energy leaves the battery.",
    symbols: {
      w_max: { q: "work", meaning: "greatest electrical work. It is negative when the cell does the work", unit: "kJ" },
      n: { q: "amount-of-substance", meaning: "amount of electrons that pass through the circuit, in moles", min: 0 },
      E_cell: { q: "electrode-potential", meaning: "cell potential" },
    },
    constants: ["F"],
    assumptions: [
      "Work done on the cell is counted as positive here, and work done by the cell as negative. The physics records on this site count the work done by a gas as positive.",
      "All the work of the cell is electrical: it goes into moving electrons through the circuit.",
      "It is an upper limit, not the work that a real cell must give.",
    ],
    from: [
      { id: "electrolysis-charge", how: "The charge that passes is the amount of electrons times the Faraday constant, nF." },
    ],
    derivation: "The source multiplies the charge by the cell potential. It then sets this work equal to the change in Gibbs energy, which it defines as the greatest work that a system can do.",
    source: { ...S174 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "cell-free-energy", name: "Gibbs energy change and cell potential", aka: ["free energy of a cell reaction"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "electrochemistry", level: 1,
    formula: "Delta_G_std = -n*F*E_cell_std",
    statement: "The voltage of a cell shows how strongly its reaction is driven. A positive voltage goes with a drop in Gibbs energy, which means a reaction that runs by itself.",
    symbols: {
      Delta_G_std: { q: "molar-energy", meaning: "standard change in Gibbs energy, for each mole of the reaction as it is written", unit: "kJ/mol" },
      n: { q: "chemical-amount-ratio", meaning: N_E, min: 0, exclusiveMin: true },
      E_cell_std: { q: "electrode-potential", meaning: E_STD },
    },
    constants: ["F"],
    assumptions: [
      STANDARD,
      "Practically all the work of the cell is electrical.",
      SIGN_E + " The change in Gibbs energy then is negative.",
    ],
    from: [
      { id: "maximum-electrical-work", how: "The change in Gibbs energy is the greatest work that the reaction can do. In a cell this is the electrical work, counted here for one mole of the reaction." },
      { id: "gibbs-energy-change", how: "It is this change in Gibbs energy, now found from a voltage instead of from heat and entropy." },
    ],
    derivation: "The source also gives the relation away from standard conditions, with the actual potential of the cell: ΔG = −nFE_cell.",
    example: {
      title: "Silver ions reacting with iron", where: "Section 17.4, worked example \"Equilibrium Constants, Standard Cell Potentials, and Standard Free Energy Changes\"",
      given: { n: [2, ""], E_cell_std: [1.247, "V"] }, find: "Delta_G_std", answer: [-240.6, "kJ/mol"], sig: 4,
    },
    source: { ...S174 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "standard-cell-potential-equilibrium", name: "Standard cell potential and equilibrium constant", aka: ["equilibrium constant from the cell potential"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "electrochemistry", level: 1,
    formula: "E_cell_std = (R*T/(n*F))*ln(K)",
    statement: "The voltage of a cell also tells how far its reaction would go if left alone. A positive voltage of a few tenths of a volt already means that nearly everything turns into products.",
    symbols: {
      E_cell_std: { q: "electrode-potential", meaning: E_STD },
      T: { q: "temperature", meaning: T_ABS, min: 0, exclusiveMin: true },
      n: { q: "chemical-amount-ratio", meaning: N_E, min: 0, exclusiveMin: true },
      K: { q: "equilibrium-constant", meaning: "equilibrium constant of the cell reaction", min: 0, exclusiveMin: true },
    },
    constants: ["R", "F"],
    assumptions: ["The cell potential is the standard one, for the temperature T.", "The cell potential and the equilibrium constant belong to the same reaction, written the same way."],
    from: [
      { id: "cell-free-energy", how: "It gives ΔG° = −nFE°." },
      { id: "gibbs-energy-equilibrium-constant", how: "It gives ΔG° = −RT ln K. Setting the two equal and solving for E° gives the formula." },
    ],
    derivation: "At 298.15 K the source also writes it with numbers put in: E° = (0.0257 V/n) ln K = (0.0592 V/n) log K. Because K stands in a logarithm, rounding the 0.0592 V changes a large K noticeably.",
    source: { ...S174 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "nernst-equation", name: "Nernst equation", aka: ["cell potential away from standard conditions"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "electrochemistry", level: 1,
    formula: "E_cell = E_cell_std - (R*T/(n*F))*ln(Q)",
    statement: "The voltage of a cell depends on how much of each substance it holds. As the products build up the voltage falls, and at equilibrium it is zero: the battery is flat.",
    symbols: {
      E_cell: { q: "electrode-potential", meaning: "cell potential under the actual conditions" },
      E_cell_std: { q: "electrode-potential", meaning: E_STD },
      T: { q: "temperature", meaning: T_ABS, min: 0, exclusiveMin: true },
      n: { q: "chemical-amount-ratio", meaning: N_E, min: 0, exclusiveMin: true },
      Q: { q: "reaction-quotient", meaning: "reaction quotient of the cell reaction. It is not a charge here", min: 0, exclusiveMin: true },
    },
    constants: ["R", "F"],
    assumptions: ["The standard potential is the one for the temperature T.", "The reaction quotient is worked out for the reaction as it is written, with the same number n of electrons.", SIGN_E],
    from: [
      { id: "gibbs-energy-and-reaction-quotient", how: "The source starts from ΔG = ΔG° + RT ln Q." },
      { id: "cell-free-energy", how: "Put −nFE for each change in Gibbs energy and divide by −nF." },
      { id: "reaction-quotient", how: "Q is made from the actual concentrations and pressures in the cell." },
    ],
    derivation: "For the usual temperature of 298.15 K the source writes it with numbers put in: E = E° − (0.0592 V/n) log Q. In a concentration cell both electrodes are the same, so E° is zero and only the difference in concentration gives a voltage.",
    example: {
      title: "Cobalt reacting with iron(II) ions", where: "Section 17.4, worked example \"Predicting Redox Spontaneity Under Nonstandard Conditions\"",
      given: { E_cell_std: [-0.17, "V"], T: [298, "K"], n: [2, ""], Q: [0.077, ""] }, find: "E_cell", answer: [-0.14, "V"], sig: 2,
      note: "The source works with (0.0592 V/n) log Q, the form for 25 °C.",
    },
    source: { ...S174 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "electrolysis-charge", name: "Charge and electrons in electrolysis", aka: ["Faraday's law of electrolysis"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "electrochemistry", level: 1,
    formula: "I*t = n*F",
    statement: "A steady current for a known time carries a known number of electrons. Counting them this way tells how much of a substance the current can change, for example how much silver it lays down on a spoon.",
    symbols: {
      I: { q: "current", meaning: "electric current through the cell", min: 0 },
      t: { q: "time", meaning: "time for which the current flows", min: 0 },
      n: { q: "amount-of-substance", meaning: "amount of electrons that pass, in moles", min: 0 },
    },
    constants: ["F"],
    assumptions: ["The current is steady. If it changes, its average over the time is used.", "The source writes Q = I × t = n × F, where Q is the charge that passes."],
    from: [{ id: "average-current", how: "The charge that passes is the current times the time." }],
    derivation: "The Faraday constant F is the charge of one mole of electrons, so nF is the same charge counted in electrons.",
    example: {
      title: "Silver plating with 10.23 A for one hour", where: "Section 17.7, worked example \"Converting Current to Moles of Electrons\"",
      given: { I: [10.23, "A"], t: [1, "h"] }, find: "n", answer: [0.3817, "mol"], sig: 4,
    },
    source: { ...S177 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "electrolysis-mass", name: "Mass laid down in electrolysis", aka: ["Faraday's law of electrolysis", "electroplating"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "electrochemistry", level: 1,
    formula: "m = M*I*t/(n*F)",
    statement: "The mass of metal that a current lays down grows with the current and with the time. A metal whose ions need more electrons each takes more charge for the same number of atoms.",
    symbols: {
      m: { q: "mass", meaning: "mass of the substance used up or formed at one electrode", unit: "g", min: 0 },
      M: { q: "molar-mass", meaning: "molar mass of the substance", unit: "g/mol", min: 0, exclusiveMin: true },
      I: { q: "current", meaning: "electric current through the cell", min: 0 },
      t: { q: "time", meaning: "time for which the current flows", min: 0 },
      n: { q: "chemical-amount-ratio", meaning: "number of electrons needed for each atom or molecule of the substance: 1 for silver, from Ag⁺, and 2 for copper, from Cu²⁺", min: 0, exclusiveMin: true },
    },
    constants: ["F"],
    assumptions: ["The current is steady.", "All of the current goes into this one reaction."],
    from: [{ id: "electrolysis-charge", how: "The charge I × t divided by F is the amount of electrons. Dividing by n gives the amount of the substance, and multiplying by M its mass." }],
    derivation: "The source prints the formula with 96 500 in place of F, and with the letter F in its summary. It states the formula without deriving it in steps.",
    example: {
      title: "Silver on a spoon after 20 minutes at 1.73 A", where: "Chapter 21, exercise \"Électrodéposition\"",
      given: { M: [107.9, "g/mol"], I: [1.73, "A"], t: [1200, "s"], n: [1, ""] }, constants: { F: 96500 }, find: "m", answer: [2.321, "g"], sig: 4,
    },
    source: { ...RIZ21 },
    checks: { reread: REREAD_3 },
  },
];
