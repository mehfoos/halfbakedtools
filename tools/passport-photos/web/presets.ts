// Official photo rules, one entry per country and document. Every value is copied from the official page named in
// `source` (an id in ../references.json), read on the date in `read`; `quotes` holds the page's own words for each value,
// so anyone can check them. `verified` is the date the quotes were checked word for word against the owner's saved
// copy of the page; until then the tool labels the preset "Not yet checked". Pure data. Rules: AGENTS.md, "Accurate".
// Never fill a gap with a typical value: a rule the page doesn't give is left out, and the tool says "not given".

export interface Preset {
  id: string;
  /** ISO 3166-1 alpha-2 code, used only to show the country's flag. */
  cc: string;
  country: string;
  document: string;
  /** Printed size in millimetres. */
  widthMm?: number;
  heightMm?: number;
  /** Exact digital size in pixels (the output is made at exactly this size). */
  px?: { w: number; h: number };
  /** Shape only (width : height), when the page gives a shape but no size. */
  ratio?: { w: number; h: number };
  /** Chin to top of head, in millimetres, [lowest, highest] as the page gives it. */
  headMm?: [number, number];
  /** Chin to top of head as a percentage of the photo's height, [lowest, highest]. */
  headPct?: [number, number];
  /** The page measures the head some other way (without hair, to the forehead, "face" as a share): its words. The tool then measures but doesn't compare. */
  headOther?: string;
  /** Smallest and largest digital size, in pixels. */
  minPx?: { w: number; h: number };
  maxPx?: { w: number; h: number };
  /** Digital file size limits in kilobytes as the page writes them (10MB is stored as 10000). The tool uses the stricter reading of each limit: see methods. */
  fileKB?: { min?: number; max?: number };
  /** The page says not to crop, or gives no shape: the whole photo is kept and only checked. */
  noCrop?: boolean;
  /** The page's own words on background colour. */
  background?: string;
  /** The page's own words forbidding software edits, if it has any. */
  noEdits?: string;
  /** Anything else on the page that decides whether a home-made photo can be used at all. */
  note?: string;
  /** The photo is taken or sent by the office or an approved photographer: a home-made photo can't be used. The page's words. */
  officeOnly?: string;
  /** A reading of the page this site had to choose (shown with an "Assumption" label). */
  assumption?: string;
  source: string;
  read: string;
  verified?: string;
  quotes: Record<string, string>;
}

const R = "2026-12-13";

