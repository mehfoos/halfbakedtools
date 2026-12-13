// Office files to PDF: the pure parts (no DOM, no engine), so tests can check them. The page is web/officeui.ts.
//
// Why there is a time limit at all: the converter (LibreOffice compiled to WebAssembly, npm
// @matbee/libreoffice-converter) sometimes stops dead partway through a conversion: every one of its threads waits
// for another and nothing moves again (measured 13 Dec 2026, see VERIFICATION.md; reported upstream as issue 19 of
// matbeedotcom/libreoffice-document-converter). It can't be told apart from slow work from outside, so each attempt
// gets a generous time limit; when it runs out, the converter is stopped, started again (a few seconds: it is
// already on this device) and the file tried again with twice the time.

/** The kinds of file the page converts (by extension, lower case). */
export const OFFICE_INPUTS = ["docx", "doc", "odt", "rtf", "xlsx", "xls", "ods", "csv", "pptx", "ppt", "odp"] as const;

/** At most this many attempts per file, and at starting the converter. */
export const MAX_ATTEMPTS = 3;

/** Seconds allowed for the converter to set itself up once downloaded (normally a second or two). */
export const INIT_SECONDS = 60;

/** Seconds to wait after the converter says it is ready before giving it the first file. Measured 13 Dec 2026 on
 *  2 processor cores: with no wait, the first conversion got stuck in 5 of 15 runs; with 3 seconds, in 1 of 27
 *  (VERIFICATION.md). The engine seems to carry on setting up in the background after it says it is ready. */
export const SETTLE_SECONDS = 3;

/** Seconds allowed for one attempt: 30 s plus 20 s for each megabyte of the file, doubled on each retry. */
export function attemptSeconds(bytes: number, attempt: number): number {
  if (!(bytes >= 0) || !Number.isInteger(attempt) || attempt < 1) throw new Error("attemptSeconds: bad arguments");
  return Math.round((30 + 20 * (bytes / 1e6)) * 2 ** (attempt - 1));
}

/** The file's extension, lower case, or "" if it has none. */
export const extensionOf = (name: string): string => (/\.([^./\\]+)$/.exec(name)?.[1] ?? "").toLowerCase();

/** Whether the page converts this file name. */
export const isOfficeFile = (name: string): boolean => (OFFICE_INPUTS as readonly string[]).includes(extensionOf(name));

/** The PDF's default name: the original's, with .pdf in place of its extension. */
export const pdfName = (name: string): string => `${name.replace(/\.[^./\\]+$/, "") || "document"}.pdf`;

/** `name` if it isn't taken yet, otherwise "name (2).pdf", "name (3).pdf"… (report.docx and report.xlsx would both
 *  become report.pdf). Compared without regard to case, as Windows and macOS do. Adds the result to `taken`. */
export function uniqueName(name: string, taken: Set<string>): string {
  const stem = name.replace(/\.pdf$/i, "");
  let out = name;
  for (let n = 2; taken.has(out.toLowerCase()); n++) out = `${stem} (${n}).pdf`;
  taken.add(out.toLowerCase());
  return out;
}
