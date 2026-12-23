// Show and hide: the Files, Databases and Project sections, and each file and database in them. A button with aria-expanded
// names what it shows or hides (aria-controls); collapsing only hides, so nothing is read again and nothing is lost.
// Browser only.

/** Shows (open) or hides the body a toggle button controls, and marks its entry (class "collapsed"). */
export function setExpanded(btn: HTMLElement, open: boolean): void {
  btn.setAttribute("aria-expanded", String(open));
  const body = document.getElementById(btn.getAttribute("aria-controls") ?? "");
  if (body) body.hidden = !open;
  btn.closest(".file, .panel")?.classList.toggle("collapsed", !open);
}

/**
 * Wires the section toggles (.ptoggle), the entry toggles (.ftoggle) and the "collapse / expand every …" buttons
 * (data-all, data-list) inside the given sections.
 */
export function initCollapse(sections: HTMLElement[]): void {
  for (const sec of sections) {
    sec.addEventListener("click", (e) => {
      const t = e.target as HTMLElement;
      const tog = t.closest("button.ptoggle, button.ftoggle") as HTMLElement | null;
      if (tog && sec.contains(tog)) { setExpanded(tog, tog.getAttribute("aria-expanded") !== "true"); return; }
      const all = t.closest("button[data-all]") as HTMLElement | null;
      if (!all) return;
      const list = document.getElementById(all.dataset.list ?? "");
      for (const b of list?.querySelectorAll<HTMLElement>(":scope > .file > .fhead > button.ftoggle") ?? []) setExpanded(b, all.dataset.all === "expand");
    });
  }
}
