// The site's fonts for "Export as HTML", as data: addresses inside the file, so it looks like the site offline.
// Loaded only when someone exports (a separate file from this site; nothing goes elsewhere). The fonts are under the
// SIL Open Font License 1.1 (site/src/assets/fonts/OFL-*.txt); the exported file names them and their licence.
import serif400 from "@site/assets/fonts/Alegreya-Regular.woff2?inline";
import serif400i from "@site/assets/fonts/Alegreya-Italic.woff2?inline";
import serif700 from "@site/assets/fonts/Alegreya-Bold.woff2?inline";
import sans400 from "@site/assets/fonts/AlegreyaSans-Regular.woff2?inline";
import sans400i from "@site/assets/fonts/AlegreyaSans-Italic.woff2?inline";
import sans700 from "@site/assets/fonts/AlegreyaSans-Bold.woff2?inline";
import { fontFaceCss } from "../export.ts";

export const fontsCss = () => fontFaceCss([
  { family: "Alegreya", style: "normal", weight: 400, adjust: 102, url: serif400 },
  { family: "Alegreya", style: "italic", weight: 400, adjust: 102, url: serif400i },
  { family: "Alegreya", style: "normal", weight: 700, adjust: 102, url: serif700 },
  { family: "Alegreya Sans", style: "normal", weight: 400, adjust: 104, url: sans400 },
  { family: "Alegreya Sans", style: "italic", weight: 400, adjust: 104, url: sans400i },
  { family: "Alegreya Sans", style: "normal", weight: 700, adjust: 104, url: sans700 },
]);
