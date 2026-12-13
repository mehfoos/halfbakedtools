// Official photo rules, one entry per country and document. Every value is copied from the official page named in
// `source` (an id in ../references.json), read on the date in `read`; `quotes` holds the page's own words for each value,
// so anyone can check them. `verified` is the date the quotes were checked word for word against the owner's saved
// copy of the page; until then the tool labels the preset "Not yet checked". Pure data. Rules: AGENTS.md, "Accurate". Never fill a gap with a typical value: a rule the
// page doesn't give is left out, and the tool then says "not given".

export interface Preset {
  id: string;
  /** ISO 3166-1 alpha-2 code, used only to show the country's flag. */
  cc: string;
  country: string;
  document: string;
  /** Printed or delivered size of the photo, in millimetres. Absent for "keep the whole photo" presets. */
  widthMm?: number;
  heightMm?: number;
  /** Chin to top of head, in millimetres, [lowest, highest] as the page gives it. */
  headMm?: [number, number];
  /** Smallest digital size, in pixels. */
  minPx?: { w: number; h: number };
  /** Digital file size limits in kilobytes as the page writes them (10MB is stored as 10000). The tool uses the stricter reading of each limit: see methods. */
  fileKB?: { min?: number; max?: number };
  /** The page says not to crop: the whole photo is kept and only checked. */
  noCrop?: boolean;
  /** The page's own words on background colour. */
  background: string;
  /** The page's own words forbidding software edits, if it has any. */
  noEdits?: string;
  /** Anything else on the page that decides whether a home-made photo can be used at all. */
  note?: string;
  source: string;
  read: string;
  verified?: string;
  quotes: Record<string, string>;
}

export const PRESETS: Preset[] = [
  {
    id: "gb-passport-printed",
    cc: "GB",
    country: "United Kingdom",
    document: "Passport, printed photo",
    widthMm: 35, heightMm: 45, headMm: [29, 34],
    background: "plain cream or light grey",
    noEdits: "unaltered by computer software",
    source: "gov-uk-printed",
    read: "2026-12-13",
    quotes: {
      size: "measure 45 millimetres (mm) high by 35mm wide",
      head: "The image of you - from the crown of your head to your chin - must be between 29mm and 34mm high.",
      background: "be taken against a plain cream or light grey background",
      edits: "unaltered by computer software",
    },
  },
  {
    id: "gb-passport-digital",
    cc: "GB",
    country: "United Kingdom",
    document: "Passport, digital photo (apply online)",
    noCrop: true,
    minPx: { w: 600, h: 750 },
    fileKB: { min: 50, max: 10000 },
    background: "plain light-coloured",
    noEdits: "unaltered by computer software",
    source: "gov-uk-digital",
    read: "2026-12-13",
    quotes: {
      pixels: "at least 600 pixels wide and 750 pixels tall",
      file: "at least 50KB and no more than 10MB",
      crop: "Do not crop your photo - it will be done for you.",
      background: "be taken against a plain light-coloured background",
      edits: "unaltered by computer software",
    },
  },
  {
    id: "us-passport",
    cc: "US",
    country: "United States",
    document: "Passport",
    widthMm: 51, heightMm: 51, headMm: [25, 35],
    background: "white or off-white, free of shadows, and plain without texture, objects, or lines",
    noEdits: "Do not change your photo using computer software, phone apps or filters.",
    source: "us-state-photos",
    read: "2026-12-13",
    quotes: {
      size: "The correct printed size of a passport photo is 2 x 2 inches (51 x 51 mm).",
      head: "must be between 1 -1 3/8 inches (25 - 35 mm) from the bottom of the chin to the top of the head.",
      background: "Background must be white or off-white, free of shadows, and plain without texture, objects, or lines.",
      edits: "Do not change your photo using computer software, phone apps or filters.",
    },
  },
  {
    id: "ca-passport-printed",
    cc: "CA",
    country: "Canada",
    document: "Passport, printed photos",
    widthMm: 50, heightMm: 70, headMm: [31, 36],
    background: "plain white or light-coloured",
    noEdits: "an original photo that isn't altered or edited in any way",
    note: "The photos must be taken in person by a commercial photographer or photo studio.",
    source: "canada-passport-photos",
    read: "2026-12-13",
    quotes: {
      size: "They must be 50 mm wide by 70 mm high (2 inches wide by 2¾ inches high).",
      head: "between 31 mm (1¼ inches) and 36 mm (1⁷⁄₁₆ inches) from chin to crown",
      background: "taken against a plain white or light-coloured background",
      edits: "an original photo that isn't altered or edited in any way",
      photographer: "taken in person by a commercial photographer or photo studio",
    },
  },
];

/** The country's flag as an emoji (two regional indicator letters). Systems without flag emoji show the two letters. */
export const flag = (cc: string) => /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) : "";

export const presetById = (id: string) => PRESETS.find((p) => p.id === id);
