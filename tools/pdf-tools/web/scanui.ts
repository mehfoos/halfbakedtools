// Make it look scanned: the browser side. Draws a page with PDF.js, turns and shifts it on a white sheet, runs the
// rules in scan.ts on its pixels, and stores the result as a picture. The preview uses the same function, at the
// same detail, so it shows the page exactly as it will be saved.
import { drawPage, canvasBlob, type PdfHandle } from "./render.ts";
import { ocrScale } from "./ocr.ts";
import { pageLook, placement, scanPixels, type ScanOptions, type ScannedPage } from "./scan.ts";

/** Page `page` (from 0) of a file, made to look scanned (with the look of page `lookIndex`: a page with additions is
 *  drawn from a copy holding only that page, and must still get its own look), as a canvas the size of the saved picture. */
export async function scannedCanvas(h: PdfHandle, page: number, o: ScanOptions, lookIndex = page): Promise<{ canvas: HTMLCanvasElement; width: number; height: number }> {
  const p = await h.doc.getPage(page + 1), base = p.getViewport({ scale: 1, rotation: p.rotate });
  const scale = ocrScale(base.width, base.height, o.dpi);   // the chosen detail, less for a very large page
  const drawn = await drawPage(h, page, 0, { pxPerPoint: scale, pxPerImagePx: scale });
  try {
    const w = drawn.width, hh = drawn.height, look = pageLook(o, lookIndex), at = placement(look, w, hh);
    const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = hh;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, hh);
    ctx.translate(at.cx, at.cy); ctx.rotate(at.radians); ctx.scale(at.fit, at.fit); ctx.translate(-w / 2, -hh / 2);
    ctx.imageSmoothingQuality = "high"; ctx.drawImage(drawn, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const img = ctx.getImageData(0, 0, w, hh);
    scanPixels(img.data, w, hh, look, o.colour, scale * 72);
    ctx.putImageData(img, 0, 0);
    return { canvas, width: base.width, height: base.height };
  } finally { drawn.width = drawn.height = 0; }
}

/** The saved picture for a page: JPEG (quality 0.8, as scanners usually save), or for black and white the smaller of PNG and JPEG. */
export async function scannedPage(h: PdfHandle, page: number, o: ScanOptions, lookIndex = page): Promise<ScannedPage> {
  const { canvas, width, height } = await scannedCanvas(h, page, o, lookIndex);
  try {
    const jpg = await canvasBlob(canvas, "image/jpeg", 0.8);
    let pick = jpg, png = false;
    if (o.colour === "bw") { const p = await canvasBlob(canvas, "image/png"); if (p.size < jpg.size) { pick = p; png = true; } }
    return { image: new Uint8Array(await pick.arrayBuffer()), png, width, height };
  } finally { canvas.width = canvas.height = 0; }
}
