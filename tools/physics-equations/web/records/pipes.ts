// Engineering: flow in pipes, pumps and water pressure on surfaces. Typed from the sources in the formula language of ../expr.ts.
import { REREAD_3 } from "./readings.ts";
import type { Entry } from "./types.ts";

const BOOK = "https://edm44.github.io/hydr-watres-book/";
const maurer = (section: string, page: string) => ({ ref: "maurer-hydraulics", section, url: `${BOOK}${page}.html` });
const PIPEFLOW = "water-flowing-in-pipes-energy-losses";
const M22 = maurer("2.2 Properties important for moving water", "properties-of-water");
const M31 = maurer("3.1 Pressure and force", "hydrostatics---forces-exerted-by-water-bodies");
const M32 = maurer("3.2 Force on a plane area", "hydrostatics---forces-exerted-by-water-bodies");
const M42 = maurer("4.2 Friction Loss in Circular Pipes", PIPEFLOW);
const M441 = maurer("4.4.1 Solving for head loss by manual iteration", PIPEFLOW);
const M442 = maurer("4.4.2 Solving for headloss using an empirical approximation", PIPEFLOW);
const M61 = maurer("6.1 Equations of linear momentum", "momentum-in-water-flow");
const M71 = maurer("7.1 Defining the system curve", "pumps-and-how-they-operate-in-a-hydraulic-system");
const doe = (part: string) => ({ ref: "doe-1012", section: `Volume 3, Fluid Flow, ${part}`, url: "https://www.energy.gov/node/4857901" });

const G = { q: "free-fall-acceleration", meaning: "acceleration due to gravity", min: 0, exclusiveMin: true };
const GAMMA = { q: "specific-weight", meaning: "specific weight of the fluid: its density times g", min: 0, exclusiveMin: true };
const RE = { q: "reynolds-number", meaning: "Reynolds number of the flow, worked out with the diameter of the pipe", min: 0, exclusiveMin: true };
const F = { q: "friction-factor", meaning: "friction factor", min: 0, exclusiveMin: true };
const K_S = { q: "absolute-roughness", meaning: "absolute roughness of the wall of the pipe", min: 0, unit: "mm" };
const D = { q: "length", meaning: "inside diameter of the pipe", min: 0, exclusiveMin: true };
const L = { q: "length", meaning: "length of the pipe", min: 0, exclusiveMin: true };
const CIRCULAR = "The pipe is circular and full of water, and the flow is under pressure, not open to the air.";
const FULL_PIPE = "The flow is turbulent. For a full pipe the source gives a Reynolds number above 4000 as the condition for that.";
const TWO_SPEEDS = "The same pump runs at both speeds.";
const PUMP_LAW = "The pump is centrifugal. The source says that such pumps generally follow this law, so it is a good guide and not exact.";
const TOGETHER = "The three laws go together: they link one point on the pump's curve at the first speed to the matching point on its curve at the second speed. Where the pump then works in a real pipe system is given by where the new curve meets the system curve.";
const FROM_PROPORTION = "The source states the proportion first, as one of three pump laws, and then writes it for two speeds. It does not derive it.";
const SPEED_1 = { q: "angular-velocity", meaning: "first speed of the pump", min: 0, exclusiveMin: true, unit: "rev/min" };
const SPEED_2 = { q: "angular-velocity", meaning: "second speed of the pump", min: 0, unit: "rev/min" };

