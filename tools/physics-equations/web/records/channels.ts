// Engineering: flow in open channels and through the ground. Typed from the sources in the formula language of ../expr.ts.
import { REREAD_3 } from "./readings.ts";
import type { Entry } from "./types.ts";

const BOOK = "https://edm44.github.io/hydr-watres-book/";
const maurer = (section: string, page: string) => ({ ref: "maurer-hydraulics", section, url: `${BOOK}${page}.html` });
const OPEN = "flow-in-open-channels", GROUND = "groundwater";
const M51 = maurer("5.1 An important dimensionless quantity", OPEN);
const M52 = maurer("5.2 Equations for open channel flow", OPEN);
const M55 = maurer("5.5 Critical flow", OPEN);
const M56 = maurer("5.6 Flow in Rectangular Channels", OPEN);
const M581 = maurer("5.8.1 Sequent (or conjugate) depths", OPEN);
const M132 = maurer("13.2 Hydraulic gradient and flow direction", GROUND);
const M1341 = maurer("13.4.1 Steady state well drawdowns", GROUND);
const M1342 = maurer("13.4.2 Time-varying well drawdowns", GROUND);

const G = { q: "free-fall-acceleration", meaning: "acceleration due to gravity", min: 0, exclusiveMin: true };
const RECTANGULAR = "The channel has a rectangular cross-section: a flat bed and upright sides.";
const Y_C = { q: "distance", meaning: "critical depth: the depth of the water at critical flow", min: 0 };
const Q_WIDTH = { q: "flow-per-width", meaning: "flow per unit width: the volume flow rate Q divided by the width b of the channel", min: 0 };
const EXAMPLE_55 = "Section 5.6, Example 5.5 and Figure 5.7";
const UNIFORM_GROUND = "The ground is the same everywhere and lets water through equally well in every direction.";
const STEADY_WELL = "The well has been pumped at a steady rate for so long that the water levels no longer change.";
const WIDE = "The water-bearing layer reaches out in all directions without a boundary, such as a river, near the well.";
const T_AQUIFER = { q: "transmissivity", meaning: "transmissivity of the water-bearing layer: its hydraulic conductivity K times its thickness b", min: 0, exclusiveMin: true, unit: "m^2/d" };
const R_1 = { q: "distance", meaning: "distance of the first point from the pumped well", min: 0, exclusiveMin: true };
const R_2 = { q: "distance", meaning: "distance of the second point from the pumped well, larger than r₁", min: 0, exclusiveMin: true };
const CONFINED = "The aquifer is confined. For an aquifer with a water table the equation is only an approximation, good while the drawdown is small compared with the thickness of the wet layer (the source's linearised equation in Section 13.3.1).";
const WHOLE_DEPTH = "The well is open to the whole thickness of the layer, and no water is added from above (no recharge).";
const WELL_FLOW = { q: "volume-flow-rate", meaning: "volume of water pumped from the well in each unit of time" };

