// The shared shape of one decoded signal over time, used by plots, export, diagnostics and (later) calculated
// signals. Pure types.

export interface Series {
  /** Unique label, e.g. "<channel>/<message>/<signal>" as the page builds it. */
  key: string;
  name: string;
  unit: string;
  /** Sample times in ns on the view's timeline (file time plus any offset), ascending. */
  t: Float64Array;
  /** Physical values. NaN means no value for that frame (NA: shown as "NA", never as 0, never drawn as a point). */
  v: Float64Array;
  /**
   * Value table (raw value as decimal string -> text), when the signal has one: plots draw state bands. Keyed by RAW
   * value, while `v` holds physical values: the physical value of a table entry is raw x factor + offset (below).
   */
  values?: [string, string][];
  /** The signal's scaling, so that a value-table entry (raw) can be matched to a physical value. Absent = 1 and 0. */
  factor?: number;
  offset?: number;
  /** True when every value is a whole number from an integer signal with factor 1 and offset 0 (no linear fill). */
  integer?: boolean;
  /** Signal length in bits (1-bit signals and value-table signals allow only previous-value fill on export). */
  bits?: number;
  /** A calculated signal's formula (calc.ts); absent for decoded signals. */
  formula?: string;
}
