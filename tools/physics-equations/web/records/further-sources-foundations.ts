// The second source of the entries added with the foundations, in the form of further-sources.ts.
// All of these were read on 24 December 2026, in the source's own files.
import type { Further } from "./further-sources.ts";

export const FURTHER_FOUNDATIONS_DATE = "2026-12-24";

export const FURTHER_FOUNDATIONS: Record<string, Further> = {
  "geodesic-equation": { ref: "rubilar-rg", where: "chapter \"Campo Gravitomagnético\", first equation of the section on the geodesic equation in terms of the potentials (LaTeX label geo)", note: "It allows any parameter along the path, which adds a term on the right side. For a suitable parameter, such as the time on the falling clock, this term is zero." },
  "conservation-of-charge": { ref: "jonsson-em2", where: "lecture 4, the law that charge cannot disappear (\"Lagen om att laddning inte kan försvinna\")", note: "It writes the charge inside as the charge density added up over the volume." },
  "dirac-equation": { ref: "tissino-tp", where: "\"Dirac equation coupled to an external EM field\" (file apr06)", note: "It includes the effect of electric and magnetic fields, which are absent here, writes the equation in space, and uses units in which ħ and c are 1." },
};
