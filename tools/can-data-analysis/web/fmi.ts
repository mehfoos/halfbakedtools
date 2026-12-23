// The built-in list of the 32 J1939 failure mode identifiers (FMI 0-31), in the tool's OWN short wording (owner
// decision D9). Pure data. The user's fault text table overrides it (faulttext.ts).
//
// No SAE sentence is copied here: the SAE standard J1939-73 has not been read by this project, and the public pages
// below repeat its wording, so each text below is a plain rewording that keeps the meaning those pages give. What
// each page says for each number is recorded outside the repository, in the checking notes (verify-fmi), not here.
//
// Sources (read 20 Dec 2026 through an automated page reader, which returned the tables paraphrased; every entry is
// "Not yet checked" by a person against the page, and none against the SAE standard):
// - [se] CODESYS GmbH online help, IoDrvJ1939 library, "FMI (ENUM)" (read 23 Dec 2026; replaces the Schneider Electric
//   Machine Expert page of the same library, which no longer exists; the id "se" is kept),
//   https://content.helpme-codesys.com/en/libs/IoDrvJ1939/Current/API/Diagnosis/DMx/DTC/FMI.html
//   Gives 0-21 and 31. Gives nothing for 22-30.
// - [dl] Diesel Laptops, "Truck SAE Codes Such as J1939, J1708, SPN, FMI, & MID Explained" (no date on the page;
//   comments from April 2020 to July 2022),
//   https://www.diesellaptops.com/blogs/tool-tutorials/truck-sae-codes-such-as-j1939-j1708-spn-fmi-mid-explained
//   Gives 0-21 and 31, and lists 22-30 as reserved for SAE to assign.
// - [css73] CSS Electronics, "J1939-73 Diagnostics Explained" (the source dm.ts cites),
//   https://www.csselectronics.com/pages/j1939-73-dm1-diagnostic-message-dtc
//   Its FMI table is a picture, so only the numbers named in its text were read: 0, 4, 5, 13 and 31 (31: used for
//   failure modes outside the standard ones, often with makers' own SPNs).
// Where [se] and [dl] word a number differently, both are noted on the entry; the meaning was the same in every case.
//
// FMI 22-30 have no built-in text: [dl] calls them reserved, [se] does not list them, and a reserved number has no
// meaning to show. Later revisions of the standard may have given some of them a meaning; a frame that carries one is
// shown as "FMI n" with "no built-in text", and the user's table can name it.

export interface FmiEntry {
  fmi: number;
  /** The tool's own short wording, or null: no built-in text. */
  text: string | null;
  /** Source ids (above) that give this number a meaning matching the text, or that say it is reserved. */
  sources: string[];
  note?: string;
}

const E = (fmi: number, text: string | null, sources: string[], note?: string): FmiEntry =>
  note ? { fmi, text, sources, note } : { fmi, text, sources };

/** FMI 0 to 31, in order (index = FMI). */
export const FMI_LIST: readonly FmiEntry[] = [
  E(0, "Value is genuine but too high (most severe level)", ["se", "dl", "css73"]),
  E(1, "Value is genuine but too low (most severe level)", ["se", "dl"]),
  E(2, "Value is erratic, comes and goes, or is wrong", ["se", "dl"]),
  E(3, "Voltage too high, or short circuit to a higher voltage", ["se", "dl"]),
  E(4, "Voltage too low, or short circuit to a lower voltage", ["se", "dl", "css73"]),
  E(5, "Current too low, or open circuit", ["se", "dl", "css73"]),
  E(6, "Current too high, or short circuit to ground", ["se", "dl"]),
  E(7, "Mechanical part does not respond or is badly adjusted", ["se", "dl"]),
  E(8, "Unexpected frequency, pulse width or period", ["se", "dl"]),
  E(9, "Updates arrive at an unexpected rate", ["se", "dl"]),
  E(10, "Value changes at an unexpected rate", ["se", "dl"]),
  E(11, "Cause cannot be identified", ["se", "dl"],
    "[se] words it as the root cause being unknown, [dl] as the failure mode not being identifiable"),
  E(12, "Faulty smart device or component", ["se", "dl"]),
  E(13, "Calibration is wrong", ["se", "dl", "css73"]),
  E(14, "Special instructions apply", ["se", "dl"]),
  E(15, "Value is genuine but too high (least severe level)", ["se", "dl"]),
  E(16, "Value is genuine but too high (moderately severe level)", ["se", "dl"]),
  E(17, "Value is genuine but too low (least severe level)", ["se", "dl"]),
  E(18, "Value is genuine but too low (moderately severe level)", ["se", "dl"]),
  E(19, "Data received from the network is in error", ["se", "dl"]),
  E(20, "Value has drifted high", ["se", "dl"]),
  E(21, "Value has drifted low", ["se", "dl"]),
  ...[22, 23, 24, 25, 26, 27, 28, 29, 30].map((n) => E(n, null, ["dl"], "listed as reserved in [dl]; not listed in [se]")),
  E(31, "Condition is present", ["se", "dl", "css73"],
    "[css73]: used for failure modes outside the standard ones, often with makers' own SPNs"),
];

/** The source pages, for the methods page and the fault table's footnote. */
export const FMI_SOURCES: Record<string, { title: string; url: string; read: string }> = {
  se: {
    title: "CODESYS GmbH, online help, IoDrvJ1939, \"FMI (ENUM)\"",
    url: "https://content.helpme-codesys.com/en/libs/IoDrvJ1939/Current/API/Diagnosis/DMx/DTC/FMI.html",
    read: "2026-12-23",
  },
  dl: {
    title: "Diesel Laptops, \"Truck SAE Codes Such as J1939, J1708, SPN, FMI, & MID Explained\"",
    url: "https://www.diesellaptops.com/blogs/tool-tutorials/truck-sae-codes-such-as-j1939-j1708-spn-fmi-mid-explained",
    read: "2026-12-20",
  },
  css73: {
    title: "CSS Electronics, \"J1939-73 Diagnostics Explained\"",
    url: "https://www.csselectronics.com/pages/j1939-73-dm1-diagnostic-message-dtc",
    read: "2026-12-20",
  },
};

/** The built-in text for an FMI, or null (no built-in text, or not 0-31). */
export function fmiText(fmi: number): string | null {
  if (!Number.isInteger(fmi) || fmi < 0 || fmi > 31) return null;
  return FMI_LIST[fmi].text;
}
