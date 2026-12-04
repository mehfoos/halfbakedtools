// Save a file (PDF, spreadsheet, zip, ...) from inside the owner's Chrome under its ownerCopy name, with its SHA-256
// (AGENTS.md, "Sources"). Open the file's address in a new tab first (so the request is
// same-origin), then in the Claude in Chrome JavaScript tool run
//   const FILE = "<prefix>_<name>.pdf"; await <this file's text from "(async" on>
// Chrome (university profile) saves downloads into the private folder's _inbox, which Google Drive for desktop
// uploads. A web page that came back instead of the file is refused.
// Tips (both savers, Nov 2026): keep the spaced checksum from the return value (the chat hides an unspaced one);
// refer to links by their text (the chat hides addresses with query strings; fetch such a file from its page);
// if a site's security policy blocks loading the script, paste its text; a long save can pass the tool's 45 s
// limit, so start it without awaiting and poll; on a Cloudflare "Just a moment" page wait for the real title and
// check the saved size; a second download from a site may need the owner to allow it (Site settings > Automatic
// downloads); big files take minutes to reach _inbox; saving a name twice arrives as "<name> (1)". Drive connector:
// copy_file has no size limit, create_file about 3 MB, download_file_content 10 MB; read bigger copies through
// Drive's file viewer in the owner's Chrome.
(async () => {
  if (typeof FILE !== "string" || !/^[\w.-]+\.\w+$/.test(FILE) || FILE.endsWith(".html")) return { error: "set FILE (not .html)" };
  const r = await fetch(location.href, { credentials: "include" });
  const buf = await r.arrayBuffer();
  const head = new TextDecoder().decode(buf.slice(0, 512)).trimStart().toLowerCase();
  if (!r.ok || head.startsWith("<!doctype html") || head.startsWith("<html")) return { error: `got HTTP ${r.status} or a web page, not the file` };
  if (FILE.endsWith(".pdf") && !head.startsWith("%pdf-")) return { error: "not a PDF" };
  const hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", buf))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([buf])); a.download = FILE; document.body.append(a); a.click(); a.remove();
  return { file: FILE, url: location.href, bytes: buf.byteLength, sha256: hash.match(/.{8}/g).join(" ") }; // remove the spaces when recording
})();
