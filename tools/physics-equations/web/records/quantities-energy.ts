// Quantities first used by the energy records.
import type { Quantity } from "./types.ts";

export const QUANTITIES_ENERGY: Quantity[] = [
  {
    id: "power", name: "Power", symbol: "P", si: "W", units: ["W", "kW", "MW", "Lsun"],
    plain: "How fast energy is transferred, or work is done. One watt is one joule per second.",
    aka: [],
    otherSymbols: ["P_ave for the average power over a time interval"],
    refValues: [
      { label: "One horsepower", value: 746, unit: "W", ref: "openstax-up1", where: "Section 7.4 (\"1 hp = 746 W\")" },
      { label: "A fit person working steadily for several hours (useful power)", value: 100, unit: "W", ref: "openstax-up1", where: "Section 7.4, problem about running a clothes dryer" },
      { label: "Doing pull-ups, an estimate", value: 529, unit: "W", ref: "openstax-up1", where: "Section 7.4, worked example \"Pull-Up Power\"" },
      { label: "Electric clothes dryer", value: 4, unit: "kW", ref: "openstax-up1", where: "Section 7.4, problem about running a clothes dryer" },
      { label: "Car climbing a 15 % slope at 90 km/h", value: 58, unit: "kW", ref: "openstax-up1", where: "Section 7.4, worked example \"Automotive Power Driving Uphill\"" },
      { label: "Large electric power plant", value: 800, unit: "MW", ref: "openstax-up1", where: "Section 7.4, problem about running a clothes dryer" },
      { label: "Light given off by the Sun", value: 3.83e+26, unit: "W", ref: "brown-stars", where: "Chapter \"Introduction: Our Sun\"" },
    ],
  },
  {
    id: "impulse", name: "Impulse", symbol: "J", si: "N*s", units: ["N*s", "kN*s"],
    plain: "The effect of a force acting for a time. It equals the change in momentum it causes.",
    aka: [],
    otherSymbols: [],
    refValues: [],
  },
  {
    id: "height", name: "Height", symbol: "y", si: "m", units: ["m", "km", "cm", "mm"],
    plain: "How far something is above a chosen zero level. It can be negative: that means below that level.",
    aka: [],
    otherSymbols: ["h for the height above the zero level, in the source's worked examples"],
    refValues: [],
  },
];
