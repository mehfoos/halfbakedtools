// Quantities first used by the fluid dynamics records.
import type { Quantity } from "./types.ts";

export const QUANTITIES_FLUID_DYNAMICS: Quantity[] = [
  {
    id: "circulation", name: "Circulation", symbol: "Gamma", si: "m^2/s", units: ["m^2/s"],
    plain: "How much a fluid flows round a closed curve: the part of the velocity that points along the curve, added up once round it.",
    aka: [], otherSymbols: [], refValues: [
      { label: "One quantum of circulation in a superfluid, h/m", value: 9.97e-08, unit: "m^2/s", ref: "berceanu-thesis", where: "Ultracold atomic gases, after equation \"feynman\" (printed as 0.997 × 10⁻³ cm²/s)" },
    ],
  },
  {
    id: "vorticity", name: "Vorticity", symbol: "omega", si: "1/s", units: ["1/s"],
    plain: "How strongly the fluid at a point spins. It is twice the angular velocity of a small parcel of the fluid about its own centre.",
    aka: ["relative vorticity"], otherSymbols: ["ζ (zeta) in oceanography and meteorology"], refValues: [],
  },
  {
    id: "stream-function", name: "Stream function", symbol: "psi", si: "m^2/s", units: ["m^2/s"],
    plain: "A quantity whose lines of equal value are the streamlines of a flow in two dimensions. Its slope across the streamlines gives the speed.",
    aka: ["streamfunction"], otherSymbols: ["Ψ"], refValues: [],
  },
  {
    id: "velocity-potential", name: "Velocity potential", symbol: "phi", si: "m^2/s", units: ["m^2/s"],
    plain: "A quantity whose slope in any direction gives the velocity of the fluid in that direction. It exists only where the fluid does not spin.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "force-per-length", name: "Force per unit length", symbol: "F", si: "N/m", units: ["N/m", "kN/m"],
    plain: "The force on each metre of the length of an object, for example on each metre of the span of a long wing.",
    aka: ["lift per unit span"], otherSymbols: ["L for lift"], refValues: [],
  },
  {
    id: "pressure-coefficient", name: "Pressure coefficient", symbol: "C_p", si: "", units: [""],
    plain: "A pure number that compares the pressure at a point with the pressure far away. At low speed it is 1 where the flow is brought to rest, and it is negative where the pressure is lower than far away.",
    aka: ["coefficient of pressure"], otherSymbols: [], refValues: [],
  },
  {
    id: "wall-units-number", name: "Speed or distance in wall units", symbol: "u_w", si: "", units: [""],
    plain: "A speed or a distance near a wall, written as a pure number. The speed is divided by the friction velocity, and the distance by the viscosity over the friction velocity.",
    aka: ["wall unit"], otherSymbols: ["u⁺ for the speed", "y⁺ for the distance"], refValues: [],
  },
  {
    id: "log-law-constant", name: "Constant in the logarithmic law of the wall", symbol: "kappa", si: "", units: [""],
    plain: "One of the two pure numbers in the formula for the speed of a turbulent flow near a wall.",
    aka: ["von Kármán constant (κ)"], otherSymbols: ["B or C for the second constant"],
    refValues: [
      { label: "Von Kármán constant κ, as used in the Fire Dynamics Simulator", value: 0.41, unit: "", ref: "nist-fds", where: "Momentum Transport and Pressure, section \"Smooth Walls\"" },
      { label: "Second constant B, for a smooth wall, as used in the Fire Dynamics Simulator", value: 5.2, unit: "", ref: "nist-fds", where: "Momentum Transport and Pressure, section \"Smooth Walls\"" },
    ],
  },
  {
    id: "turbulent-dissipation-rate", name: "Dissipation rate of turbulence", symbol: "epsilon", si: "m^2/s^3", units: ["m^2/s^3", "W/kg"],
    plain: "How much kinetic energy each kilogram of a turbulent fluid loses to heat in each second, because of viscosity.",
    aka: ["rate of viscous dissipation"], otherSymbols: ["ε"], refValues: [],
  },
  {
    id: "weber-number", name: "Weber number", symbol: "We", si: "", units: [""],
    plain: "A pure number that compares the push of a moving fluid with the pull of its surface tension.",
    aka: [], otherSymbols: ["N_We"], refValues: [],
  },
  {
    id: "capillary-number", name: "Capillary number", symbol: "Ca", si: "", units: [""],
    plain: "A pure number that compares the viscous stress in a fluid with the pull of its surface tension.",
    aka: [], otherSymbols: ["N_Ca"], refValues: [],
  },
  {
    id: "bond-number", name: "Bond number", symbol: "Bo", si: "", units: [""],
    plain: "A pure number that compares the weight of a fluid with the pull of its surface tension.",
    aka: ["Eötvös number"], otherSymbols: ["N_Bo"], refValues: [],
  },
  {
    id: "rossby-number", name: "Rossby number", symbol: "Ro", si: "", units: [""],
    plain: "A pure number that tells whether the rotation of the Earth matters for a flow. It is small for wide, slow currents and winds, which the rotation steers.",
    aka: [], otherSymbols: ["R₀"], refValues: [],
  },
  {
    id: "richardson-number", name: "Richardson number", symbol: "Ri", si: "", units: [""],
    plain: "A pure number that tells whether layers of different density stay apart (large) or mix because they slide over each other (small).",
    aka: ["gradient Richardson number"], otherSymbols: [], refValues: [],
  },
  {
    id: "velocity-shear", name: "Velocity shear", symbol: "S", si: "1/s", units: ["1/s"],
    plain: "How fast the speed of a flow changes from one height to the next: the change in speed for each metre.",
    aka: ["vertical shear"], otherSymbols: ["∂u/∂z"], refValues: [],
  },
  {
    id: "coriolis-parameter", name: "Coriolis parameter", symbol: "f", si: "1/s", units: ["1/s"],
    plain: "How strongly the rotation of the Earth deflects something that moves over its surface. It is zero at the equator, largest at the North Pole and negative south of the equator.",
    aka: ["planetary vorticity"], otherSymbols: [], refValues: [],
  },
  {
    id: "beta-parameter", name: "Change of the Coriolis parameter with distance north", symbol: "beta", si: "1/m/s", units: ["1/m/s"],
    plain: "How much the Coriolis parameter grows for each metre you go north.",
    aka: ["beta parameter", "Rossby parameter"], otherSymbols: [], refValues: [],
  },
  {
    id: "buoyancy-frequency", name: "Buoyancy frequency", symbol: "N", si: "rad/s", units: ["rad/s"],
    plain: "The angular frequency at which a parcel of fluid bobs up and down when it is pushed away from its own level in a fluid that gets lighter upwards.",
    aka: ["stratification frequency", "Brunt-Väisälä frequency"], otherSymbols: [], refValues: [],
  },
  {
    id: "wave-energy-per-area", name: "Wave energy per unit area", symbol: "E", si: "J/m^2", units: ["J/m^2", "kJ/m^2"],
    plain: "The average energy of the waves on each square metre of a water surface.",
    aka: ["wave energy density"], otherSymbols: ["Ē"], refValues: [],
  },
  {
    id: "power-per-length", name: "Power per unit length", symbol: "F", si: "W/m", units: ["W/m", "kW/m"],
    plain: "The power that waves carry past each metre of a line drawn along their crests.",
    aka: ["wave energy flux"], otherSymbols: [], refValues: [],
  },
  {
    id: "specific-gas-constant", name: "Specific gas constant", symbol: "R", si: "J/kg/K", units: ["J/kg/K", "kJ/kg/K"],
    plain: "The gas constant for one kilogram of a particular gas: the universal gas constant divided by the molar mass of the gas.",
    aka: ["gas constant of a gas"], otherSymbols: [],
    refValues: [
      { label: "Air, in a worked example", value: 287, unit: "J/kg/K", ref: "niemeyer-gas", where: "Nozzles (part I), \"Example: mass flow in converging nozzle\"" },
    ],
  },
];