export const CHANNELS: Entry[] = [
  {
    id: "froude-number", name: "Froude number", aka: [], kind: "definition", form: "calculable",
    subject: "engineering", topic: "channels", level: 1,
    formula: "Fr = V/sqrt(g*D)",
    statement: "A pure number that tells what kind of flow a channel has. Below 1 the water is deep and slow (subcritical), above 1 it is shallow and fast (supercritical). At exactly 1 the flow is critical.",
    symbols: {
      Fr: { q: "froude-number", meaning: "Froude number of the flow", min: 0 },
      V: { q: "velocity", meaning: "average speed of the water", min: 0 },
      g: G,
      D: { q: "distance", meaning: "hydraulic depth: the area of the flow divided by its width at the water surface. In a rectangular channel this is the depth of the water", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The water flows in an open channel, with its surface open to the air."],
    from: [],
    derivation: "The source does not say in this place what D stands for. For open channels it names the hydraulic depth, the area divided by the top width, as the characteristic length (section 4.1), and the Froude numbers in its Examples 5.9 and 5.10 agree with that.",
    source: { ...M51, eq: "5.1" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "hydraulic-radius", name: "Hydraulic radius", aka: [], kind: "definition", form: "calculable",
    subject: "engineering", topic: "channels", level: 1,
    formula: "R = A/P",
    statement: "The hydraulic radius is the area of the flowing water divided by the length of bed and sides that the water touches. A larger value means less rubbing against the channel for the same area.",
    symbols: {
      R: { q: "length", meaning: "hydraulic radius", min: 0 },
      A: { q: "area", meaning: "area of the cross-section of the flow", min: 0 },
      P: { q: "length", meaning: "wetted perimeter: the length of the edge of the cross-section where the water touches the channel", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The surface of the water, where it meets the air, does not count as wetted perimeter."],
    from: [],
    source: { ...M52, eq: "5.3" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "manning-equation", name: "Manning equation", aka: ["Manning's equation"], kind: "law", form: "calculable",
    subject: "engineering", topic: "channels", level: 2,
    formula: "Q = A*(C/n)*R^(2/3)*S^(1/2)",
    statement: "This equation tells how much water a channel carries when it flows evenly. The flow is larger in a deep, steep and smooth channel, and smaller in a shallow, flat and rough one. The number C depends on the units: it is 1 in SI units.",
    symbols: {
      Q: { q: "volume-flow-rate", meaning: "volume flow rate in the channel", min: 0 },
      A: { q: "area", meaning: "area of the cross-section of the flow", min: 0, exclusiveMin: true },
      C: { q: "manning-unit-constant", meaning: "constant that fits the equation to the units: 1 with metres and seconds", min: 0, exclusiveMin: true },
      n: { q: "manning-roughness", meaning: "Manning roughness coefficient of the channel", min: 0, exclusiveMin: true },
      R: { q: "length", meaning: "hydraulic radius of the flow", min: 0, exclusiveMin: true },
      S: { q: "channel-slope", meaning: "slope of the channel along its length: the drop divided by the length", min: 0 },
    },
    constants: [],
    assumptions: [
      "The flow is uniform: its depth and speed do not change along the channel.",
      "The roughness coefficient is taken as the same for every depth and flow rate.",
      "C is 1 in SI units and 1.49 in US customary units (feet). For both sides to have the same dimensions, C has the unit m^(1/3)/s when n is a pure number.",
    ],
    from: [{ id: "hydraulic-radius", how: "The shape of the channel enters through the hydraulic radius, the area divided by the wetted perimeter." }],
    derivation: "The source states the equation without deriving it.",
    simplifications: [
      { title: "SI units", text: "Take C = 1, with lengths in metres and the flow in cubic metres per second.", set: { C: [1, "m^(1/3)/s"] }, ref: "maurer-hydraulics", where: "Section 5.2, text after equation 5.2" },
    ],
    source: { ...M52, eq: "5.2" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "channel-energy-equation", name: "Energy equation for an open channel", aka: [], kind: "derived", form: "calculable",
    subject: "engineering", topic: "channels", level: 2,
    formula: "V_1^2/(2*g) + y_1 + z_1 = V_2^2/(2*g) + y_2 + z_2 + h_L",
    statement: "Along a channel, the energy of the water at one place equals its energy further down plus what is lost on the way. For each unit of weight the energy is the velocity head plus the depth plus the height of the bed.",
    symbols: {
      V_1: { q: "velocity", meaning: "speed of the flow at point 1 (upstream)", min: 0 },
      g: G,
      y_1: { q: "distance", meaning: "depth of the water at point 1", min: 0 },
      z_1: { q: "height", meaning: "height of the bed of the channel at point 1 above a chosen level" },
      V_2: { q: "velocity", meaning: "speed of the flow at point 2 (downstream)", min: 0 },
      y_2: { q: "distance", meaning: "depth of the water at point 2", min: 0 },
      z_2: { q: "height", meaning: "height of the bed of the channel at point 2 above the same level" },
      h_L: { q: "head", meaning: "head lost between point 1 and point 2", min: 0 },
    },
    constants: [],
    assumptions: [
      "The flow is treated as one-dimensional: one speed and one depth describe each cross-section.",
      "Point 1 is upstream of point 2.",
      "If the flow is uniform, the head lost equals the drop of the bed between the two points.",
    ],
    from: [{ id: "energy-equation-with-losses", how: "The source says that the energy equation used for pipes applies to a channel too. Here the depth of the water stands where the pressure head stands for a pipe, and there is no pump." }],
    source: { ...M52, eq: "5.5" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "specific-energy", name: "Specific energy of a channel flow", aka: [], kind: "definition", form: "calculable",
    subject: "engineering", topic: "channels", level: 1,
    formula: "E = y + V^2/(2*g)",
    statement: "Specific energy is the energy of flowing water for each unit of its weight, measured from the bed of the channel. The same specific energy can belong to a deep, slow flow and to a shallow, fast one.",
    symbols: {
      E: { q: "head", meaning: "specific energy, given as a length", min: 0 },
      y: { q: "distance", meaning: "depth of the water", min: 0 },
      V: { q: "velocity", meaning: "average speed of the water", min: 0 },
      g: G,
    },
    constants: [],
    assumptions: ["Heights are measured from the bed of the channel at the place that is considered."],
    from: [{ id: "channel-energy-equation", how: "It is the total energy head in that equation without the height of the bed, z." }],
    source: { ...M55, eq: "5.18" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "specific-energy-rectangular", name: "Specific energy in a rectangular channel", aka: [], kind: "derived", form: "calculable",
    subject: "engineering", topic: "channels", level: 1,
    formula: "E = y + q^2/(2*g*y^2)",
    statement: "In a rectangular channel with a given flow, the specific energy depends only on the depth. It is large for very shallow and for very deep water, and has a lowest value in between.",
    symbols: {
      E: { q: "head", meaning: "specific energy, given as a length", min: 0 },
      y: { q: "distance", meaning: "depth of the water", min: 0, exclusiveMin: true },
      q: Q_WIDTH,
      g: G,
    },
    constants: [],
    assumptions: [RECTANGULAR, "For one specific energy above the lowest there are two possible depths. Which one occurs depends on whether the flow is subcritical (deep) or supercritical (shallow)."],
    from: [
      { id: "specific-energy", how: "Replace the speed V in it by q/y." },
      { id: "volume-flow-rate", how: "The speed is the flow divided by the area, V = Q/A. With A = by and q = Q/b this is q/y." },
    ],
    example: {
      title: "Specific energy of a flow 2 m deep", where: EXAMPLE_55,
      given: { y: [2, "m"], q: [4.4, "m^2/s"], g: [9.81, "m/s^2"] }, find: "E", answer: [2.247, "m"], sig: 4,
      note: "The flow per unit width is 2.2 m³/s divided by a width of 0.5 m. The other depth with the same specific energy is 0.837 m (Figure 5.7 of the source).",
    },
    source: { ...M56, eq: "5.20" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "critical-flow-condition", name: "Condition for critical flow", aka: [], kind: "definition", form: "calculable",
    subject: "engineering", topic: "channels", level: 2,
    formula: "Q^2*B/(g*A^3) = 1",
    statement: "Flow in a channel is critical when this combination of flow rate, width and area equals 1. The depth at which that happens is the critical depth. It is the border between slow, deep flow and fast, shallow flow.",
    symbols: {
      Q: { q: "volume-flow-rate", meaning: "volume flow rate in the channel", min: 0 },
      B: { q: "length", meaning: "width of the water surface", min: 0, exclusiveMin: true },
      g: G,
      A: { q: "area", meaning: "area of the cross-section of the flow", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The relation holds only at critical flow. The channel can have any shape."],
    from: [],
    source: { ...M52, eq: "5.4" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "critical-depth-rectangular", name: "Critical depth in a rectangular channel", aka: [], kind: "derived", form: "calculable",
    subject: "engineering", topic: "channels", level: 1,
    formula: "y_c = (q^2/g)^(1/3)",
    statement: "In a rectangular channel the critical depth follows from the flow per unit width alone. Deeper water flows slowly (subcritical) and shallower water flows fast (supercritical).",
    symbols: { y_c: Y_C, q: Q_WIDTH, g: G },
    constants: [],
    assumptions: [RECTANGULAR],
    from: [{ id: "critical-flow-condition", how: "The source first writes this condition for a trapezoidal channel (its equation 5.19). With upright sides the surface width is b and the area is b times the depth, so the width cancels." }],
    example: {
      title: "Critical depth in a channel 0.5 m wide", where: EXAMPLE_55,
      given: { q: [4.4, "m^2/s"], g: [9.81, "m/s^2"] }, find: "y_c", answer: [1.254, "m"], sig: 4,
      note: "The source prints the critical depth in its Figure 5.7 and says that this formula confirms it. The flow per unit width is 2.2 m³/s divided by 0.5 m.",
    },
    source: { ...M56, eq: "5.21" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "darcys-law", name: "Darcy's law", aka: [], kind: "law", form: "calculable",
    subject: "engineering", topic: "channels", level: 2,
    formula: "q = -K*pderiv(h, L)",
    calc: { formula: "q = K*(h_1 - h_2)/L", note: "The calculator takes a head that falls evenly from h₁ at one point to h₂ at a second point, a distance L further along the flow. The source draws this case in its Figure 13.11(a)." },
    statement: "Groundwater seeps from places with a higher head to places with a lower one. How much flows through each square metre depends on how steeply the head falls and on how easily the ground lets water through. The minus sign says that the flow goes towards the lower head.",
    symbols: {
      q: { q: "flow-per-area", meaning: "volume of water that crosses each unit of area in each unit of time", unit: "m/d" },
      K: { q: "hydraulic-conductivity", meaning: "hydraulic conductivity of the ground", min: 0, exclusiveMin: true, unit: "m/d" },
      h: { q: "head", meaning: "hydraulic head: the height to which water rises in a pipe that ends at the point" },
      L: { q: "distance", meaning: "distance along the path of the flow; in the calculator, the distance between the two points", min: 0, exclusiveMin: true },
      h_1: { q: "head", meaning: "hydraulic head at the first point" },
      h_2: { q: "head", meaning: "hydraulic head at the second point, further along the flow" },
    },
    constants: [],
    assumptions: ["The ground is saturated: water fills all its pores. In ground that is only partly wet, K changes with the water content.", "K is constant along the path."],
    from: [],
    derivation: "The source calls it the fundamental equation for the flow of groundwater and does not derive it.",
    source: { ...M132, eq: "13.1" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "well-flow-confined", name: "Steady flow to a well in a confined aquifer", aka: [], kind: "derived", form: "calculable",
    subject: "engineering", topic: "channels", level: 2,
    formula: "Q = 2*pi*T*((h_2 - h_1)/ln(r_2/r_1))",
    statement: "Pumping a well lowers the water level around it. From the levels in two observation wells at different distances, this gives the flow to a well in a water-bearing layer that lies under a watertight one.",
    symbols: {
      Q: WELL_FLOW,
      T: T_AQUIFER,
      h_2: { q: "head", meaning: "hydraulic head at the second point, further from the well" },
      h_1: { q: "head", meaning: "hydraulic head at the first point, nearer to the well" },
      r_2: R_2, r_1: R_1,
    },
    constants: [],
    assumptions: ["The aquifer is confined: it is full of water and has a watertight layer above it.", UNIFORM_GROUND, STEADY_WELL, WIDE, WHOLE_DEPTH],
    from: [{ id: "darcys-law", how: "Darcy's law and the balance of mass together give the equation for groundwater flow (the source's equation 13.2). This is its solution for steady flow to a well." }],
    derivation: "The source gives the solution without its steps. It first writes it for the transmissivity (equation 13.4) and then rearranges it for the flow.",
    source: { ...M1341, eq: "13.6" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "well-flow-unconfined", name: "Steady flow to a well in an unconfined aquifer", aka: [], kind: "derived", form: "calculable",
    subject: "engineering", topic: "channels", level: 2,
    formula: "Q = pi*K*((h_2^2 - h_1^2)/ln(r_2/r_1))",
    statement: "In a water-bearing layer with no watertight layer above it, pumping lowers the water table itself, so the wet layer gets thinner towards the well. That is why the heads enter as squares.",
    symbols: {
      Q: WELL_FLOW,
      K: { q: "hydraulic-conductivity", meaning: "hydraulic conductivity of the ground", min: 0, exclusiveMin: true, unit: "m/d" },
      h_2: { q: "head", meaning: "height of the water table above the base of the aquifer at the second point, further from the well", min: 0 },
      h_1: { q: "head", meaning: "height of the water table above the base of the aquifer at the first point, nearer to the well", min: 0 },
      r_2: R_2, r_1: R_1,
    },
    constants: [],
    assumptions: ["The aquifer is unconfined: its upper limit is the water table.", "The heads are measured from the base of the aquifer.", UNIFORM_GROUND, STEADY_WELL, WIDE, WHOLE_DEPTH],
    from: [{ id: "darcys-law", how: "Darcy's law and the balance of mass together give the equation for groundwater flow with a water table (the source's equation 13.3). This is its solution for steady flow to a well." }],
    derivation: "The source gives the solution without its steps. It first writes it for the hydraulic conductivity (equation 13.5) and then rearranges it for the flow.",
    source: { ...M1341, eq: "13.7" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "theis-variable", name: "Variable of the well function", aka: ["Boltzmann variable"], kind: "definition", form: "calculable",
    subject: "engineering", topic: "channels", level: 3,
    formula: "u = r^2*S/(4*T*t)",
    statement: "This pure number brings together how far a point is from a pumped well, how long the pump has run and how the ground stores and carries water. It gets smaller as time goes on and is larger further away.",
    symbols: {
      u: { q: "well-function-variable", meaning: "variable of the well function", min: 0 },
      r: { q: "distance", meaning: "distance from the pumped well", min: 0 },
      S: { q: "storativity", meaning: "storativity of the water-bearing layer", min: 0 },
      T: T_AQUIFER,
      t: { q: "time", meaning: "time since pumping began", min: 0, exclusiveMin: true, unit: "d" },
    },
    constants: [],
    assumptions: ["The properties S and T are the same everywhere in the layer.", "The well is pumped at a constant rate from the time t = 0.", CONFINED],
    from: [],
    source: { ...M1342, eq: "13.9" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "theis-well-function", name: "Well function", aka: ["exponential integral"], kind: "definition", form: "calculable",
    subject: "engineering", topic: "channels", level: 3,
    formula: "W = -0.5772 - ln(u) + u - u^2/(2*2) + u^3/(3*6) - u^4/(4*24)",
    statement: "The well function turns the variable u into a number that says how much the water level around a pumped well has dropped. It has no simple formula, so it is worked out by adding the terms of an endless series. These are the first ones.",
    symbols: {
      W: { q: "well-function", meaning: "value of the well function, written W(u) in the source" },
      u: { q: "well-function-variable", meaning: "variable of the well function, r²S/(4Tt)", min: 0, exclusiveMin: true, max: 1 },
    },
    constants: [],
    assumptions: [
      "The series goes on for ever, with terms of alternating sign: uⁿ divided by n·n!. The source prints it up to n = 4, and so do we. The numbers 2, 6 and 24 are 2!, 3! and 4!.",
      "The terms left out matter little when u is small. By our own estimate the result is within 1 % up to u = 1, so larger values are not accepted here. The source's own Example 13.2 goes above this limit at its earliest times, using the exact function.",
      CONFINED,
    ],
    from: [{ id: "theis-variable", how: "The well function is a function of this variable alone." }],
    source: { ...M1342, eq: "13.10" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "theis-drawdown", name: "Theis equation", aka: ["drawdown around a pumped well"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "channels", level: 3,
    formula: "s = (Q/(4*pi*T))*W",
    expand: { W: { entry: "theis-well-function", rename: {} } },
    statement: "When a well starts to pump, the water level around it drops further and further. This gives the drop at any distance and time, from the rate of pumping and the properties of the ground.",
    symbols: {
      s: { q: "head", meaning: "drawdown: how far the head has dropped below its level before pumping, h₀ − h" },
      Q: WELL_FLOW,
      T: T_AQUIFER,
      W: { q: "well-function", meaning: "well function of u, written W(u) in the source" },
      u: { q: "well-function-variable", meaning: "variable of the well function, r²S/(4Tt), where r is the distance from the well, S the storativity and t the time since pumping began", min: 0, exclusiveMin: true, max: 1 },
    },
    constants: [],
    assumptions: [
      UNIFORM_GROUND,
      WIDE,
      "The well is pumped at a constant rate. A pump that stops is treated as a second well that puts water back from that moment on, and the drawdowns are added.",
      "The calculator uses the first terms of the well function, which is good enough up to u = 1: near the well, or after some time.",
      CONFINED,
      WHOLE_DEPTH,
    ],
    from: [
      { id: "darcys-law", how: "Darcy's law and the balance of mass together give the equation for groundwater flow (the source's equation 13.2), which this equation solves for a pumped well." },
      { id: "theis-well-function", how: "The change with distance and time is contained in this function of u." },
      { id: "theis-variable", how: "It gives the value of u for the distance and the time." },
    ],
    derivation: "The source takes the equation from a paper by Theis (1935) and does not derive it.",
    source: { ...M1342, eq: "13.8" },
    checks: { reread: REREAD_3 },
  },
  {
    id: "minimum-specific-energy", name: "Lowest specific energy in a rectangular channel", aka: ["minimum specific energy"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "channels", level: 1,
    formula: "E_min = (3/2)*y_c",
    statement: "In a rectangular channel the specific energy cannot be lower than one and a half times the critical depth. If the bed rises so much that less than this is left, the water dams up until it has enough energy.",
    symbols: {
      E_min: { q: "head", meaning: "lowest specific energy with which the channel can carry the flow", min: 0 },
      y_c: Y_C,
    },
    constants: [],
    assumptions: [RECTANGULAR, "The flow is critical."],
    from: [
      { id: "specific-energy-rectangular", how: "Take its specific energy at the critical depth." },
      { id: "critical-depth-rectangular", how: "It gives q²/g as the cube of the critical depth, so the velocity head comes out as half that depth." },
    ],
    example: {
      title: "Lowest specific energy in a channel 0.5 m wide", where: EXAMPLE_55,
      given: { y_c: [1.254, "m"] }, find: "E_min", answer: [1.88, "m"], sig: 3,
      note: "The source prints 1.882 m in its Figure 5.7. The critical depth printed there is rounded, so the last figure is not compared.",
    },
    checks: { reread: REREAD_3 },
    source: { ...M56, eq: "5.22" },
  },
  {
    id: "hydraulic-jump-depth", name: "Depth after a hydraulic jump", aka: ["sequent depths", "conjugate depths"], kind: "derived", form: "calculable",
    subject: "engineering", topic: "channels", level: 2,
    formula: "y_2/y_1 = (1/2)*(-1 + sqrt(1 + 8*Fr_1^2))",
    statement: "When fast, shallow water runs into slow, deep water, the surface rises suddenly in a hydraulic jump. This gives the depth after the jump from the depth and the Froude number before it.",
    symbols: {
      y_2: { q: "distance", meaning: "depth after the jump", min: 0 },
      y_1: { q: "distance", meaning: "depth before the jump", min: 0, exclusiveMin: true },
      Fr_1: { q: "froude-number", meaning: "Froude number of the flow before the jump, larger than 1 for a jump", min: 0, warnBelow: { value: 1, text: "A jump only happens when the flow before it is supercritical, with a Froude number above 1." } },
    },
    constants: [],
    assumptions: [RECTANGULAR, "The flow changes from supercritical (fast and shallow) to subcritical (slow and deep)."],
    from: [
      { id: "momentum-force-on-flow", how: "The source uses the momentum equation to build a momentum function that has the same value on both sides of the jump (its equations 5.27 and 5.28). Setting the two values equal for a rectangular channel gives this formula." },
      { id: "froude-number", how: "The speed before the jump enters through the Froude number there." },
    ],
    derivation: "The source also prints the formula the other way round, with the depth before the jump from the depth and the Froude number after it.",
    example: {
      title: "Depth after a jump in a concrete channel 3 m wide", where: "Section 5.8.2, Example 5.10",
      given: { y_1: [0.666, "m"], Fr_1: [1.57, ""] }, find: "y_2", answer: [1.18, "m"], sig: 3,
      note: "The source works backwards: it knows the depth after the jump, 1.180 m, and finds 0.666 m before it. Its next table lists the Froude number at that depth.",
    },
    checks: { reread: REREAD_3 },
    source: { ...M581, eq: "5.29" },
  },
  {
    id: "hydraulic-jump-energy-loss", name: "Energy lost in a hydraulic jump", aka: [], kind: "derived", form: "calculable",
    subject: "engineering", topic: "channels", level: 1,
    formula: "h_l = (y_2 - y_1)^3/(4*y_1*y_2)",
    statement: "A hydraulic jump always takes energy out of the water. The head lost grows with the cube of the rise in depth. Basins and baffles are built to make a jump happen at a chosen place, so that it does no harm downstream.",
    symbols: {
      h_l: { q: "head", meaning: "head lost in the jump", min: 0 },
      y_2: { q: "distance", meaning: "depth after the jump", min: 0, exclusiveMin: true },
      y_1: { q: "distance", meaning: "depth before the jump", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [RECTANGULAR, "The two depths are the depths just before and just after the same jump."],
    from: [
      { id: "specific-energy", how: "The head lost is the difference between the specific energies before and after the jump. The source works it out in that way in its Example 5.9." },
      { id: "hydraulic-jump-depth", how: "The two depths belong together through this relation." },
    ],
    derivation: "The source states the result for a rectangular channel without showing the steps.",
    checks: { reread: REREAD_3 },
    source: { ...M581, eq: "5.30" },
  },
];
