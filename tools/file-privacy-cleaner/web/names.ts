/** The clean copy's name: "photo-cleaned.jpg", or "file-01.jpg" when file names are hidden too. */
export function outName(name: string, i: number, total: number, neutral: boolean): string {
  const ext = /\.[^./\\]+$/.exec(name)?.[0] ?? "";
  return neutral ? `file-${String(i + 1).padStart(String(total).length, "0")}${ext.toLowerCase()}` : `${name.slice(0, name.length - ext.length)}-cleaned${ext}`;
}
