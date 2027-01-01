// The tool's icons: drawn by hand for this tool (MIT, with the tool), on a 24 x 24 grid with a 2 px stroke in the
// text colour, so they follow the text's colour and need no file, font or licence notice. Each is hidden from screen
// readers (aria-hidden): the button that holds it carries the name (aria-label, or visible text). Pure data: the page
// puts them in at build time (index.astro) and the scripts when they draw controls.

const P: Record<string, string> = {
  zoomIn: `<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20.5 20.5M10.5 7.5v6M7.5 10.5h6"/>`,
  zoomOut: `<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20.5 20.5M7.5 10.5h6"/>`,
  find: `<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20.5 20.5"/>`,
  fitAll: `<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>`,
  fitY: `<path d="M5 4h14M5 20h14M12 7.5v9M9 10l3-3 3 3M9 14l3 3 3-3"/>`,
  pan: `<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>`,
  boxZoom: `<path d="M3 13V3h12v4" stroke-dasharray="2.5 2.5"/><path d="M3 13h4" stroke-dasharray="2.5 2.5"/><circle cx="14.5" cy="14.5" r="4.5"/><path d="M18 18l3 3"/>`,
  cursorA: `<path d="M8 3v18"/><path d="M8 3h9v5H8"/>`,
  cursorB: `<path d="M8 3v18" stroke-dasharray="3 2.5"/><path d="M8 3h9v5H8"/>`,
  clearCursors: `<path d="M7 3v18M12 9l7 7M19 9l-7 7"/>`,
  prev: `<path d="M15 5l-7 7 7 7"/>`,
  next: `<path d="M9 5l7 7-7 7"/>`,
  up: `<path d="M5 15l7-7 7 7"/>`,
  down: `<path d="M5 9l7 7 7-7"/>`,
  sliders: `<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>`,
  go: `<path d="M19 5v7a3 3 0 0 1-3 3H6M10 11l-4 4 4 4"/>`,
  chevron: `<path d="M6 9l6 6 6-6"/>`,
  collapseAll: `<path d="M6 12l6-6 6 6M6 19l6-6 6 6"/>`,
  expandAll: `<path d="M6 5l6 6 6-6M6 12l6 6 6-6"/>`,
  close: `<path d="M6 6l12 12M18 6 6 18"/>`,
  eye: `<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>`,
  eyeOff: `<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><path d="M4 4l16 16"/>`,
  more: `<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>`,
  help: `<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.3a2.8 2.8 0 1 1 3.9 2.6c-.8.4-1.2 1-1.2 1.9v.6"/><circle cx="12" cy="17.3" r="1.1" fill="currentColor" stroke="none"/>`,
  download: `<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>`,
  upload: `<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>`,
  grid: `<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/>`,
  markers: `<path d="M3 18l6-7 5 4 7-9"/><circle cx="9" cy="11" r="1.9" fill="currentColor"/><circle cx="14" cy="15" r="1.9" fill="currentColor"/><circle cx="21" cy="6" r="1.9" fill="currentColor"/>`,
  trace: `<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2" fill="currentColor"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor"/><circle cx="4.5" cy="18" r="1.2" fill="currentColor"/>`,
  warn: `<path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.2" r="1" fill="currentColor" stroke="none"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  split: `<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M12 4v16"/>`,
  compact: `<path d="M4 4.5h16M4 8.5h16M4 12.5h16M4 16.5h16M4 20.5h16"/>`,
};

export type IconName = keyof typeof P;
export const ICON_NAMES = Object.keys(P);

/** The SVG of an icon, hidden from screen readers; `cls` adds a class (the default size is 1.25em, see style.css). */
export function icon(name: string, cls = ""): string {
  const d = P[name];
  if (!d) throw new Error(`No icon called ${name}`);
  return `<svg class="ic${cls ? ` ${cls}` : ""}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
}
