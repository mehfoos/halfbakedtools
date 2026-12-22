// Electric potential. Typed from the source in the formula language of ../expr.ts.
import type { Entry } from "./types.ts";
import { REREAD_2 } from "./readings.ts";

const UP2 = "https://openstax.org/books/university-physics-volume-2/pages/";
const S71 = { ref: "openstax-up2", section: "7.1 Electric Potential Energy", url: UP2 + "7-1-electric-potential-energy" };
const S72 = { ref: "openstax-up2", section: "7.2 Electric Potential and Potential Difference", url: UP2 + "7-2-electric-potential-and-potential-difference" };
const S73 = { ref: "openstax-up2", section: "7.3 Calculations of Electric Potential", url: UP2 + "7-3-calculations-of-electric-potential" };
const S74 = { ref: "openstax-up2", section: "7.4 Determining Field from Potential", url: UP2 + "7-4-determining-field-from-potential" };

const K_E = "The source writes k_e for 1/(4πε₀) and takes it as 8.99 × 10⁹ N·m²/C².";
const POINTS = "The charges are point charges: each is so small that its size does not matter.";
const ZERO_FAR = "The potential is taken to be zero infinitely far away from the charges.";
const EPS = { epsilon_0: 8.85e-12 };

export const ELECTRIC_POTENTIAL: Entry[] = [
  {
    id: "electric-potential-energy", name: "Electric potential energy of two charges", aka: [], kind: "derived", form: "calculable",
    subject: "electromagnetism", topic: "electric-potential", level: 2,
    formula: "U = 1/(4*pi*epsilon_0)*(q*Q/r)",
    statement: "This is the energy stored in a pair of charges because of the force between them. It is positive for charges of the same sign, which push each other apart, and negative for charges of opposite sign.",
    symbols: {
      U: { q: "energy", meaning: "electric potential energy of the two charges together" },
      q: { q: "charge", meaning: "charge that stays fixed, positive or negative" },
      Q: { q: "charge", meaning: "charge that is moved, positive or negative" },
      r: { q: "distance", meaning: "distance between the two charges", min: 0, exclusiveMin: true },
    },
    constants: ["epsilon_0"],
    assumptions: [
      POINTS,
      "The potential energy is taken to be zero when the charges are infinitely far apart. Only differences in potential energy matter, so this zero is a convenient choice.",
    ],
    from: [
      { id: "coulombs-law", how: "The force between the two charges is qQ/(4πε₀r²), along the line that joins them." },
      { id: "potential-energy-difference", how: "The change in potential energy is minus the work done by the electric force. That work does not depend on the path." },
      { id: "work", how: "The work is the integral of the force over the distance moved, which gives (qQ/4πε₀)(1/r − 1/r_ref) for the change in potential energy. The second term vanishes when the reference point is infinitely far away." },
    ],
    derivation: K_E,
    example: {
      title: "Potential energy of charges of 3.0 nC and 5.0 nC, 15 cm apart", where: "Section 7.1, Check Your Understanding after the worked example \"Potential Energy of a Charged Particle\"",
      given: { q: [5.0, "nC"], Q: [3.0, "nC"], r: [15, "cm"] }, find: "U", answer: [9.0e-7, "J"], sig: 2,
    },
    source: { ...S71, eq: "7.2" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "electric-potential-energy-several-charges", name: "Electric potential energy of several charges", aka: ["work done to assemble a system of charges"], kind: "derived", form: "calculable",
    subject: "electromagnetism", topic: "electric-potential", level: 2,
    formula: "W_123 = 1/(4*pi*epsilon_0)*(q_1*q_2/r_12 + q_1*q_3/r_13 + q_2*q_3/r_23)",
    statement: "The work needed to bring a group of charges together from far apart is the sum of the potential energies of all the pairs. Each pair counts once.",
    symbols: {
      W_123: { q: "energy", meaning: "work an outside agent does to assemble the three charges, which is their total electric potential energy" },
      q_1: { q: "charge", meaning: "first charge" },
      q_2: { q: "charge", meaning: "second charge" },
      q_3: { q: "charge", meaning: "third charge" },
      r_12: { q: "distance", meaning: "distance between the first and the second charge", min: 0, exclusiveMin: true },
      r_13: { q: "distance", meaning: "distance between the first and the third charge", min: 0, exclusiveMin: true },
      r_23: { q: "distance", meaning: "distance between the second and the third charge", min: 0, exclusiveMin: true },
    },
    constants: ["epsilon_0"],
    assumptions: [
      POINTS,
      "The charges start infinitely far apart, where their potential energy is zero.",
      "The formula is written here for three charges. For more, add a term of the same form for every other pair. The order in which the charges are brought in does not matter.",
    ],
    from: [
      { id: "electric-potential-energy", how: "Bring in the charges one at a time. Each new charge adds one term of this form for every charge already in place." },
      { id: "electric-force-superposition", how: "The forces of several charges add up, so the work done against them adds up too." },
    ],
    derivation: "The source writes the sum over all charges i and j with a factor ½, because that sum counts every pair twice. " + K_E,
    source: { ...S71, eq: "7.3, for three charges" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "electric-potential", name: "Electric potential", aka: ["potential"], kind: "definition", form: "calculable",
    subject: "electromagnetism", topic: "electric-potential", level: 1,
    formula: "V = U/q",
    statement: "Electric potential is the potential energy that each coulomb of charge has at a point. It belongs to the point, and does not depend on the charge used to measure it.",
    symbols: {
      V: { q: "electric-potential", meaning: "electric potential at the point" },
      U: { q: "energy", meaning: "electric potential energy of the charge q at the point" },
      q: { q: "charge", meaning: "charge placed at the point, positive or negative" },
    },
    constants: [],
    assumptions: ["The potential energy and the potential are zero at the same place. That place is a choice, and only differences in potential matter."],
    from: [
      { id: "electric-potential-energy", how: "The potential energy of a charge grows in proportion to the charge. Dividing by the charge gives a quantity that does not depend on it." },
      { id: "electric-field", how: "The force on a charge is qE, so the work done on it, and with it the change in potential energy, is proportional to q." },
    ],
    source: { ...S72, eq: "7.4" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "potential-energy-difference-electric", name: "Potential difference", aka: ["voltage", "electric potential difference"], kind: "definition", form: "calculable",
    subject: "electromagnetism", topic: "electric-potential", level: 1,
    formula: "Delta_V = Delta_U/q",
    statement: "A potential difference, or voltage, is the energy gained or lost by each coulomb of charge that moves between two points. A 12 V battery gives 12 joules to every coulomb it moves.",
    symbols: {
      Delta_V: { q: "electric-potential", meaning: "potential difference: the potential at the end point minus the potential at the start" },
      Delta_U: { q: "energy", meaning: "change in the electric potential energy of the charge" },
      q: { q: "charge", meaning: "charge that is moved, positive or negative" },
    },
    constants: [],
    assumptions: ["The potential difference is between two points, A at the start and B at the end: ΔV = V_B − V_A."],
    from: [{ id: "electric-potential", how: "The change in the potential energy divided by the charge is the change in the potential." }],
    derivation: "The source also writes it as ΔU = qΔV. An electron-volt is the energy that one elementary charge gains through a potential difference of 1 V.",
    example: {
      title: "Charge that passes through a 30.0 W headlight each second", where: "Section 7.2, worked example \"How Many Electrons Move through a Headlight Each Second?\"",
      given: { Delta_U: [-30.0, "J"], Delta_V: [12.0, "V"] }, find: "q", answer: [-2.50, "C"], sig: 3,
      note: "The battery loses 30.0 J in one second, so the change is negative. The charge is negative because electrons carry it.",
    },
    source: { ...S72, eq: "7.5" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "potential-from-field", name: "Potential difference from the electric field", aka: [], kind: "derived", form: "statement",
    subject: "electromagnetism", topic: "electric-potential", level: 3,
    formula: "V_B - V_A = -integral(vec(E), vec(l), A, B)",
    statement: "Going along a path, add up the part of the field that points along each small step, times the length of the step. The potential changes by minus that total, so it falls when you move with the field.",
    symbols: {
      V_B: { q: "electric-potential", meaning: "potential at the end of the path" },
      V_A: { q: "electric-potential", meaning: "potential at the start of the path" },
      E: { q: "electric-field", meaning: "electric field at each point of the path", show: "vec(E)" },
      l: { q: "position", meaning: "position along the path. dl is a very small step along it", show: "vec(l)" },
      A: { q: "position", meaning: "point where the path starts" },
      B: { q: "position", meaning: "point where the path ends" },
    },
    constants: [],
    assumptions: ["The field is that of charges at rest. The result then does not depend on the path between A and B, so you can choose the easiest one."],
    from: [
      { id: "potential-energy-difference", how: "The potential energy at a point is minus the work done by the electric force on the way there from the reference point." },
      { id: "work", how: "That work is the integral of the force along the path." },
      { id: "electric-field", how: "Replace the force by qE." },
      { id: "potential-energy-difference-electric", how: "Divide by the charge q, which leaves the potential difference." },
    ],
    derivation: "The source first writes the potential at one point relative to a reference point (equation 7.6), and then takes the difference between two points.",
    solved: [
      { entry: "potential-uniform-field", when: "Uniform field, moving along it" },
      { entry: "potential-point-charge", when: "Field of a point charge, coming from infinitely far away" },
    ],
    source: { ...S72, eq: "7.7" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "potential-uniform-field", name: "Voltage in a uniform electric field", aka: ["voltage between parallel plates"], kind: "derived", form: "calculable",
    subject: "electromagnetism", topic: "electric-potential", level: 1,
    formula: "Delta_V = E*d",
    statement: "Where the field is the same everywhere, as between two parallel charged plates, the voltage between two points is the field strength times the distance between them.",
    symbols: {
      Delta_V: { q: "electric-potential", meaning: "size of the potential difference between the two points or plates", min: 0 },
      E: { q: "electric-field", meaning: "size of the electric field", min: 0 },
      d: { q: "distance", meaning: "distance between the two points, measured along the field, or between the two plates", min: 0 },
    },
    constants: [],
    assumptions: [
      "The electric field is uniform: it has the same strength and direction everywhere between the points.",
      "The distance is measured along the direction of the field.",
      "The formula uses sizes only. The potential falls in the direction of the field.",
    ],
    from: [
      { id: "potential-energy-difference", how: "The work done by the electric force equals minus the change in potential energy." },
      { id: "potential-energy-difference-electric", how: "That change is the charge times the potential difference." },
      { id: "work-constant-force", how: "The force is constant and along the movement, so its work is force times distance." },
      { id: "electric-field", how: "The force is qE. The charge q then cancels." },
    ],
    derivation: "With signs, the source writes V_AB = −Ed for the potential at B minus the potential at A, where B lies at a distance d from A in the direction of the field. The formula also shows that 1 N/C is the same as 1 V/m.",
    example: {
      title: "Highest voltage across 2.5 cm of dry air", where: "Section 7.2, worked example \"What Is the Highest Voltage Possible between Two Plates?\"",
      given: { E: [3.0e6, "V/m"], d: [2.5, "cm"] }, find: "Delta_V", answer: [75, "kV"], sig: 2,
    },
    source: { ...S72, eq: "not numbered (in the text before equation 7.7)" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "potential-point-charge", name: "Electric potential of a point charge", aka: [], kind: "derived", form: "calculable",
    subject: "electromagnetism", topic: "electric-potential", level: 1,
    formula: "V = 1/(4*pi*epsilon_0)*(q/r)",
    statement: "The potential around a single charge falls in proportion to the distance: at twice the distance it is half as large. It is positive around a positive charge and negative around a negative one.",
    symbols: {
      V: { q: "electric-potential", meaning: "electric potential at the point" },
      q: { q: "charge", meaning: "charge that makes the potential, positive or negative" },
      r: { q: "distance", meaning: "distance from the charge to the point", min: 0, exclusiveMin: true },
    },
    constants: ["epsilon_0"],
    assumptions: [
      "The charge is a point charge. The formula also holds outside a charged metal sphere and at its surface, with r measured from the centre.",
      ZERO_FAR,
    ],
    from: [
      { id: "potential-from-field", how: "Integrate the field along a straight line, from infinitely far away to the distance r." },
      { id: "electric-field-point-charge", how: "The field in that integral is q/(4πε₀r²)." },
    ],
    derivation: K_E,
    example: {
      title: "Potential 5.00 cm from the centre of a charged metal sphere", where: "Section 7.3, worked example \"What Voltage Is Produced by a Small Charge on a Metal Sphere?\"",
      given: { q: [-3.00, "nC"], r: [5.00, "cm"] }, find: "V", answer: [-539, "V"], sig: 3,
    },
    source: { ...S73, eq: "7.8" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "potential-several-charges", name: "Electric potential of several charges", aka: ["superposition of electric potentials"], kind: "derived", form: "calculable",
    subject: "electromagnetism", topic: "electric-potential", level: 1,
    formula: "V_P = 1/(4*pi*epsilon_0)*(q_1/r_1 + q_2/r_2)",
    statement: "The potential made by several charges is the sum of the potentials that each would make alone. Potentials are plain numbers with a sign, so they add up without any directions.",
    symbols: {
      V_P: { q: "electric-potential", meaning: "total electric potential at the point P" },
      q_1: { q: "charge", meaning: "first charge, positive or negative" },
      q_2: { q: "charge", meaning: "second charge, positive or negative" },
      r_1: { q: "distance", meaning: "distance from the first charge to P", min: 0, exclusiveMin: true },
      r_2: { q: "distance", meaning: "distance from the second charge to P", min: 0, exclusiveMin: true },
    },
    constants: ["epsilon_0"],
    assumptions: [
      POINTS,
      ZERO_FAR,
      "The formula is written here for two charges. For more, add one term of the same form for each: the source writes it as a sum over N charges.",
    ],
    from: [
      { id: "potential-point-charge", how: "Each charge makes its own potential at P, and the total is their sum." },
      { id: "electric-potential", how: "The energy needed to bring a test charge to P is the sum of the energies for each charge. Dividing by the test charge gives the potential." },
    ],
    derivation: "For charge that is spread out, the source replaces the sum by an integral over all its small parts (equation 7.12). " + K_E,
    example: {
      title: "Potential near a dipole of ±3.0 nC", where: "Section 7.3, worked example \"Electric Potential of a Dipole\", part (a)",
      given: { q_1: [3.0, "nC"], r_1: [0.010, "m"], q_2: [-3.0, "nC"], r_2: [0.030, "m"] }, find: "V_P", answer: [1.8e3, "V"], sig: 2,
    },
    source: { ...S73, eq: "7.9, for two charges" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "potential-dipole", name: "Electric potential of a dipole, far away", aka: [], kind: "derived", form: "calculable",
    subject: "electromagnetism", topic: "electric-potential", level: 2,
    formula: "V_P = 1/(4*pi*epsilon_0)*(dot(vec(p), unit(r))/r^2)",
    calc: { formula: "V_P = 1/(4*pi*epsilon_0)*(p*cos(theta)/r^2)", note: "The calculator uses the size of the dipole moment, and the angle between it and the line from the dipole to the point." },
    statement: "Far from a pair of equal and opposite charges, their potentials almost cancel. What is left falls with the square of the distance, and is zero straight out to the side of the pair.",
    symbols: {
      V_P: { q: "electric-potential", meaning: "electric potential at the point P" },
      p: { q: "electric-dipole-moment", meaning: "dipole moment, which points from the negative to the positive charge", show: "vec(p)", min: 0 },
      r: { q: "distance", meaning: "distance from the dipole to P. With a hat it is the unit vector that points from the dipole to P", min: 0, exclusiveMin: true },
      theta: { q: "angle", meaning: "angle between the dipole moment and the line from the dipole to P", unit: "deg", min: 0, max: Math.PI },
    },
    constants: ["epsilon_0"],
    assumptions: [
      "P is far from the dipole: the distance r is much larger than the distance d between the two charges.",
      "The dipole is at the origin, with r measured from the midpoint between its charges.",
      ZERO_FAR,
    ],
    from: [
      { id: "potential-several-charges", how: "Add the potentials of the charges +q and −q. For r much larger than d, the difference between their distances to P leaves qd cos θ/(4πε₀r²)." },
      { id: "electric-dipole-moment", how: "Write qd as the dipole moment p." },
    ],
    derivation: "The source drops the very small term (d/2r)² and uses the binomial approximation for the square root. " + K_E,
    source: { ...S73, eq: "7.11" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "field-from-potential", name: "Electric field from the potential", aka: ["electric field as the gradient of the potential"], kind: "derived", form: "statement",
    subject: "electromagnetism", topic: "electric-potential", level: 2,
    formula: "E_x = -pderiv(V, x)",
    statement: "The electric field in a given direction is minus the rate at which the potential changes along it. The field points towards lower potential, and is strong where the potential changes quickly.",
    symbols: {
      E_x: { q: "electric-field", meaning: "part of the electric field along the x direction" },
      V: { q: "electric-potential", meaning: "electric potential, as a function of position" },
      x: { q: "position", meaning: "position along the x direction" },
    },
    constants: [],
    assumptions: ["The other coordinates, y and z, are held constant. The parts of the field along y and z follow in the same way, from the rates of change along y and z."],
    from: [{ id: "potential-uniform-field", how: "Over a very small distance the field is as good as constant, so its size is the change in potential divided by the distance. The minus sign makes the field point towards lower potential." }],
    derivation: "The source gathers the three parts into one vector, the gradient: the field is minus the gradient of V (equation 7.15). This undoes the integral that gives the potential from the field.",
    solved: [
      { entry: "potential-uniform-field", when: "Uniform field: the potential changes at the same rate everywhere" },
      { entry: "electric-field-point-charge", when: "Potential of a point charge" },
    ],
    source: { ...S74, eq: "7.13" },
    checks: { reread: REREAD_2 },
  },
  {
    id: "potential-continuous-charge", name: "Electric potential of spread-out charge", aka: ["potential of a continuous charge distribution"], kind: "derived", form: "statement",
    subject: "electromagnetism", topic: "electric-potential", level: 3,
    formula: "V_P = 1/(4*pi*epsilon_0)*integral(1/r, q)",
    statement: "To find the potential made by charge that is spread over a wire, a surface or a volume, cut it into tiny parts. Each part acts as a point charge, and their potentials add up as plain numbers, without directions.",
    symbols: {
      V_P: { q: "electric-potential", meaning: "electric potential at the point P" },
      r: { q: "distance", meaning: "distance from each small part of the charge to P" },
      q: { q: "charge", meaning: "charge. dq is the charge of one very small part" },
    },
    constants: ["epsilon_0"],
    assumptions: [ZERO_FAR, "The charge does not reach out to infinity. For an endless wire the source has to choose another place for the zero of the potential."],
    from: [
      { id: "potential-several-charges", how: "Treat the spread-out charge as a very large number of very small charges. The sum over them becomes an integral." },
      { id: "potential-point-charge", how: "Each small part dq makes the potential dq/(4πε₀r)." },
    ],
    derivation: "The small charge dq is λ dl along a line, σ dA on a surface and ρ dV in a volume. One result of the source is the potential on the axis of an evenly charged ring of radius R, at the distance z from its centre: k_e q/√(z² + R²), because every part of the ring is equally far away. " + K_E,
    source: { ...S73, eq: "7.12" },
    checks: { reread: REREAD_2 },
  },
];
