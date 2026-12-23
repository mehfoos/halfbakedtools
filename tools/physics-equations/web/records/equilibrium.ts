// Physical chemistry: chemical equilibrium, acids and bases. Typed from the source in the formula language of ../expr.ts.
import { REREAD_3 } from "./readings.ts";
import type { Entry, SymbolUse } from "./types.ts";

const CH = "https://openstax.org/books/chemistry-2e/pages/";
const S132 = { ref: "openstax-chem", section: "13.2 Equilibrium Constants", eq: "not numbered", url: CH + "13-2-equilibrium-constants" };
const S133 = { ref: "openstax-chem", section: "13.3 Shifting Equilibria: Le Châtelier’s Principle", eq: "not numbered", url: CH + "13-3-shifting-equilibria-le-ch-teliers-principle" };
const S141 = { ref: "openstax-chem", section: "14.1 Brønsted-Lowry Acids and Bases", eq: "not numbered", url: CH + "14-1-br-nsted-lowry-acids-and-bases" };
const S142 = { ref: "openstax-chem", section: "14.2 pH and pOH", eq: "not numbered", url: CH + "14-2-ph-and-poh" };
const S143 = { ref: "openstax-chem", section: "14.3 Relative Strengths of Acids and Bases", eq: "not numbered", url: CH + "14-3-relative-strengths-of-acids-and-bases" };
const S146 = { ref: "openstax-chem", section: "14.6 Buffers", eq: "not numbered", url: CH + "14-6-buffers" };
const S151 = { ref: "openstax-chem", section: "15.1 Precipitation and Dissolution", eq: "not numbered", url: CH + "15-1-precipitation-and-dissolution" };

const C_STD: SymbolUse = {
  q: "concentration", meaning: "standard concentration: always 1 mol/L", unit: "mol/L", min: 0, exclusiveMin: true,
  noSolve: "The standard concentration is a fixed number, 1 mol/L, so it is not something to find.",
};
const P_STD: SymbolUse = {
  q: "pressure", meaning: "standard pressure: 1 atm here, because the source puts its pressures in atmospheres", unit: "atm", min: 0, exclusiveMin: true,
  noSolve: "The standard pressure is a fixed number, 1 atm, so it is not something to find.",
};
const COUNT = "This number comes from the balanced equation, so it is not something to find.";
const count = (of: string): SymbolUse => ({ q: "chemical-amount-ratio", meaning: `number in front of ${of} in the balanced equation`, min: 0, noSolve: COUNT });
const conc = (meaning: string): SymbolUse => ({ q: "concentration", meaning, unit: "mol/L", min: 0 });
const concPos = (meaning: string): SymbolUse => ({ q: "concentration", meaning, unit: "mol/L", min: 0, exclusiveMin: true });

const NO_STD = "The source leaves the division by 1 mol/L out and works with the bare numbers of mol/L. It says that the exact form uses relative values, which have no unit.";
const NO_STD_SHORT = "The source leaves the division by 1 mol/L out. The concentrations count as pure numbers of mol/L.";
const GENERAL = "The reaction is aA + bB ⇌ cC + dD. Each further product adds a factor above the line, and each further reactant one below it. If a substance is missing, put in 0 for its number and 1 mol/L for its concentration.";
const GENERAL_P = "The reaction is aA + bB ⇌ cC + dD, and all four are gases. Each further product adds a factor above the line, and each further reactant one below it. If a substance is missing, put in 0 for its number and 1 atm for its pressure.";
const NO_SOLIDS = "Only gases and dissolved substances are counted. Pure solids, pure liquids and the solvent, such as water, are left out.";
const AT_EQ = "The concentrations are those at equilibrium.";
const ONE_T = "The temperature stays the same. At another temperature the constant has another value.";
const LETTERS = "Section 13.2 writes the numbers of the reaction as m, n, x and y when it introduces the quotient, and as a, b, c and d further on.";
const H_ION = "concentration of hydronium ions, [H₃O⁺] in the source";
const OH_ION = "concentration of hydroxide ions, [OH⁻] in the source";

