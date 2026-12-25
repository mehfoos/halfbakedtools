// Mechanics: flow of fluids and gases, water waves, atmosphere and ocean. Typed from the sources in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_3 } from "./readings.ts";

const TILTON = { ref: "tilton-fluids", url: "https://github.com/nilstilton/FluidMechBook" };
const MACMILLAN = { ref: "macmillan-fluids", url: "https://josephmacmillan.github.io/IntroductionToFluidDynamics/index.html" };
const NIEMEYER = { ref: "niemeyer-gas", url: "https://github.com/kyleniemeyer/gas-dynamics-notes" };
const KLYMAK = { ref: "klymak-ocean", url: "https://github.com/jklymak/Eos314Text" };
const HETLAND = { ref: "hetland-coastal", url: "https://github.com/hetland/coastal_dynamics_book" };
const HIRASAKI = { ref: "hirasaki-transport", url: "https://github.com/cnx-user-books/cnxbook-transport-phenomena" };
const BARBA = { ref: "aeropython", url: "https://github.com/barbagroup/AeroPython" };
const FDS = { ref: "nist-fds", url: "https://github.com/firemodels/fds" };
const OCEANANIGANS = { ref: "oceananigans", url: "https://github.com/CliMA/Oceananigans.jl" };
const MITGCM = { ref: "mitgcm", url: "https://github.com/MITgcm/MITgcm" };

const T32 = { ...TILTON, section: "3.2 The material derivative" };
const T42 = { ...TILTON, section: "4.2 Differential form" };
const T55 = { ...TILTON, section: "5.5 Planar Couette flow and the dynamic viscosity" };
const T61 = { ...TILTON, section: "6.1 Pressure-driven channel flow" };
const T66 = { ...TILTON, section: "6.6 Oscillating Couette flow" };
const T91 = { ...TILTON, section: "9.1 Pathlines, streaklines, and streamlines" };
const T93 = { ...TILTON, section: "9.3 Circulation" };
const T94 = { ...TILTON, section: "9.4 Vortex lines and tubes" };
const T102 = { ...TILTON, section: "10.2.1 Inviscid flow" };
const T133 = { ...TILTON, section: "13.3 Blasius boundary layer solution" };

const M21 = { ...MACMILLAN, section: "2.1.1 Cartesian Coordinates" };
const M234 = { ...MACMILLAN, section: "2.3.4 The Line Vortex" };
const M152 = { ...MACMILLAN, section: "1.5.2 Vorticity" };
const M314 = { ...MACMILLAN, section: "3.1.4 Circulation" };
const M321 = { ...MACMILLAN, section: "3.2.1 The Velocity Potential" };
const M322 = { ...MACMILLAN, section: "3.2.2 Flow Past a Cylinder" };
const M412 = { ...MACMILLAN, section: "4.1.2 Basic Flows" };
const M425 = { ...MACMILLAN, section: "4.2.5 Flow Past an Aerofoil" };
const M514 = { ...MACMILLAN, section: "5.1.4 Sinusoidal Waves on Deep Water" };
const M515 = { ...MACMILLAN, section: "5.1.5 Capillary Waves" };
const M523 = { ...MACMILLAN, section: "5.2.3 Group Velocity and Energy" };

const N_ISEN = { ...NIEMEYER, section: "Isentropic, variable-area flows" };
const N_NOZZLE = { ...NIEMEYER, section: "Nozzles (part I)" };
const N_SHOCK = { ...NIEMEYER, section: "Normal shock waves, Perfect gases" };
const N_OBLIQUE = { ...NIEMEYER, section: "Oblique shock waves, Equations of motion" };
const N_PM = { ...NIEMEYER, section: "Prandtl–Meyer flows, Analysis of Prandtl-Meyer flows" };

const K6 = { ...KLYMAK, section: "Surface gravity waves, Dispersion relation, phase speed, and particle motion" };
const H_SCALES = { ...HETLAND, section: "Scales and non-dimensional numbers" };

const label = (name: string) => `not numbered in the source files (label ${name})`;
const NN = "not numbered in the source files";

// Conditions that several entries share.
const INCOMPRESSIBLE = "The fluid is incompressible: its density does not change.";
const INVISCID = "The fluid has no viscosity (an ideal fluid).";
const CONSTANT_MU = "The viscosity is the same everywhere.";
const STEADY = "The flow is steady: at any one place it does not change with time.";
const NO_SLIP = "The fluid touching a wall moves with the wall (no slip).";
const TWO_D = "The flow is in two dimensions: it is the same in every plane parallel to the x–y plane.";
const IRROTATIONAL = "The fluid does not spin: its vorticity is zero.";
const PERFECT_GAS = "The gas is an ideal gas whose specific heats do not change with temperature.";
const ISENTROPIC = "The flow is isentropic: no heat enters or leaves, and there is no friction and no shock.";
const SHOCK_FLOW = "The flow is steady and runs straight at the shock. No heat enters or leaves and no shaft work is done.";
const SHOCK_THIN = "The shock is so thin that the area of the flow is the same just before and just behind it.";
const SMALL_WAVES = "The waves are low, long-crested sine waves: their height is small compared with their length.";
const NO_TENSION = "Surface tension is left out. It matters only for ripples a few centimetres long or less.";
const DEEP = "The water is deep compared with the length of the waves.";
const OTHER_AXES = "The equations for the y and z directions have the same form.";

const U = { q: "velocity", meaning: "velocity of the fluid in the x direction" } as const;
const V = { q: "velocity", meaning: "velocity of the fluid in the y direction" } as const;
const W = { q: "velocity", meaning: "velocity of the fluid in the z direction" } as const;
const X = { q: "position", meaning: "position along the x axis" } as const;
const Y = { q: "position", meaning: "position along the y axis" } as const;
const Z = { q: "position", meaning: "position along the z axis" } as const;
const TIME = { q: "time", meaning: "time" } as const;
const RHO = { q: "density", meaning: "density of the fluid", min: 0, exclusiveMin: true } as const;
const RHO_WATER = { q: "density", meaning: "density of the water", min: 0, exclusiveMin: true } as const;
const MU = { q: "viscosity", meaning: "dynamic viscosity of the fluid", min: 0, exclusiveMin: true } as const;
const NU = { q: "kinematic-viscosity", meaning: "kinematic viscosity of the fluid: its viscosity divided by its density", min: 0, exclusiveMin: true } as const;
const G = { q: "free-fall-acceleration", meaning: "acceleration due to gravity", min: 0, exclusiveMin: true } as const;
const GAMMA = { q: "adiabatic-index", meaning: "ratio of the specific heats of the gas, 1.4 for air", min: 1, exclusiveMin: true } as const;
const R_GAS = { q: "specific-gas-constant", meaning: "gas constant for one kilogram of this gas, 287 J/(kg·K) for air", min: 0, exclusiveMin: true } as const;
const MACH = { q: "mach-number", meaning: "Mach number: the speed of the flow divided by the speed of sound at the same place", min: 0 } as const;
const M_1 = { q: "mach-number", meaning: "Mach number in front of the shock, at least 1", min: 1 } as const;
const M_2 = { q: "mach-number", meaning: "Mach number behind the shock, at most 1", min: 0, exclusiveMin: true, max: 1 } as const;
const K_WAVE = { q: "wave-number", meaning: "wave number of the waves: 2π divided by their wavelength", min: 0, exclusiveMin: true } as const;
const SIGMA = { q: "surface-tension", meaning: "surface tension of the fluid", min: 0, exclusiveMin: true } as const;
const LATITUDE = { q: "angle", meaning: "latitude, negative south of the equator", unit: "deg", min: -Math.PI / 2, max: Math.PI / 2 } as const;
const TWICE = "Two directions, one on each side of the cylinder, have the same value.";

