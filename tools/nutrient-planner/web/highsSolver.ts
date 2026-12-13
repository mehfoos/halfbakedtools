// Adapter between the planner and the HiGHS WebAssembly solver.
import type { SolveOptions, SolveResult, Solver } from "./solver.ts";

type Columns = Record<string, { Primal: number; Dual?: number }>;
type Model = {
  options: { set: (o: Record<string, unknown>) => void };
  info: { get: (name: string) => unknown };
  getColByName: (name: string) => number;
  getColName: (i: number) => string;
  setSolution: (s: { indices: number[]; values: number[] }) => unknown;
  run: () => unknown;
  getModelStatus: () => number;
  getSolution: () => { colValue: Float64Array };
  dispose: () => void;
};
type Highs = {
  solve: (lp: string, opts?: Record<string, unknown>) => { Status: string; Columns: Columns };
  createModel?: (source: { format: "lp"; data: string }) => Model;
};

// The persistent model reports a status code; the planner uses the one-shot API's names for them.
const STATUS: Record<number, string> = { 7: "Optimal", 8: "Infeasible", 9: "Primal infeasible or unbounded", 10: "Unbounded", 13: "Time limit reached" };

/**
 * `timeLimitSeconds` is each search's limit. A first pass (`opts.share`, see solver.ts SHORTLIST) gets that share of
 * it; the call that follows a first pass gets what is left (`opts.spent`), so a search takes no longer than before.
 * Every call gets at least half a second. `opts.cutoff` is HiGHS's objective bound: only plans below it are looked for
 * (solver.ts LAYERS); with no such plan the search ends "Infeasible", or "Optimal" with a plan at or above it.
 *
 * The search stops once it is within 0.003 of the best possible objective (0.3% of one target). That is
 * tight enough for the mild preference for familiar foods (worth up to 0.01 a plan) to take effect.
 */
export function makeSolver(highs: Highs, timeLimitSeconds = 10): Solver {
  return async (lp: string, opts: SolveOptions = {}): Promise<SolveResult> => {
    const limit = Math.max(0.5, opts.share ? timeLimitSeconds * opts.share : timeLimitSeconds - (opts.spent ?? 0));
    const options = { time_limit: limit, mip_rel_gap: 1e-3, mip_abs_gap: 0.003, output_flag: false, ...(opts.cutoff !== undefined ? { objective_bound: opts.cutoff } : {}) };
    if (opts.start && highs.createModel) {
      // A starting plan needs the persistent model. HiGHS checks the plan and ignores it if it breaks a rule.
      const model = highs.createModel({ format: "lp", data: lp });
      try {
        model.options.set(options);
        const names = Object.keys(opts.start);
        model.setSolution({ indices: names.map((n) => model.getColByName(n)), values: names.map((n) => opts.start![n]) });
        model.run();
        const values: Record<string, number> = {};
        if (Number(model.info.get("primal_solution_status")) === 2) {   // 2: holds a plan that keeps every rule
          const x = model.getSolution().colValue;
          for (let i = 0; i < x.length; i++) values[model.getColName(i)] = x[i];
        }
        return { status: STATUS[model.getModelStatus()] ?? "Other", values, objective: Number(model.info.get("objective_function_value")) };
      } finally {
        model.dispose();
      }
    }
    const r = highs.solve(lp, options);
    const values: Record<string, number> = {};
    const duals: Record<string, number> = {};
    for (const [name, col] of Object.entries(r.Columns ?? {})) {
      values[name] = col.Primal;
      if (typeof col.Dual === "number") duals[name] = col.Dual;
    }
    return { status: r.Status, values, duals, objective: r.ObjectiveValue };
  };
}