export const PRESETS: Preset[] = [
  {
    id: "gb-passport-printed", cc: "GB", country: "United Kingdom", document: "Passport, printed photo",
    widthMm: 35, heightMm: 45, headMm: [29, 34],
    background: "plain cream or light grey", noEdits: "unaltered by computer software",
    note: "The photos must be “printed to a professional standard” and “not be a cut down version of a larger picture”.",
    source: "gov-uk-printed", read: R, verified: R,
    quotes: {
      size: "measure 45 millimetres (mm) high by 35mm wide",
      head: "The image of you - from the crown of your head to your chin - must be between 29mm and 34mm high.",
      background: "be taken against a plain cream or light grey background",
      edits: "unaltered by computer software",
      print: "printed to a professional standard",
      crop: "not be a cut down version of a larger picture",
    },
  },
  {
    id: "gb-passport-digital", cc: "GB", country: "United Kingdom", document: "Passport, digital photo (apply online)",
    noCrop: true, minPx: { w: 600, h: 750 }, fileKB: { min: 50, max: 10000 },
    background: "plain light-coloured", noEdits: "unaltered by computer software",
    note: "The page lists two ways to get the photo: a code from a photo booth or shop, or a photo taken on your own device during the application.",
    source: "gov-uk-digital", read: R, verified: R,
    quotes: {
      pixels: "at least 600 pixels wide and 750 pixels tall",
      file: "at least 50KB and no more than 10MB",
      crop: "Do not crop your photo - it will be done for you.",
      background: "be taken against a plain light-coloured background",
      edits: "unaltered by computer software",
    },
  },
  {
    id: "us-passport", cc: "US", country: "United States", document: "Passport",
    widthMm: 51, heightMm: 51, headMm: [25, 35],
    background: "white or off-white, free of shadows, and plain without texture, objects, or lines",
    noEdits: "Do not change your photo using computer software, phone apps or filters.",
    source: "us-state-photos", read: R,
    quotes: {
      size: "The correct printed size of a passport photo is 2 x 2 inches (51 x 51 mm).",
      head: "must be between 1 -1 3/8 inches (25 - 35 mm) from the bottom of the chin to the top of the head.",
      background: "Background must be white or off-white, free of shadows, and plain without texture, objects, or lines.",
      edits: "Do not change your photo using computer software, phone apps or filters.",
    },
  },
  {
    id: "ca-passport-printed", cc: "CA", country: "Canada", document: "Passport, printed photos",
    widthMm: 50, heightMm: 70, headMm: [31, 36],
    background: "plain white or light-coloured", noEdits: "an original photo that isn’t altered or edited in any way",
    officeOnly: "Go to a commercial photographer or photo studio to have your photo taken.",
    source: "canada-passport-photos", read: R, verified: R,
    quotes: {
      size: "They must be 50 mm wide by 70 mm high (2 inches wide by 2¾ inches high).",
      head: "The height of your face must measure between 31 mm (1¼ inches) and 36 mm (1⁷⁄₁₆ inches) from chin to crown (top of head).",
      background: "be taken against a plain white or light-coloured background",
      edits: "be an original photo that isn’t altered or edited in any way",
      photographer: "Go to a commercial photographer or photo studio to have your photo taken.",
    },
  },
  {
    id: "in-passport", cc: "IN", country: "India", document: "Passport (from 1 December 2025)",
    px: { w: 630, h: 810 }, headPct: [80, 85],
    assumption: "The page says the face takes up 80 to 85% of the photograph; this site reads that as chin to top of hair as a share of the photo's height.",
    background: "White", noEdits: "unaltered by computer software",
    source: "in-mea-icao-2025", read: R, verified: "2026-12-18",
    quotes: {
      pixels: "dimensions should be 630*810 Pixels",
      head: "the face takes up 80-85% of the photograph",
      headDef: "full head from top of hair to bottom of chin",
      background: "Background of the photograph should be White.",
      edits: "Photos should be unaltered by computer software.",
    },
  },
  {
    id: "in-evisa", cc: "IN", country: "India", document: "e-Visa",
    ratio: { w: 1, h: 1 }, fileKB: { min: 10, max: 1000 },
    background: "plain light colored or white",
    source: "in-evisa", read: R, verified: R,
    quotes: {
      format: "Format - JPEG",
      file: "Minimum 10 KB … Maximum 1 MB",
      shape: "The height and width of the Photo must be equal.",
      head: "Center head within frame and present full head from top of hair to bottom of chin",
      background: "Background should be plain light colored or white background.",
    },
  },
  {
    id: "in-oci", cc: "IN", country: "India", document: "OCI card (printed photo)",
    widthMm: 51, heightMm: 51,
    background: "plain, light-coloured", noEdits: "Do not retouch, enhance, or soften the photo.",
    source: "in-oci-birmingham", read: R,
    quotes: {
      size: "2 inch x 2 inch (51 mm x 51 mm)",
      head: "full head from the top of the hair to the bottom of the chin, centred in the frame",
    },
  },
  {
    id: "de-passport-id", cc: "DE", country: "Germany", document: "Passport, ID card, residence permit",
    officeOnly: "Gedruckte Passfotos werden nicht mehr angenommen. (Since 1 May 2025 only digital photos from a certified photographer or the office's own terminal.)",
    source: "de-muenchen-digital", read: R, verified: R,
    quotes: { rule: "Seit dem 1. Mai 2025 dürfen für Personalausweise und Reisepässe nur noch digitale biometrische Passfotos verwendet werden.", printed: "Gedruckte Passfotos werden nicht mehr angenommen." },
  },
  {
    id: "fr-passport-cni", cc: "FR", country: "France", document: "Passport, identity card",
    widthMm: 35, heightMm: 45, headMm: [32, 36],
    headOther: "Taille du visage : entre 3,2 et 3,6 cm (soit 70 à 80% de la photo), du bas du menton au sommet du crâne (hors cheveux)",
    background: "uni, de couleur claire (bleu clair ou gris clair par exemple); le fond blanc est interdit",
    officeOnly: "La photo doit être prise par un professionnel habilité ou dans une cabine utilisant un système agréé par le ministère de l'intérieur.",
    source: "fr-service-public", read: R, verified: R,
    quotes: {
      size: "Largeur : 3,5 cm Hauteur : 4,5 cm",
      head: "Taille du visage : entre 3,2 et 3,6 cm (soit 70 à 80% de la photo), du bas du menton au sommet du crâne (hors cheveux)",
      background: "Le fond doit être uni, de couleur claire (bleu clair ou gris clair par exemple). Le fond blanc est interdit.",
      photographer: "La photo doit être prise par un professionnel habilité ou dans une cabine utilisant un système agréé par le ministère de l'intérieur.",
    },
  },
  {
    id: "es-passport", cc: "ES", country: "Spain", document: "Passport",
    widthMm: 26, heightMm: 32,
    assumption: "The page gives the size as “32 x 26 mm” without saying which is the height; this site reads it as 32 mm high and 26 mm wide (an upright photo).",
    background: "uniforme, blanco, liso",
    note: "“deberá ser de alta resolución y en papel fotográfico de buena calidad”. No head size is given.",
    source: "es-interior-pasaporte", read: "2026-12-18", verified: "2026-12-18",
    quotes: {
      size: "Una fotografía reciente en color del rostro del solicitante, tamaño 32 x 26 mm, con fondo uniforme, blanco, liso",
      paper: "deberá ser de alta resolución y en papel fotográfico de buena calidad",
    },
  },
  {
    id: "ie-passport-printed", cc: "IE", country: "Ireland", document: "Passport, printed photo (paper form)",
    widthMm: 35, heightMm: 45,
    note: "Size: minimum 35 × 45 mm, maximum 38 × 50 mm. “The photo must capture your image from head to mid torso.” No head size is given.",
    background: "completely plain, light grey, white or cream", noEdits: "Digital enhancements or changes are not acceptable.",
    source: "ie-dfa-photos", read: R, verified: R,
    quotes: {
      size: "Minimum: 35mm x 45mm Maximum: 38mm x 50mm",
      framing: "The photo must capture your image from head to mid torso.",
      background: "You need to stand in front of a completely plain, light grey, white or cream background.",
      edits: "Digital enhancements or changes are not acceptable.",
    },
  },

  {
    id: "ie-passport-online", cc: "IE", country: "Ireland", document: "Passport, online photo",
    noCrop: true, minPx: { w: 715, h: 951 }, fileKB: { max: 9000 },
    background: "completely plain, light grey, white or cream", noEdits: "Not be digitally enhanced or changed.",
    source: "ie-dfa-photos", read: R, verified: R,
    quotes: { pixels: "Not be less than 715 pixels wide and 951 pixels in height.", file: "Not be larger than 9 megabytes (9MB).", edits: "Not be digitally enhanced or changed." },
  },

  {
    id: "it-passport-cie", cc: "IT", country: "Italy", document: "Passport, identity card",
    widthMm: 35, heightMm: 45,
    headOther: "Il viso deve coprire il 70-80% della foto dalla base del mento alla fronte",
    background: "bianco, con luce uniforme",
    source: "it-esteri-icao", read: R, verified: R,
    quotes: { size: "Grandezza: 35×45 mm", head: "Il viso deve coprire il 70-80% della foto dalla base del mento alla fronte", background: "La foto deve avere uno sfondo bianco e con luce uniforme" },
  },
  {
    id: "be-passport-eid", cc: "BE", country: "Belgium", document: "Passport, eID, Kids-ID",
    widthMm: 35, heightMm: 45, headMm: [31, 36],
    background: "De couleur claire • Régulier • Uni • Pas de dégradé de couleurs",
    noEdits: "photo non retouchée",
    source: "be-matrice-photo", read: "2026-12-18", verified: "2026-12-18",
    quotes: {
      size: "Dimensions de la photo: 35 mm x 45 mm (lxh).",
      head: "Longueur du visage (du menton au sommet du crâne): entre 31 en 36 mm (= entre 70 en 80 % de la hauteur de la photo).",
      background: "De couleur claire … Régulier … Uni … Pas de dégradé de couleurs",
      edits: "photo non retouchée",
    },
  },
  {
    id: "nl-passport-id-11plus", cc: "NL", country: "Netherlands", document: "Passport, ID card (aged 11 and over)",
    widthMm: 35, heightMm: 45, headMm: [26, 30],
    background: "light grey, light blue or white; plain", noEdits: "unaltered by computer software",
    note: "The page also asks for prints “on high-quality, smooth photo paper” with “a minimum resolution of 400 dpi”. Choose 600 dpi below.",
    source: "nl-government-photos", read: R, verified: R,
    quotes: { size: "The size must be 35 mm x 45 mm (width x height).", head: "11 years and over: between 26 mm and 30 mm (chin to crown).", background: "light grey, light blue or white; plain", edits: "unaltered by computer software", print: "be printed on high-quality, smooth photo paper; have a minimum resolution of 400 dpi." },
  },

  {
    id: "nl-passport-id-under11", cc: "NL", country: "Netherlands", document: "Passport, ID card (under 11)",
    widthMm: 35, heightMm: 45, headMm: [19, 30],
    background: "light grey, light blue or white; plain", noEdits: "unaltered by computer software",
    note: "The page also asks for prints “on high-quality, smooth photo paper” with “a minimum resolution of 400 dpi”. Choose 600 dpi below.",
    source: "nl-government-photos", read: R, verified: R,
    quotes: { size: "The size must be 35 mm x 45 mm (width x height).", head: "Under 11: between 19 mm and 30 mm (chin to crown).", print: "be printed on high-quality, smooth photo paper; have a minimum resolution of 400 dpi." },
  },

  {
    id: "ch-passport-id", cc: "CH", country: "Switzerland", document: "Passport, ID card",
    officeOnly: "“The photograph is generally taken when the biometric data is recorded. However, some cantons allow you to use your own photograph.” Ask your canton for its rules.",
    source: "ch-chch-apply", read: R, verified: R,
    quotes: { rule: "The photograph is generally taken when the biometric data is recorded. However, some cantons allow you to use your own photograph. In such cases the photograph must meet specific requirements: contact your cantonal authority for full details." },
  },

  {
    id: "no-passport", cc: "NO", country: "Norway", document: "Passport, visa, residence permit",
    officeOnly: "The police take your photo at the appointment and “will not use any photo you bring”.",
    source: "no-udi-photo", read: R, verified: R,
    quotes: { rule: "they will take your photo and will not use any photo you bring to the appointment" },
  },
  {
    id: "se-passport-id", cc: "SE", country: "Sweden", document: "Passport, national ID card",
    officeOnly: "Photographs will be taken at the passport office.",
    source: "se-polisen", read: R, verified: R,
    quotes: { rule: "Photographs will be taken at the passport office." },
  },
  {
    id: "au-passport", cc: "AU", country: "Australia", document: "Passport",
    widthMm: 35, heightMm: 45, headMm: [32, 36],
    note: "Size: 35–40 mm wide and 45–50 mm high. Prints must be “good quality colour prints, produced using dye sublimation (i.e. not from an inkjet printer)” on “heavy-weight, glossy paper (minimum 200 gsm)”. The page also says it doesn't recommend online photo services or mobile apps.",
    background: "plain white or light grey", noEdits: "They must not have: any retouching, such as removing moles, wrinkles or scars",
    source: "au-passports-photos", read: R, verified: R,
    quotes: {
      size: "35–40 mm wide 45–50 mm high.",
      head: "The height of your face, from your chin to your crown, must be 32–36 mm.",
      print: "good quality colour prints, produced using dye sublimation (i.e. not from an inkjet printer)",
      paper: "printed on heavy-weight, glossy paper (minimum 200 gsm).",
      apps: "We do not recommend using an online passport photo service or a mobile app.",
      background: "a plain white or light grey background that contrasts with your face",
      edits: "They must not have: any retouching, such as removing moles, wrinkles or scars",
    },
  },

  {
    id: "nz-passport-digital", cc: "NZ", country: "New Zealand", document: "Passport, digital photo",
    ratio: { w: 3, h: 4 }, minPx: { w: 900, h: 1200 }, maxPx: { w: 4500, h: 6000 }, fileKB: { min: 250, max: 5000 },
    background: "plain, light-coloured", noEdits: "Do not edit your passport photo using filters, beauty effects, artificial intelligence (AI) or other digital tools.",
    note: "“There must be a clear gap around the sides and top of your head. Your shoulders and upper chest should be included in the photo.” No head size is given.",
    source: "nz-passports-technical", read: R, verified: "2026-12-18",
    quotes: { ratio: "a colour portrait photo with a 3:4 aspect ratio", pixels: "900–4500 pixels wide and 1200–6000 pixels high", file: "between 250KB and 5MB in size", background: "Use a plain, light-coloured background", edits: "Do not edit your passport photo using filters, beauty effects, artificial intelligence (AI) or other digital tools." },
  },

  {
    id: "sg-eservices", cc: "SG", country: "Singapore", document: "Passport and IC (ICA e-Services upload)",
    px: { w: 400, h: 514 }, fileKB: { max: 8000 },
    noEdits: "do not alter or enhance the photograph in any other way",
    note: "The page allows resizing: “You can also use the image editing software on your computer to resize your digital photograph.”",
    source: "sg-ica-photo", read: R, verified: R,
    quotes: { pixels: "Your photograph must be 400 x 514 pixels when you upload it via our e-Services.", file: "Maximum file size … 8 MB", edits: "However, do not alter or enhance the photograph in any other way." },
  },

  {
    id: "jp-passport", cc: "JP", country: "Japan", document: "Passport",
    widthMm: 35, heightMm: 45, headMm: [32, 36],
    headOther: "顔の寸法は頭頂から顎まで 34±2 mm; the guide takes the top of the head as a point above the eyes the same distance as eyes to chin, not the top of the hair.",
    background: "白色を推奨 (white recommended; light blue also accepted; no gradients)",
    noEdits: "目を大きく見せたり、美白処理、顔パーツやほくろ、しわ等を修正する等して、本人のイメージを変えたものは不適当です",
    source: "jp-mofa-photo", read: R, verified: "2026-12-18",
    quotes: { head: "34±2 mm (diagram)" },
  },
  {
    id: "kr-passport-printed", cc: "KR", country: "South Korea", document: "Passport (printed photo)",
    widthMm: 35, heightMm: 45,
    headOther: "정수리(머리카락을 제외한 머리 최상부)부터 턱까지 3.2~3.6cm (top of the head without the hair, to the chin)",
    background: "균일하고 잉크 자국이 없는 흰색 (plain white)",
    noEdits: "사진 편집 프로그램, 사진 필터 기능 등을 사용하여 임의로 보정된 사진(AI를 활용한 편집·가공·합성·창조 제작물 포함)은 허용 불가함",
    note: "“본인이 직접 촬영한 사진은 여권사진 규격에 적합한 경우에만 사용 가능함” (a photo you take yourself is accepted only if it meets the rules); printed on photo paper, not plain paper. Removing or replacing the background with editing software is not accepted.",
    source: "kr-passport-photo", read: "2026-12-18", verified: "2026-12-18",
    quotes: {
      size: "여권사진의 크기는 가로 3.5cm X 세로 4.5cm, 머리 길이는 정수리(머리카락을 제외한 머리 최상부)부터 턱까지 3.2~3.6cm 사이인 사진을 제출해야 함",
      background: "배경은 균일하고 잉크 자국이 없는 흰색이며, 테두리가 없어야 함",
      edits: "사진 편집 프로그램, 사진 필터 기능 등을 사용하여 임의로 보정된 사진(AI를 활용한 편집·가공·합성·창조 제작물 포함)은 허용 불가함",
      backgroundEdits: "사진 편집 프로그램(예: 포토샵 등)을 사용하여 배경을 지우거나 흰색 배경에 인물을 임의로 합성한 사진은 제출 불가함",
      ownPhoto: "본인이 직접 촬영한 사진은 여권사진 규격에 적합한 경우에만 사용 가능함",
      paper: "일반 종이에 인쇄된 사진은 사용할 수 없으며, 인화지(유광 또는 무광)에 인화된 선명한(해상도 300DPI 권장) 사진을 제출해야 함",
    },
  },
  {
    id: "kr-passport-online", cc: "KR", country: "South Korea", document: "Passport (online renewal)",
    px: { w: 413, h: 531 }, minPx: { w: 395, h: 507 }, maxPx: { w: 431, h: 550 }, fileKB: { max: 500 },
    headOther: "머리길이는 사진파일을 가로 3.5cm, 세로 4.5cm로 인화했다는 가정하에 3.2~3.6cm (top of the head without the hair, to the chin)",
    background: "흰색 (white)",
    noEdits: "배경이 흰색이 아니거나, 배경색을 사진 편집 프로그램으로 제거하여 사진이 변형된 경우",
    source: "kr-passport-online", read: "2026-12-18", verified: "2026-12-18",
    quotes: {
      file: "파일 크기 500KB 이하, 파일 형식 JPG/JPEG",
      pixels: "가로 413 픽셀(pixel), 세로 531 픽셀 사이즈 권장(가로 395~431 픽셀, 세로 507~550 픽셀 이내만 업로드 가능)",
      head: "머리길이는 사진파일을 가로 3.5cm, 세로 4.5cm로 인화했다는 가정하에 3.2~3.6cm가 될 수 있도록 촬영해야 함",
      edits: "배경이 흰색이 아니거나, 배경색을 사진 편집 프로그램으로 제거하여 사진이 변형된 경우",
    },
  },
  {
    id: "kr-foreigner-registration", cc: "KR", country: "South Korea", document: "Foreigner registration card",
    widthMm: 35, heightMm: 45, headMm: [25, 35],
    background: "White background and frameless.", noEdits: "Photographs should not be modified using Photoshop or similar software",
    source: "kr-immigration-photo", read: R, verified: R,
    quotes: { size: "가로 3.5cm * 세로 4.5cm", head: "Length of face[from corwn of head to chin] : 2.5cm ~ 3.5cm", background: "White background and frameless.", edits: "Photographs should not be modified using Photoshop or similar software" },
  },

  {
    id: "my-passport", cc: "MY", country: "Malaysia", document: "Passport",
    widthMm: 35, heightMm: 50, headMm: [25, 30],
    background: "plain white or off-white",
    source: "my-passport-spec", read: R, verified: "2026-12-18",
    quotes: { size: "3.5cm/35mm x 5.0cm/50mm", head: "The head measurement is between 2.5cm/25mm –3.0cm/30mm" },
  },
  {
    id: "cn-visa", cc: "CN", country: "China", document: "Visa",
    widthMm: 33, heightMm: 48, headMm: [28, 33],
    note: "Head width 15–22 mm; head centred.",
    background: "white, with no edge frame",
    source: "cn-visa-photo", read: R, verified: R,
    quotes: { size: "Photo size: 48mmx33mm", head: "width of head: 15mm to 22mm, height of head: 28mm to 33mm", centred: "with the head centered in the photo", background: "Background should be in white , and with no edge frame." },
  },

  {
    id: "mu-passport", cc: "MU", country: "Mauritius", document: "Passport",
    widthMm: 35, heightMm: 45, headMm: [25, 35],
    background: "light",
    note: "Size: between 35 and 40 mm wide and between 45 and 50 mm high; this tool makes the smallest allowed size. “The photographs should be matt”.",
    source: "mu-pio-renewal-form", read: "2026-12-18", verified: "2026-12-18",
    quotes: {
      size: "The size of these photographs must be between 35mm and 40mm in width and between 45mm and 50mm in height",
      background: "taken against a light background",
      head: "The face length from Chin to Crown of head shall be between 25mm and 35mm",
      paper: "The photographs should be matt",
    },
  },
  {
    id: "tw-passport", cc: "TW", country: "Taiwan", document: "Passport",
    widthMm: 35, heightMm: 45, headMm: [32, 36],
    background: "plain white", noEdits: "Alteration of the digital image is not permitted.",
    note: "The page also says: “Resampling of the original image or alteration of the image’s size before printing is not permitted.” This tool resizes the photo.",
    source: "tw-boca-photos", read: R, verified: R,
    quotes: {
      size: "The size of the photographs must be 45 in height and 35 mm in width",
      head: "The size of the head from chin to crown must be between 32 mm and 36 mm",
      background: "The pictures should feature a plain white background.",
      edits: "Alteration of the digital image is not permitted.",
      resampling: "Resampling of the original image or alteration of the image’s size before printing is not permitted.",
    },
  },

  {
    id: "th-evisa", cc: "TH", country: "Thailand", document: "e-Visa (upload)",
    px: { w: 472, h: 709 },
    assumption: "The text gives no size; the page's sample diagram is marked 472px | 40mm wide and 709px | 60mm high, and this site uses that.",
    headOther: "Your head height measured from the top of your head including the hair to the bottom of your chin must be around 70% of the photo's total height (the diagram shows 50 - 69 %)",
    background: "plain white or off-white",
    source: "th-embassy-sg-evisa", read: "2026-12-18", verified: "2026-12-18",
    quotes: {
      head: "Your head height measured from the top of your head including the hair to the bottom of your chin must be around 70% of the photo's total height",
      orientation: "Upload photo in a vertical orientation",
      background: "Sit straight in front of a plain white or off-white background for best results",
      size: "472px | 40mm | 1.57in; 709px 60mm 2.4 in (diagram)",
    },
  },
  {
    id: "id-visa-online", cc: "ID", country: "Indonesia", document: "Visa (online application)",
    noCrop: true, fileKB: { max: 200 },
    source: "id-imigrasi-faq", read: R,
    quotes: { file: "Passport size photo (JPG/JPEG/PNG format with maximum size of 200 kb)" },
  },
  {
    id: "lk-passport", cc: "LK", country: "Sri Lanka", document: "Passport",
    officeOnly: "“The digital photograph should be submitted through one of our Authorized photo studio located island-wide or at the Department Head Office or at Regional Offices. Printed photographs will no longer be accepted.”",
    source: "lk-immigration", read: R, verified: R,
    quotes: { rule: "The digital photograph should be submitted through one of our Authorized photo studio located island-wide or at the Department Head Office or at Regional Offices. Printed photographs will no longer be accepted." },
  },

  {
    id: "pk-passport", cc: "PK", country: "Pakistan", document: "Passport (applying at a passport office)",
    officeOnly: "At the Regional Passport Office the first step is “Capturing of Photograph + Token Issuance with QR Code.” (For online renewal, choose “Passport (online renewal)”.)",
    source: "pk-dgip", read: R, verified: R,
    quotes: { rule: "Capturing of Photograph + Token Issuance with QR Code.", online: "Apply Online Passport Renewal for (Inland & Overseas Pakistanis)" },
  },

  {
    id: "pk-passport-online", cc: "PK", country: "Pakistan", document: "Passport (online renewal)",
    widthMm: 35, heightMm: 45, headMm: [29, 34], fileKB: { max: 20 },
    assumption: "The page's diagram marks “At least 29mm - No more than 34mm” between the top of the head and the chin; this site reads it as chin to top of hair.",
    background: "plain white",
    noEdits: "please make sure that the pictures are not edited in any other software like photoshop",
    note: "“Your photos must be professionally taken” and “You can't use photos that have been cut down from larger pictures.”",
    source: "pk-onlinemrp-photo", read: "2026-12-18", verified: "2026-12-18",
    quotes: {
      size: "Your photos must be professionally taken and should be 45 millimeters (mm) high by 35mm wide.",
      head: "At least 29mm - No more than 34mm",
      background: "Be taken against a plain white background",
      edits: "Also please make sure that the pictures are not edited in any other software like photoshop",
      file: "The digital file size of the photograph should not exceed 20KB.",
      crop: "You can't use photos that have been cut down from larger pictures.",
    },
  },
  {
    id: "za-passport-id", cc: "ZA", country: "South Africa", document: "Passport, ID",
    widthMm: 35, heightMm: 45,
    headOther: "your face takes up 70 – 80% of the photograph",
    background: "light grey or plain cream-coloured",
    note: "“be printed professionally - photographs printed at home are not likely to be of an acceptable quality”",
    source: "za-dirco-photos", read: R, verified: "2026-12-18",
    quotes: { size: "35mm in width and 45mm in height", printing: "be printed professionally - photographs printed at home are not likely to be of an acceptable quality" },
  },
  {
    id: "ng-passport", cc: "NG", country: "Nigeria", document: "Passport",
    officeOnly: "“Applicants are required to appear at chosen Immigration Office for photograph and biometric data capturing.” (Printed passport-sized photos endorsed by the guarantor are also asked for; the page gives no size.)",
    source: "ng-immigration", read: R,
    quotes: { rule: "Applicants are required to appear at chosen Immigration Office for photograph and biometric data capturing." },
  },
  {
    id: "eg-passport-abroad", cc: "EG", country: "Egypt", document: "Passport (applying at an embassy or consulate)",
    widthMm: 40, heightMm: 60,
    assumption: "The page gives “4×6 cm”; this site reads it as 4 cm wide and 6 cm high. No head size is given.",
    background: "white",
    source: "eg-mfa-passport", read: "2026-12-18", verified: "2026-12-18",
    quotes: { size: "Four (4) recent passport-sized photographs (4×6 cm, white background)." },
  },
  {
    id: "ke-passport", cc: "KE", country: "Kenya", document: "Passport",
    widthMm: 50.8, heightMm: 63.5,
    assumption: "The page says “2.5 x 2 inches”; this site reads that as 2 inches wide by 2.5 inches high (50.8 × 63.5 mm).",
    background: "white",
    source: "ke-highcom-canada", read: R, verified: R,
    quotes: { size: "Size of photos should be 2.5 x 2 inches (two and a half by two inches)", background: "Be taken against a white background" },
  },
  {
    id: "br-passport", cc: "BR", country: "Brazil", document: "Passport (aged 5 and over)",
    officeOnly: "Applicants over 5 are photographed at the appointment.",
    source: "br-pf-photo", read: R,
    quotes: { rule: "todo solicitante com idade superior a 5 anos deverá ser obrigatoriamente fotografado durante o atendimento" },
  },
  {
    id: "br-passport-under5", cc: "BR", country: "Brazil", document: "Passport, child under 5 (5×7 photo)",
    widthMm: 50, heightMm: 70,
    assumption: "The page names a “5x7” photo only; this site reads it as 5 cm wide by 7 cm high.",
    source: "br-pf-5x7", read: R,
    quotes: { size: "fotografia 5x7" },
  },
  {
    id: "mx-passport", cc: "MX", country: "Mexico", document: "Passport (at a consulate abroad)",
    officeOnly: "“La fotografía que aparecerá en el pasaporte será la que se tome en la representación consular el día en que realice el trámite. No es necesario traer fotografías.”",
    source: "mx-consulmex-calgary", read: R, verified: R,
    quotes: { rule: "La fotografía que aparecerá en el pasaporte será la que se tome en la representación consular el día en que realice el trámite. No es necesario traer fotografías." },
  },

  {
    id: "co-visa", cc: "CO", country: "Colombia", document: "Visa (online)",
    noCrop: true, fileKB: { max: 300 },
    background: "blanco (a color y con fondo blanco)",
    source: "co-cancilleria-visa", read: R, verified: R,
    quotes: { file: "Fotografía en formato en JPG (máx. 300 KB).", photo: "Fotografía: digital reciente, nítida de buena resolución, formato JPG, máximo 300 kb, a color y con fondo blanco" },
  },

  {
    id: "kw-passport", cc: "KW", country: "Kuwait", document: "Passport",
    widthMm: 40, heightMm: 50,
    assumption: "The page says “4x5 cm”; this site reads it as 4 cm wide by 5 cm high.",
    background: "blue, to contrast with your face",
    source: "kw-egov-passport", read: R,
    quotes: { size: "Photo size should be 4x5 cm.", background: "The photo should have a blue background to be in contrast to your face." },
  },
];

/** The country's flag as an emoji (two regional indicator letters). Systems without flag emoji show the two letters. */
export const flag = (cc: string) => /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) : "";

export const presetById = (id: string) => PRESETS.find((p) => p.id === id);
