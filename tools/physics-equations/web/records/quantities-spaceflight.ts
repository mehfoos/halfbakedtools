// Quantities for spaceflight and planets.
import type { Quantity } from "./types.ts";

const MU_TABLE = "Relative Motion in the Two-Body Problem, table \"The standard gravitational parameter (μ) and the mass for major celestial objects in the Solar System\"";

export const QUANTITIES_SPACEFLIGHT: Quantity[] = [
  {
    id: "gravitational-parameter", name: "Standard gravitational parameter", symbol: "mu", si: "m^3/s^2", units: ["m^3/s^2", "km^3/s^2"],
    plain: "The gravitational constant multiplied by the mass of a planet, star or moon. It says how strongly that body pulls on things that orbit it.",
    aka: ["gravitational parameter", "GM"],
    otherSymbols: ["k in some orbit programs", "GM, written out"],
    refValues: [
      { label: "Sun", value: 1.32712e11, unit: "km^3/s^2", ref: "weber-orbital", where: MU_TABLE },
      { label: "Earth", value: 3.986e5, unit: "km^3/s^2", ref: "weber-orbital", where: MU_TABLE + " (3.98600 × 10⁵)" },
      { label: "Moon", value: 4.9028e3, unit: "km^3/s^2", ref: "weber-orbital", where: MU_TABLE + " (4.90280 × 10³)" },
      { label: "Venus", value: 3.24859e5, unit: "km^3/s^2", ref: "weber-orbital", where: MU_TABLE },
      { label: "Mars", value: 4.28284e4, unit: "km^3/s^2", ref: "weber-orbital", where: MU_TABLE },
      { label: "Neptune", value: 6.83653e6, unit: "km^3/s^2", ref: "weber-orbital", where: MU_TABLE },
    ],
  },
  {
    id: "specific-orbital-energy", name: "Specific orbital energy", symbol: "E", si: "m^2/s^2", units: ["m^2/s^2", "km^2/s^2", "J/kg", "MJ/kg"],
    plain: "The energy of motion and the gravitational energy of an orbiting body, added together and divided by its mass. It is negative for a closed orbit, zero for a body that can only just escape, and positive for one that leaves for good.",
    aka: ["orbital energy per unit of mass"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "specific-angular-momentum", name: "Specific angular momentum", symbol: "h", si: "m^2/s", units: ["m^2/s", "km^2/s"],
    plain: "The angular momentum of an orbiting body divided by its mass. It stays the same all the way around an orbit.",
    aka: ["angular momentum per unit of mass"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "hyperbolic-anomaly", name: "Anomaly of an open orbit", symbol: "F", si: "", units: [""],
    plain: "A pure number that marks how far a body has moved past its closest point on an orbit that never closes. It takes the place of the angles used for closed orbits, but it is not an angle.",
    aka: ["hyperbolic eccentric anomaly", "hyperbolic mean anomaly", "parabolic mean anomaly"],
    otherSymbols: ["M_h for the hyperbolic mean anomaly", "M_p for the mean anomaly of a parabola"],
    refValues: [],
  },
  {
    id: "zonal-harmonic-j2", name: "Second zonal harmonic", symbol: "J_2", si: "", units: [""],
    plain: "A pure number that says how much a planet's gravity differs from that of a perfect ball because the planet bulges at its equator.",
    aka: ["J2", "oblateness factor"],
    otherSymbols: [],
    refValues: [
      { label: "Earth", value: 1.08263e-3, unit: "", ref: "weber-orbital", where: "Chapter 4.7, section \"Effect of Oblateness on Orbits\"" },
    ],
  },
  {
    id: "orbit-precession-rate", name: "Rate at which an orbit turns", symbol: "Omega_dot", si: "rad/s", units: ["rad/s", "deg/d", "arcsec/y"],
    plain: "How fast the plane of an orbit, its closest point, or the axis of a gyroscope carried along the orbit slowly turns. A negative value means that it turns backwards.",
    aka: ["nodal precession rate", "precession of the periapsis"],
    otherSymbols: ["ω̇ for the turning of the closest point within the plane of the orbit"],
    refValues: [
      { label: "Sun-synchronous orbit around Earth", value: 0.9856, unit: "deg/d", ref: "weber-orbital", where: "Chapter 4.7, section \"Sun-Synchronous Orbits\"" },
      { label: "Gyroscope in the satellite Gravity Probe B, geodetic precession", value: 6.6, unit: "arcsec/y", ref: "rubilar-rg", where: "chapter \"Campo Gravitomagnético\", at the end of the section on the gyroscope" },
    ],
  },
  {
    id: "flattening", name: "Flattening", symbol: "f", si: "", units: [""],
    plain: "A pure number that says how much a planet is squashed at the poles. A perfect ball has 0.",
    aka: ["oblateness"],
    otherSymbols: [],
    refValues: [
      { label: "Earth (WGS84, 1/298.257223563)", value: 1 / 298.257223563, unit: "", ref: "weber-orbital", where: "Chapter 4.7, section \"Earth's Oblateness and WGS84\", table (printed as 1/f = 298.257223563)" },
    ],
  },
  {
    id: "scaled-position", name: "Position as a share of the separation", symbol: "x_star", si: "", units: [""],
    plain: "A place on the line through two bodies, given as a share of the distance between them. The two bodies turn around the zero point, which is their centre of mass.",
    aka: ["non-dimensional position"],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "transit-depth", name: "Transit depth", symbol: "delta", si: "", units: [""],
    plain: "The share of a star's light that is missing while a planet passes in front of it.",
    aka: ["fraction of starlight blocked"],
    otherSymbols: [],
    refValues: [
      { label: "Jupiter passing in front of the Sun", value: 0.01, unit: "", ref: "openstax-astro", where: "Section 21.4, worked example \"Transit Depth\"" },
    ],
  },
  {
    id: "albedo", name: "Albedo", symbol: "A", si: "", units: [""],
    plain: "The share of the sunlight falling on a planet that it sends straight back into space. It is 0 for a planet that takes in all the light and 1 for one that reflects all of it.",
    aka: ["reflectivity of a planet"],
    otherSymbols: [],
    refValues: [
      { label: "Earth", value: 0.3, unit: "", ref: "openstax-up2", where: "Section 1.6, problem on the temperature of Earth (\"about 30%\")" },
    ],
  },
];
