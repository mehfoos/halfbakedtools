// An adjustable drawing on an equation's page, made at build time: the drawing at its starting values, a slider for each symbol, and the
// questions. live-page.ts brings it to life.
import { esc } from "../format.ts";
import { symHtml } from "../render.ts";
import { labelOfUnit } from "../model.ts";
import type { Entry } from "../records.ts";
import { say, startOf, type Control } from "./core.ts";
import { liveOf, setOf } from "./index.ts";

function slider(c: Control, id: string): string {
  if (c.min === c.max) return "";
  const unit = labelOfUnit(c.unit), at = `l-${id}-${c.s}`;
  const marks = (c.marks ?? []).map(([name, x]) => `<button type="button" class="link" data-jump="${c.s}" data-to="${x}">${esc(name)}</button>`).join(" ");
  return `<div class="pe-slide"><label for="${at}"><span class="pe-fsym">${symHtml(c.s)}</span> <span>${esc(c.name)}</span></label><output data-now="${c.s}" for="${at}">${esc(say(c.start, c.unit, 4))}</output>
    <input type="range" id="${at}" data-slide="${c.s}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.start}" aria-valuetext="${esc(say(c.start, c.unit, 4))}"${unit ? ` data-label="${esc(unit)}"` : ""}>${marks ? `<span class="pe-marks">Set to: ${marks}</span>` : ""}</div>`;
}

export function liveHtml(e: Entry): string {
  const l = liveOf(e.id);
  if (!l) return "";
  const v = startOf(l), more = l.controls.filter((c) => c.more).map((c) => slider(c, l.id)).join("");
  return `<div class="pe-live" data-live="${l.id}" data-set="${setOf(l)}" data-entry="${e.id}">
    <h3>${esc(l.title)}</h3>
    <div class="pe-livebox">
      <div class="pe-liveview">
        <div class="pe-picture"><svg viewBox="0 0 ${l.w} ${l.h}" role="img" aria-label="${esc(`${l.title}. ${l.says(v)}`)}"><g class="pp-stage">${l.draw(v, l.still ?? 0)}</g></svg></div>
        <p class="pe-liveanswer pe-js" data-answer></p>
        <p class="pe-says" data-says>${esc(l.says(v))}</p>
        <p class="pe-tell pe-js" data-tell aria-live="polite"></p>
      </div>
      <div class="pe-livepanel pe-js">
        ${l.controls.filter((c) => !c.more).map((c) => slider(c, l.id)).join("")}
        ${more ? `<details class="pe-livemore"><summary>More to change</summary><div class="details-body">${more}</div></details>` : ""}
        <p class="pe-livebuttons">${l.moves ? `<button type="button" class="primary" data-play>Play</button>` : ""}${l.keeps ? `<button type="button" data-keep>Keep this one to compare</button>` : ""}<button type="button" data-restart>Start again</button></p>
        <p class="muted" data-apart hidden></p>
      </div>
    </div>
    <div class="pe-guesses pe-js"><p><b>Guess first, then press</b></p>${l.guesses.map((g, i) => `<div><button type="button" data-guess="${i}">${esc(g.ask)}</button></div>`).join("")}</div>
    <p class="pe-livenote">${esc(l.caption)} <span class="pe-js">${l.handle ? "You can also drag the brown ring. " : ""}The sliders also fill in the <a href="#calculator">calculator below</a>, and numbers you type there show here. The starting values are only examples.</span></p>
  </div>`;
}
