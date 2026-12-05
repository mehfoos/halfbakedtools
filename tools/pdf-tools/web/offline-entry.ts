// Entry point of the single-file offline copy's script (pages/offline.astro bundles it as one module script): the
// same page code the site uses, handed to the copy's start-up script as the global PDFTOOLS.
import { start } from "./ui.ts";
import { startText } from "./textui.ts";
(globalThis as { PDFTOOLS?: unknown }).PDFTOOLS = { start, startText };
