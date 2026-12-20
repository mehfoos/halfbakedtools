// The browser security policy (Content-Security-Policy) for the tool page. Pure data.
// It tells the browser to refuse every network connection from this page, and any form submission, so a log file
// opened here cannot be sent anywhere, even by a mistake in this tool's own code.
//  - script-src 'self' = scripts only as files from this site; no inline scripts, no turning text into code.
//  - worker-src blob: = the background worker that reads files is started from code held in the page, so this
//    policy binds it too (a worker started from a web address can ignore the page's policy).
//  - connect-src 'none' = no requests or live connections of any kind: the tool needs no network at all once loaded.
//  - style-src 'unsafe-inline' = the site's own inline styles written into the page when it is built. Styles can't
//    run code or, under this policy, load anything from another site.
export const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "worker-src blob:",
  "connect-src 'none'",
  "form-action 'none'",
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'self'",
].join("; ");
