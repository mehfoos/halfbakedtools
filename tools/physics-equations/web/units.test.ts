import { test } from "node:test";
import assert from "node:assert/strict";
import { UnitError, fromSI, parseUnit, toSI, unitLabel } from "./units.ts";
import { dimEq } from "./dim.ts";

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) <= 1e-12 * Math.abs(b), `${a} vs ${b}`);

test("conversions", () => {
  near(toSI(36, "km/h"), 10);
  near(toSI(180, "deg"), Math.PI);
  near(toSI(20, "degC"), 293.15);
  near(fromSI(293.15, "degC"), 20);
  near(parseUnit("MeV").factor, 1.602176634e-13);
  near(parseUnit("kJ").factor, 1e3);
  near(parseUnit("mm^2").factor, 1e-6);
  near(parseUnit("g/cm^3").factor, 1000);
  near(parseUnit("um").factor, 1e-6);
  near(parseUnit("µm").factor, 1e-6);
  near(parseUnit("ms").factor, 1e-3);
  near(parseUnit("m*s").factor, 1);
  near(parseUnit("min").factor, 60);
  near(parseUnit("h").factor, 3600);
  near(parseUnit("L").factor, 1e-3);
  near(parseUnit("hPa").factor, 100);
});

test("dimensions", () => {
  const g = parseUnit("N*m^2/kg^2");
  assert.ok(dimEq(g.dim, [3, -1, -2, 0, 0, 0, 0]));
  assert.equal(g.factor, 1);
  assert.ok(dimEq(parseUnit("J/kg/K").dim, [2, 0, -2, 0, -1, 0, 0]));
  assert.ok(dimEq(parseUnit("ms").dim, [0, 0, 1, 0, 0, 0, 0]));
  assert.ok(dimEq(parseUnit("m*s").dim, [1, 0, 1, 0, 0, 0, 0]));
  assert.ok(dimEq(parseUnit("ohm").dim, [2, 1, -3, -2, 0, 0, 0]));
  assert.ok(dimEq(parseUnit("T").dim, [0, 1, -2, -1, 0, 0, 0]));
  assert.ok(dimEq(parseUnit("1").dim, [0, 0, 0, 0, 0, 0, 0]));
  assert.ok(dimEq(parseUnit("1/s").dim, [0, 0, -1, 0, 0, 0, 0]));
  assert.ok(dimEq(parseUnit("m*s^-2").dim, [1, 0, -2, 0, 0, 0, 0]));
  assert.ok(dimEq(parseUnit("mol").dim, [0, 0, 0, 0, 0, 1, 0]));
  assert.ok(dimEq(parseUnit("cd").dim, [0, 0, 0, 0, 0, 0, 1]));
});

test("labels", () => {
  assert.equal(unitLabel("m/s^2"), "m/s²");
  assert.equal(unitLabel("N*m^2/kg^2"), "N·m²/kg²");
  assert.equal(unitLabel("kg*m/s"), "kg·m/s");
  assert.equal(unitLabel("deg"), "°");
  assert.equal(unitLabel("degC"), "°C");
  assert.equal(unitLabel("km/h"), "km/h");
  assert.equal(unitLabel("1"), "");
  assert.equal(unitLabel("ohm"), "Ω");
  assert.equal(unitLabel("um"), "µm");
  assert.equal(unitLabel("J/kg/K"), "J/(kg·K)");
  assert.equal(unitLabel("1/s"), "1/s");
});

test("errors", () => {
  assert.throws(() => parseUnit("ft"), UnitError);
  assert.throws(() => parseUnit("degC/s"), UnitError);
  assert.throws(() => parseUnit("mdeg"), UnitError);
  assert.throws(() => parseUnit(""), UnitError);
  assert.throws(() => parseUnit("m**s"), UnitError);
});

test("round trips", () => {
  for (const u of ["km/h", "deg", "degC", "N*m^2/kg^2", "MeV", "g/cm^3", "au", "atm", "µm", "L", "t", "d", "bar"]) {
    near(fromSI(toSI(12.5, u), u), 12.5);
  }
});

test("half powers, for wave functions", () => {
  assert.equal(parseUnit("m^-0.5").label, "1/√m");
  assert.equal(parseUnit("m^-1.5").label, "1/√(m³)");
  assert.deepEqual([...parseUnit("m^-0.5").dim], [-0.5, 0, 0, 0, 0, 0, 0]);
});

test("astronomical lengths: a parsec is 3.26 light-years, as OpenStax volume 3 section 11.6 has it", () => {
  assert.equal((toSI(1, "pc") / toSI(1, "ly")).toFixed(2), "3.26");
  assert.ok(Math.abs(toSI(70, "km/s/Mpc") / 2.2685e-18 - 1) < 1e-4);
});