export const PIPES: Entry[] = [
  {
    id: "specific-weight", name: "Specific weight", aka: ["weight density"], kind: "definition", form: "calculable",
    subject: "engineering", topic: "pipes", level: 1,
    formula: "gamma = rho*g",
    statement: "Specific weight is the weight of each unit of volume of a substance. Engineers who work with water often use it in place of the density.",
    symbols: {
      gamma: { q: "specific-weight", meaning: "specific weight of the fluid", min: 0 },
      rho: { q: "density", meaning: "density of the fluid", min: 0 },
      g: { q: "free-fall-acceleration", meaning: "acceleration due to gravity", min: 0 },
    },
    constants: [],
    assumptions: ["The value holds for the density at one temperature. The density of water, and so its specific weight, changes with temperature."],
    from: [
      { id: "density", how: "The density gives the mass in each unit of volume." },
      { id: "weight", how: "Weight is mass times g, so the weight of each unit of volume is the density times g." },
    ],
    source: { ...M31, eq: "not numbered (in the text after equation 3.1)" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "kinematic-viscosity", name: "Kinematic viscosity", aka: [], kind: "definition", form: "calculable",
    subject: "engineering", topic: "pipes", level: 1,
    formula: "nu = mu/rho",
    statement: "Kinematic viscosity is the ordinary (dynamic) viscosity of a fluid divided by its density. It combines the two properties that decide how a fluid of a given temperature flows in a pipe.",
    symbols: {
      nu: { q: "kinematic-viscosity", meaning: "kinematic viscosity of the fluid", min: 0 },
      mu: { q: "viscosity", meaning: "dynamic viscosity of the fluid", min: 0 },
      rho: { q: "density", meaning: "density of the fluid", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["All three properties are taken at the same temperature, because each of them changes with it."],
    from: [
      { id: "viscosity-definition", how: "The top of the ratio is the dynamic viscosity, which links the force on a sliding layer of fluid to how fast the speed changes across it." },
      { id: "density", how: "The bottom of the ratio is the density of the fluid." },
    ],
    source: { ...M22, eq: "2.3" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "mass-flow-rate", name: "Mass flow rate", aka: [], kind: "derived", form: "calculable",
    subject: "engineering", topic: "pipes", level: 1,
    formula: "m_dot = rho*Q",
    statement: "The mass of fluid that passes a point each second is the density of the fluid times the volume that passes each second.",
    symbols: {
      m_dot: { q: "mass-flow-rate", meaning: "mass flow rate, printed in the source as m with a dot above it", min: 0 },
      rho: { q: "density", meaning: "density of the fluid", min: 0, exclusiveMin: true },
      Q: { q: "volume-flow-rate", meaning: "volume flow rate, printed in the source as V with a dot above it", min: 0 },
    },
    constants: [],
    assumptions: ["The density is the same over the whole cross-section."],
    from: [
      { id: "density", how: "Each unit of volume that passes carries a mass equal to the density." },
      { id: "volume-flow-rate", how: "The volume that passes each second is the area of the pipe times the average speed. With it the source also writes the mass flow rate as ρAv (its equation 3-3)." },
    ],
    derivation: "The source describes the mass flow rate as the mass that passes a point per unit time and states this relation without deriving it.",
    source: { ...doe("Continuity Equation, \"Mass Flow Rate\" (page 9)"), eq: "3-2" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "total-head", name: "Total head", aka: ["energy head", "energy per unit weight"], kind: "definition", form: "calculable",
    subject: "engineering", topic: "pipes", level: 1,
    formula: "E = z + P/gamma + alpha*(V^2/(2*g))",
    statement: "The total head is the energy of flowing water for each unit of its weight, given as a length. It adds up three parts: one for height, one for pressure and one for speed.",
    symbols: {
      E: { q: "head", meaning: "total head at the point" },
      z: { q: "height", meaning: "height of the point above a chosen level" },
      P: { q: "pressure", meaning: "pressure of the fluid at the point" },
      gamma: GAMMA,
      alpha: { q: "kinetic-energy-factor", meaning: "kinetic energy adjustment factor, which corrects for a speed that is not the same all over the cross-section", min: 0 },
      V: { q: "velocity", meaning: "average speed of the fluid over the cross-section", min: 0 },
      g: G,
    },
    constants: [],
    assumptions: [
      "V is the average speed over the cross-section.",
      "For turbulent flow in a circular pipe α is close to 1 and is usually taken as 1. Where the speed varies widely, as in a river with a flood plain, another value is needed.",
    ],
    from: [
      { id: "specific-weight", how: "Dividing the pressure by the specific weight, ρg, turns it into a height of fluid." },
    ],
    derivation: "The source introduces the three terms as the energy per unit weight of the flowing water and does not derive them.",
    simplifications: [
      { title: "Turbulent flow in a circular pipe", text: "Take α = 1.", set: { alpha: [1, ""] }, result: "E = z + P/gamma + V^2/(2*g)", ref: "maurer-hydraulics", where: "Section 4.2, text after equation 4.2" },
    ],
    source: { ...M42, eq: "4.2" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "energy-equation-with-losses", name: "Energy equation with a pump and friction", aka: ["extended Bernoulli equation"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "pipes", level: 2,
    formula: "h_p = (z_2 + P_2/gamma + V_2^2/(2*g)) - (z_1 + P_1/gamma + V_1^2/(2*g)) + h_f",
    statement: "A pump has to supply the difference in total head between the start and the end of a pipe system, plus the head that is lost to friction on the way.",
    symbols: {
      h_p: { q: "head", meaning: "head that the pump adds to the water" },
      z_2: { q: "height", meaning: "height of point 2 (downstream) above a chosen level" },
      P_2: { q: "pressure", meaning: "pressure at point 2" },
      gamma: GAMMA,
      V_2: { q: "velocity", meaning: "average speed of the water at point 2", min: 0 },
      g: G,
      z_1: { q: "height", meaning: "height of point 1 (upstream) above the same level" },
      P_1: { q: "pressure", meaning: "pressure at point 1" },
      V_1: { q: "velocity", meaning: "average speed of the water at point 1", min: 0 },
      h_f: { q: "head", meaning: "head lost to friction between the two points", min: 0 },
    },
    constants: [],
    assumptions: [
      "Point 1 is upstream and point 2 is downstream, with the pump between them.",
      "The specific weight of the water is the same at both points.",
      "The kinetic energy adjustment factor is taken as 1 at both points.",
      "The two pressures are given in the same way: both absolute, or both compared with the atmosphere.",
    ],
    from: [{ id: "total-head", how: "Each bracket is the total head at one of the two points. The head at point 1, plus what the pump adds, minus what friction takes away, is the head at point 2." }],
    simplifications: [
      { title: "No pump", text: "Without a pump h_p is 0, and the head lost is the fall in total head from point 1 to point 2.", set: { h_p: [0, "m"] }, result: "z_1 + P_1/gamma + V_1^2/(2*g) = z_2 + P_2/gamma + V_2^2/(2*g) + h_f", ref: "maurer-hydraulics", where: "Section 4.2, text after equation 4.2" },
    ],
    source: { ...M71, eq: "7.2" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "darcy-weisbach", name: "Darcy-Weisbach equation", aka: ["Darcy's equation for head loss"], kind: "law", form: "calculable",
    subject: "engineering", topic: "pipes", level: 1,
    formula: "h_f = (f*L/D)*(V^2/(2*g))",
    statement: "Friction with the wall of a pipe takes energy from the water. The head lost grows with the length of the pipe and with the square of the speed, and it is smaller in a wider pipe.",
    symbols: {
      h_f: { q: "head", meaning: "head lost to friction with the wall of the pipe", min: 0 },
      f: { ...F, meaning: "friction factor, which depends on the Reynolds number and on the roughness of the pipe" },
      L, D,
      V: { q: "velocity", meaning: "average speed of the water", min: 0 },
      g: G,
    },
    constants: [],
    assumptions: [
      CIRCULAR,
      "Only friction with the wall is counted. Losses at bends, valves and other disturbances come on top of it. The source leaves these out for a pipe longer than 1000 times its diameter.",
    ],
    from: [],
    derivation: "The source states the equation without deriving it. In the same line it writes the speed as Q/A, with A = πD²/4, which gives h_f = 8fLQ²/(π²gD⁵).",
    example: {
      title: "Speed of water in a pipe that loses 0.6 m of head in 100 m", where: "Section 4.5.1, Example 4.4, iteration 2",
      given: { h_f: [0.6, "m"], L: [100, "m"], D: [0.5, "m"], f: [0.0131, ""], g: [9.81, "m/s^2"] }, find: "V", answer: [2.12, "m/s"], sig: 3,
      note: "The source finds the speed and the friction factor in turns; 0.0131 is its second value for f. With a rounded number halfway it first prints 2.123 m/s and then goes on with 2.12 m/s.",
    },
    source: { ...M42, eq: "4.3" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "colebrook-equation", name: "Colebrook equation", aka: [], kind: "law", form: "calculable",
    subject: "engineering", topic: "pipes", level: 2,
    formula: "1/sqrt(f) = -2*log10((k_s/D)/3.7 + 2.51/(Re*sqrt(f)))",
    statement: "This equation gives the friction factor of a pipe from the roughness of its wall and the Reynolds number of the flow. The friction factor is on both sides, so it has to be found by trying values. The calculator does that.",
    symbols: { f: F, k_s: K_S, D, Re: RE },
    constants: [],
    assumptions: [CIRCULAR, FULL_PIPE],
    from: [{ id: "reynolds-number", how: "The formula needs the Reynolds number, which the source writes with the diameter of the pipe and the kinematic viscosity: Re = VD/ν." }],
    derivation: "The source states the equation without deriving it. The well-known Moody diagram is a graph of it.",
    example: {
      title: "Friction factor of a slightly rough pipe", where: "Section 4.4.3, Example 4.2",
      given: { k_s: [0.046, "mm"], D: [0.5, "m"], Re: [1.036e6, ""] }, find: "f", answer: [0.0133, ""], sig: 3,
    },
    source: { ...M42, eq: "4.4" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "friction-factor-rough-pipe", name: "Friction factor of a rough pipe at high Reynolds numbers", aka: ["Colebrook equation for fully rough flow"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "pipes", level: 1,
    formula: "1/sqrt(f) = -2*log10((k_s/D)/3.7)",
    statement: "When the Reynolds number is very large, the friction factor depends only on how rough the pipe is compared with its diameter. The speed of the flow no longer matters.",
    symbols: { f: F, k_s: { ...K_S, exclusiveMin: true }, D },
    constants: [],
    assumptions: [CIRCULAR, "The Reynolds number is so large that the second term of the Colebrook equation is negligible. On a Moody diagram the curves are level there."],
    from: [{ id: "colebrook-equation", how: "Its second term, 2.51/(Re√f), becomes small when the Reynolds number is large, and is left out." }],
    approxOf: { id: "colebrook-equation", when: "the Reynolds number is so large that the term with Re can be left out", ref: "maurer-hydraulics", where: "Section 4.4.1, text before equation 4.5" },
    example: {
      title: "Friction factor of a pipe in a small network", where: "Section 4.8, Example 4.7, first pipe",
      given: { k_s: [0.00025, "m"], D: [0.3, "m"] }, find: "f", answer: [0.01879, ""], sig: 4,
      note: "The source says that it worked out the friction factors of this example with this equation.",
    },
    source: { ...M441, eq: "4.5" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "haaland-equation", name: "Haaland equation", aka: [], kind: "law", form: "calculable",
    subject: "engineering", topic: "pipes", level: 1,
    formula: "1/sqrt(f) = -1.8*log10(((k_s/D)/3.7)^1.11 + 6.9/Re)",
    statement: "This is a shortcut for the Colebrook equation. The friction factor stands on one side only, so it can be worked out in one step. The source calls it an empirical approximation.",
    symbols: { f: F, k_s: K_S, D, Re: RE },
    constants: [],
    assumptions: [CIRCULAR, FULL_PIPE, "For ordinary flow in water pipes the result is within 1.5 % of the Colebrook equation."],
    from: [],
    approxOf: { id: "colebrook-equation", when: "the flow is an ordinary flow in a water pipe and an error of up to 1.5 % is acceptable", ref: "maurer-hydraulics", where: "Section 4.4.2, text around equation 4.6" },
    derivation: "The source takes the formula from a paper by Haaland (1983) and does not derive it.",
    source: { ...M442, eq: "4.6" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "swamee-jain-friction-factor", name: "Swamee-Jain equation", aka: ["Swamee and Jain's formula for the friction factor"], kind: "law", form: "calculable",
    subject: "engineering", topic: "pipes", level: 1,
    formula: "1/sqrt(f) = -2*log10((k_s/D)/3.7 + 5.74/Re^0.9)",
    statement: "This is another shortcut that replaces the Colebrook equation, and gives the friction factor in one step. The source calls it an empirical equation and says that it is a common one.",
    symbols: { f: F, k_s: K_S, D, Re: RE },
    constants: [],
    assumptions: [CIRCULAR, FULL_PIPE, "The result is an approximation. The source says that its error is generally smaller than the uncertainty of other inputs, such as the roughness."],
    from: [],
    approxOf: { id: "colebrook-equation", when: "a small error is acceptable, generally less than the uncertainty of inputs such as the roughness", ref: "maurer-hydraulics", where: "Section 4.4.2, text around equation 4.7" },
    derivation: "The source takes the formula from a paper by Swamee and Jain (1976) and does not derive it.",
    source: { ...M442, eq: "4.7" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "minor-head-loss", name: "Head loss at a fitting", aka: ["minor loss"], kind: "definition", form: "calculable",
    subject: "engineering", topic: "pipes", level: 1,
    formula: "H_f = k*(v^2/(2*g))",
    statement: "Water loses energy at every bend, valve and joint. That loss is written as a loss coefficient times the velocity head, and handbooks list the coefficient for each kind of fitting. These losses are called minor, but they can be larger than the friction in the pipe.",
    symbols: {
      H_f: { q: "head", meaning: "head lost at the fitting", min: 0 },
      k: { q: "loss-coefficient", meaning: "loss coefficient of the fitting", min: 0 },
      v: { q: "velocity", meaning: "average speed of the fluid", min: 0 },
      g: G,
    },
    constants: [],
    assumptions: ["The flow is turbulent. The source says that the loss then grows with the square of the speed."],
    from: [],
    derivation: "The source presents it as the second form of the Darcy-Weisbach equation, with the loss coefficient k in the place of fL/D.",
    source: { ...doe("Head Loss, \"Minor Losses\" (page 34)"), eq: "3-15" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "equivalent-pipe-length", name: "Equivalent length of a fitting", aka: ["equivalent piping length"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "pipes", level: 1,
    formula: "L_eq = k*(D/f)",
    statement: "A valve or bend can be replaced, on paper, by the length of straight pipe that loses the same head. Adding these lengths to the real length lets one formula cover the whole system.",
    symbols: {
      L_eq: { q: "length", meaning: "length of straight pipe that loses as much head as the fitting", min: 0 },
      k: { q: "loss-coefficient", meaning: "loss coefficient of the fitting", min: 0 },
      D: { ...D, unit: "mm" },
      f: { ...F, meaning: "friction factor of the pipe" },
    },
    constants: [],
    assumptions: ["The pipe and the fitting carry the same flow at the same speed.", "The flow is turbulent."],
    from: [
      { id: "darcy-weisbach", how: "It gives the head lost in a straight pipe, f(L/D)v²/(2g)." },
      { id: "minor-head-loss", how: "It gives the head lost at the fitting, kv²/(2g). Setting the two equal, the velocity head cancels and the length follows." },
    ],
    derivation: "The source also tabulates typical values of L_eq/D, such as 10 for a fully open gate valve and 30 for a standard 90° elbow. Such a value times the diameter gives the equivalent length directly.",
    source: { ...doe("Head Loss, \"Equivalent Piping Length\" (page 34)"), eq: "3-16" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "pump-head", name: "Head that a pump must supply between two reservoirs", aka: ["total dynamic head of a simple system"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "pipes", level: 1,
    formula: "h_p = (z_2 - z_1) + h_f",
    statement: "To move water from one open reservoir to a higher one, a pump has to lift it through the difference in height and also make up for the head lost to friction in the pipe.",
    symbols: {
      h_p: { q: "head", meaning: "head that the pump must supply" },
      z_2: { q: "height", meaning: "height of the water surface in the reservoir that is filled" },
      z_1: { q: "height", meaning: "height of the water surface in the reservoir that supplies the water" },
      h_f: { q: "head", meaning: "head lost to friction in the pipe", min: 0 },
    },
    constants: [],
    assumptions: [
      "Both reservoirs are open, so the pressure at both water surfaces is that of the atmosphere.",
      "The water in the reservoirs hardly moves, so its speed is negligible.",
    ],
    from: [{ id: "energy-equation-with-losses", how: "With equal pressures and no speed at either end, the pressure and velocity terms drop out. Only the heights and the friction are left." }],
    source: { ...M71, eq: "7.3" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "pump-affinity-flow", name: "Pump law for flow", aka: ["affinity law for flow"], kind: "law", form: "calculable",
    subject: "engineering", topic: "pipes", level: 1,
    formula: "Q_2 = Q_1*(n_2/n_1)",
    statement: "A centrifugal pump that turns twice as fast moves twice as much water. The flow grows in direct proportion to the speed of the pump.",
    symbols: {
      Q_2: { q: "volume-flow-rate", meaning: "volume flow rate at the second speed", min: 0, unit: "L/s" },
      Q_1: { q: "volume-flow-rate", meaning: "volume flow rate at the first speed", min: 0, unit: "L/s" },
      n_2: SPEED_2, n_1: SPEED_1,
    },
    constants: [],
    assumptions: [PUMP_LAW, TWO_SPEEDS, TOGETHER],
    from: [],
    derivation: FROM_PROPORTION,
    source: { ...doe("Centrifugal Pumps, \"Pump Laws\" (pages 49 and 50)"), eq: "3-23" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "pump-affinity-head", name: "Pump law for head", aka: ["affinity law for head"], kind: "law", form: "calculable",
    subject: "engineering", topic: "pipes", level: 1,
    formula: "H_p_2 = H_p_1*(n_2/n_1)^2",
    statement: "A centrifugal pump that turns twice as fast gives the water four times as much head. The head grows with the square of the speed of the pump.",
    symbols: {
      H_p_2: { q: "head", meaning: "head developed by the pump at the second speed", min: 0 },
      H_p_1: { q: "head", meaning: "head developed by the pump at the first speed", min: 0 },
      n_2: SPEED_2, n_1: SPEED_1,
    },
    constants: [],
    assumptions: [PUMP_LAW, TWO_SPEEDS, TOGETHER],
    from: [],
    derivation: FROM_PROPORTION,
    source: { ...doe("Centrifugal Pumps, \"Pump Laws\" (pages 49 and 50)"), eq: "3-24" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "momentum-force-on-flow", name: "Force needed to turn or speed up a flow", aka: ["momentum equation for a steady flow"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "pipes", level: 2,
    formula: "F_x = rho*Q*(V_2x - V_1x)",
    statement: "Water that changes speed or direction needs a force to do so. In each direction, the force equals the mass that passes each second times the change in speed in that direction. This is why a bend in a water main has to be held in place.",
    symbols: {
      F_x: { q: "force", meaning: "sum of all outside forces on the water in the x direction, with their signs", unit: "kN" },
      rho: { q: "density", meaning: "density of the fluid", min: 0, exclusiveMin: true },
      Q: { q: "volume-flow-rate", meaning: "volume flow rate through the system", min: 0 },
      V_2x: { q: "velocity", meaning: "speed in the x direction where the flow leaves. It is negative against that direction" },
      V_1x: { q: "velocity", meaning: "speed in the x direction where the flow enters. It is negative against that direction" },
    },
    constants: [],
    assumptions: [
      "The same mass flows in and out each second, in one place each.",
      "The speeds are averages over the cross-section. The source leaves out a correction factor for an uneven flow, because it is close to 1 in nearly all civil engineering uses.",
      "The force includes the pressure on the two ends of the water that is considered, and in other directions its weight.",
    ],
    from: [
      { id: "newton-second-law", how: "The total force on a body is the rate at which its momentum changes. The source applies this to a flow." },
      { id: "mass-flow-rate", how: "The mass that passes each second is ρQ, so the momentum changes at the rate ρQ times the change in speed." },
    ],
    source: { ...M61, eq: "6.2" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "hydrostatic-force-plane", name: "Force of still water on a flat surface", aka: ["hydrostatic force on a plane area"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "pipes", level: 1,
    formula: "F = gamma*h_c*A",
    statement: "Still water pushes on a flat gate or wall with a force equal to the pressure at the depth of the centroid of the wet surface, times the area of that surface.",
    symbols: {
      F: { q: "force", meaning: "size of the force of the water on the surface", min: 0, unit: "kN" },
      gamma: GAMMA,
      h_c: { q: "distance", meaning: "depth of the centroid of the surface, measured straight down from the surface of the water", min: 0 },
      A: { q: "area", meaning: "area of the surface that the water touches", min: 0 },
    },
    constants: [],
    assumptions: [
      "The water is at rest and has the same specific weight everywhere.",
      "The surface is flat. It may be tilted.",
      "Only the pressure due to the water counts. The pressure of the atmosphere is left out.",
    ],
    from: [
      { id: "specific-weight", how: "The pressure of still water at a depth h is γh. The source writes this as h = p/γ (its equation 3.2)." },
      { id: "pressure", how: "Pressure is force divided by area, so a pressure times an area is a force." },
    ],
    derivation: "The source states the result without deriving it. It also prints it as F = γ y_c sin θ A, where y_c is the distance of the centroid from the water surface measured along the slope of the plane and θ is the angle of the plane to the horizontal, so that h_c = y_c sin θ.",
    checks: { reread: REREAD_3 },
    source: { ...M32, eq: "3.3" },
  },
  {
    id: "centre-of-pressure", name: "Centre of pressure on a flat surface", aka: ["location of the hydrostatic force on a plane area"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "pipes", level: 2,
    formula: "y_p = y_c + I_c/(y_c*A)",
    statement: "The force of still water on a flat surface acts below the centroid of that surface, because the pressure grows with depth. This formula gives the point where one single force would have the same effect.",
    symbols: {
      y_p: { q: "distance", meaning: "distance from the water surface to the point where the force acts, measured along the slope of the plane", min: 0 },
      y_c: { q: "distance", meaning: "distance from the water surface to the centroid of the wet area, measured along the slope of the plane", min: 0, exclusiveMin: true },
      I_c: { q: "second-moment-of-area", meaning: "second moment of the wet area about the horizontal axis through its centroid, called its moment of inertia in the source", min: 0 },
      A: { q: "area", meaning: "area of the surface that the water touches", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [
      "The water is at rest and has the same specific weight everywhere.",
      "The surface is flat and tilted or upright, but not level. On a level surface the pressure is the same everywhere and the force acts at the centroid.",
      "Distances are measured along the plane of the surface, starting where that plane meets the surface of the water.",
    ],
    from: [{ id: "hydrostatic-force-plane", how: "This is the place where the force given by that formula acts." }],
    derivation: "The source states the result without deriving it.",
    checks: { reread: REREAD_3 },
    source: { ...M32, eq: "3.4" },
  },
  {
    id: "pump-affinity-power", name: "Pump law for power", aka: ["affinity law for power"], kind: "law", form: "calculable",
    subject: "engineering", topic: "pipes", level: 1,
    formula: "p_2 = p_1*(n_2/n_1)^3",
    statement: "A centrifugal pump that turns twice as fast needs eight times as much power. The power grows with the cube of the speed of the pump.",
    symbols: {
      p_2: { q: "power", meaning: "power of the pump at the second speed", min: 0, unit: "kW" },
      p_1: { q: "power", meaning: "power of the pump at the first speed", min: 0, unit: "kW" },
      n_2: SPEED_2, n_1: SPEED_1,
    },
    constants: [],
    assumptions: [PUMP_LAW, TWO_SPEEDS, TOGETHER],
    from: [],
    derivation: FROM_PROPORTION,
    example: {
      title: "Power of a cooling water pump at twice the speed", where: "Volume 3, pages 50 and 51, example \"Pump Laws\", part \"Power\"",
      given: { p_1: [45, "kW"], n_2: [3600, "rev/min"], n_1: [1800, "rev/min"] }, find: "p_2", answer: [360, "kW"], sig: 3,
    },
    checks: { reread: REREAD_3 },
    source: { ...doe("Centrifugal Pumps, \"Pump Laws\" (pages 49 and 50)"), eq: "3-25" },
  },
  {
    id: "net-positive-suction-head", name: "Net positive suction head", aka: ["NPSH"], kind: "definition", form: "calculable",
    subject: "engineering", topic: "pipes", level: 1,
    formula: "NPSH = P_suction - P_saturation",
    statement: "This is how far the pressure at the inlet of a pump lies above the pressure at which the liquid would boil. If it gets too small, vapour bubbles form in the pump and collapse again, which can damage it.",
    symbols: {
      NPSH: { q: "pressure", meaning: "net positive suction head available, here as a pressure", unit: "kPa" },
      P_suction: { q: "pressure", meaning: "suction pressure of the pump", unit: "kPa" },
      P_saturation: { q: "pressure", meaning: "saturation pressure of the liquid at its temperature", min: 0, unit: "kPa" },
    },
    constants: [],
    assumptions: [
      "Both pressures are given in the same way: both absolute, or both compared with the atmosphere.",
      "To avoid vapour bubbles, the value must stay above the one that the maker of the pump requires.",
    ],
    from: [],
    derivation: "The source prints the formula with pressures but gives the result in feet of water, that is, as the height of a column of water with that pressure. Here it stays a pressure. Divided by the density and by g, it is the height that many pump makers give under the same name.",
    checks: { reread: REREAD_3 },
    source: { ...doe("Centrifugal Pumps, \"Net Positive Suction Head\" (page 49)"), eq: "3-19" },
  },
];
