// Engineering: engine cycles, turbines and thrust. Typed from the sources in the formula language of ../expr.ts.
import { REREAD_3 } from "./readings.ts";
import type { Entry } from "./types.ts";

const MIT = { ref: "mit-16-050", url: "https://ocw.mit.edu/courses/16-050-thermal-energy-fall-2002/" };
const P03 = { ...MIT, section: "Part 0, section 0.3 Review of Thermodynamic Concepts, item 12 Enthalpy" };
const P0F = { ...MIT, section: "Part 0, section 0.3 Review of Thermodynamic Concepts, item 18 Control volume form of the system laws" };
const C7 = { ...MIT, section: "Part 1C, section 1.C.7 Examples of Lost Work in Engineering Processes" };
const A1 = { ...MIT, section: "Part 2A, section 2.A.1 The Internal combustion engine (Otto Cycle)" };
const A2 = { ...MIT, section: "Part 2A, section 2.A.2 Diesel Cycle" };
const A3 = { ...MIT, section: "Part 2A, section 2.A.3 Brayton Cycle" };
const A4 = { ...MIT, section: "Part 2A, section 2.A.4 Brayton Cycle for Jet Propulsion: the Ideal Ramjet" };
const A5 = { ...MIT, section: "Part 2A, section 2.A.5 The Breguet Range Equation" };
const A7 = { ...MIT, section: "Part 2A, section 2.A.7 Effect of Departures from Ideal Behavior - Real Cycle behavior" };

const AIR = "The working gas is air all the time, an ideal gas with constant specific heats. The products of burning are left out.";
const BURNING = "Burning is replaced by heat that comes in from outside, and the exhaust by heat that is given off to the surroundings.";
const REVERSIBLE = "All steps are reversible: there is no friction and no other loss.";
const GAMMA = "ratio of the specific heats of the gas, c_p/c_v (1.4 for air at room conditions)";
const FLOW = "The flow is steady.";
const NO_KINETIC = "The kinetic energy of the flow at the inlet and at the exit is left out.";
const NO_HEAT = "No heat passes through the walls.";

