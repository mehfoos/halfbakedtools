// Quantities for random-motion.ts.
import type { Quantity } from "./types.ts";

const THERMAL = { ref: "seago-thermal", where: "Section \"Stirling Approximation\", table of ln(N!)" };

export const QUANTITIES_RANDOM_MOTION: Quantity[] = [
  {
    id: "binomial-coefficient", name: "Number of ways to choose", symbol: "W", si: "", units: [""],
    plain: "The number of different ways to choose n things out of N things, when the order does not matter. It is N! divided by n! and by (N − n)!, where N! is 1 × 2 × 3 and so on up to N.",
    aka: ["binomial coefficient", "number of combinations"], otherSymbols: [], refValues: [],
  },
  {
    id: "factorial", name: "Factorial", symbol: "N_fact", si: "", units: [""],
    plain: "The product of all the whole numbers from 1 up to a number: 4! is 1 × 2 × 3 × 4 = 24. The factorial of 0 is 1.",
    aka: [], otherSymbols: ["N! in print"], refValues: [],
  },
  {
    id: "log-factorial", name: "Logarithm of a factorial", symbol: "L_N", si: "", units: [""],
    plain: "The natural logarithm of the product 1 × 2 × 3 and so on up to N. Factorials of large numbers are too large to write down, but their logarithms are not.",
    aka: [], otherSymbols: ["ln(N!) in print"],
    refValues: [
      { label: "N = 10", value: 15.1, unit: "", ...THERMAL },
      { label: "N = 100", value: 364.7, unit: "", ...THERMAL },
      { label: "N = 1000", value: 5912.1, unit: "", ...THERMAL },
    ],
  },
  {
    id: "measured-value", name: "Value of a random quantity", symbol: "x", si: "", units: [""],
    plain: "The value of anything that varies at random, as a plain number in a unit that you choose. All the values in one formula must be in the same unit.",
    aka: ["stochastic variable", "random variable"], otherSymbols: [], refValues: [],
  },
  {
    id: "probability-density", name: "Probability density", symbol: "p", si: "", units: [""],
    plain: "How likely values close to a given one are. Multiplied by the width of a small range of values, it gives the chance to find a value in that range. Its unit is one over the unit that you choose for the values.",
    aka: ["probability distribution function"], otherSymbols: ["f(x)"], refValues: [],
  },
  {
    id: "probability-per-length", name: "Probability per length", symbol: "w", si: "1/m", units: ["1/m", "1/cm", "1/um"],
    plain: "How likely it is to find a particle near a point on a line. Multiplied by the length of a short stretch, it gives the chance to find the particle on that stretch.",
    aka: ["probability distribution function in one dimension"], otherSymbols: [], refValues: [],
  },
  {
    id: "transition-rate", name: "Transition rate", symbol: "nu_ij", si: "1/s", units: ["1/s"],
    plain: "The chance per second that a system in one state jumps to a certain other state.",
    aka: ["transition probability per time"], otherSymbols: ["W(i→j)"], refValues: [],
  },
  {
    id: "friction-rate", name: "Friction rate", symbol: "xi", si: "1/s", units: ["1/s"],
    plain: "How fast friction slows a particle down: the friction constant divided by the mass. After a time of one over this rate, the average velocity has dropped to 37 per cent.",
    aka: ["friction constant, in the source"], otherSymbols: ["γ, for a particle whose mass counts as 1"], refValues: [],
  },
  {
    id: "force-noise-strength", name: "Strength of a random force", symbol: "Gamma", si: "N^2*s", units: ["N^2*s"],
    plain: "How strong the random pushes of the surrounding molecules on a particle are. The pushes at two different moments have nothing to do with each other, and this number is the average of their product, added up over the time between them.",
    aka: ["magnitude of the noise fluctuations"], otherSymbols: [], refValues: [],
  },
  {
    id: "grand-potential", name: "Grand potential", symbol: "Phi", si: "J", units: ["J", "eV"],
    plain: "A kind of free energy for a system that exchanges both heat and particles with its surroundings: the average energy, minus the temperature times the entropy, minus the chemical potential times the average number of particles.",
    aka: ["Landau potential"], otherSymbols: ["Ω"], refValues: [],
  },
  {
    id: "total-spin", name: "Sum of spin values", symbol: "M", si: "", units: [""],
    plain: "The sum of the values of all the spins in a model of a magnet, where each spin counts +1 when it points up and −1 when it points down.",
    aka: ["magnetisation, in models of magnets"], otherSymbols: [], refValues: [],
  },
  {
    id: "spin-susceptibility", name: "Susceptibility of a spin model", symbol: "chi", si: "1/J", units: ["1/J", "1/eV"],
    plain: "How much the sum of all the spins grows when an outside field becomes a little stronger. The field is given as the energy of one spin in it, so the unit is one over an energy.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "second-virial-coefficient", name: "Second virial coefficient", symbol: "B_2", si: "m^3", units: ["m^3", "nm^3"],
    plain: "How strongly pairs of molecules change the pressure of a gas, as a volume for one molecule. It is positive when the molecules mostly repel each other and negative when they mostly attract each other.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "third-virial-coefficient", name: "Third virial coefficient", symbol: "B_3", si: "m^6", units: ["m^6", "nm^6"],
    plain: "The next correction to the pressure of a gas after the second virial coefficient. It is multiplied by the cube of the number density.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "van-der-waals-a-molecule", name: "Van der Waals attraction per molecule", symbol: "a", si: "J*m^3", units: ["J*m^3", "eV*nm^3"],
    plain: "How strongly the molecules of a gas attract each other, in the van der Waals equation written for single molecules instead of moles.",
    aka: [], otherSymbols: ["a₀"], refValues: [],
  },
  {
    id: "critical-ratio", name: "Reduced value", symbol: "T_r", si: "", units: [""],
    plain: "A pressure, a volume or a temperature of a gas divided by its value at the critical point, where liquid and gas become the same.",
    aka: ["reduced pressure", "reduced volume", "reduced temperature"], otherSymbols: [], refValues: [],
  },
  {
    id: "correlation-length-steps", name: "Correlation length in lattice steps", symbol: "xi", si: "", units: [""],
    plain: "How far the influence of one spin on the others reaches, counted in steps from one spin to the next.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "order-parameter", name: "Order parameter", symbol: "m", si: "", units: [""],
    plain: "A number that is zero in the disordered state and not zero in the ordered one. For a magnet it is the magnetisation, here without a unit.",
    aka: [], otherSymbols: ["η"], refValues: [],
  },
  {
    id: "landau-slope", name: "Landau temperature coefficient", symbol: "alpha", si: "J/K", units: ["J/K", "eV/K"],
    plain: "How fast the first coefficient of the Landau free energy grows with temperature.",
    aka: [], otherSymbols: [], refValues: [],
  },
  {
    id: "landau-quartic", name: "Landau fourth-power coefficient", symbol: "b", si: "J", units: ["J", "eV"],
    plain: "The number in front of the fourth power of the order parameter in the Landau free energy. It must be positive, or the system would not be stable.",
    aka: [], otherSymbols: [], refValues: [],
  },
];
