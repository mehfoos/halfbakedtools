// Words and numbers shared by the calculators that can begin from a starting view (rate, period). Not a calculator.
import { num, whole } from "../format.ts";

/** A part of a sum in the working: a whole number as it is, any other with six figures so that the sum still adds up. */
export const part = (x: number): string => (Math.abs(x - Math.round(x)) < 1e-9 * Math.max(1, x) ? whole(x) : num(x, 6));

/** The line that starts "What to expect next" when there is a starting view. */
export const VIEW_START = "These figures start from every rate being equally plausible, add your starting view as if it were earlier results, then add what you counted.";

/**
 * What the starting view amounts to before any count. The view is the peak of the starting curve, not its average,
 * because the flat start stays in: so the average is said whenever it reads differently from the view.
 * `view` is the view as the visitor typed it, `same` whether the two round to the same figure.
 */
export const startAverage = (view: string, average: string, same: boolean): string[] => (same ? []
  : [`On its own, this start averages ${average}, not ${view}. Your ${view} is taken as the most plausible single rate. Some weight stays on every other rate, and the less your view is worth, the more.`]);

/** The last line under the answer. `same`: the range reads the same as it would without the starting view. */
export const viewWarning = (same: boolean): string => same ? "Next to a count this size, your starting view makes almost no difference."
  : "Your starting view moved the answer. If it was wrong, or came from a different setting, so is this range. The more you count, the less it matters.";

/** The rows of a plan's table: how many are allowed, with the visitor's own number among them. */
export const allowed = (c: number): number[] => (c <= 3 ? [0, 1, 2, 3] : [0, c - 1, c, c + 1]);
