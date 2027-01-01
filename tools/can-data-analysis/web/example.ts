// The example: a made-up 60-second drive, worked out here from simple formulas each time it is opened, so that a
// visitor without a log can try the tool. Not a recording and not any real vehicle: every message, name and value is
// invented, and the file names and the log's own comment say so. It holds on purpose: a message that is missing for
// two seconds, three error frames and a J1939 fault code. Pure, so it can be tested.

export interface ExampleFile { name: string; text: string }

/** Speed in km/h and engine speed in rpm at t seconds. */
function speed(t: number): number {
  if (t < 5) return 0;
  if (t < 20) return (90 * (1 - Math.cos((Math.PI * (t - 5)) / 15))) / 2;
  if (t < 42) return 90 + 4 * Math.sin(t / 2);
  if (t < 55) return (90 * (1 + Math.cos((Math.PI * (t - 42)) / 13))) / 2;
  return 0;
}
function rpm(t: number): number { const v = speed(t); return v < 3 ? 800 : 1100 + (v % 30) * 55; }

export function exampleLog(): ExampleFile {
  const rows: [t: number, text: string][] = [];
  const hex = (b: number) => b.toString(16).toUpperCase().padStart(2, "0");
  const add = (t: number, ch: number, id: number, d: number[], ext = false) =>
    rows.push([t, `${t.toFixed(6)} ${ch}  ${id.toString(16).toUpperCase()}${ext ? "x" : ""}             Rx   d ${d.length} ${d.map(hex).join(" ")}`]);
  for (let k = 0; k < 3000; k++) {
    const t = k * 0.02 + 0.0011, r = Math.floor(rpm(t) * 4), th = Math.floor(Math.min(100, Math.max(0, (speed(t + 0.5) - speed(t)) * 6 + (speed(t) > 3 ? 12 : 0))) * 2);
    add(t, 1, 0x100, [r & 255, r >> 8, th, 0, k & 15, 0, 0, 0]);
  }
  for (let k = 0; k < 1200; k++) {
    const t = k * 0.05 + 0.0037;
    if (t > 31 && t < 33) continue;
    const v = Math.floor(speed(t) * 100);
    add(t, 1, 0x120, [v & 255, v >> 8, t > 42 && t < 55 ? 1 : 0, 0, k & 15, 255, 255, 255]);
  }
  for (let k = 0; k < 120; k++) {
    const t = k * 0.5 + 0.0083;
    add(t, 1, 0x200, [Math.floor(100 + 35 * (1 - Math.exp(-t / 25)) + (t > 36 ? 14 * Math.min(1, (t - 36) / 8) : 0)), 65, 0, 0]);
  }
  for (let k = 0; k < 600; k++) {
    const t = k * 0.1 + 0.0129, r = Math.floor(rpm(t) * 8);
    add(t, 1, 0x300, [(t < 2.5 ? 1 : 0) | (t > 40 && t < 56 ? 2 : 0), 0]);
    add(t + 0.0042, 2, 0x0cf00400, [0xf0, 0x7d, 0x7d, r & 255, r >> 8, 255, 255, 255], true);
  }
  // DM1 once a second; The SPN and FMI are made up, like everything else here.
  const spn = 520201, fmi = 0;
  for (let k = 0; k < 60; k++) {
    const t = k + 0.0213, on = t >= 44 && t <= 58;
    add(t, 2, 0x18feca00, [on ? 4 : 0, 255, ...(on ? [spn & 255, (spn >> 8) & 255, ((spn >> 16) << 5) | fmi, 1] : [0, 0, 0, 0]), 255, 255], true);
  }
  for (const t of [30.981, 30.987, 30.993]) rows.push([t, `${t.toFixed(6)} 1  ErrorFrame`]);
  rows.sort((a, b) => a[0] - b[0]);
  const head = ["date Fri Jan 1 10:00:00.000 am 2027", "base hex  timestamps absolute", "no internal events logged", "// Made-up data: an example, not a recording"];
  return { name: "made-up-drive.asc", text: [...head, ...rows.map((r) => r[1])].join("\r\n") + "\r\n" };
}

export function exampleDatabases(): ExampleFile[] {
  return [{
    name: "made-up-drive.dbc", text: `VERSION ""
NS_ :
BS_:
BU_: Demo
BO_ 256 DemoEngine: 8 Demo
 SG_ DemoEngineSpeed : 0|16@1+ (0.25,0) [0|16000] "rpm" Demo
 SG_ DemoThrottle : 16|8@1+ (0.5,0) [0|100] "%" Demo
 SG_ DemoEngineCounter : 32|4@1+ (1,0) [0|15] "" Demo
BO_ 288 DemoVehicle: 8 Demo
 SG_ DemoSpeed : 0|16@1+ (0.01,0) [0|300] "km/h" Demo
 SG_ DemoBrake : 16|1@1+ (1,0) [0|1] "" Demo
BO_ 512 DemoTemperatures: 4 Demo
 SG_ DemoCoolant : 0|8@1+ (1,-40) [-40|215] "degC" Demo
 SG_ DemoOutside : 8|8@1+ (1,-40) [-40|215] "degC" Demo
BO_ 768 DemoBody: 2 Demo
 SG_ DemoDoorOpen : 0|1@1+ (1,0) [0|1] "" Demo
 SG_ DemoLights : 1|1@1+ (1,0) [0|1] "" Demo
CM_ "Made-up data: an example, not a real vehicle";
BA_DEF_ BO_ "GenMsgCycleTime" INT 0 65535;
BA_DEF_DEF_ "GenMsgCycleTime" 0;
BA_ "GenMsgCycleTime" BO_ 256 20;
BA_ "GenMsgCycleTime" BO_ 288 50;
BA_ "GenMsgCycleTime" BO_ 512 500;
BA_ "GenMsgCycleTime" BO_ 768 100;
VAL_ 288 DemoBrake 0 "Off" 1 "On" ;
VAL_ 768 DemoDoorOpen 0 "Closed" 1 "Open" ;
VAL_ 768 DemoLights 0 "Off" 1 "On" ;
`,
  }, {
    name: "made-up-drive-j1939.dbc", text: `VERSION ""
NS_ :
BS_:
BU_: Demo
BO_ 2364539904 DemoTruckEngine: 8 Demo
 SG_ DemoTruckEngineSpeed : 24|16@1+ (0.125,0) [0|8031] "rpm" Demo
CM_ "Made-up data: an example, not a real vehicle";
BA_DEF_ BO_ "VFrameFormat" ENUM "StandardCAN","ExtendedCAN","reserved","J1939PG";
BA_DEF_DEF_ "VFrameFormat" "J1939PG";
BA_ "VFrameFormat" BO_ 2364539904 3;
`,
  }];
}
