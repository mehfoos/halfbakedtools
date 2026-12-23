// Plays the drawings on an equation's page. Nothing moves until the reader presses Play.
import type { Picture } from "./pictures/draw.ts";

const LOAD: Record<string, () => Promise<Picture[]>> = {
  mechanics: () => import("./pictures/mechanics.ts").then((m) => m.MECHANICS),
  waves: () => import("./pictures/waves.ts").then((m) => m.WAVES),
  random: () => import("./pictures/random.ts").then((m) => m.RANDOM),
  flow: () => import("./pictures/flow.ts").then((m) => m.FLOW),
  reactors: () => import("./pictures/reactors.ts").then((m) => m.REACTORS),
  chaos: () => import("./pictures/chaos.ts").then((m) => m.CHAOS),
  machines: () => import("./pictures/machines.ts").then((m) => m.MACHINES),
  guided: () => import("./pictures/guided.ts").then((m) => m.GUIDED),
  beams: () => import("./pictures/beams.ts").then((m) => m.BEAMS),
  solids: () => import("./pictures/solids.ts").then((m) => m.SOLIDS),
  heat: () => import("./pictures/heat.ts").then((m) => m.HEAT),
  electricity: () => import("./pictures/electricity.ts").then((m) => m.ELECTRICITY),
  magnetism: () => import("./pictures/magnetism.ts").then((m) => m.MAGNETISM),
  optics: () => import("./pictures/optics.ts").then((m) => m.OPTICS),
  modern: () => import("./pictures/modern.ts").then((m) => m.MODERN),
  structures: () => import("./pictures/structures.ts").then((m) => m.STRUCTURES),
  body: () => import("./pictures/body.ts").then((m) => m.BODY),
  nerves: () => import("./pictures/nerves.ts").then((m) => m.NERVES),
  imaging: () => import("./pictures/imaging.ts").then((m) => m.IMAGING),
  plasmas: () => import("./pictures/plasmas.ts").then((m) => m.PLASMAS),
  stars: () => import("./pictures/stars.ts").then((m) => m.STARS),
  space: () => import("./pictures/space.ts").then((m) => m.SPACE),
  gravity: () => import("./pictures/gravity.ts").then((m) => m.GRAVITY),
  "flow-heat": () => import("./pictures/flow-heat.ts").then((m) => m.FLOW_HEAT),
  frames: () => import("./pictures/frames.ts").then((m) => m.FRAMES),
  analytical: () => import("./pictures/analytical.ts").then((m) => m.ANALYTICAL),
  reactions: () => import("./pictures/reactions.ts").then((m) => m.REACTIONS),
  solutions: () => import("./pictures/solutions.ts").then((m) => m.SOLUTIONS),
  statistical: () => import("./pictures/statistical.ts").then((m) => m.STATISTICAL),
};
for (const box of document.querySelectorAll<HTMLElement>(".pe-picture[data-picture]")) {
  const button = box.querySelector("button"), stage = box.querySelector("svg g.pp-stage")!;
  if (!button) continue;
  const [set, i] = box.dataset.picture!.split(":"), p = (await LOAD[set]())[Number(i)];
  let t = p.still, last = 0, frame = 0;
  const step = (now: number): void => {
    t = (t + Math.min(now - last, 100) / 1000) % p.loop!;
    last = now;
    stage.innerHTML = p.draw(t);
    frame = requestAnimationFrame(step);
  };
  button.hidden = false;
  button.addEventListener("click", () => {
    if (frame) { cancelAnimationFrame(frame); frame = 0; } else { last = performance.now(); frame = requestAnimationFrame(step); }
    button.textContent = frame ? "Pause" : "Play";
  });
}
