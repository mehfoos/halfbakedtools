// Plays the drawings on an equation's page. Nothing moves until the reader presses Play.
import { PICTURES } from "./pictures.ts";

for (const box of document.querySelectorAll<HTMLElement>(".pe-picture[data-picture]")) {
  const p = PICTURES[Number(box.dataset.picture)], stage = box.querySelector("svg g.pp-stage")!, button = box.querySelector("button");
  if (!p.loop || !button) continue;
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