export const FLUID_DYNAMICS: Entry[] = [
  // ---- how a flow is described ----
  {
    id: "fluid-acceleration", name: "Acceleration of a fluid parcel", aka: ["material derivative of the velocity", "total derivative", "substantial derivative"], kind: "definition", form: "statement",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "a_x = pderiv(u, t) + u*pderiv(u, x) + v*pderiv(u, y)",
    statement: "A small parcel of fluid can speed up for two reasons: because the whole flow changes with time, or because the parcel drifts to a place where the flow is faster. Water in a narrowing pipe speeds up even when the flow is steady.",
    symbols: { a_x: { q: "acceleration", meaning: "acceleration of the parcel in the x direction" }, u: U, v: V, x: X, y: Y, t: TIME },
    constants: [],
    assumptions: [TWO_D, "In three dimensions one more term, w ∂u/∂z, is added.", "The acceleration in the y direction has the same form, with v in place of u inside the derivatives."],
    from: [],
    derivation: "The source follows a parcel for a short time and adds up the change in u caused by the time that passes and by the distances that the parcel moves in x and y. The same rule gives the rate of change of anything the parcel carries, such as its temperature or density. It is then called the material derivative and written D/Dt.",
    checks: { reread: REREAD_3 },
    source: { ...T32, eq: "3.9" },
  },
  {
    id: "mass-conservation-flow", name: "Conservation of mass in a flow", aka: ["continuity equation in differential form"], kind: "law", form: "statement",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "pderiv(rho, t) + pderiv(rho*u, x) + pderiv(rho*v, y) + pderiv(rho*w, z) = 0",
    statement: "Mass is neither made nor lost in a flow. If more fluid leaves a small region than enters it, the density there must fall.",
    symbols: { rho: { q: "density", meaning: "density of the fluid at a point", min: 0 }, u: U, v: V, w: W, x: X, y: Y, z: Z, t: TIME },
    constants: [],
    assumptions: ["No fluid is added or taken away inside the region."],
    from: [],
    derivation: "The source writes it with the divergence, ∂ρ/∂t + ∇·(ρu) = 0. Here the divergence is written out along the three axes. The source starts from the balance of mass in a fixed volume, turns the flow through its surface into a volume integral, and notes that this must hold for every volume, however small.",
    solved: [{ entry: "continuity-equation-general", when: "Steady flow along a pipe, compared at two cross-sections." }],
    checks: { reread: REREAD_3 },
    source: { ...T42, eq: "4.15" },
  },
  {
    id: "incompressible-flow-condition", name: "Condition for incompressible flow", aka: ["incompressibility condition", "divergence-free flow"], kind: "derived", form: "statement",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "pderiv(u, x) + pderiv(v, y) + pderiv(w, z) = 0",
    statement: "If a fluid cannot be squeezed, as much of it must flow out of any small region as flows in. Where a flow of water spreads out in one direction, it must close in along another.",
    symbols: { u: U, v: V, w: W, x: X, y: Y, z: Z },
    constants: [],
    assumptions: [INCOMPRESSIBLE],
    from: [{ id: "mass-conservation-flow", how: "With a density that stays the same for each parcel, only the divergence of the velocity is left, and it must be zero." }],
    derivation: "The source writes it in short as ∇·u = 0.",
    solved: [{ entry: "continuity-equation", when: "Flow along a pipe, compared at two cross-sections." }],
    checks: { reread: REREAD_3 },
    source: { ...T42, eq: "4.19" },
  },
  {
    id: "newton-viscosity-law", name: "Newton's law of viscosity", aka: ["shear stress in a Newtonian fluid"], kind: "law", form: "statement",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "tau = mu*deriv(u, y)",
    statement: "Layers of a fluid that slide over each other drag on one another. The drag on each square metre grows with the viscosity and with how quickly the speed changes from one layer to the next.",
    symbols: {
      tau: { q: "stress", meaning: "shear stress between the layers: the force along the flow on each unit of area" },
      mu: MU, u: { q: "velocity", meaning: "speed of the fluid at the height y" }, y: { q: "position", meaning: "distance across the flow" },
    },
    constants: [],
    assumptions: ["The fluid flows in one direction only, and its speed changes only across the flow.", "The fluid is Newtonian: its viscosity does not depend on how fast it is sheared."],
    from: [],
    derivation: "The source describes an experiment: a constant stress on the upper of two plates makes it move at a steady speed, and the stress is found to grow in proportion to that speed divided by the gap. The viscosity is the constant of proportionality.",
    solved: [{ entry: "viscosity-definition", when: "Fluid between two flat plates, one of which moves: the speed changes evenly across the gap." }],
    checks: { reread: REREAD_3 },
    source: { ...T55, eq: "5.100" },
  },
  {
    id: "navier-stokes-equation", name: "Navier-Stokes equation", aka: ["momentum equation of a viscous fluid", "equation of motion of a fluid"], kind: "law", form: "statement",
    subject: "mechanics", topic: "fluid-dynamics", level: 3,
    formula: "pderiv(u, t) + u*pderiv(u, x) + v*pderiv(u, y) + w*pderiv(u, z) = -(1/rho)*pderiv(p, x) + nu*(pderiv2(u, x) + pderiv2(u, y) + pderiv2(u, z)) + g_x",
    statement: "This is Newton's second law for a fluid. The left side is the acceleration of a parcel of fluid. The right side says what causes it: differences in pressure, friction between neighbouring layers, and gravity.",
    symbols: {
      u: U, v: V, w: W, x: X, y: Y, z: Z, t: TIME, rho: RHO, nu: NU,
      p: { q: "pressure", meaning: "pressure in the fluid" },
      g_x: { q: "acceleration", meaning: "part of the acceleration due to gravity that points along the x axis" },
    },
    constants: [],
    assumptions: [INCOMPRESSIBLE, "The fluid is Newtonian, with a viscosity that is the same everywhere.", OTHER_AXES],
    from: [
      { id: "fluid-acceleration", how: "The left side is the acceleration of a parcel that drifts with the flow." },
      { id: "newton-second-law-constant-mass", how: "The source derives the equation, in its section 6.1, by setting the mass of a parcel times its acceleration equal to the forces on it." },
      { id: "kinematic-viscosity", how: "The source divides the equation by the density, so that the viscosity appears as ν = μ/ρ." },
    ],
    derivation: "This is the x part of the vector equation Du/Dt = −(1/ρ)∇p + ν∇²u + g, which is the source's equation 2.1. The friction term rests on the source's rule for the stress in a Newtonian fluid. Newton's law of viscosity is that rule for a flow in layers.",
    solved: [
      { entry: "couette-flow-speed", when: "Fluid between two plates, one of which slides along." },
      { entry: "channel-flow-speed", when: "Fluid pushed by a pressure difference through a flat channel." },
      { entry: "poiseuille-law", when: "Fluid pushed by a pressure difference through a round tube." },
    ],
    checks: { reread: REREAD_3 },
    source: { ...M21, eq: "2.2" },
  },
  {
    id: "euler-flow-equation", name: "Euler's equation for a fluid", aka: ["equation of motion of an ideal fluid", "Euler equations"], kind: "derived", form: "statement",
    subject: "mechanics", topic: "fluid-dynamics", level: 3,
    formula: "rho*(pderiv(u, t) + u*pderiv(u, x) + v*pderiv(u, y) + w*pderiv(u, z)) = -pderiv(p, x)",
    statement: "In a fluid without friction only differences in pressure push the fluid along. It speeds up towards lower pressure and slows down towards higher pressure.",
    symbols: { u: U, v: V, w: W, x: X, y: Y, z: Z, t: TIME, rho: RHO, p: { q: "pressure", meaning: "pressure in the fluid" } },
    constants: [],
    assumptions: [INCOMPRESSIBLE, "The Reynolds number is very large, and the place is outside the thin layer along a surface where friction matters.", "Gravity is left out.", OTHER_AXES],
    from: [{ id: "navier-stokes-equation", how: "Euler's equation is the Navier-Stokes equation without its friction term, which is small when the Reynolds number is very large." }],
    approxOf: { id: "navier-stokes-equation", when: "the Reynolds number is very large, away from surfaces", ref: "tilton-fluids", where: "10.2.1 Inviscid flow, equations 10.35 to 10.38" },
    derivation: "This is the x part of the source's vector equation ρ(∂v/∂t + v·∇v) = −∇p.",
    solved: [{ entry: "bernoulli-equation", when: "Steady flow, followed along one streamline." }],
    checks: { reread: REREAD_3 },
    source: { ...T102, eq: "10.38" },
  },
  // ---- viscous flow ----
  {
    id: "couette-flow-speed", name: "Speed in Couette flow", aka: ["planar Couette flow", "flow between a fixed and a moving plate"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "u = (U/h)*y",
    statement: "When one plate slides over another with a fluid in between, the fluid speeds up evenly from the plate at rest to the moving one. Halfway across the gap it moves at half the speed of the plate.",
    symbols: {
      u: { q: "velocity", meaning: "speed of the fluid at the height y" },
      U: { q: "velocity", meaning: "speed of the moving upper plate" },
      h: { q: "length", meaning: "gap between the plates", min: 0, exclusiveMin: true, unit: "mm" },
      y: { q: "distance", meaning: "height above the plate at rest, at most h", min: 0, unit: "mm" },
    },
    constants: [],
    assumptions: [STEADY, "The flow is the same all along the plates, and nothing but the moving plate drives it: there is no pressure gradient along the plates.", NO_SLIP],
    from: [{ id: "navier-stokes-equation", how: "With a steady flow, no pressure gradient and a speed that changes only with y, all that is left is d²u/dy² = 0. So the speed is a straight line in y, fixed by its values at the two plates." }],
    checks: { reread: REREAD_3 },
    source: { ...T55, eq: "5.92" },
  },
  {
    id: "channel-flow-speed", name: "Speed in a flat channel", aka: ["plane Poiseuille flow", "pressure-driven channel flow"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "u = -(1/(2*mu))*deriv(p, x)*(h^2 - y^2)",
    calc: { formula: "u = -(1/(2*mu))*G_p*(h^2 - y^2)", note: "The calculator writes G_p for the pressure gradient dp/dx. It is negative when the pressure falls along the flow, and then the fluid moves forwards." },
    statement: "A pressure difference pushes a fluid through a flat gap. The fluid sticks to both walls and moves fastest in the middle, so the speeds form a parabola.",
    symbols: {
      u: { q: "velocity", meaning: "speed of the fluid at the distance y from the middle, along the channel" },
      mu: MU, p: { q: "pressure", meaning: "pressure in the fluid" }, x: { q: "position", meaning: "position along the channel" },
      h: { q: "length", meaning: "half the gap between the walls", min: 0, exclusiveMin: true, unit: "mm" },
      y: { q: "distance", meaning: "distance from the middle of the channel, from −h at one wall to h at the other", unit: "mm" },
      G_p: { q: "pressure-gradient", meaning: "pressure gradient dp/dx: the change in pressure for each metre along the channel" },
    },
    constants: [],
    assumptions: [STEADY, INCOMPRESSIBLE, "The walls are flat, at rest and very wide. The flow is the same all along the channel, far from its ends.", NO_SLIP, "Gravity is left out."],
    from: [{ id: "navier-stokes-equation", how: "With a steady flow along x that changes only with y, the equation becomes μ d²u/dy² = dp/dx. The source integrates it twice and sets the speed to zero at both walls." }],
    checks: { reread: REREAD_3 },
    source: { ...T61, eq: "6.12" },
  },
  {
    id: "viscous-penetration-depth", name: "Viscous penetration depth", aka: ["Stokes layer thickness"], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "delta = sqrt(2*nu/omega)",
    statement: "A plate that slides back and forth shakes only a thin layer of the fluid beside it. The layer is thinner when the plate moves back and forth faster, and thicker in a more viscous fluid.",
    symbols: {
      delta: { q: "length", meaning: "distance over which the motion of the plate reaches into the fluid", min: 0, unit: "mm" },
      nu: NU, omega: { q: "angular-velocity", meaning: "angular frequency of the plate", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The plate moves back and forth along itself as a sine wave.", INCOMPRESSIBLE, CONSTANT_MU],
    from: [{ id: "navier-stokes-equation", how: "This length comes out of the source's solution for the flow between a plate at rest and a plate that moves back and forth." }],
    checks: { reread: REREAD_3 },
    source: { ...T66, eq: "6.146" },
  },
  {
    id: "flat-plate-drag-coefficient", name: "Drag coefficient of a flat plate in smooth flow", aka: ["Blasius friction coefficient", "laminar skin friction of a plate"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "C_D = 1.328/sqrt(Re_L)",
    statement: "A thin plate that lies along the flow feels only the friction of the fluid sliding past. While the flow stays smooth, the drag coefficient falls as the plate gets longer or the flow gets faster.",
    symbols: {
      C_D: { q: "drag-coefficient", meaning: "drag coefficient of one side of the plate: the friction force divided by ½ρU² and by the area of that side", min: 0, exclusiveMin: true },
      Re_L: { q: "reynolds-number", meaning: "Reynolds number with the length L of the plate, ρUL/μ", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [STEADY, "The flow along the plate is smooth (laminar), and the pressure outside the thin layer at the plate is the same all along it.", "The second source uses it up to a Reynolds number of about 500 000.", INCOMPRESSIBLE],
    from: [{ id: "navier-stokes-equation", how: "The source simplifies the equation for the thin layer along the plate and turns it into Blasius's equation for the speed." }],
    derivation: "Blasius's equation has no solution in ordinary functions. The source solves it on a computer, and the number 1.328 comes from that solution, not from measurements.",
    checks: { reread: REREAD_3 },
    source: { ...T133, eq: "13.61" },
  },
  // ---- rotation in a flow ----
  {
    id: "vorticity", name: "Vorticity", aka: ["curl of the velocity"], kind: "definition", form: "statement",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "omega = pderiv(v, x) - pderiv(u, y)",
    statement: "Vorticity tells how strongly a fluid spins at a point. A tiny paddle wheel put there would turn if the vorticity is not zero.",
    symbols: { omega: { q: "vorticity", meaning: "vorticity at the point, positive when the fluid turns counter-clockwise" }, u: U, v: V, x: X, y: Y },
    constants: [],
    assumptions: [TWO_D],
    from: [],
    derivation: "This is a definition. In three dimensions the vorticity is a vector, the curl of the velocity, and this is its part along the z axis. The other source for this entry shows that it is twice the angular velocity of a small parcel of the fluid.",
    checks: { reread: REREAD_3 },
    source: { ...M152, eq: "not numbered (after equation 1.12)" },
  },
  {
    id: "circulation", name: "Circulation", aka: [], kind: "definition", form: "statement",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "Gamma = oint(vec(u), vec(l))",
    statement: "Circulation measures how much a fluid flows round a closed curve. You go once round the curve and add up the part of the velocity that points along your path.",
    symbols: {
      Gamma: { q: "circulation", meaning: "circulation round the closed curve" },
      u: { q: "velocity", meaning: "velocity of the fluid at each point of the curve", show: "vec(u)" },
      l: { q: "distance", meaning: "path along the closed curve", show: "vec(l)" },
    },
    constants: [],
    assumptions: ["The curve is closed: it ends where it starts."],
    from: [],
    derivation: "This is a definition.",
    solved: [{ entry: "line-vortex-speed", when: "A circle round a line vortex." }],
    checks: { reread: REREAD_3 },
    source: { ...M314, eq: "3.15" },
  },
  {
    id: "circulation-from-vorticity", name: "Circulation from vorticity", aka: ["Stokes' theorem for a flow"], kind: "derived", form: "statement",
    subject: "mechanics", topic: "fluid-dynamics", level: 3,
    formula: "Gamma = integral(vec(omega), vec(S))",
    statement: "The flow round the edge of a surface equals all the spin inside it added up. If the fluid spins nowhere inside a loop, there is no circulation round the loop.",
    symbols: {
      Gamma: { q: "circulation", meaning: "circulation round the edge of the surface" },
      omega: { q: "vorticity", meaning: "vorticity at each point of the surface", show: "vec(omega)" },
      S: { q: "area", meaning: "surface whose edge is the closed curve. Its direction and the way round the curve follow the right-hand rule", show: "vec(S)" },
    },
    constants: [],
    assumptions: ["The vorticity has a value everywhere on the surface. The formula fails if there is a solid object inside the curve, or a point where the speed becomes infinite."],
    from: [
      { id: "circulation", how: "Stokes' theorem of mathematics turns the integral of the velocity round the curve into an integral of its curl over the surface." },
      { id: "vorticity", how: "The curl of the velocity is the vorticity." },
    ],
    checks: { reread: REREAD_3 },
    source: { ...T93, eq: "9.61" },
  },
  {
    id: "vortex-tube-strength", name: "Strength of a vortex tube", aka: ["Helmholtz's vortex theorem"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "omega_1*A_1 = omega_2*A_2",
    statement: "A tube of spinning fluid spins faster where it is thinner. The spin times the area of the cross-section is the same all along the tube.",
    symbols: {
      omega_1: { q: "vorticity", meaning: "average vorticity across the first cross-section" }, A_1: { q: "area", meaning: "area of the first cross-section", min: 0, exclusiveMin: true },
      omega_2: { q: "vorticity", meaning: "average vorticity across the second cross-section" }, A_2: { q: "area", meaning: "area of the second cross-section", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The side of the tube is made of vortex lines, so the vorticity points along the side everywhere and never through it."],
    from: [{ id: "circulation-from-vorticity", how: "The vorticity has no sources, so as much of it passes through one end of the tube as through the other. By Stokes' theorem the circulation round the tube is the same at both ends." }],
    checks: { reread: REREAD_3 },
    source: { ...T94, eq: "9.67" },
  },
  {
    id: "kelvin-circulation-theorem", name: "Kelvin's circulation theorem", aka: [], kind: "derived", form: "statement",
    subject: "mechanics", topic: "fluid-dynamics", level: 3,
    formula: "deriv(Gamma, t) = 0",
    statement: "Mark a loop of fluid with dye and let it drift with the flow. The loop may stretch and bend, but in a fluid without friction the circulation round it never changes.",
    symbols: { Gamma: { q: "circulation", meaning: "circulation round a closed curve that moves with the fluid" }, t: TIME },
    constants: [],
    assumptions: ["The curve is always made of the same bits of fluid and moves with them.", INVISCID, INCOMPRESSIBLE, "Outside forces such as gravity can be written as the slope of a potential."],
    from: [
      { id: "circulation", how: "The source takes the rate of change of the integral round the moving curve." },
      { id: "euler-flow-equation", how: "Euler's equation, with gravity written as the slope of a potential, gives the acceleration of the fluid on the curve. Adding up a slope once round a closed curve gives zero." },
    ],
    derivation: "The source adds that the result also holds in a viscous fluid. That is a slip: its proof uses Euler's equation, and the second source states the theorem for a fluid without viscosity.",
    checks: { reread: REREAD_3 },
    source: { ...M314, eq: "3.17" },
  },
  {
    id: "stream-function", name: "Stream function", aka: ["streamfunction"], kind: "definition", form: "statement",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "u = pderiv(Psi, y)",
    statement: "The stream function describes a whole flow in two dimensions with a single number at each point. Lines along which it stays the same are the streamlines. Where they crowd together, the flow is fast.",
    symbols: { u: U, Psi: { q: "stream-function", meaning: "stream function at the point" }, y: Y },
    constants: [],
    assumptions: [TWO_D, INCOMPRESSIBLE, "The velocity in the y direction is v = −∂Ψ/∂x, with a minus sign."],
    from: [{ id: "incompressible-flow-condition", how: "With u = ∂Ψ/∂y and v = −∂Ψ/∂x the condition ∂u/∂x + ∂v/∂y = 0 holds by itself, whatever Ψ is." }],
    solved: [{ entry: "flow-between-streamlines", when: "The flow that passes between two streamlines." }],
    checks: { reread: REREAD_3 },
    source: { ...T91, eq: "9.26" },
  },
  {
    id: "flow-between-streamlines", name: "Flow between two streamlines", aka: [], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "Q = Psi_2 - Psi_1",
    statement: "No fluid crosses a streamline, so the same amount flows between two of them all the way along. It equals the difference between their two values of the stream function.",
    symbols: {
      Q: { q: "flow-per-width", meaning: "volume that flows between the two streamlines in each second, for each metre at right angles to the plane of the flow. It is positive when the fluid crosses from left to right for someone who walks from the first streamline to the second" },
      Psi_2: { q: "stream-function", meaning: "value of the stream function on the second streamline" },
      Psi_1: { q: "stream-function", meaning: "value of the stream function on the first streamline" },
    },
    constants: [],
    assumptions: [TWO_D, INCOMPRESSIBLE],
    from: [{ id: "stream-function", how: "The source adds up the flow through a curve from one streamline to the other. With the velocity written as slopes of Ψ, the sum is just the change in Ψ." }],
    checks: { reread: REREAD_3 },
    source: { ...T91, eq: "9.36" },
  },
  // ---- potential flow ----
  {
    id: "velocity-potential", name: "Velocity potential", aka: ["potential flow"], kind: "definition", form: "statement",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "u = pderiv(phi, x)",
    statement: "If a fluid does not spin anywhere, its velocity is the slope of a single quantity, the velocity potential. The fluid flows towards higher values, and fastest where the potential rises most steeply.",
    symbols: { u: U, phi: { q: "velocity-potential", meaning: "velocity potential at the point" }, x: X },
    constants: [],
    assumptions: [IRROTATIONAL, "The velocities in the y and z directions are v = ∂φ/∂y and w = ∂φ/∂z."],
    from: [{ id: "vorticity", how: "The curl of a slope is always zero, so a velocity written this way has no vorticity." }],
    derivation: "The source writes it in short as u = ∇φ.",
    checks: { reread: REREAD_3 },
    source: { ...M321, eq: "3.23" },
  },
  {
    id: "potential-flow-laplace", name: "Laplace's equation for potential flow", aka: ["governing equation of potential flow"], kind: "derived", form: "statement",
    subject: "mechanics", topic: "fluid-dynamics", level: 3,
    formula: "pderiv2(phi, x) + pderiv2(phi, y) + pderiv2(phi, z) = 0",
    statement: "Every flow that neither spins nor can be squeezed obeys this one equation. Because it is linear, simple flows can be added together to make more complicated ones.",
    symbols: { phi: { q: "velocity-potential", meaning: "velocity potential at the point" }, x: X, y: Y, z: Z },
    constants: [],
    assumptions: [IRROTATIONAL, INCOMPRESSIBLE],
    from: [
      { id: "velocity-potential", how: "The velocity is the slope of the potential." },
      { id: "incompressible-flow-condition", how: "Put into the condition for incompressible flow, this gives the equation." },
    ],
    solved: [
      { entry: "line-source-speed", when: "Fluid that streams out evenly from a line." },
      { entry: "line-vortex-speed", when: "Fluid that circles round a line." },
      { entry: "cylinder-flow-tangential", when: "An even flow round a cylinder." },
    ],
    checks: { reread: REREAD_3 },
    source: { ...M321, eq: "3.26" },
  },
  {
    id: "line-source-speed", name: "Flow from a line source", aka: ["line sink", "source strength"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "u_s = Q/(2*pi*s)",
    statement: "Fluid that streams out evenly from a long straight line slows down as it spreads. At twice the distance it moves half as fast. With a negative strength the fluid flows inwards, as into a drain.",
    symbols: {
      u_s: { q: "velocity", meaning: "speed of the fluid straight away from the line" },
      Q: { q: "flow-per-width", meaning: "strength of the source: the volume that comes out in each second from each metre of the line" },
      s: { q: "distance", meaning: "distance from the line", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [INCOMPRESSIBLE, "The flow is the same in all directions round the line and all along it."],
    from: [{ id: "incompressible-flow-condition", how: "The same volume of fluid must pass through every cylinder round the line in each second, so the speed falls as the distance grows." }],
    derivation: "The source states this flow and calls Q a constant. The second source calls it the strength of the source.",
    checks: { reread: REREAD_3 },
    source: { ...M412, eq: "4.18 (Example 4.4)" },
  },
  {
    id: "line-vortex-speed", name: "Flow round a line vortex", aka: ["free vortex", "potential vortex"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "u_phi = Gamma_0/(2*pi*s)",
    statement: "Round a line vortex the fluid moves in circles, and faster the closer it is to the middle. Water that swirls above a drain moves much like this, except close to the centre.",
    symbols: {
      u_phi: { q: "velocity", meaning: "speed of the fluid round the vortex, positive counter-clockwise" },
      Gamma_0: { q: "circulation", meaning: "circulation of the vortex, the same for every circle round it" },
      s: { q: "distance", meaning: "distance from the middle of the vortex", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The vortex is long and straight, and the flow is steady.", INCOMPRESSIBLE, "The formula fails at the middle itself, where it gives an infinite speed. A real vortex turns like a solid wheel there."],
    from: [
      { id: "navier-stokes-equation", how: "The source solves the equation, in cylindrical coordinates, for the fluid round a turning cylinder and finds a speed that falls as 1/s." },
      { id: "circulation", how: "The constant is written as the circulation: the speed times the length 2πs of the circle." },
    ],
    checks: { reread: REREAD_3 },
    source: { ...M234, eq: "2.58" },
  },
  {
    id: "cylinder-flow-radial", name: "Flow past a cylinder: speed away from the axis", aka: ["potential flow round a cylinder, radial part"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "u_s = U*(1 - a^2/s^2)*cos( phi )",
    statement: "An even stream has to part in front of a round post and close again behind it. This is the part of the velocity that points straight away from the axis of the post. At the surface it is zero, because no fluid can enter the post.",
    symbols: {
      u_s: { q: "velocity", meaning: "speed of the fluid straight away from the axis of the cylinder" },
      U: { q: "velocity", meaning: "speed of the stream far from the cylinder" },
      a: { q: "length", meaning: "radius of the cylinder", min: 0, exclusiveMin: true },
      s: { q: "distance", meaning: "distance from the axis, at least the radius a", min: 0, exclusiveMin: true },
      phi: { q: "angle", meaning: "angle from the direction in which the stream flows", unit: "deg", noSolve: TWICE },
    },
    constants: [],
    assumptions: [INVISCID, INCOMPRESSIBLE, IRROTATIONAL, "The cylinder is long and lies across the stream, and nothing circulates round it."],
    from: [
      { id: "potential-flow-laplace", how: "The source solves the equation for a stream that is even far away and does not pass through the surface of the cylinder." },
      { id: "velocity-potential", how: "The speed is the slope of that solution, φ = U(s + a²/s) cos ϕ, in the direction away from the axis." },
    ],
    checks: { reread: REREAD_3 },
    source: { ...M322, eq: "3.34" },
  },
  {
    id: "cylinder-flow-tangential", name: "Flow past a cylinder: speed round the axis", aka: ["potential flow round a cylinder, tangential part"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "u_phi = -U*(1 + a^2/s^2)*sin( phi )",
    statement: "This is the part of the velocity that points round the cylinder. At its sides, right at the surface, the fluid moves at twice the speed of the stream. At the front and back of the cylinder it stands still.",
    symbols: {
      u_phi: { q: "velocity", meaning: "speed of the fluid round the cylinder, positive in the direction in which the angle grows" },
      U: { q: "velocity", meaning: "speed of the stream far from the cylinder" },
      a: { q: "length", meaning: "radius of the cylinder", min: 0, exclusiveMin: true },
      s: { q: "distance", meaning: "distance from the axis, at least the radius a", min: 0, exclusiveMin: true },
      phi: { q: "angle", meaning: "angle from the direction in which the stream flows", unit: "deg", noSolve: TWICE },
    },
    constants: [],
    assumptions: [INVISCID, INCOMPRESSIBLE, IRROTATIONAL, "The cylinder is long and lies across the stream, and nothing circulates round it."],
    from: [
      { id: "potential-flow-laplace", how: "The source solves the equation for a stream that is even far away and does not pass through the surface of the cylinder." },
      { id: "velocity-potential", how: "The speed is the slope of that solution, φ = U(s + a²/s) cos ϕ, in the direction round the axis." },
    ],
    checks: { reread: REREAD_3 },
    source: { ...M322, eq: "3.35" },
  },
  {
    id: "kutta-joukowski-lift", name: "Kutta-Joukowski theorem", aka: ["lift from circulation", "Magnus effect on a cylinder"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "F_y = -rho*U*Gamma",
    statement: "A wing is lifted because the air circulates round it, on top of the stream that flows past. The lift grows with the density of the air, with the speed and with the circulation, whatever the shape of the wing.",
    symbols: {
      F_y: { q: "force-per-length", meaning: "force across the stream on each metre of the length of the wing, positive upwards" },
      rho: RHO, U: { q: "velocity", meaning: "speed of the stream far from the wing, which flows from left to right", min: 0 },
      Gamma: { q: "circulation", meaning: "circulation round the wing, positive counter-clockwise. It is clockwise, so negative, when the lift points up" },
    },
    constants: [],
    assumptions: [TWO_D, STEADY, INVISCID, INCOMPRESSIBLE, "The fluid spins nowhere outside the wing."],
    from: [
      { id: "bernoulli-equation", how: "Bernoulli's equation gives the pressure all round the surface from the speed of the fluid there." },
      { id: "circulation", how: "The circulation makes the fluid faster on one side of the wing than on the other." },
    ],
    derivation: "The source leaves the calculation for a cylinder to the reader as a problem (its equation 4.38), and says that more advanced mathematics gives the same force for an object of any shape. It works in two dimensions, so the force is the force on each metre of the wing's length.",
    checks: { reread: REREAD_3 },
    source: { ...M425, eq: "4.57" },
  },
  {
    id: "stagnation-pressure", name: "Stagnation pressure at low speed", aka: ["total pressure", "Pitot pressure"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "P_s = P + (1/2)*rho*U^2",
    statement: "Where a stream runs straight into an object it is brought to rest, and the pressure rises. The rise depends on the speed, so a pressure gauge can measure how fast an aircraft flies.",
    symbols: {
      P_s: { q: "pressure", meaning: "pressure at the point where the fluid is brought to rest", unit: "kPa" },
      P: { q: "pressure", meaning: "pressure in the stream far from the object", unit: "kPa" },
      rho: RHO, U: { q: "velocity", meaning: "speed of the stream far from the object", min: 0 },
    },
    constants: [],
    assumptions: [STEADY, INVISCID, INCOMPRESSIBLE, "Both points lie on the same streamline and at the same height."],
    from: [{ id: "bernoulli-equation", how: "The source uses Bernoulli's equation along the streamline that ends at the point where the speed is zero." }],
    checks: { reread: REREAD_3 },
    source: { ...T102, eq: "10.33" },
  },
  {
    id: "pressure-coefficient", name: "Pressure coefficient", aka: ["coefficient of pressure"], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "C_p = (p - p_inf)/((1/2)*rho*V_inf^2)",
    statement: "The pressure coefficient writes the pressure on an object in a stream as a pure number. In this way tests on a small model can be compared with a real wing.",
    symbols: {
      C_p: { q: "pressure-coefficient", meaning: "pressure coefficient at the point" },
      p: { q: "pressure", meaning: "pressure at the point", unit: "kPa" }, p_inf: { q: "pressure", meaning: "pressure in the stream far from the object", unit: "kPa" },
      rho: RHO, V_inf: { q: "velocity", meaning: "speed of the stream far from the object", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [],
    from: [],
    derivation: "This is a definition.",
    checks: { reread: REREAD_3 },
    source: { ...BARBA, section: "Lesson 2: Source and sink in a freestream, Bernoulli's equation and the pressure coefficient", eq: NN },
  },
  // ---- turbulence ----
  {
    id: "friction-velocity", name: "Friction velocity", aka: ["shear velocity"], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "u_tau = sqrt(tau_w/rho)",
    statement: "The friction velocity is a way to write the drag of a wall as a speed. It sets the scale for the speeds in the flow close to the wall, although nothing in the flow has to move at exactly this speed.",
    symbols: {
      u_tau: { q: "velocity", meaning: "friction velocity", min: 0 },
      tau_w: { q: "stress", meaning: "shear stress at the wall: the friction force on each unit of its area", min: 0 }, rho: RHO,
    },
    constants: [], assumptions: [], from: [],
    derivation: "This is a definition.",
    checks: { reread: REREAD_3 },
    source: { ...FDS, section: "Technical Reference Guide, Momentum Transport and Pressure, Smooth Walls", eq: NN },
  },
  {
    id: "wall-distance-scaled", name: "Distance from a wall in wall units", aka: ["y plus", "y+"], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "y_w = y/(nu/u_tau)",
    statement: "Close to a wall, distances are best measured in steps set by the fluid itself. This number tells whether a point lies in the thin layer that friction rules or further out in the turbulent flow.",
    symbols: {
      y_w: { q: "wall-units-number", meaning: "distance from the wall as a pure number, written y⁺ in the source", min: 0 },
      y: { q: "distance", meaning: "distance from the wall", min: 0, unit: "mm" }, nu: NU,
      u_tau: { q: "velocity", meaning: "friction velocity", min: 0, exclusiveMin: true },
    },
    constants: [], assumptions: [],
    from: [{ id: "friction-velocity", how: "The viscosity divided by the friction velocity is a length, and the distance from the wall is compared with it." }],
    derivation: "This is a definition. The source calls the length ν/u_τ the viscous length scale.",
    checks: { reread: REREAD_3 },
    source: { ...FDS, section: "Technical Reference Guide, Momentum Transport and Pressure, Smooth Walls", eq: NN },
  },
  {
    id: "log-law-of-the-wall", name: "Logarithmic law of the wall", aka: ["log law", "law of the wall"], kind: "law", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "u_w = (1/kappa)*ln(y_w) + B",
    statement: "In a turbulent flow the speed rises quickly just beside a wall and then more and more slowly: each time the distance from the wall doubles, the speed grows by the same amount. The two numbers in the formula differ a little from one source to another.",
    symbols: {
      u_w: { q: "wall-units-number", meaning: "speed of the fluid along the wall divided by the friction velocity, written u⁺ in the source", min: 0 },
      y_w: { q: "wall-units-number", meaning: "distance from the wall in wall units, written y⁺ in the source", min: 0, exclusiveMin: true, warnBelow: { value: 11.81, text: "The source uses this formula only from y⁺ = 11.81 upwards. Closer to the wall it takes u⁺ = y⁺." } },
      kappa: { q: "log-law-constant", meaning: "von Kármán constant, 0.41 in the source", min: 0, exclusiveMin: true },
      B: { q: "log-law-constant", meaning: "second constant, 5.2 in the source for a smooth wall" },
    },
    constants: [],
    assumptions: ["The flow is turbulent, and the wall is smooth.", "The point lies outside the thin layer beside the wall where friction rules, and still close to the wall. In the source the formula starts at y⁺ = 11.81."],
    from: [
      { id: "friction-velocity", how: "The speed of the fluid is divided by the friction velocity." },
      { id: "wall-distance-scaled", how: "The distance from the wall is measured in wall units." },
    ],
    derivation: "The source states the law and does not derive it. It uses the law as a model for the friction at a wall in a computer simulation, and says that this approximates the real speeds.",
    checks: { reread: REREAD_3 },
    source: { ...FDS, section: "Technical Reference Guide, Momentum Transport and Pressure, Smooth Walls", eq: label("eqn_loglaw") },
  },
  {
    id: "kolmogorov-length", name: "Kolmogorov length", aka: ["Kolmogorov microscale", "size of the smallest eddies"], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "eta = (nu^3/epsilon)^(1/4)",
    statement: "Big eddies in a turbulent flow break up into smaller ones, down to a size where viscosity wipes them out. This length gives the size of the smallest eddies. Stronger stirring makes them smaller.",
    symbols: {
      eta: { q: "length", meaning: "size of the smallest eddies", min: 0, unit: "mm" }, nu: NU,
      epsilon: { q: "turbulent-dissipation-rate", meaning: "kinetic energy that each kilogram of the fluid turns into heat in each second", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The turbulence is in balance: energy is handed down from large to small eddies as fast as it is lost at the small end.", "The result is an estimate of the size, not an exact length."],
    from: [{ id: "reynolds-number", how: "The source asks at what size the Reynolds number of an eddy is close to 1, so that ν is about ul. With the energy loss ε = u³/l, this gives the size." }],
    checks: { reread: REREAD_3 },
    source: { ...HETLAND, section: "Turbulence and Mixing, Unstratified turbulence and drag", eq: NN },
  },
  // ---- pure numbers ----
  {
    id: "weber-number", name: "Weber number", aka: [], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "We = rho*U^2/(sigma/L)",
    statement: "The Weber number compares the push of a moving fluid with the pull of its surface tension. A drop with a small Weber number stays round, and one with a large Weber number breaks up.",
    symbols: {
      We: { q: "weber-number", meaning: "Weber number", min: 0 }, rho: RHO, U: { q: "velocity", meaning: "typical speed of the flow", min: 0 },
      sigma: SIGMA, L: { q: "length", meaning: "typical length, for example the diameter of a drop or bubble", min: 0, exclusiveMin: true, unit: "mm" },
    },
    constants: [], assumptions: [], from: [],
    derivation: "This is a definition: ρU² is the scale for the push of the flow, and σ/L the scale for the pressure caused by surface tension.",
    checks: { reread: REREAD_3 },
    source: { ...HIRASAKI, section: "Equations of Motion and Energy in Cartesian Coordinates, Scaling, Dimensional Analysis, and Similarity, table of dimensionless groups", eq: "not numbered" },
  },
  {
    id: "capillary-number", name: "Capillary number", aka: [], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "Ca = mu*U/sigma",
    statement: "The capillary number compares the viscous drag in a slow flow with the pull of surface tension. It is small when surface tension decides the shape of a drop or a film, as in fine pores.",
    symbols: { Ca: { q: "capillary-number", meaning: "capillary number", min: 0 }, mu: MU, U: { q: "velocity", meaning: "typical speed of the flow", min: 0 }, sigma: SIGMA },
    constants: [], assumptions: [], from: [{ id: "weber-number", how: "The source also writes it as the Weber number divided by the Reynolds number." }],
    derivation: "This is a definition: μU/L is the scale for the viscous stress, and σ/L the scale for the pressure caused by surface tension.",
    checks: { reread: REREAD_3 },
    source: { ...HIRASAKI, section: "Equations of Motion and Energy in Cartesian Coordinates, Scaling, Dimensional Analysis, and Similarity, table of dimensionless groups", eq: "not numbered" },
  },
  {
    id: "bond-number", name: "Bond number", aka: ["Eötvös number"], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "Bo = rho*g*L^2/sigma",
    statement: "The Bond number compares the weight of a fluid with the pull of its surface tension. Small drops have a small Bond number and stay round. Large ones are flattened by their weight.",
    symbols: { Bo: { q: "bond-number", meaning: "Bond number", min: 0 }, rho: RHO, g: G, L: { q: "length", meaning: "typical length, for example the size of a drop", min: 0, unit: "mm" }, sigma: SIGMA },
    constants: [], assumptions: ["The fluid is surrounded by a gas that is much lighter. Between two liquids the difference of their densities counts."], from: [],
    derivation: "This is a definition: ρgL is the scale for the pressure caused by the weight of the fluid, and σ/L the scale for the pressure caused by surface tension.",
    checks: { reread: REREAD_3 },
    source: { ...HIRASAKI, section: "Equations of Motion and Energy in Cartesian Coordinates, Scaling, Dimensional Analysis, and Similarity, table of dimensionless groups", eq: "not numbered" },
  },
  // ---- water waves ----
  {
    id: "water-wave-dispersion", name: "Waves on water of any depth", aka: ["dispersion relation of surface gravity waves"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "omega^2 = g*k*(sinh(k*h)/cosh(k*h))",
    calc: { formula: "omega^2 = g*k*((1 - exp(-2*k*h))/(1 + exp(-2*k*h)))", note: "The calculator writes sinh kh / cosh kh with e^(−2kh). It is exactly the same number, and it can also be worked out for very deep water." },
    statement: "This links how often the crests of water waves pass to how far apart they are. In deep water only the length of the waves matters, and in shallow water the depth sets their speed.",
    symbols: {
      omega: { q: "angular-velocity", meaning: "angular frequency of the waves: 2π divided by the time between two crests", min: 0 },
      g: G, k: K_WAVE, h: { q: "length", meaning: "depth of the water", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [SMALL_WAVES, NO_TENSION, "The bottom is level, and friction is left out."],
    from: [{ id: "potential-flow-laplace", how: "The source solves the equation for a sine wave on the surface of very deep water. It leaves the same work for a bottom at the depth h to the reader, as a problem." }],
    derivation: "The source writes tanh kh, the hyperbolic tangent, which is sinh kh divided by cosh kh.",
    checks: { reread: REREAD_3 },
    source: { ...MACMILLAN, section: "Chapter 5, Problem 5.1 Effects of finite depth, part I", eq: "5.70" },
  },
  {
    id: "deep-water-wave-speed", name: "Speed of waves on deep water", aka: ["phase speed of deep-water waves"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "c = sqrt(g*lambda/(2*pi))",
    statement: "On deep water long waves travel faster than short ones. That is why the long, low swell of a storm far out at sea reaches the coast before the shorter waves do.",
    symbols: {
      c: { q: "velocity", meaning: "speed of the wave crests", min: 0 }, g: G,
      lambda: { q: "wavelength", meaning: "wavelength: the distance from one crest to the next", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [DEEP, SMALL_WAVES, NO_TENSION, INVISCID],
    from: [
      { id: "potential-flow-laplace", how: "The source solves the equation for a sine wave on the surface and finds ω² = gk." },
      { id: "wave-speed-angular", how: "The speed of the crests is ω/k." },
      { id: "wave-number", how: "The wave number is k = 2π/λ." },
    ],
    approxOf: { id: "water-wave-dispersion", when: "the depth times the wave number, kh, is much larger than 1", ref: "klymak-ocean", where: "Surface gravity waves, Dispersion relation, phase speed, and particle motion" },
    checks: { reread: REREAD_3 },
    source: { ...M514, eq: "not numbered (after equation 5.18)" },
  },
  {
    id: "shallow-water-wave-speed", name: "Speed of waves on shallow water", aka: ["long-wave speed", "speed of a tsunami"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "c_p = sqrt(g*h)",
    statement: "Waves that are much longer than the water is deep all travel at the same speed, whatever their length. They slow down as the water gets shallower.",
    symbols: { c_p: { q: "velocity", meaning: "speed of the wave crests", min: 0 }, g: G, h: { q: "length", meaning: "depth of the water", min: 0 } },
    constants: [],
    assumptions: ["The water is shallow compared with the length of the waves.", SMALL_WAVES],
    from: [
      { id: "water-wave-dispersion", how: "When kh is small, tanh kh is nearly kh, so that ω = k√(gh)." },
      { id: "wave-speed-angular", how: "The speed of the crests is ω/k." },
    ],
    approxOf: { id: "water-wave-dispersion", when: "the depth times the wave number, kh, is much smaller than 1", ref: "klymak-ocean", where: "Surface gravity waves, Dispersion relation, phase speed, and particle motion" },
    checks: { reread: REREAD_3 },
    source: { ...K6, eq: "not numbered in the source files (in the text)" },
  },
  {
    id: "gravity-capillary-wave-speed", name: "Speed of waves and ripples on deep water", aka: ["gravity-capillary waves"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "c = sqrt(g/k + T*k/rho)",
    statement: "Gravity flattens long waves, and surface tension flattens short ripples. Because of the two together there is a slowest speed: on water no wave travels slower than about 23 cm/s, and that wave is 1.7 cm long.",
    symbols: { c: { q: "velocity", meaning: "speed of the wave crests", min: 0 }, g: G, k: { ...K_WAVE, noSolve: "Two waves, a long one and a short one, have the same speed." }, T: { q: "surface-tension", meaning: "surface tension of the liquid", min: 0, unit: "mN/m" }, rho: RHO_WATER },
    constants: [],
    assumptions: [DEEP, SMALL_WAVES, INVISCID],
    from: [
      { id: "potential-flow-laplace", how: "The source adds the pressure under the curved surface that comes from surface tension to its condition at the surface. It leaves the new relation, ω² = gk + Tk³/ρ, to the reader as a problem." },
      { id: "wave-speed-angular", how: "The speed of the crests is ω/k." },
    ],
    checks: { reread: REREAD_3 },
    source: { ...M515, eq: "5.25" },
  },
  {
    id: "water-wave-group-speed", name: "Group speed of water waves", aka: ["speed of wave energy"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "c_g = (c_p/2)*(1 + 2*k*h/sinh(2*k*h))",
    statement: "A group of waves, and the energy it carries, moves more slowly than its crests. In deep water the group has half the speed of the crests, so crests appear at the back of the group and fade at its front.",
    symbols: {
      c_g: { q: "velocity", meaning: "speed of the group", min: 0 }, c_p: { q: "velocity", meaning: "speed of the crests", min: 0 },
      k: K_WAVE, h: { q: "length", meaning: "depth of the water", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: [SMALL_WAVES, NO_TENSION],
    from: [
      { id: "group-velocity", how: "The group speed is the slope of the angular frequency against the wave number, dω/dk." },
      { id: "water-wave-dispersion", how: "The relation between ω and k for water of any depth is put in." },
    ],
    derivation: "The source gives the result in a table without the steps, together with its limits: c_p in shallow water and half of c_p in deep water.",
    checks: { reread: REREAD_3 },
    source: { ...KLYMAK, section: "Surface gravity waves, table of dispersion, phase speed and group speed", eq: "not numbered in the source files (in a table)" },
  },
  {
    id: "water-wave-energy", name: "Energy of water waves", aka: ["wave energy density"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "E = (1/2)*rho*g*A^2",
    statement: "The energy under each square metre of a wavy sea grows with the square of the wave height. Waves twice as high carry four times the energy.",
    symbols: {
      E: { q: "wave-energy-per-area", meaning: "average energy of the waves on each unit of area of the surface", min: 0 }, rho: RHO_WATER, g: G,
      A: { q: "amplitude", meaning: "amplitude of the waves: half the height from trough to crest", min: 0 },
    },
    constants: [],
    assumptions: [SMALL_WAVES, NO_TENSION, "The first source derives it for deep water. The second states it for low waves on water of any depth.", "The energy is averaged over one wavelength."],
    from: [
      { id: "kinetic-energy", how: "The source adds up the kinetic energy of the water under one wavelength." },
      { id: "potential-energy-near-earth", how: "It does the same for the potential energy, which is mgy for each small parcel of water at the height y." },
    ],
    derivation: "The source states that half of the energy is kinetic and half is potential, each ¼ρgA² on average, and leaves the integrals to the reader as a problem.",
    checks: { reread: REREAD_3 },
    source: { ...M523, eq: "5.43" },
  },
  {
    id: "water-wave-energy-flux", name: "Power of water waves", aka: ["wave energy flux"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "F = c_g*E",
    statement: "Waves carry their energy along at the group speed, not at the speed of the crests. This gives the power that arrives on each metre of a beach.",
    symbols: {
      F: { q: "power-per-length", meaning: "power that passes each metre of a line along the crests", min: 0, unit: "kW/m" },
      c_g: { q: "velocity", meaning: "group speed of the waves", min: 0 }, E: { q: "wave-energy-per-area", meaning: "average energy of the waves on each unit of area of the surface", min: 0 },
    },
    constants: [],
    assumptions: [SMALL_WAVES],
    from: [
      { id: "water-wave-energy", how: "The energy on each square metre is the energy that is carried along." },
      { id: "water-wave-group-speed", how: "The source argues that the energy moves at the group speed, because the disturbance made by the waves does." },
    ],
    checks: { reread: REREAD_3 },
    source: { ...KLYMAK, section: "Surface gravity waves, Energy conservation", eq: NN },
  },
  // ---- gas at high speed ----
  {
    id: "isentropic-pressure-ratio", name: "Pressure and Mach number", aka: ["isentropic pressure relation", "stagnation pressure ratio"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "p/p_t = (1 + ((gamma - 1)/2)*M^2)^(-gamma/(gamma - 1))",
    statement: "As a gas speeds up through a nozzle its pressure falls. This gives the pressure at any Mach number, compared with the pressure that the gas has at rest.",
    symbols: {
      p: { q: "pressure", meaning: "pressure of the moving gas (static pressure)", min: 0, exclusiveMin: true, unit: "kPa" },
      p_t: { q: "pressure", meaning: "stagnation pressure: the pressure of the gas after it is brought to rest without losses", min: 0, exclusiveMin: true, unit: "kPa" },
      gamma: GAMMA, M: MACH,
    },
    constants: [],
    assumptions: [PERFECT_GAS, ISENTROPIC],
    from: [
      { id: "stagnation-temperature", how: "The temperature ratio T/T_t depends only on the Mach number and γ." },
      { id: "adiabatic-temperature-pressure", how: "Without heat flow and friction, the pressure follows the temperature to the power γ/(γ − 1)." },
    ],
    checks: { reread: REREAD_3 },
    source: { ...N_ISEN, eq: label("eq_stag_pressure_ratio") },
  },
  {
    id: "critical-pressure-ratio", name: "Critical pressure for choked flow", aka: ["choked flow", "sonic pressure ratio"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "p_crit/p_t = (2/(gamma + 1))^(gamma/(gamma - 1))",
    statement: "Gas that leaves a narrowing nozzle can reach the speed of sound but not pass it. Once the pressure outside has fallen to this value the flow is choked: lowering it further lets no more gas through. For air the limit is a little over half the supply pressure.",
    symbols: {
      p_crit: { q: "pressure", meaning: "critical pressure: the pressure where the gas just reaches the speed of sound", min: 0, exclusiveMin: true, unit: "kPa" },
      p_t: { q: "pressure", meaning: "stagnation pressure of the supply, such as a large tank", min: 0, exclusiveMin: true, unit: "kPa" }, gamma: GAMMA,
    },
    constants: [],
    assumptions: [PERFECT_GAS, ISENTROPIC, "The nozzle only narrows."],
    from: [{ id: "isentropic-pressure-ratio", how: "The Mach number is set to 1." }],
    example: {
      title: "Air from a tank at 500 kPa", where: "Nozzles (part I), Example: mass flow in converging nozzle",
      given: { p_t: [500, "kPa"], gamma: [1.4, ""] }, find: "p_crit", answer: [264.14, "kPa"], sig: 5,
    },
    checks: { reread: REREAD_3 },
    source: { ...N_NOZZLE, eq: NN },
  },
  {
    id: "mass-flow-mach-number", name: "Mass flow of a gas from its Mach number", aka: ["mass flow through a nozzle"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "m_dot = (p_e/(R*T_e))*A_e*(M_e*sqrt(gamma*R*T_e))",
    statement: "This gives how many kilograms of gas leave a nozzle in each second. The first factor is the density of the gas, the second the area of the opening and the third the speed.",
    symbols: {
      m_dot: { q: "mass-flow-rate", meaning: "mass of gas that leaves the nozzle in each second", min: 0 },
      p_e: { q: "pressure", meaning: "pressure of the gas at the exit", min: 0, exclusiveMin: true, unit: "kPa" }, R: R_GAS,
      T_e: { q: "temperature", meaning: "temperature of the gas at the exit, on the absolute scale (kelvin). The calculator also takes °C", min: 0, exclusiveMin: true },
      A_e: { q: "area", meaning: "area of the exit", min: 0, exclusiveMin: true, unit: "cm^2" },
      M_e: { q: "mach-number", meaning: "Mach number of the flow at the exit", min: 0 }, gamma: GAMMA,
    },
    constants: [],
    assumptions: [PERFECT_GAS, STEADY, "The pressure, temperature and speed are the same all over the exit."],
    from: [
      { id: "mass-flow-rate", how: "The mass flow is the density times the area times the speed." },
      { id: "sound-speed-gas", how: "The speed is the Mach number times the speed of sound, √(γRT) with R for one kilogram of the gas." },
      { id: "ideal-gas-law", how: "For one kilogram of an ideal gas the density is p/(RT)." },
    ],
    example: {
      title: "Largest flow of air through a nozzle of 50 cm²", where: "Nozzles (part I), Example: mass flow in converging nozzle",
      given: { p_e: [264.14, "kPa"], R: [287, "J/kg/K"], T_e: [333.33, "K"], A_e: [50, "cm^2"], M_e: [1, ""], gamma: [1.4, ""] }, find: "m_dot", answer: [5.052, "kg/s"], sig: 4,
    },
    checks: { reread: REREAD_3 },
    source: { ...N_NOZZLE, eq: NN },
  },
  {
    id: "area-mach-relation", name: "Area and Mach number in a nozzle", aka: ["area-Mach number relation", "critical area ratio"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "A/A_star = (1/M)*((1 + ((gamma - 1)/2)*M^2)/((gamma + 1)/2))^((gamma + 1)/(2*(gamma - 1)))",
    statement: "A nozzle that first narrows and then widens can push a gas past the speed of sound. The Mach number at each place depends only on how much wider the nozzle is there than at its narrowest point, where the gas moves at the speed of sound.",
    symbols: {
      A: { q: "area", meaning: "area of the cross-section where the Mach number is M, at least A⋆", min: 0, exclusiveMin: true, unit: "cm^2" },
      A_star: { q: "area", meaning: "area where the flow reaches the speed of sound", min: 0, exclusiveMin: true, unit: "cm^2" },
      M: { q: "mach-number", meaning: "Mach number at the area A. Each area has two: one below 1 and one above 1", min: 0, exclusiveMin: true }, gamma: GAMMA,
    },
    constants: [],
    assumptions: [PERFECT_GAS, ISENTROPIC, STEADY],
    from: [
      { id: "continuity-equation-general", how: "The same mass passes through every cross-section in each second." },
      { id: "stagnation-temperature", how: "The temperature, and with it the speed of sound, follows from the Mach number." },
      { id: "isentropic-pressure-ratio", how: "So does the pressure, because the stagnation pressure is the same everywhere." },
    ],
    checks: { reread: REREAD_3 },
    source: { ...N_ISEN, eq: label("eq_ref_area_ratio") },
  },
  {
    id: "normal-shock-mach-number", name: "Mach number behind a normal shock", aka: [], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "M_2^2 = (M_1^2 + 2/(gamma - 1))/((2*gamma/(gamma - 1))*M_1^2 - 1)",
    statement: "A gas that flows faster than sound can slow down suddenly in a shock wave. Behind a shock that stands straight across the flow it always moves slower than sound, and the faster it came in, the lower the Mach number behind.",
    symbols: { M_2, M_1, gamma: GAMMA },
    constants: [],
    assumptions: [SHOCK_FLOW, SHOCK_THIN, PERFECT_GAS],
    from: [
      { id: "continuity-equation-general", how: "The same mass flows into the shock as out of it." },
      { id: "momentum-force-on-flow", how: "The difference in pressure across the shock equals the change in the momentum that the gas carries." },
      { id: "steady-flow-energy-equation", how: "Without heat or work, the stagnation enthalpy is the same on both sides." },
    ],
    derivation: "The source writes the three balances with Mach numbers, removes the pressures and temperatures, and solves the quadratic equation that is left.",
    checks: { reread: REREAD_3 },
    source: { ...N_SHOCK, eq: label("eq_normal_shock") },
  },
  {
    id: "normal-shock-pressure", name: "Pressure jump at a normal shock", aka: [], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "p_2/p_1 = (2*gamma*M_1^2 - gamma + 1)/(gamma + 1)",
    statement: "The pressure of a gas jumps up as it passes through a shock wave. The jump grows with the square of the Mach number.",
    symbols: {
      p_2: { q: "pressure", meaning: "pressure behind the shock", min: 0, exclusiveMin: true, unit: "kPa" }, p_1: { q: "pressure", meaning: "pressure in front of the shock", min: 0, exclusiveMin: true, unit: "kPa" }, gamma: GAMMA, M_1,
    },
    constants: [],
    assumptions: [SHOCK_FLOW, SHOCK_THIN, PERFECT_GAS],
    from: [
      { id: "momentum-force-on-flow", how: "The balance of momentum gives p₁(1 + γM₁²) = p₂(1 + γM₂²)." },
      { id: "normal-shock-mach-number", how: "The Mach number behind the shock is put in." },
    ],
    checks: { reread: REREAD_3 },
    source: { ...N_SHOCK, eq: label("eq_normal_pressure") },
  },
  {
    id: "normal-shock-density", name: "Density jump at a normal shock", aka: [], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "rho_2/rho_1 = ((gamma + 1)*M_1^2)/((gamma - 1)*M_1^2 + 2)",
    statement: "A shock wave squeezes the gas that passes through it. There is a limit: however strong the shock, the density of air can grow at most six times.",
    symbols: {
      rho_2: { q: "density", meaning: "density behind the shock", min: 0, exclusiveMin: true }, rho_1: { q: "density", meaning: "density in front of the shock", min: 0, exclusiveMin: true }, gamma: GAMMA, M_1,
    },
    constants: [],
    assumptions: [SHOCK_FLOW, SHOCK_THIN, PERFECT_GAS],
    from: [
      { id: "normal-shock-pressure", how: "The pressure ratio follows from the Mach number in front of the shock." },
      { id: "normal-shock-temperature", how: "The temperature ratio does too, and for an ideal gas the density ratio is the pressure ratio divided by the temperature ratio." },
    ],
    derivation: "The source gives the result without the steps. The entry on the density jump in a shock front of interstellar gas states the same jump with the pressure ratio in place of the Mach number.",
    checks: { reread: REREAD_3 },
    source: { ...N_SHOCK, eq: label("eq_normal_density") },
  },
  {
    id: "normal-shock-temperature", name: "Temperature jump at a normal shock", aka: [], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "T_2/T_1 = (1 + ((gamma - 1)/2)*M_1^2)/(1 + ((gamma - 1)/2)*M_2^2)",
    statement: "A shock wave heats the gas that passes through it, because the energy of its motion turns into heat. The faster the gas comes in, the hotter it gets.",
    symbols: {
      T_2: { q: "temperature", meaning: "temperature behind the shock, on the absolute scale (kelvin). The calculator also takes °C", min: 0, exclusiveMin: true },
      T_1: { q: "temperature", meaning: "temperature in front of the shock, on the absolute scale", min: 0, exclusiveMin: true }, gamma: GAMMA, M_1, M_2,
    },
    constants: [],
    assumptions: [SHOCK_FLOW, PERFECT_GAS],
    from: [{ id: "stagnation-temperature", how: "The stagnation temperature is the same on both sides of the shock, so T₁(1 + (γ − 1)M₁²/2) = T₂(1 + (γ − 1)M₂²/2)." }],
    checks: { reread: REREAD_3 },
    source: { ...N_SHOCK, eq: label("eq_normal_temperature") },
  },
  {
    id: "oblique-shock-deflection", name: "Deflection of a flow by an oblique shock", aka: ["theta-beta-Mach relation"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "tan(delta) = 2*(1/tan( theta ))*((M_1^2*sin( theta )^2 - 1)/(M_1^2*(gamma + cos(2*theta)) + 2))",
    statement: "A shock wave that stands at a slant turns the flow as well as slowing it. This gives the angle through which a supersonic flow turns, for example at the wedge-shaped nose of an aircraft.",
    symbols: {
      delta: { q: "angle", meaning: "angle through which the flow is turned", unit: "deg", min: 0, max: Math.PI / 2, exclusiveMax: true },
      theta: { q: "angle", meaning: "angle between the shock and the direction of the flow in front of it. For most deflections two angles are possible, a weak and a strong shock", unit: "deg", min: 0, exclusiveMin: true, max: Math.PI / 2 },
      M_1, gamma: GAMMA,
    },
    constants: [],
    assumptions: ["The part of the velocity across the shock is at least the speed of sound: M₁ sin θ is 1 or more.", "The part of the velocity along the shock does not change.", PERFECT_GAS],
    from: [
      { id: "normal-shock-density", how: "Across the slanting shock the flow behaves as at a normal shock with the Mach number M₁ sin θ, which gives the density ratio." },
      { id: "continuity-equation-general", how: "The mass that crosses the shock is the same on both sides, so the density ratio is also tan θ / tan(θ − δ)." },
    ],
    derivation: "The source writes 2 cot θ for 2/tan θ.",
    example: {
      title: "Air at Mach 3 and a shock at 45°", where: "Oblique shock waves, Example: oblique shock with given angle",
      given: { theta: [45, "deg"], M_1: [3.0, ""], gamma: [1.4, ""] }, find: "delta", answer: [25.62, "deg"], sig: 4,
    },
    checks: { reread: REREAD_3 },
    source: { ...N_OBLIQUE, eq: label("eq_oblique") },
  },
  {
    id: "prandtl-meyer-function", name: "Prandtl-Meyer function", aka: ["expansion fan", "Prandtl-Meyer expansion"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 3,
    formula: "nu = ((gamma + 1)/(gamma - 1))^(1/2)*atan((((gamma - 1)/(gamma + 1))*(M^2 - 1))^(1/2)) - atan((M^2 - 1)^(1/2))",
    statement: "A flow faster than sound speeds up when it goes round a corner that opens away from it. This gives the angle through which a flow at the speed of sound must turn to reach a given Mach number.",
    symbols: {
      nu: { q: "angle", meaning: "Prandtl-Meyer angle: the angle through which the flow has turned since it had Mach number 1", unit: "deg", min: 0 },
      gamma: GAMMA, M: { q: "mach-number", meaning: "Mach number of the flow, at least 1", min: 1 },
    },
    constants: [],
    assumptions: [PERFECT_GAS, "The flow turns without losses (isentropic), as it does at a corner that opens away from it."],
    from: [
      { id: "shock-wave-angle", how: "Each small part of the turn happens at a weak wave whose angle to the flow has the sine 1/M." },
      { id: "stagnation-temperature", how: "The stagnation temperature stays the same, which links the change in speed to the change in Mach number." },
    ],
    derivation: "The source finds the small turn dν for a small change in the Mach number and integrates it, starting from ν = 0 at M = 1. For a flow that already moves faster than sound, the turning angle is the difference between two values of this function.",
    example: {
      title: "Air at Mach 1 turned through 28°", where: "Prandtl–Meyer flows, Example: turn from sonic flow",
      given: { nu: [28, "deg"], gamma: [1.4, ""] }, find: "M", answer: [2.059, ""], sig: 4,
    },
    checks: { reread: REREAD_3 },
    source: { ...N_PM, eq: label("eq_prandtl_meyer") },
  },
  // ---- atmosphere and ocean ----
  {
    id: "coriolis-parameter", name: "Coriolis parameter", aka: ["Coriolis frequency", "planetary vorticity"], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "f = 2*Omega*sin( phi )",
    statement: "Winds and currents are turned aside because the Earth spins. The Coriolis parameter says how strongly: nothing at the equator, most at the poles, and in the opposite sense south of the equator.",
    symbols: { f: { q: "coriolis-parameter", meaning: "Coriolis parameter, negative in the southern hemisphere" }, Omega: { q: "angular-velocity", meaning: "angular velocity of the Earth", min: 0, exclusiveMin: true }, phi: LATITUDE },
    constants: [],
    assumptions: ["The motion is nearly level, and only the sideways part of the Coriolis force counts."],
    from: [{ id: "coriolis-force", how: "Only the part of the Earth's rotation about the local vertical, Ω sin φ, turns a level motion. The Coriolis force on each kilogram is then f times the speed." }],
    example: {
      title: "A model of the sea at 45° north", where: "Documentation, Model setup, Coriolis",
      given: { Omega: [7.292115e-5, "rad/s"], phi: [45, "deg"] }, find: "f", answer: [0.000103126, "1/s"], sig: 6,
    },
    checks: { reread: REREAD_3 },
    source: { ...OCEANANIGANS, section: "Documentation, Model setup, Coriolis", eq: "not numbered (in the text)" },
  },
  {
    id: "beta-parameter", name: "Change of the Coriolis parameter with latitude", aka: ["beta plane", "beta effect"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "beta = 2*Omega*cos( phi )/R",
    statement: "The turning effect of the Earth's spin grows on the way from the equator to a pole. This is how much it grows for each metre northwards.",
    symbols: {
      beta: { q: "beta-parameter", meaning: "increase of the Coriolis parameter for each metre you go north", min: 0 },
      Omega: { q: "angular-velocity", meaning: "angular velocity of the Earth", min: 0, exclusiveMin: true },
      phi: { ...LATITUDE, noSolve: "The same latitude north and south of the equator gives the same value." }, R: { q: "length", meaning: "radius of the Earth", min: 0, exclusiveMin: true, unit: "km" },
    },
    constants: [],
    assumptions: ["The Earth is taken as a ball."],
    from: [{ id: "coriolis-parameter", how: "It is the slope of f = 2Ω sin φ against the distance north, Rφ." }],
    example: {
      title: "A strip of sea at 10° south", where: "Documentation, Model setup, Coriolis, beta-plane",
      given: { Omega: [7.292115e-5, "rad/s"], phi: [-10, "deg"], R: [6371, "km"] }, find: "beta", answer: [2.25438e-11, "1/m/s"], sig: 6,
    },
    checks: { reread: REREAD_3 },
    source: { ...OCEANANIGANS, section: "Documentation, Model setup, Coriolis", eq: "not numbered (in the text)" },
  },
  {
    id: "rossby-number", name: "Rossby number", aka: [], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "Ro = U/(f*L)",
    statement: "The Rossby number tells whether the spin of the Earth matters for a flow. It is small for ocean currents and weather systems, which the spin steers, and huge for the water in a bath, which it does not.",
    symbols: {
      Ro: { q: "rossby-number", meaning: "Rossby number", min: 0 }, U: { q: "velocity", meaning: "typical speed of the flow", min: 0 },
      f: { q: "coriolis-parameter", meaning: "Coriolis parameter, taken as positive", min: 0, exclusiveMin: true }, L: { q: "length", meaning: "typical horizontal size of the flow", min: 0, exclusiveMin: true, unit: "km" },
    },
    constants: [], assumptions: [], from: [{ id: "coriolis-parameter", how: "The number compares the acceleration of the fluid along its path, about U²/L, with the Coriolis term, about fU." }],
    checks: { reread: REREAD_3 },
    source: { ...H_SCALES, eq: NN },
  },
  {
    id: "geostrophic-speed", name: "Geostrophic current", aka: ["geostrophic balance", "geostrophic flow"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "u = (g/f)*((eta_C - eta_E)/Delta_x)",
    statement: "Large currents do not run downhill from a hump in the sea to the hollows. The spin of the Earth turns them until they flow round the hump, along lines of equal height. The steeper the slope of the surface, the faster the current.",
    symbols: {
      u: { q: "velocity", meaning: "size of the current, which flows at right angles to the slope of the sea surface. In the northern hemisphere the higher water lies on its right, so it runs clockwise round a hump" }, g: G,
      f: { q: "coriolis-parameter", meaning: "Coriolis parameter" },
      eta_C: { q: "height", meaning: "height of the sea surface at the first place, the centre of the hump", unit: "cm" }, eta_E: { q: "height", meaning: "height of the sea surface at the second place, the edge of the hump", unit: "cm" },
      Delta_x: { q: "distance", meaning: "horizontal distance between the two places", min: 0, exclusiveMin: true, unit: "km" },
    },
    constants: [],
    assumptions: ["The current is steady, and friction can be left out.", "The Rossby number is small: the current is wide and slow.", "The water near the surface has the same density everywhere."],
    from: [
      { id: "coriolis-parameter", how: "The Coriolis force on each kilogram, fu, balances the push of the pressure, (1/ρ) dP/dx." },
      { id: "pressure-at-depth", how: "The difference in pressure comes from the difference in the height of the surface, ρgΔη." },
    ],
    example: {
      title: "An ocean eddy 16 cm high", where: "Geostrophic balance and coastal flow, first example",
      given: { g: [9.8, "m/s^2"], f: [1e-4, "1/s"], eta_C: [16, "cm"], eta_E: [0, "cm"], Delta_x: [100, "km"] }, find: "u", answer: [0.16, "m/s"], sig: 2,
      note: "The source gives the hump as 16 cm over 100 km. It takes g = 9.8 m/s² in its chapter on waves.",
    },
    derivation: "The source gives the size of the current only.",
    checks: { reread: REREAD_3 },
    source: { ...KLYMAK, section: "Geostrophic balance and coastal flow", eq: NN },
  },
  {
    id: "ekman-transport", name: "Ekman transport", aka: ["wind-driven transport", "Ekman balance"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "(1/rho)*tau_y = f*u*D",
    statement: "A steady wind over the sea pushes the top layer of water, but the water does not follow the wind. In the northern hemisphere it moves, on average, at right angles to the wind and to its right.",
    symbols: {
      rho: RHO_WATER, tau_y: { q: "stress", meaning: "stress of the wind on the sea surface, towards the north" }, f: { q: "coriolis-parameter", meaning: "Coriolis parameter" },
      u: { q: "velocity", meaning: "average speed of the water in the layer, towards the east" }, D: { q: "length", meaning: "depth of the layer that the wind moves", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The current is steady, and the pressure gradient is left out: only friction and the Coriolis force balance.", "At the bottom of the layer the stress is zero."],
    from: [{ id: "coriolis-parameter", how: "At each depth the Coriolis force on the water balances the change in the stress with depth. The source adds this up from the bottom of the layer to the surface." }],
    derivation: "The product uD is the Ekman transport, the volume that moves past each metre of a line in each second. For a wind stress towards the east the water moves south: τ_x/ρ = −fvD.",
    checks: { reread: REREAD_3 },
    source: { ...KLYMAK, section: "Coriolis force and Ekmann Balance, Ekman balance", eq: NN },
  },
  {
    id: "potential-vorticity-conservation", name: "Conservation of potential vorticity", aka: ["shallow-water potential vorticity"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "(zeta_0 + f_0)/H_0 = (zeta_F + f_F)/H_F",
    statement: "A column of water that is stretched spins up, as a skater does who pulls in their arms. The spin of the column itself and the spin it has because the Earth turns count together, and their sum grows in step with the height of the column.",
    symbols: {
      zeta_0: { q: "vorticity", meaning: "vorticity of the water relative to the Earth, at the start" }, f_0: { q: "coriolis-parameter", meaning: "Coriolis parameter at the start" }, H_0: { q: "length", meaning: "height of the water column at the start", min: 0, exclusiveMin: true },
      zeta_F: { q: "vorticity", meaning: "vorticity of the water relative to the Earth, at the end" }, f_F: { q: "coriolis-parameter", meaning: "Coriolis parameter at the end" }, H_F: { q: "length", meaning: "height of the water column at the end", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The water has the same density from top to bottom, and the whole column moves together.", "Nothing twists the column: there is no friction at the bottom and no stress of the wind."],
    from: [
      { id: "vorticity", how: "The source takes the curl of the equations of motion, which removes the pressure and leaves an equation for the vorticity." },
      { id: "coriolis-parameter", how: "The Coriolis parameter is the part of the spin that comes from the rotation of the Earth." },
      { id: "incompressible-flow-condition", how: "Where the water flows together, the column must grow taller." },
    ],
    derivation: "The source leaves its derivation unfinished. It states the general law, in which a stress of the wind or at the bottom changes (ζ + f)/H, and uses this form when there is no stress.",
    checks: { reread: REREAD_3 },
    source: { ...KLYMAK, section: "Sverdrup balance and basin-scale circulation, Conservation of potential vorticity", eq: NN },
  },
  {
    id: "buoyancy-frequency", name: "Buoyancy frequency", aka: ["Brunt-Väisälä frequency", "stratification frequency"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 2,
    formula: "N^2 = -(g/rho_0)*pderiv(rho, z)",
    calc: { formula: "N^2 = (g/rho_0)*(rho_1 - rho_2)/Delta_z", note: "The calculator takes a density that falls evenly from ρ₁ to ρ₂ over the height Δz." },
    statement: "Push a parcel of sea water down into denser water and it bobs back up, overshoots and comes down again. This is how fast it bobs. The more quickly the density falls with height, the faster the bobbing.",
    symbols: {
      N: { q: "buoyancy-frequency", meaning: "buoyancy frequency, as an angular frequency", min: 0 }, g: G, rho_0: { q: "density", meaning: "average density of the fluid", min: 0, exclusiveMin: true },
      rho: { q: "density", meaning: "density of the fluid at the height z" }, z: { q: "height", meaning: "height, measured upwards" },
      rho_1: { q: "density", meaning: "density at the lower point", min: 0, exclusiveMin: true }, rho_2: { q: "density", meaning: "density at the upper point, less than at the lower one", min: 0, exclusiveMin: true },
      Delta_z: { q: "distance", meaning: "height of the upper point above the lower one", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The fluid gets lighter upwards. If it gets heavier, there is no bobbing: the fluid turns over.", "The fluid is a liquid, such as sea water, which pressure hardly squeezes. For air, the potential temperature is used in place of the density.", "The density changes little, and the parcel keeps its own density as it moves."],
    from: [
      { id: "buoyant-force", how: "A parcel that is moved to another height is lighter or heavier than the fluid round it, and this gives a force back towards its own level." },
      { id: "newton-second-law-constant-mass", how: "The source puts the force into F = ma and finds a motion like cos(Nt)." },
    ],
    derivation: "The source defines N in its section on scales and derives it at the start of its section 'Internal waves'.",
    checks: { reread: REREAD_3 },
    source: { ...H_SCALES, eq: NN },
  },
  {
    id: "richardson-number", name: "Richardson number", aka: ["gradient Richardson number"], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "Ri = N^2/S^2",
    statement: "Layers of different density tend to stay apart, but if they slide over each other fast enough they roll up and mix. The Richardson number says which of the two wins. In the source, the fluid mixes when the number falls below about 0.25.",
    symbols: { Ri: { q: "richardson-number", meaning: "Richardson number", min: 0 }, N: { q: "buoyancy-frequency", meaning: "buoyancy frequency of the fluid", min: 0 }, S: { q: "velocity-shear", meaning: "change of the horizontal speed for each metre of height", min: 0, exclusiveMin: true } },
    constants: [], assumptions: ["The fluid gets lighter upwards."], from: [{ id: "buoyancy-frequency", how: "The square of the buoyancy frequency measures how firmly the layers resist mixing." }],
    derivation: "This is a definition. The source prints the shear as the second derivative of the speed, (u_zz)². The units only fit with the first derivative, which the second source has. The source itself writes (u_z)² in its section 'Baroclinic flow in a channel'.",
    checks: { reread: REREAD_3 },
    source: { ...H_SCALES, eq: NN },
  },
  {
    id: "internal-wave-dispersion", name: "Waves inside a layered fluid", aka: ["internal gravity waves", "inertia-gravity waves"], kind: "derived", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 3,
    formula: "omega^2 = f^2*sin( theta )^2 + N^2*cos( theta )^2",
    statement: "Waves also travel deep inside the sea and the air, where the density falls steadily with height. Their frequency depends only on their direction, not on their length. It always lies between the Coriolis parameter and the buoyancy frequency.",
    symbols: {
      omega: { q: "angular-velocity", meaning: "angular frequency of the wave", min: 0 }, f: { q: "coriolis-parameter", meaning: "Coriolis parameter, negative south of the equator. Only its square counts" }, N: { q: "buoyancy-frequency", meaning: "buoyancy frequency of the fluid", min: 0 },
      theta: { q: "angle", meaning: "angle between the direction in which the crests move and the horizontal", unit: "deg", min: 0, max: Math.PI / 2 },
    },
    constants: [],
    assumptions: ["The density falls evenly with height.", "The waves are small, and friction is left out.", "The density changes little compared with the density itself."],
    from: [
      { id: "buoyancy-frequency", how: "The steady change of density with height enters through N." },
      { id: "coriolis-parameter", how: "The rotation of the Earth enters through f." },
    ],
    derivation: "The source puts a wave into the equations of motion for a fluid that rotates and whose density changes with height, and solves the five linear equations that result.",
    checks: { reread: REREAD_3 },
    source: { ...HETLAND, section: "Internal waves", eq: NN },
  },
  {
    id: "potential-temperature", name: "Potential temperature", aka: [], kind: "definition", form: "calculable",
    subject: "mechanics", topic: "fluid-dynamics", level: 1,
    formula: "theta = T*(p_c/p)^(R/c_p)",
    statement: "Air cools as it rises, only because the pressure on it falls. The potential temperature is the temperature that the air would have if it were brought down to a standard pressure. It lets you compare air from different heights fairly.",
    symbols: {
      theta: { q: "temperature", meaning: "potential temperature", min: 0 }, T: { q: "temperature", meaning: "temperature of the air at the pressure p, on the absolute scale (kelvin). The calculator also takes °C", min: 0, exclusiveMin: true },
      p_c: { q: "pressure", meaning: "standard pressure with which the air is compared", min: 0, exclusiveMin: true, unit: "hPa" }, p: { q: "pressure", meaning: "pressure of the air", min: 0, exclusiveMin: true, unit: "hPa" },
      R: R_GAS, c_p: { q: "specific-heat", meaning: "specific heat of the air at constant pressure", min: 0, exclusiveMin: true },
    },
    constants: [],
    assumptions: ["The air is an ideal gas with a constant specific heat.", "No heat enters or leaves the air on the way, and no water condenses."],
    from: [{ id: "adiabatic-temperature-pressure", how: "This is the temperature after a change of pressure from p to p_c without heat flow. The exponent (γ − 1)/γ is R/c_p for one kilogram of the gas." }],
    derivation: "This is a definition. The source writes κ for R/c_p.",
    checks: { reread: REREAD_3 },
    source: { ...MITGCM, section: "Overview, Hydrostatic Primitive Equations for the Atmosphere in Pressure Coordinates", eq: label("potential-temp") },
  },
];