export const ENGINES: Entry[] = [
  {
    id: "enthalpy", name: "Enthalpy", aka: ["definition of enthalpy"], kind: "definition", form: "calculable",
    subject: "engineering", topic: "engines", level: 1,
    formula: "H = U + P*V",
    statement: "Enthalpy is the internal energy of something plus its pressure times its volume. Engineers use it for fluids that flow, because a flowing fluid carries its internal energy along and also does work as it pushes its way in and out.",
    symbols: {
      H: { q: "enthalpy", meaning: "enthalpy of the substance", unit: "kJ" },
      U: { q: "energy", meaning: "internal energy of the substance", unit: "kJ" },
      P: { q: "pressure", meaning: "absolute pressure of the substance", min: 0 },
      V: { q: "volume", meaning: "volume of the substance", min: 0 },
    },
    constants: [],
    assumptions: ["The substance has one pressure throughout and does not change while it is described (it is in equilibrium)."],
    from: [],
    derivation: "For one kilogram the source writes h = u + Pv = u + P/ρ, with small letters. For an ideal gas the enthalpy depends only on the temperature, and with a constant specific heat its changes are h₂ − h₁ = c_p(T₂ − T₁).",
    source: { ...P03, eq: "not numbered" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "steady-flow-energy-equation", name: "Steady flow energy equation", aka: ["SFEE", "first law for a control volume in steady flow"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "engines", level: 2,
    formula: "m_dot*(h_te - h_ti) = Q_CV_dot - W_shaft_dot",
    calc: { formula: "m_dot*((h_e + c_e^2/2) - (h_i + c_i^2/2)) = Q_CV_dot - W_shaft_dot", note: "The calculator writes each stagnation enthalpy as specific enthalpy plus c²/2." },
    statement: "This is the conservation of energy for a machine with a fluid flowing through it, such as a turbine, a compressor or a nozzle. The energy that the fluid gains on its way through is the heat put in minus the work taken out by the shaft.",
    symbols: {
      m_dot: { q: "mass-flow-rate", meaning: "mass flow rate, the same at the inlet and at the exit", min: 0 },
      h_te: { q: "specific-enthalpy", meaning: "stagnation enthalpy at the exit, h_e + c_e²/2", unit: "kJ/kg" },
      h_ti: { q: "specific-enthalpy", meaning: "stagnation enthalpy at the inlet, h_i + c_i²/2", unit: "kJ/kg" },
      Q_CV_dot: { q: "power", meaning: "rate at which heat flows into the machine. It is negative when heat leaves", unit: "kW" },
      W_shaft_dot: { q: "power", meaning: "power that the shaft takes out. It is negative when the shaft puts work in, as in a compressor", unit: "kW" },
      h_e: { q: "specific-enthalpy", meaning: "specific enthalpy at the exit", unit: "kJ/kg" },
      c_e: { q: "velocity", meaning: "speed of the fluid at the exit", min: 0 },
      h_i: { q: "specific-enthalpy", meaning: "specific enthalpy at the inlet", unit: "kJ/kg" },
      c_i: { q: "velocity", meaning: "speed of the fluid at the inlet", min: 0 },
    },
    constants: [],
    assumptions: [
      "The flow is steady: nothing changes with time inside the machine, and as much mass leaves as enters.",
      "There is one inlet and one exit.",
      "The only work besides that of the pressure at the inlet and the exit is shaft work.",
      "Differences in height are left out. The source adds gz to the enthalpy when they matter.",
      "Heat is counted as positive when it goes in, and work as positive when it comes out.",
    ],
    from: [
      { id: "first-law-of-thermodynamics", how: "The source writes it as a rate, for the fixed space that the fluid flows through, and adds the energy that the fluid carries in and out." },
      { id: "enthalpy", how: "The fluid carries its internal energy u and also does work Pv as it is pushed in or out. Together these are the enthalpy h." },
      { id: "kinetic-energy", how: "Each kilogram of the flow also carries the kinetic energy c²/2." },
    ],
    source: { ...P0F, eq: "not numbered (\"Steady Flow Energy Equation\")" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "stagnation-temperature", name: "Stagnation temperature", aka: ["total temperature"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "engines", level: 2,
    formula: "T_t/T = 1 + ((gamma - 1)/2)*M^2",
    statement: "A fast stream of gas gets hotter when it is brought to rest, because its kinetic energy goes into heating the gas. The stagnation temperature is the one it would then have. Near the speed of sound and above, the difference is large.",
    symbols: {
      T_t: { q: "temperature", meaning: "stagnation temperature: the temperature of the gas after it has been brought to rest without losing heat", min: 0 },
      T: { q: "temperature", meaning: "temperature of the moving gas (static temperature), on the absolute scale (kelvin). The calculator also takes °C", min: 0, exclusiveMin: true },
      gamma: { q: "adiabatic-index", meaning: GAMMA, min: 1 },
      M: { q: "mach-number", meaning: "Mach number of the flow: its speed divided by the speed of sound in the gas", min: 0 },
    },
    constants: [],
    assumptions: [
      "The gas is an ideal gas with constant specific heats.",
      "No heat is exchanged and no shaft work is done while the gas is slowed down. It does not matter whether this happens reversibly.",
    ],
    from: [
      { id: "steady-flow-energy-equation", how: "Without heat or shaft work the stagnation enthalpy h + c²/2 stays the same. With h = c_p T, the gas at rest has the temperature T + c²/(2c_p)." },
      { id: "sound-speed-gas", how: "The source writes the speed of sound as √(γRT), with R for one kilogram of the gas. This turns c²/(2c_p T) into (γ − 1)c²/(2a²)." },
      { id: "mach-number", how: "The ratio of the speed c to the speed of sound a is the Mach number." },
    ],
    source: { ...C7, eq: "not numbered (part a, before equation C.7.1)" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "otto-efficiency", name: "Efficiency of the Otto cycle", aka: ["ideal efficiency of a petrol engine"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "engines", level: 2,
    formula: "eta_Otto = 1 - 1/r^(gamma - 1)",
    statement: "This is the largest part of the heat that an ideal petrol engine can turn into work. Only the compression ratio and the gas matter. A higher compression ratio gives a better efficiency, but if the gas gets too hot, the mixture ignites too early.",
    symbols: {
      eta_Otto: { q: "efficiency", meaning: "thermal efficiency of the ideal Otto cycle: work out divided by heat in", min: 0, max: 1 },
      r: { q: "compression-ratio", meaning: "compression ratio: the largest volume of the gas divided by the smallest, V₁/V₂", min: 1 },
      gamma: { q: "adiabatic-index", meaning: GAMMA, min: 1 },
    },
    constants: [],
    assumptions: [
      AIR, BURNING, REVERSIBLE,
      "Heat comes in at constant volume, when the piston is at the top, and goes out at constant volume, when it is at the bottom.",
      "No heat passes while the gas is compressed and while it expands.",
    ],
    from: [
      { id: "engine-efficiency", how: "The efficiency is 1 minus the heat given off divided by the heat taken in." },
      { id: "heat-constant-volume", how: "Both heats pass at constant volume, so each is a heat capacity times a change in temperature. This gives 1 − (T₄ − T₁)/(T₃ − T₂)." },
      { id: "adiabatic-temperature-volume", how: "Compression and expansion are adiabatic, between the same two volumes, so the ratio of the two temperature differences is (V₂/V₁)^(γ−1)." },
    ],
    source: { ...A1, eq: "not numbered" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "diesel-efficiency", name: "Efficiency of the Diesel cycle", aka: ["ideal efficiency of a diesel engine"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "engines", level: 2,
    formula: "eta_Diesel = 1 - T_1*(T_4/T_1 - 1)/(gamma*T_2*(T_3/T_2 - 1))",
    statement: "This gives the efficiency of an ideal diesel engine from the temperatures at the four corners of its cycle. A diesel engine compresses only air, so it can use a higher compression ratio than a petrol engine without the fuel igniting too early.",
    symbols: {
      eta_Diesel: { q: "efficiency", meaning: "thermal efficiency of the ideal Diesel cycle: work out divided by heat in", max: 1 },
      T_1: { q: "temperature", meaning: "temperature at the start of the compression", min: 0, exclusiveMin: true },
      T_4: { q: "temperature", meaning: "temperature at the end of the expansion, before heat is given off", min: 0, exclusiveMin: true },
      gamma: { q: "adiabatic-index", meaning: GAMMA, min: 1 },
      T_2: { q: "temperature", meaning: "temperature at the end of the compression, when the fuel is sprayed in", min: 0, exclusiveMin: true },
      T_3: { q: "temperature", meaning: "temperature at the end of the burning, the highest in the cycle", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      AIR, BURNING, REVERSIBLE,
      "Heat comes in at constant pressure and goes out at constant volume.",
      "No heat passes while the gas is compressed and while it expands.",
      "The four temperatures belong to one cycle. Freely chosen values can give an efficiency that no such cycle has.",
    ],
    from: [
      { id: "engine-efficiency", how: "The efficiency is 1 minus the heat given off divided by the heat taken in." },
      { id: "heat-constant-volume", how: "The heat given off, at constant volume, is C_v(T₄ − T₁)." },
      { id: "heat-capacity-ratio", how: "The heat taken in, at constant pressure, is C_p(T₃ − T₂), and C_p/C_v is γ." },
    ],
    source: { ...A2, eq: "not numbered" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "turbine-adiabatic-efficiency", name: "Efficiency of a turbine", aka: ["turbine adiabatic efficiency", "isentropic turbine efficiency"], kind: "definition", form: "calculable",
    subject: "engineering", topic: "engines", level: 1,
    formula: "eta_turb = (h_4 - h_5)/(h_4 - h_5s)",
    statement: "This compares the work that a real turbine gives with the work of a perfect one that has the same inlet and the same drop in pressure. It is not the efficiency of the whole engine: it only says how close the turbine comes to a perfect expansion.",
    symbols: {
      eta_turb: { q: "efficiency", meaning: "adiabatic efficiency of the turbine: actual work divided by ideal work", min: 0, max: 1 },
      h_4: { q: "specific-enthalpy", meaning: "specific enthalpy of the fluid when it enters the turbine", unit: "kJ/kg" },
      h_5: { q: "specific-enthalpy", meaning: "specific enthalpy of the fluid when it leaves the real turbine", unit: "kJ/kg" },
      h_5s: { q: "specific-enthalpy", meaning: "specific enthalpy that the fluid would have at the exit of a perfect turbine, whose entropy does not change", unit: "kJ/kg" },
    },
    constants: [],
    assumptions: [FLOW, "The real and the perfect turbine have the same inlet and the same pressure ratio.", NO_HEAT, NO_KINETIC],
    from: [{ id: "steady-flow-energy-equation", how: "Without heat, the work of a turbine for each kilogram is the drop in specific enthalpy of the fluid. The definition divides the actual drop by the ideal one." }],
    source: { ...A7, eq: "not numbered" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "jet-thrust", name: "Thrust of a jet engine", aka: ["thrust equation", "thrust of an ideal ramjet"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "engines", level: 1,
    formula: "F = m_dot*(c_5 - c_0)",
    statement: "A jet engine takes in air and throws it out faster. The push on the engine is the mass of air that passes in each second, times the gain in speed.",
    symbols: {
      F: { q: "force", meaning: "thrust of the engine", unit: "kN" },
      m_dot: { q: "mass-flow-rate", meaning: "mass flow rate of the air through the engine", min: 0 },
      c_5: { q: "velocity", meaning: "speed of the gas when it leaves the engine, seen from the engine", min: 0 },
      c_0: { q: "velocity", meaning: "speed of the air when it comes in, seen from the engine: the flight speed", min: 0 },
    },
    constants: [],
    assumptions: [
      FLOW,
      "The mass of the fuel is small compared with that of the air, and is left out.",
      "The engine is ideal, and the gas leaves at the pressure of the air outside, so that only the change in speed counts.",
    ],
    from: [{ id: "newton-second-law", how: "The force on the gas is the rate at which its momentum changes: the mass that passes in each second, times the change in speed. The engine is pushed the other way with the same force." }],
    derivation: "The source states the formula for a ramjet without steps. In its answer to question 2A.10 at the end of Part 2A it says that it follows from the momentum equation in integral form. Its text names c₅ and c₀ in swapped order. Its Figure 2A-6 shows c₀ at the inlet and c₅ at the exit, as here.",
    source: { ...A4, eq: "not numbered" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "propulsive-efficiency", name: "Propulsive efficiency", aka: ["Froude efficiency"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "engines", level: 2,
    formula: "eta_propulsive = 2/(1 + c_exit/c_0)",
    statement: "Some of the energy of a jet is wasted, because the gas is still moving after it has left the engine. The faster the jet is compared with the aircraft, the more is wasted. An engine is therefore more efficient when it moves much air a little than when it moves little air a lot.",
    symbols: {
      eta_propulsive: { q: "efficiency", meaning: "propulsive efficiency: the useful power of the thrust divided by the kinetic energy that the gas gains in each second", min: 0, max: 1 },
      c_exit: { q: "velocity", meaning: "speed of the gas when it leaves the engine, seen from the engine", min: 0 },
      c_0: { q: "velocity", meaning: "flight speed", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [FLOW, "The gas leaves faster than it comes in.", "The mass of the fuel is left out.", "The gas leaves at the pressure of the air outside."],
    from: [
      { id: "jet-thrust", how: "The thrust is ṁ(c_exit − c₀). Times the flight speed, it is the useful power." },
      { id: "kinetic-energy", how: "The gas gains the kinetic energy ṁ(c_exit²/2 − c₀²/2) in each second. Dividing the useful power by this gives the formula." },
    ],
    derivation: "The source gives the formula in a drawing of the steps from fuel to useful work, with the kinetic energy and the thrust power as the two steps that it links. It does not write out the division.",
    source: { ...A5, eq: "not numbered (Figure 2A-7)" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "specific-impulse", name: "Specific impulse", aka: ["I_sp"], kind: "definition", form: "calculable",
    subject: "engineering", topic: "engines", level: 1,
    formula: "I_sp = F/(m_f_dot*g)",
    statement: "The specific impulse says how well an engine uses its fuel. It is the time for which an amount of fuel could give a thrust equal to its own weight.",
    symbols: {
      I_sp: { q: "specific-impulse", meaning: "specific impulse", min: 0 },
      F: { q: "force", meaning: "thrust", min: 0, unit: "kN" },
      m_f_dot: { q: "mass-flow-rate", meaning: "mass of fuel used in each second", min: 0, exclusiveMin: true },
      g: { q: "free-fall-acceleration", meaning: "acceleration due to gravity at Earth's surface", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The value of g is the one at Earth's surface, also for an engine far away from Earth.", "For a rocket, the mass counted is that of all the propellant."],
    from: [{ id: "weight", how: "The bottom of the ratio is the weight of the fuel used in each second." }],
    derivation: "For a rocket with a constant exhaust speed, the source gives it as that speed divided by g. It adds that many people now leave out g and give the specific impulse as a speed.",
    source: { ...A4, eq: "not numbered (\"Specific Impulse\")" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "brayton-efficiency", name: "Efficiency of the Brayton cycle", aka: ["ideal efficiency of a gas turbine"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "engines", level: 2,
    formula: "eta_Brayton = 1 - 1/PR^((gamma - 1)/gamma)",
    statement: "This is the efficiency of an ideal gas turbine, the kind of engine that drives jet aircraft. It depends only on how strongly the compressor squeezes the air, and on the gas.",
    symbols: {
      eta_Brayton: { q: "efficiency", meaning: "thermal efficiency of the ideal Brayton cycle: work out divided by heat in", min: 0, max: 1 },
      PR: { q: "pressure-ratio", meaning: "pressure after the compressor divided by the pressure before it", min: 1 },
      gamma: { q: "adiabatic-index", meaning: GAMMA, min: 1, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      AIR, BURNING,
      "All steps are reversible. The source shows that with losses in the compressor and the turbine the efficiency also depends on the highest temperature.",
      "Heat comes in at one constant pressure and goes out at another, lower one.",
      "No heat passes in the compressor and in the turbine.",
    ],
    from: [
      { id: "carnot-efficiency", how: "In its section 1.C.4 the source cuts the cycle into many narrow Carnot cycles. All of them work between the same two pressures, so all have the same ratio of temperatures and the same efficiency, 1 − T_inlet/T_compressor exit." },
      { id: "adiabatic-temperature-pressure", how: "It turns that ratio of temperatures into the pressure ratio to the power (γ − 1)/γ." },
    ],
    derivation: "At this place the source only quotes the result and points to its section 1.A. The way through many small Carnot cycles, used here, is a second way that the source gives in Part 1C, section 1.C.4.",
    checks: { reread: REREAD_3 },
    source: { ...A3, eq: "not numbered" },
  },
  {
    id: "compressor-adiabatic-efficiency", name: "Efficiency of a compressor", aka: ["compressor adiabatic efficiency", "isentropic compressor efficiency"], kind: "definition", form: "calculable",
    subject: "engineering", topic: "engines", level: 1,
    formula: "eta_comp = (h_3s - h_0)/(h_3 - h_0)",
    statement: "This compares the work that a perfect compressor needs with the work that a real one needs for the same rise in pressure. For a turbine the actual work stands on top of the ratio. For a compressor it stands at the bottom, because losses make the work larger.",
    symbols: {
      eta_comp: { q: "efficiency", meaning: "adiabatic efficiency of the compressor: ideal work divided by actual work", min: 0, max: 1 },
      h_3s: { q: "specific-enthalpy", meaning: "specific enthalpy that the fluid would have at the exit of a perfect compressor, whose entropy does not change", unit: "kJ/kg" },
      h_0: { q: "specific-enthalpy", meaning: "specific enthalpy of the fluid when it enters the compressor", unit: "kJ/kg" },
      h_3: { q: "specific-enthalpy", meaning: "specific enthalpy of the fluid when it leaves the real compressor", unit: "kJ/kg" },
    },
    constants: [],
    assumptions: [FLOW, "The real and the perfect compressor have the same inlet and the same pressure ratio.", NO_HEAT, NO_KINETIC],
    from: [{ id: "steady-flow-energy-equation", how: "Without heat, the work put into each kilogram is the rise in specific enthalpy of the fluid. The definition divides the ideal rise by the actual one." }],
    checks: { reread: REREAD_3 },
    source: { ...A7, eq: "not numbered" },
  },
  {
    id: "overall-propulsion-efficiency", name: "Overall efficiency of a propulsion system", aka: ["overall propulsion system efficiency"], kind: "definition", form: "calculable",
    subject: "engineering", topic: "engines", level: 1,
    formula: "F*c_0/(m_f_dot*Delta_h_fuel) = eta_overall",
    statement: "This is the part of the energy in the fuel that ends up as useful work, which here means pushing the aircraft forwards. The rest is lost as heat and in the moving exhaust.",
    symbols: {
      F: { q: "force", meaning: "thrust", min: 0, unit: "kN" },
      c_0: { q: "velocity", meaning: "flight speed", min: 0 },
      m_f_dot: { q: "mass-flow-rate", meaning: "mass of fuel used in each second", min: 0, exclusiveMin: true },
      Delta_h_fuel: { q: "heating-value", meaning: "heating value of the fuel: the chemical energy in each kilogram", min: 0, exclusiveMin: true, unit: "MJ/kg" },
      eta_overall: { q: "efficiency", meaning: "overall efficiency: thrust power divided by the energy that the fuel can supply in each second", min: 0, max: 1 },
    },
    constants: [],
    assumptions: ["The aircraft flies at a steady speed, in the direction of the thrust."],
    from: [{ id: "power-force-velocity", how: "The useful power is the thrust times the flight speed." }],
    derivation: "The source also writes this efficiency as (g/Δh_fuel)c₀I_sp, with the specific impulse, and as the product of three others: the thermal efficiency, the propulsive efficiency and the efficiency of the burning.",
    checks: { reread: REREAD_3 },
    source: { ...A5, eq: "not numbered" },
  },
  {
    id: "breguet-range-equation", name: "Breguet range equation", aka: ["range of an aircraft"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "engines", level: 2,
    formula: "Range = (L/D)*c_0*I_sp*ln(W_i/W_f)",
    statement: "This says how far an aircraft can fly in level flight. The four parts belong to its wings and body (lift compared with drag), its speed, its engines, and how much of its weight at the start is fuel.",
    symbols: {
      Range: { q: "distance", meaning: "distance flown", min: 0, unit: "km" },
      L: { q: "force", meaning: "lift: the upward force on the aircraft", min: 0, exclusiveMin: true, unit: "kN" },
      D: { q: "force", meaning: "drag: the force of the air against the motion", min: 0, exclusiveMin: true, unit: "kN" },
      c_0: { q: "velocity", meaning: "flight speed", min: 0, unit: "km/h" },
      I_sp: { q: "specific-impulse", meaning: "specific impulse of the engines", min: 0 },
      W_i: { q: "force", meaning: "weight of the aircraft at the start", min: 0, exclusiveMin: true, unit: "kN" },
      W_f: { q: "force", meaning: "weight of the aircraft at the end, after the fuel has been used", min: 0, exclusiveMin: true, unit: "kN" },
    },
    constants: [],
    assumptions: [
      "The aircraft is in level flight: the lift equals the weight, and the thrust equals the drag.",
      "The ratio of lift to drag, the specific impulse and the speed stay the same all the way.",
      "The aircraft gets lighter only because it uses fuel.",
    ],
    from: [{ id: "specific-impulse", how: "The weight of fuel used in each second is the thrust divided by the specific impulse. The thrust equals the drag, which is the weight divided by L/D. So the weight falls by the same fraction in every second, which gives the logarithm for the time of flight." }],
    derivation: "The range is the time of flight times the speed. Lift and drag change during the flight, but only their ratio matters.",
    checks: { reread: REREAD_3 },
    source: { ...A5, eq: "not numbered" },
  },
];
