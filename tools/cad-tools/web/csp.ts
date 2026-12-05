// The browser security policy (Content-Security-Policy) for the viewer page. Pure data.
// It tells the browser to refuse any connection from this page to another site, and any form submission,
// so even if a library tried to send a file somewhere, the browser would block it.
//  - 'self' = this site only (static files; it has no way of receiving uploads).
//  - blob: and data: = content created inside the page (the background worker, previews), not network addresses.
//  - 'unsafe-inline' = the site's own inline scripts and styles written into the page when it is built.
//  - frame-src 'self' = the locked-down engine frame (pages/engine.astro). The CAD engine runs there, not in this
//    page, because its bindings need run-time code generation ('unsafe-eval'); this page doesn't allow it.
export const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self' data:",
  "worker-src 'none'",
  "connect-src 'self' blob: data:",
  "form-action 'none'",
  "object-src 'none'",
  "frame-src 'self'",
  "base-uri 'self'",
].join("; ");