export const EQUILIBRIUM: Entry[] = [
  {
    id: "reaction-quotient", name: "Reaction quotient", aka: ["reaction quotient from concentrations"], kind: "definition", form: "calculable",
    subject: "chemistry", topic: "chemical-equilibrium", level: 1,
    formula: "Q_c = ((C_C/C_std)^c*(C_D/C_std)^d)/((C_A/C_std)^a*(C_B/C_std)^b)",
    statement: "The reaction quotient is one number that says how far a reaction has gone. It is small when there are mostly starting substances, and large when there are mostly products.",
    symbols: {
      Q_c: { q: "reaction-quotient", meaning: "reaction quotient from concentrations", min: 0 },
      C_A: concPos("concentration of the starting substance A at this moment, [A] in the source"),
      C_B: concPos("concentration of the starting substance B at this moment"),
      C_C: conc("concentration of the product C at this moment"),
      C_D: conc("concentration of the product D at this moment"),
      a: count("A"), b: count("B"), c: count("C"), d: count("D"),
      C_std: C_STD,
    },
    constants: [],
    assumptions: [GENERAL, NO_STD, NO_SOLIDS],
    from: [],
    derivation: LETTERS + " Comparing the quotient with the equilibrium constant tells which way the reaction will go: forwards if Q is smaller than K, backwards if it is larger.",
    example: {
      title: "Carbon monoxide and steam giving carbon dioxide and hydrogen", where: "Section 13.2, worked example \"Predicting the Direction of Reaction\", experiment 1",
      given: { C_A: [0.02, "mol/L"], C_B: [0.02, "mol/L"], C_C: [0.004, "mol/L"], C_D: [0.004, "mol/L"], a: [1, ""], b: [1, ""], c: [1, ""], d: [1, ""], C_std: [1, "mol/L"] },
      find: "Q_c", answer: [0.04, ""], sig: 2,
      note: "The equilibrium constant of this reaction is 0.64, which is larger, so the reaction goes forwards.",
    },
    source: { ...S132 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "reaction-quotient-pressures", name: "Reaction quotient from partial pressures", aka: ["Q_p"], kind: "definition", form: "calculable",
    subject: "chemistry", topic: "chemical-equilibrium", level: 1,
    formula: "Q_p = ((p_C/p_std)^c*(p_D/p_std)^d)/((p_A/p_std)^a*(p_B/p_std)^b)",
    statement: "For a reaction between gases, the reaction quotient can be worked out from the pressures instead of the concentrations. Its value can differ from that of the quotient made with concentrations.",
    symbols: {
      Q_p: { q: "reaction-quotient", meaning: "reaction quotient from partial pressures", min: 0 },
      p_A: { q: "pressure", meaning: "partial pressure of the starting substance A: its share of the total pressure", unit: "atm", min: 0, exclusiveMin: true },
      p_B: { q: "pressure", meaning: "partial pressure of the starting substance B", unit: "atm", min: 0, exclusiveMin: true },
      p_C: { q: "pressure", meaning: "partial pressure of the product C", unit: "atm", min: 0 },
      p_D: { q: "pressure", meaning: "partial pressure of the product D", unit: "atm", min: 0 },
      a: count("A"), b: count("B"), c: count("C"), d: count("D"),
      p_std: P_STD,
    },
    constants: [],
    assumptions: [GENERAL_P, "The source leaves the division by the standard pressure out and works with the bare numbers. It says that the exact form uses relative values, which have no unit."],
    from: [{ id: "reaction-quotient", how: "The same quotient, with the partial pressure of each gas in place of its concentration." }],
    derivation: LETTERS + " At equilibrium this quotient is the equilibrium constant K_p.",
    source: { ...S132 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "equilibrium-constant-concentrations", name: "Equilibrium constant from concentrations", aka: ["law of mass action", "K_c"], kind: "law", form: "calculable",
    subject: "chemistry", topic: "chemical-equilibrium", level: 1,
    formula: "K_c = ((C_C/C_std)^c*(C_D/C_std)^d)/((C_A/C_std)^a*(C_B/C_std)^b)",
    statement: "However a reaction is started, once it has settled the reaction quotient always has the same value at a given temperature. That value is the equilibrium constant.",
    symbols: {
      K_c: { q: "equilibrium-constant", meaning: "equilibrium constant from concentrations", min: 0, exclusiveMin: true },
      C_A: concPos("concentration of the starting substance A at equilibrium, [A] in the source"),
      C_B: concPos("concentration of the starting substance B at equilibrium"),
      C_C: concPos("concentration of the product C at equilibrium"),
      C_D: concPos("concentration of the product D at equilibrium"),
      a: count("A"), b: count("B"), c: count("C"), d: count("D"),
      C_std: C_STD,
    },
    constants: [],
    assumptions: [GENERAL, "The reaction has come to equilibrium.", ONE_T, NO_STD, NO_SOLIDS],
    from: [{ id: "reaction-quotient", how: "The equilibrium constant is the value that the reaction quotient has at equilibrium." }],
    derivation: "The source calls it a general observation that this value is always the same: the law of mass action. For the reaction written backwards the constant is 1/K, and when two reactions are added their constants are multiplied.",
    example: {
      title: "Ethanol and acetic acid forming ethyl acetate and water", where: "Section 13.4, worked example \"Calculation of an Equilibrium Constant\", Check Your Learning",
      given: { C_A: [1 / 3, "mol/L"], C_B: [1 / 3, "mol/L"], C_C: [2 / 3, "mol/L"], C_D: [2 / 3, "mol/L"], a: [1, ""], b: [1, ""], c: [1, ""], d: [1, ""], C_std: [1, "mol/L"] },
      find: "K_c", answer: [4, ""], sig: 1,
      note: "The source starts with 1 mol of each in 1 L and says that ⅓ mol of each is left. So ⅔ mol of each product has formed. The reaction takes place in dioxane, so the water is a dissolved substance here and is counted.",
    },
    source: { ...S132 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "equilibrium-constant-pressures", name: "Equilibrium constants from pressures and from concentrations", aka: ["relation between K_p and K_c"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "chemical-equilibrium", level: 1,
    formula: "K_p = K_c*(C_std*R*T/p_std)^Delta_n",
    statement: "For a reaction between gases the equilibrium constant can be given in pressures or in concentrations. This formula turns one into the other. The two are equal when the reaction leaves the number of moles of gas as it was.",
    symbols: {
      K_p: { q: "equilibrium-constant", meaning: "equilibrium constant from partial pressures in atm", min: 0, exclusiveMin: true },
      K_c: { q: "equilibrium-constant", meaning: "equilibrium constant from concentrations in mol/L", min: 0, exclusiveMin: true },
      T: { q: "temperature", meaning: "temperature, on the absolute scale (kelvin). The calculator also takes °C", min: 0, exclusiveMin: true },
      Delta_n: { q: "gas-amount-change", meaning: "moles of gas among the products minus moles of gas among the starting substances, as counted in the balanced equation: (c + d) − (a + b)" },
      C_std: C_STD,
      p_std: P_STD,
    },
    constants: ["R"],
    assumptions: [
      "All the substances counted are gases, and they behave as ideal gases.",
      "The source prints K_p = K_c(RT)^Δn, with R = 0.0821 L atm/(mol K). It leaves out the division by 1 atm and by 1 mol/L that makes the bracket a pure number.",
    ],
    from: [
      { id: "ideal-gas-law", how: "The partial pressure of each gas is (n/V)RT, which is its concentration times RT." },
      { id: "equilibrium-constant-concentrations", how: "With [C]RT in place of the pressure of C, and so on, the factors RT can be collected in front of K_c." },
      { id: "reaction-quotient-pressures", how: "K_p is the value of this quotient at equilibrium." },
    ],
    example: {
      title: "Carbon disulfide and hydrogen at 900 °C", where: "Section 13.2, worked example \"Calculation of KP\", part (d)",
      given: { K_c: [0.28, ""], T: [1173, "K"], Delta_n: [-2, ""], C_std: [1, "mol/L"], p_std: [1, "atm"] }, find: "K_p", answer: [3.0e-5, ""], sig: 2,
      note: "In CS₂ + 4 H₂ ⇌ CH₄ + 2 H₂S, five moles of gas become three, so Δn is −2.",
    },
    source: { ...S132 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "equilibrium-constant-rate-constants", name: "Equilibrium constant from two rate constants", aka: ["equilibrium as a balance of two reactions"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "chemical-equilibrium", level: 1,
    formula: "K_c = k_f/k_r",
    statement: "At equilibrium the reaction runs forwards as fast as it runs backwards. If the forward reaction is naturally the faster one, more product than starting substance is needed to balance them.",
    symbols: {
      K_c: { q: "equilibrium-constant", meaning: "equilibrium constant, [B]/[A] at equilibrium", min: 0 },
      k_f: { q: "rate-constant-first-order", meaning: "rate constant of the forward reaction, A → B", min: 0 },
      k_r: { q: "rate-constant-first-order", meaning: "rate constant of the reverse reaction, B → A", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The reaction A ⇌ B happens in one single step in each direction, so that both rates are of first order.", "The reaction has come to equilibrium.", ONE_T],
    from: [
      { id: "rate-law", how: "In a one-step reaction the forward rate is k_f[A] and the reverse rate is k_r[B]." },
      { id: "equilibrium-constant-concentrations", how: "Setting the two rates equal gives [B]/[A] = k_f/k_r, and [B]/[A] is the equilibrium constant." },
    ],
    derivation: "The source says that a reaction in several steps gives a similar result with more rate constants in it.",
    source: { ...S133 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "solubility-product", name: "Solubility product", aka: ["solubility product constant", "K_sp"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "chemical-equilibrium", level: 1,
    formula: "K_sp = (C_M/C_std)^p*(C_X/C_std)^q",
    statement: "When as much of a salt has dissolved as the water will take, the concentrations of its ions, multiplied together, give a fixed number. A small number means that the salt hardly dissolves.",
    symbols: {
      K_sp: { q: "equilibrium-constant", meaning: "solubility product of the salt", min: 0, exclusiveMin: true },
      C_M: concPos("concentration of the positive ion M in the saturated solution"),
      C_X: concPos("concentration of the negative ion X in the saturated solution"),
      p: { q: "chemical-amount-ratio", meaning: "number of ions M in one unit of the salt", min: 0, noSolve: COUNT },
      q: { q: "chemical-amount-ratio", meaning: "number of ions X in one unit of the salt", min: 0, noSolve: COUNT },
      C_std: C_STD,
    },
    constants: [],
    assumptions: ["The salt MₚX_q breaks up completely into p ions M and q ions X as it dissolves.", "The solution is saturated: it is in equilibrium with solid salt that has not dissolved.", ONE_T, NO_STD_SHORT, "A salt with three kinds of ion has a third factor of the same kind."],
    from: [{ id: "equilibrium-constant-concentrations", how: "It is the equilibrium constant for dissolving. The solid itself is left out of the expression, so only the two ions remain." }],
    example: {
      title: "Fluorite, CaF₂", where: "Section 15.1, worked example \"Calculation of Ksp from Equilibrium Concentrations\"",
      given: { C_M: [2.15e-4, "mol/L"], C_X: [4.3e-4, "mol/L"], p: [1, ""], q: [2, ""], C_std: [1, "mol/L"] }, find: "K_sp", answer: [3.98e-11, ""], sig: 3,
    },
    source: { ...S151 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "molar-solubility-one-to-one", name: "Solubility of a salt with one ion of each kind", aka: ["molar solubility"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "chemical-equilibrium", level: 1,
    formula: "K_sp = (s/C_std)^2",
    statement: "Each unit of the salt that dissolves gives one positive and one negative ion. The solubility is therefore the square root of the solubility product.",
    symbols: {
      K_sp: { q: "equilibrium-constant", meaning: "solubility product of the salt", min: 0 },
      s: conc("molar solubility: how many moles of the salt are dissolved in each litre of saturated solution. The source writes it as x"),
      C_std: C_STD,
    },
    constants: [],
    assumptions: ["The salt gives one positive and one negative ion, as copper(I) bromide does, and breaks up completely as it dissolves.", "The solution is saturated, and neither ion was in the water before.", ONE_T, NO_STD_SHORT],
    from: [{ id: "solubility-product", how: "With p = q = 1 both ions have the concentration s, so their product is s²." }],
    derivation: "A salt with two ions of one kind, such as calcium hydroxide, Ca(OH)₂, has the concentrations s and 2s, and the source finds K_sp = s(2s)² = 4s³ for it.",
    example: {
      title: "Copper(I) bromide", where: "Section 15.1, worked example \"Determination of Molar Solubility from Ksp\" (the first of two with this title)",
      given: { K_sp: [6.3e-9, ""], C_std: [1, "mol/L"] }, find: "s", answer: [7.9e-5, "mol/L"], sig: 2,
    },
    source: { ...S151, eq: "not numbered (in the worked example for CuBr)" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "water-ion-product", name: "Ion product of water", aka: ["autoionization of water", "K_w"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "acids-bases", level: 1,
    formula: "K_w = (C_H3O/C_std)*(C_OH/C_std)",
    statement: "In water a few molecules are always split into hydronium and hydroxide ions. When there are more of one kind there are fewer of the other, because their product stays the same.",
    symbols: {
      K_w: { q: "equilibrium-constant", meaning: "ion product of water: 1.0 × 10⁻¹⁴ at 25 °C", min: 0, exclusiveMin: true },
      C_H3O: concPos(H_ION),
      C_OH: concPos(OH_ION),
      C_std: C_STD,
    },
    constants: [],
    assumptions: ["The value 1.0 × 10⁻¹⁴ holds at 25 °C. At 100 °C it is about 5.6 × 10⁻¹³.", AT_EQ, NO_STD_SHORT],
    from: [{ id: "equilibrium-constant-concentrations", how: "It is the equilibrium constant of 2 H₂O ⇌ H₃O⁺ + OH⁻. The water itself is left out of the expression." }],
    derivation: "In pure water there are as many ions of the one kind as of the other, so at 25 °C each has the concentration √(1.0 × 10⁻¹⁴) = 1.0 × 10⁻⁷ mol/L.",
    example: {
      title: "Hydroxide ions in an acid solution at 25 °C", where: "Section 14.1, worked example \"The Inverse Relation between [H3O+] and [OH−]\"",
      given: { K_w: [1e-14, ""], C_H3O: [2e-6, "mol/L"], C_std: [1, "mol/L"] }, find: "C_OH", answer: [5e-9, "mol/L"], sig: 2,
    },
    source: { ...S141 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "ph-definition", name: "pH", aka: ["pH scale"], kind: "definition", form: "calculable",
    subject: "chemistry", topic: "acids-bases", level: 1,
    formula: "pH = -log10(C_H3O/C_std)",
    statement: "The pH tells how acidic a solution is. One unit less means ten times as many hydronium ions, so a low pH is an acid and a high pH a base.",
    symbols: {
      pH: { q: "ph-value", meaning: "pH of the solution" },
      C_H3O: concPos(H_ION),
      C_std: C_STD,
    },
    constants: [],
    assumptions: ["The source leaves the division by 1 mol/L out and takes the logarithm of the bare number of mol/L.", "The logarithm is the one to base ten."],
    from: [],
    derivation: "Turned round, the formula is [H₃O⁺] = 10^(−pH). At 25 °C a neutral solution has the pH 7.00. At another temperature the neutral value is different: at 80 °C it is 6.31.",
    example: {
      title: "Stomach acid", where: "Section 14.2, worked example \"Calculation of pH from [H3O+]\"",
      given: { C_H3O: [1.2e-3, "mol/L"], C_std: [1, "mol/L"] }, find: "pH", answer: [2.92, ""], sig: 3,
    },
    source: { ...S142 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "poh-definition", name: "pOH", aka: [], kind: "definition", form: "calculable",
    subject: "chemistry", topic: "acids-bases", level: 1,
    formula: "pOH = -log10(C_OH/C_std)",
    statement: "The pOH does for hydroxide ions what the pH does for hydronium ions. One unit less means ten times as many hydroxide ions, so a low pOH is a base.",
    symbols: {
      pOH: { q: "ph-value", meaning: "pOH of the solution" },
      C_OH: concPos(OH_ION),
      C_std: C_STD,
    },
    constants: [],
    assumptions: ["The source leaves the division by 1 mol/L out and takes the logarithm of the bare number of mol/L.", "The logarithm is the one to base ten."],
    from: [],
    derivation: "Turned round, the formula is [OH⁻] = 10^(−pOH).",
    example: {
      title: "Potassium hydroxide solution of 0.0125 mol/L", where: "Section 14.2, worked example \"Calculation of pOH\"",
      given: { C_OH: [0.0125, "mol/L"], C_std: [1, "mol/L"] }, find: "pOH", answer: [1.903, ""], sig: 4,
    },
    source: { ...S142 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "ph-poh-sum", name: "Sum of pH and pOH", aka: ["pK_w"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "acids-bases", level: 1,
    formula: "pK_w = pH + pOH",
    statement: "In any solution in water, pH and pOH add up to the same number, which is 14.00 at 25 °C. If one is known, the other follows.",
    symbols: {
      pK_w: { q: "ph-value", meaning: "minus the logarithm of the ion product of water: 14.00 at 25 °C" },
      pH: { q: "ph-value", meaning: "pH of the solution" },
      pOH: { q: "ph-value", meaning: "pOH of the solution" },
    },
    constants: [],
    assumptions: ["The value 14.00 holds at 25 °C. At another temperature the sum is different, because the ion product of water is."],
    from: [
      { id: "water-ion-product", how: "Take minus the logarithm of both sides. The logarithm turns the product into a sum." },
      { id: "ph-definition", how: "One of the two parts of the sum is −log[H₃O⁺], the pH." },
      { id: "poh-definition", how: "The other part is −log[OH⁻], the pOH." },
    ],
    example: {
      title: "pH of a potassium hydroxide solution of 0.0125 mol/L", where: "Section 14.2, worked example \"Calculation of pOH\"",
      given: { pK_w: [14, ""], pOH: [1.903, ""] }, find: "pH", answer: [12.1, ""], sig: 4,
    },
    source: { ...S142 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "acid-ionization-constant", name: "Acid ionization constant", aka: ["acidity constant", "acid dissociation constant", "K_a"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "acids-bases", level: 1,
    formula: "K_a = ((C_H3O/C_std)*(C_A/C_std))/(C_HA/C_std)",
    statement: "A weak acid gives only some of its hydrogen ions to the water. The acid ionization constant measures how readily it does so: the larger the constant, the stronger the acid.",
    symbols: {
      K_a: { q: "equilibrium-constant", meaning: "ionization constant of the acid HA", min: 0, exclusiveMin: true },
      C_H3O: concPos(H_ION),
      C_A: concPos("concentration of A⁻: what is left of the acid after it has given away its hydrogen ion"),
      C_HA: concPos("concentration of the acid HA that is still whole"),
      C_std: C_STD,
    },
    constants: [],
    assumptions: ["The reaction is HA + H₂O ⇌ H₃O⁺ + A⁻ in water.", AT_EQ, ONE_T, NO_STD_SHORT, "The acid is weak. For a strong acid practically no HA is left, and the constant is too large to measure in water."],
    from: [{ id: "equilibrium-constant-concentrations", how: "It is the equilibrium constant of this reaction. Water is the solvent, so it is left out." }],
    example: {
      title: "Acetic acid, the acid in vinegar", where: "Section 14.3, worked example \"Determination of Ka from Equilibrium Concentrations\"",
      given: { C_H3O: [0.00118, "mol/L"], C_A: [0.00118, "mol/L"], C_HA: [0.0787, "mol/L"], C_std: [1, "mol/L"] }, find: "K_a", answer: [1.77e-5, ""], sig: 3,
    },
    source: { ...S143 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "base-ionization-constant", name: "Base ionization constant", aka: ["basicity constant", "K_b"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "acids-bases", level: 1,
    formula: "K_b = ((C_HB/C_std)*(C_OH/C_std))/(C_B/C_std)",
    statement: "A weak base takes hydrogen ions from only some of the water. The base ionization constant measures how readily it does so: the larger the constant, the stronger the base.",
    symbols: {
      K_b: { q: "equilibrium-constant", meaning: "ionization constant of the base B", min: 0, exclusiveMin: true },
      C_HB: concPos("concentration of HB⁺: the base after it has taken up a hydrogen ion"),
      C_OH: concPos(OH_ION),
      C_B: concPos("concentration of the base B that has not reacted"),
      C_std: C_STD,
    },
    constants: [],
    assumptions: ["The reaction is B + H₂O ⇌ HB⁺ + OH⁻ in water.", AT_EQ, ONE_T, NO_STD_SHORT],
    from: [{ id: "equilibrium-constant-concentrations", how: "It is the equilibrium constant of this reaction. Water is the solvent, so it is left out." }],
    example: {
      title: "Caffeine", where: "Section 14.3, worked example \"Determination of Kb from Equilibrium Concentrations\"",
      given: { C_HB: [5e-3, "mol/L"], C_OH: [2.5e-3, "mol/L"], C_B: [0.05, "mol/L"], C_std: [1, "mol/L"] }, find: "K_b", answer: [2.5e-4, ""], sig: 2,
    },
    source: { ...S143 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "conjugate-pair-constants", name: "Ionization constants of an acid and its base", aka: ["conjugate acid-base pair", "K_a times K_b"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "acids-bases", level: 1,
    formula: "K_a*K_b = K_w",
    statement: "When an acid has given away its hydrogen ion, what is left is a base. The stronger the acid, the weaker that base is, because their two constants always multiply to the ion product of water.",
    symbols: {
      K_a: { q: "equilibrium-constant", meaning: "ionization constant of the acid HA", min: 0, exclusiveMin: true },
      K_b: { q: "equilibrium-constant", meaning: "ionization constant of its partner, the base A⁻", min: 0, exclusiveMin: true },
      K_w: { q: "equilibrium-constant", meaning: "ion product of water: 1.0 × 10⁻¹⁴ at 25 °C", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The acid and the base are partners: they differ by one hydrogen ion, as HA and A⁻ do.", "All three constants are for the same temperature. The value 1.0 × 10⁻¹⁴ for K_w holds at 25 °C."],
    from: [
      { id: "acid-ionization-constant", how: "K_a is [H₃O⁺][A⁻]/[HA]." },
      { id: "base-ionization-constant", how: "For the base A⁻, K_b is [HA][OH⁻]/[A⁻]. In the product of the two, [A⁻] and [HA] cancel." },
      { id: "water-ion-product", how: "What remains is [H₃O⁺][OH⁻], which is K_w." },
    ],
    example: {
      title: "Nitrous acid, from the constant of the nitrite ion", where: "Section 14.3, worked example \"Calculating Ionization Constants for Conjugate Acid-Base Pairs\"",
      given: { K_b: [2.17e-11, ""], K_w: [1e-14, ""] }, find: "K_a", answer: [4.6e-4, ""], sig: 2,
    },
    source: { ...S143 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "percent-ionization", name: "Percent ionization", aka: ["degree of ionization in per cent"], kind: "definition", form: "calculable",
    subject: "chemistry", topic: "acids-bases", level: 1,
    formula: "P_ion = (C_H3O/C_0)*100",
    statement: "The percent ionization says how many of every hundred acid molecules have given their hydrogen ion to the water. Unlike the ionization constant, it changes when the acid is diluted: usually a larger share is then ionized.",
    symbols: {
      P_ion: { q: "percent-ionization", meaning: "percent ionization, as a number of per cent. The source writes it as % ionization", min: 0, max: 100 },
      C_H3O: conc(H_ION + ", at equilibrium"),
      C_0: concPos("concentration of the acid that was put in at the start, [HA]₀ in the source"),
    },
    constants: [],
    assumptions: ["Nearly all the hydronium ions come from the acid, so that their concentration equals that of A⁻.", "For a weak base the same formula is used with [OH⁻] in place of [H₃O⁺], and with the starting concentration of the base."],
    from: [],
    example: {
      title: "Nitrous acid of 0.125 mol/L", where: "Section 14.3, worked example \"Calculation of Percent Ionization from pH\"",
      given: { C_H3O: [8.1e-3, "mol/L"], C_0: [0.125, "mol/L"] }, find: "P_ion", answer: [6.5, ""], sig: 2,
      note: "The answer is 6.5%. The source finds the hydronium concentration from the pH, 2.09.",
    },
    source: { ...S143 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "pka-definition", name: "pK of an acid", aka: ["pK_a"], kind: "definition", form: "calculable",
    subject: "chemistry", topic: "acids-bases", level: 1,
    formula: "pK_a = -log10(K_a)",
    statement: "The pK of an acid is its ionization constant put on the same scale as the pH. A smaller pK means a stronger acid, and one unit less means a constant ten times as large.",
    symbols: {
      pK_a: { q: "ph-value", meaning: "pK of the acid" },
      K_a: { q: "equilibrium-constant", meaning: "ionization constant of the acid", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The logarithm is the one to base ten.", "For a base the pK_b is found from its constant K_b in the same way."],
    from: [{ id: "acid-ionization-constant", how: "The constant K_a is the one whose logarithm is taken." }],
    source: { ...S146 },
    checks: { reread: REREAD_3 },
  },
  {
    id: "weak-acid-hydronium", name: "Hydronium ions in a weak acid", aka: ["weak acid approximation", "\"x is small\" approximation"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "acids-bases", level: 1,
    formula: "C_H3O = sqrt(K_a*C_0*C_std)",
    statement: "This gives a quick estimate of how acidic a weak acid is, from its constant and how much of it is in the water. Four times as much acid gives only twice as many hydronium ions.",
    symbols: {
      C_H3O: conc(H_ION + ", at equilibrium"),
      K_a: { q: "equilibrium-constant", meaning: "ionization constant of the acid", min: 0 },
      C_0: conc("concentration of the acid that was put in at the start"),
      C_std: C_STD,
    },
    constants: [],
    assumptions: [
      "Only a small share of the acid gives away its hydrogen ion, so that nearly all of it is still whole. The source takes this as good enough when the result is less than 5% of the starting concentration.",
      "The few hydronium ions that water makes on its own are left out of account.",
      "The solution holds only the acid, with none of its partner base added.",
      NO_STD_SHORT,
    ],
    from: [{ id: "acid-ionization-constant", how: "With x for both [H₃O⁺] and [A⁻], the constant is x²/(C₀ − x). When x is much smaller than C₀ this is x²/C₀, and solving for x gives the formula." }],
    derivation: "If the result is more than 5% of the starting concentration, the source solves the full equation, a quadratic one, instead. A weak base works the same way, with K_b and the hydroxide ions.",
    example: {
      title: "Formic acid of 0.534 mol/L", where: "Section 14.3, worked example \"Calculating Equilibrium Concentrations in a Weak Acid Solution\"",
      given: { K_a: [1.8e-4, ""], C_0: [0.534, "mol/L"], C_std: [1, "mol/L"] }, find: "C_H3O", answer: [9.8e-3, "mol/L"], sig: 2,
    },
    source: { ...S143, eq: "not numbered (in the worked example for formic acid)" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "henderson-hasselbalch", name: "Henderson-Hasselbalch equation", aka: ["pH of a buffer", "buffer equation"], kind: "derived", form: "calculable",
    subject: "chemistry", topic: "acids-bases", level: 1,
    formula: "pH = pK_a + log10(C_A/C_HA)",
    statement: "A buffer holds a weak acid together with its partner base and keeps the pH nearly steady. Its pH depends on the acid used and on the ratio of base to acid. With equal amounts of both, the pH is the pK of the acid.",
    symbols: {
      pH: { q: "ph-value", meaning: "pH of the buffer" },
      pK_a: { q: "ph-value", meaning: "pK of the weak acid" },
      C_A: concPos("concentration of the base A⁻, the partner of the acid"),
      C_HA: concPos("concentration of the weak acid HA"),
    },
    constants: [],
    assumptions: ["Only a small share of the acid and of the base reacts with the water, so that the concentrations put into the solution can be used. The source calls this the \"x is small\" assumption."],
    from: [
      { id: "acid-ionization-constant", how: "Solve it for [H₃O⁺], which gives K_a[HA]/[A⁻], and take minus the logarithm of both sides." },
      { id: "ph-definition", how: "Minus the logarithm of [H₃O⁺] is the pH." },
      { id: "pka-definition", how: "Minus the logarithm of K_a is the pK of the acid." },
    ],
    example: {
      title: "Hydrogen carbonate and carbonic acid in blood", where: "Section 14.6, \"Medicine: The Buffer System in Blood\"",
      given: { pK_a: [6.4, ""], C_A: [0.024, "mol/L"], C_HA: [0.0012, "mol/L"] }, find: "pH", answer: [7.7, ""], sig: 2,
      note: "The source's rounded numbers give 7.7. The same passage gives the normal pH of blood as about 7.4.",
    },
    source: { ...S146 },
    checks: { reread: REREAD_3 },
  },
];
