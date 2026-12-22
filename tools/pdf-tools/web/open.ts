// Opens a source PDF with the PDF library, putting right two things it gets wrong with password-protected files. No DOM.
import { PDFDict, PDFDocument, PDFInvalidObject } from "@cantoo/pdf-lib";

/**
 * Opens a PDF, with its password if it has one. When a locked file's index is a compressed stream (most are), the
 * library tries to unlock the index too, though it is never locked, and keeps the spoiled result. So:
 *  - the pointer to the document's details (title, author), which is in the index, is lost: it is read again from the
 *    still-locked file and put back (the details themselves were unlocked with everything else);
 *  - the spoiled index would be written into a saved copy, still saying "this file is locked", which other readers
 *    skip but this library believes, so it could not open the copy again: it is dropped.
 */
export async function openSource(bytes: Uint8Array, password?: string): Promise<PDFDocument> {
  if (password === undefined) return PDFDocument.load(bytes);
  const doc = await PDFDocument.load(bytes, { password }), ctx = doc.context;
  let spoiled = false;
  for (const [ref, o] of ctx.enumerateIndirectObjects()) {
    if (!(o instanceof PDFInvalidObject)) continue;
    const raw = new Uint8Array(o.sizeInBytes()); o.copyBytesInto(raw, 0);
    if (/\/Type\s*\/XRef\b/.test(new TextDecoder("latin1").decode(raw))) { ctx.delete(ref); spoiled = true; }
  }
  if (spoiled) {
    const info = (await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false })).context.trailerInfo.Info;
    if (info && ctx.lookup(info) instanceof PDFDict) ctx.trailerInfo.Info = info;
  }
  return doc;
}
