// The browser security policy (Content-Security-Policy) for the tool page. Pure data.
// It tells the browser to refuse any connection from this page to another site, and any form submission.
// So even if a library tried to send a file somewhere, the browser would block it.
//  - 'self' = this site only (static files; it has no way of receiving uploads).
//  - blob: and data: = content created inside the page (previews, downloads), not network addresses.
//  - No 'unsafe-inline' for scripts: every script is a file from this site, so a script slipped into the page's text
//    would not run. The build stops if a page with this policy has an inline script (astro.config.mjs).
//  - style-src 'unsafe-inline' = the site's own inline styles written into the page when it is built. Kept because
//    styles can't run code or, under this policy, load anything from another site.
//  - 'wasm-unsafe-eval' = lets the PDF reader's image decoders (WebAssembly files served by this site) run.
export const CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self' data:",
  "worker-src 'self' blob:",
  "connect-src 'self' blob: data:",
  "form-action 'none'",
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'self'",
].join("; ");
