// Oscillations, waves and sound.
import { arrow, dot, line, n, path, range, sym, text, type Picture } from "./draw.ts";

// ---------- simple harmonic motion ----------
const swing: Picture = {
  entries: ["shm-position"], title: "A weight on a spring, and its position in time", w: 360, h: 210, still: 0.7, loop: 6,
  alt: "A weight hangs from a spring and moves up and down between two dashed lines marked A and minus A. Beside it a cosine curve shows its position against time, with a dot at the same height as the weight.",
  caption: "The height of the weight, drawn against time, is a cosine curve. Here it is let go from the top, at x = A, so the phase φ is 0.",
  draw(t) {
    const mid = 118, A = 52, T = 3, w = (2 * Math.PI) / T, x = A * Math.cos(w * t), y = mid - x, left = 118, per = 72;
    const top = 14, turns = 9, end = y - 13;
    const spring: [number, number][] = [[52, top], ...range(0, turns * 2, turns * 2).slice(1, -1).map((i): [number, number] => [52 + (i % 2 ? 11 : -11), top + 6 + ((end - top - 12) * i) / (turns * 2)]), [52, end]];
    let s = line(24, top, 80, top, "pp-ground") + path(spring, "pp-line") + `<rect x="34" y="${n(y - 13)}" width="36" height="26" rx="3" class="pp-block"/>`;
    s += line(left, mid - A, 350, mid - A, "pp-thin pp-dash") + line(left, mid + A, 350, mid + A, "pp-thin pp-dash") + arrow(left, mid, 352, mid, "pp-thin", 7) + arrow(left, mid + A + 14, left, mid - A - 18, "pp-thin", 7);
    s += text(110, mid - A + 4, sym("A"), "end") + text(110, mid + 4, "0", "end") + text(110, mid + A + 4, `−${sym("A")}`, "end") + text(left + 9, mid - A - 12, sym("x"), "start") + text(348, mid + 17, sym("t"));
    s += path(range(0, 6, 90).map((u) => [left + u * per * 0.5, mid - A * Math.cos(w * u)]), "pp-a");
    return s + line(70, y, left + t * per * 0.5, y, "pp-c pp-dots") + dot(left + t * per * 0.5, y, 5.5, "pp-a pp-full");
  },
};

// ---------- standing wave ----------
const standing: Picture = {
  entries: ["standing-wave"], title: "Two waves that pass through each other", w: 360, h: 210, still: 0.4, loop: 4,
  alt: "Two equal waves, one dashed and one dotted, travel in opposite directions. Their sum, a thick line, swings up and down in place between fixed points called nodes.",
  caption: "The dashed wave moves to the right and the dotted one to the left. The thick line is their sum. It never moves at the nodes, marked with dots, and swings by up to 2A halfway between them.",
  draw(t) {
    const x0 = 20, L = 320, k = (2 * Math.PI * 1.5) / L, w = (2 * Math.PI) / 4, A = 34, mid = 104;
    const wave = (f: (x: number) => number, cls: string): string => path(range(0, L, 96).map((x) => [x0 + x, mid - f(x)]), cls);
    let s = line(x0, mid, x0 + L, mid, "pp-thin");
    s += wave((x) => 2 * A * Math.sin(k * x), "pp-thin pp-dash") + wave((x) => -2 * A * Math.sin(k * x), "pp-thin pp-dash");
    s += wave((x) => A * Math.sin(k * x - w * t), "pp-b pp-dash") + wave((x) => A * Math.sin(k * x + w * t), "pp-c pp-dots") + wave((x) => 2 * A * Math.sin(k * x) * Math.cos(w * t), "pp-a pp-thick");
    for (const i of [0, 1, 2, 3]) s += dot(x0 + (i * L) / 3, mid, 4.5, "pp-a pp-full");
    const ax = x0 + L / 6;
    return s + arrow(ax, mid, ax, mid - 2 * A, "pp-line", 7) + text(ax + 7, mid - 2 * A - 8, `2${sym("A")}`, "start") + text(x0 + L / 3, 200, "node", "middle", "pp-small") + line(x0 + L / 3, mid + 8, x0 + L / 3, 187, "pp-thin");
  },
};

// ---------- Doppler effect ----------
const siren: Picture = {
  entries: ["doppler-effect", "doppler-moving-source"], title: "Sound from a moving source", w: 360, h: 220, still: 5.2, loop: 7,
  alt: "Circles of sound spread from a source that moves to the right. Ahead of it the circles are crowded together, and behind it they are spread out.",
  caption: "The source sends out circles at a steady rate, but moves on between one and the next. Ahead of it they arrive more often, which is a higher pitch. Behind it they arrive less often. Here the source moves at half the speed of sound.",
  draw(t) {
    const v = 44, vs = v / 2, T = 0.62, y = 104, at = (u: number): number => 70 + vs * u;
    let s = "";
    for (let u = Math.floor(t / T) * T; u >= -6; u -= T) { const r = v * (t - u); if (r > 1 && r < 330) s += dot(at(u), y, r, "pp-ring"); }
    s = `<clipPath id="pp-sky"><rect width="360" height="190"/></clipPath><g clip-path="url(#pp-sky)">${s}</g>` + dot(at(t), y, 7, "pp-b pp-full") + arrow(at(t) + 10, y, at(t) + 44, y, "pp-b");
    return s + text(at(t) + 28, y - 9, sym("v", "s"), "middle", "pp-on") + text(8, 210, "behind: lower pitch", "start", "pp-small") + text(352, 210, "ahead: higher pitch", "end", "pp-small");
  },
};

export const WAVES: Picture[] = [swing, standing, siren];
