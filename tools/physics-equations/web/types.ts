// Shared types of the physics-equations engine. Every other module imports these.

/** A node of a parsed formula. Built only by expr.ts (parse or the small builders there). */
export type Node =
  | { t: "num"; v: number; text: string } // text: the number as written ("2", "0.5", "6.67e-11")
  | { t: "sym"; name: string } // a variable or constant, e.g. "v_0", "theta", "G"; "pi" is built in
  | { t: "neg"; x: Node }
  | { t: "bin"; op: "+" | "-" | "*" | "/" | "^"; l: Node; r: Node }
  | { t: "call"; fn: string; args: Node[] };

/** rel: how the sides compare, when not "=": at least, or at most. Such a formula is shown; a calculator needs a form with "=" (calc). */
export type Equation = { lhs: Node; rhs: Node; rel?: ">=" | "<=" };

/** Exponents of the seven SI base dimensions, in this order: length, mass, time, electric current,
 *  thermodynamic temperature, amount of substance, luminous intensity. */
export type Dim = readonly [number, number, number, number, number, number, number];

/** Functions the evaluator can compute (one argument each). */
export const EVAL_FUNCTIONS = ["sqrt", "sin", "cos", "tan", "asin", "acos", "atan", "sinh", "cosh", "exp", "ln", "log10", "abs"] as const;

/** Functions that exist only to write statement-only equations (derivatives, vectors, integrals).
 *  They can be printed and dimension-checked, never evaluated or solved.
 *  deriv(y, x): derivative of y with respect to x.   diff(x): the differential dx.
 *  vec(x): a vector.   unit(x): a unit vector.   mag(x): the magnitude |x|.   dot(a, b): scalar product.   cross(a, b): vector product.
 *  deriv2(y, x): second derivative of y with respect to x.   pderiv2(y, x): the same, as a partial derivative.
 *  pderiv(y, x): partial derivative.   mean(x): the average of x, a bar over it.   oint(f, x): integral round a closed path or over a closed surface.
 *  limit(y, x, a): the value y comes to as x goes to a.
 *  Where x is a vector, vec(x), an integral prints a dot before its element: oint(vec(E), vec(A)).
 *  integral(f, x) or integral(f, x, a, b): integral of f with respect to x, optionally from a to b. */
export const DISPLAY_FUNCTIONS = ["deriv", "diff", "vec", "unit", "mag", "dot", "cross", "integral", "deriv2", "pderiv2", "pderiv", "oint", "mean", "limit"] as const;
