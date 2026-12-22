// Browser side of the shipped Noto fonts: each file is bundled into the site as its own small script (loaded only when
// needed, from this site), holding the WOFF file as base64; regular (400) and bold (700). Chinese, Japanese and Korean: only their numbered files.
import type { NotoLoader } from "./noto.ts";

const files = import.meta.glob([
    "../../../node_modules/@fontsource/noto-sans/files/noto-sans-latin-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans/files/noto-sans-latin-ext-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans/files/noto-sans-cyrillic-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans/files/noto-sans-cyrillic-ext-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans/files/noto-sans-greek-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans/files/noto-sans-greek-ext-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans/files/noto-sans-vietnamese-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-malayalam/files/noto-sans-malayalam-malayalam-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-arabic/files/noto-sans-arabic-arabic-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-hebrew/files/noto-sans-hebrew-hebrew-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-bengali/files/noto-sans-bengali-bengali-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-gurmukhi/files/noto-sans-gurmukhi-gurmukhi-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-tamil/files/noto-sans-tamil-tamil-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-telugu/files/noto-sans-telugu-telugu-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-kannada/files/noto-sans-kannada-kannada-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-thai/files/noto-sans-thai-thai-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-gujarati/files/noto-sans-gujarati-gujarati-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-oriya/files/noto-sans-oriya-oriya-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-sinhala/files/noto-sans-sinhala-sinhala-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-lao/files/noto-sans-lao-lao-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-khmer/files/noto-sans-khmer-khmer-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-myanmar/files/noto-sans-myanmar-myanmar-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-serif-tibetan/files/noto-serif-tibetan-tibetan-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-georgian/files/noto-sans-georgian-georgian-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-armenian/files/noto-sans-armenian-armenian-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-ethiopic/files/noto-sans-ethiopic-ethiopic-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-nastaliq-urdu/files/noto-nastaliq-urdu-arabic-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-sc/files/noto-sans-sc-[0-9]*-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-tc/files/noto-sans-tc-[0-9]*-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-jp/files/noto-sans-jp-[0-9]*-{400,700}-normal.woff",
    "../../../node_modules/@fontsource/noto-sans-kr/files/noto-sans-kr-[0-9]*-{400,700}-normal.woff"
  ], { query: "?inline", import: "default" }) as Record<string, () => Promise<string>>;

export const loadNoto: NotoLoader = async (id, weight) => {
  const key = Object.keys(files).find((k) => k.endsWith(`/${id}-${weight}-normal.woff`));
  if (!key) throw new Error(`The font file ${id} isn't part of this site.`);
  const url = await files[key](), b64 = url.slice(url.indexOf(",") + 1), bin = atob(b64), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};
