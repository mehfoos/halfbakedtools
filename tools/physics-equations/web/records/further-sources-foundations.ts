// The second source of the entries added with the foundations, in the form of further-sources.ts.
// All of these were read on 24 and 25 December 2026, in the source's own files.
import type { Further } from "./further-sources.ts";

export const FURTHER_FOUNDATIONS_DATE = "2026-12-24";

export const FURTHER_FOUNDATIONS: Record<string, Further> = {
  "line-element": { ref: "gourgoulhon-bh", where: "chapter \"General framework\", \"General settings\", and \"Massive particles\" for the time on a clock", note: "It uses the opposite signs and sets c = 1." },
  "identical-particles": { ref: "openstax-up3", where: "section 11.1, \"Classification by spin\"", note: "It gives both signs side by side, as ψ → −ψ and ψ → +ψ." },
  "geodesic-equation": { ref: "rubilar-rg", where: "chapter \"Motivaciones para RG: Relatividad Especial y Gravitación newtoniana\", \"Observadores acelerados y gravedad: Versión relativista\" (LaTeX label tsrni)", note: "It gets the equation by writing motion without a force in the coordinates of an observer who accelerates." },
  "conservation-of-charge": { ref: "jonsson-em2", where: "lecture 4, the law that charge cannot disappear (\"Lagen om att laddning inte kan försvinna\")", note: "It writes the charge inside as the charge density added up over the volume." },
  "dirac-equation": { ref: "tissino-tp", where: "\"Dirac equation coupled to an external EM field\" (file apr06)", note: "It includes the effect of electric and magnetic fields, which are absent here, writes the equation in space, and uses units in which ħ and c are 1." },
};
