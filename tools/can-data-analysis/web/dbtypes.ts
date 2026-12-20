// The shared data model for databases (DBC files) and decoded signals. Pure types.
// The DBC parser (dbc.ts) produces a Database; the decoder (decode.ts) turns a frame's bytes into DecodedSignal
// values using a DbMessage; the database set (dbset.ts) merges several databases per channel and finds clashes.
// Nothing here is guessed: a value the file does not give is left out (undefined), never filled with 0.

/** One signal from an SG_ line, with everything later lines add to it. */
export interface DbSignal {
  name: string;
  /** Full name from the SystemSignalLongSymbol attribute, when the file gives one (DBC names are cut to 32 chars). */
  longName?: string;
  /** Start bit as written in the file: Intel = least significant bit; Motorola = most significant bit. */
  startBit: number;
  length: number;
  byteOrder: "intel" | "motorola";      // @1 = Intel (little-endian), @0 = Motorola (big-endian)
  signed: boolean;                       // "-" = signed, "+" = unsigned
  /** SIG_VALTYPE_: 1 = IEEE 754 single (32 bits), 2 = double (64 bits); otherwise an integer. */
  valueType: "int" | "float32" | "float64";
  factor: number;
  offset: number;
  /** Factor and offset exactly as written, so the methods and details views can show them unchanged. */
  factorText: string;
  offsetText: string;
  min: number;
  max: number;
  unit: string;
  receivers: string[];
  /**
   * Multiplexing from the SG_ line: "M" = this signal selects (multiplexor); "m<k>" = present only when the
   * selector equals k; "m<k>M" = both (extended multiplexing).
   */
  mux: { selector: boolean; when: number | null };
  /**
   * Extended multiplexing (SG_MUL_VAL_): this signal is present when signal `selector` has a raw value inside one of
   * `ranges` (inclusive). When a message has SG_MUL_VAL_ lines they decide, not the m<k> value alone.
   */
  muxRanges?: { selector: string; ranges: [number, number][] }[];
  /** Value table (VAL_ line for this signal): raw value as a decimal string -> text. */
  values?: [string, string][];
  comment?: string;
  /** Attributes (BA_ ... SG_) after defaults are applied: name -> value (enum attributes as their text). */
  attrs: Record<string, string | number>;
  /**
   * Names of the attributes in `attrs` that a BA_ line of the file gives (the others come from defaults), so the DBC
   * writer writes them even when equal to the default, as cantools does. Absent: not known (a Database not read from
   * a DBC file).
   */
  attrsInFile?: string[];
  /** 1-based line of the SG_ line in the file. */
  line: number;
}

export interface DbMessage {
  /** Identifier without the DBC's extended marker bit (0x80000000). */
  id: number;
  ext: boolean;
  name: string;
  /** Full name from the SystemMessageLongSymbol attribute, when the file gives one. */
  longName?: string;
  /** Length in bytes from the BO_ line (0 to 64 for CAN FD; J1939 transport messages may say more). */
  length: number;
  sender: string;
  signals: DbSignal[];
  comment?: string;
  attrs: Record<string, string | number>;
  /** As DbSignal.attrsInFile (BO_TX_BU_ is kept in attrs as an attribute too). */
  attrsInFile?: string[];
  /** VFrameFormat attribute as text (StandardCAN, ExtendedCAN, J1939PG, StandardCAN_FD, ExtendedCAN_FD, ...). */
  frameFormat?: string;
  /** Cycle time in ms from GenMsgCycleTime, when given. */
  cycleTimeMs?: number;
  line: number;
}

export interface DbProblem {
  line: number;
  /** Short stable label for counting, e.g. "unknown keyword", "bad SG_ line", "VAL_ for unknown signal". */
  kind: string;
  /** Up to 120 characters of the line. */
  text: string;
}

export interface Database {
  fileName: string;
  /** Text encoding used to read the file ("windows-1252" by default, as cantools does; "utf-8" by choice). */
  encoding: string;
  version: string;
  nodes: string[];
  messages: DbMessage[];
  /** Signals of the pseudo-message VECTOR__INDEPENDENT_SIG_MSG (defined but not sent in any message). */
  unassigned: DbSignal[];
  /** Named value tables (VAL_TABLE_). */
  valueTables: Record<string, [string, string][]>;
  /**
   * Attribute definitions: name -> { object: "" | "BU_" | "BO_" | "SG_" | "EV_", type text, default if any, and for
   * INT, HEX and FLOAT the minimum and maximum exactly as written, when the file gives them }.
   */
  attrDefs: Record<string, { object: string; type: string; enumValues?: string[]; range?: [string, string]; default?: string | number }>;
  /** Database attributes (BA_ with no object), after defaults. */
  attrs: Record<string, string | number>;
  /** As DbSignal.attrsInFile, for the database attributes. */
  attrsInFile?: string[];
  /**
   * Nodes whose name in `nodes` is the long name from SystemNodeLongSymbol: [long name, name on the BU_ line], so the
   * DBC writer can write the file's own short name again.
   */
  nodeShortNames?: [string, string][];
  comment?: string;
  /** Lines the parser could not use or that refer to something missing. Counted and shown; never silently dropped. */
  problems: DbProblem[];
}

/** One signal decoded from one frame. */
export interface DecodedSignal {
  name: string;
  /** Raw value exactly, as a decimal string (signals up to 64 bits; floats: the IEEE value's shortest decimal). */
  raw: string;
  /** Physical value = raw x factor + offset, as a 64-bit float; null when it cannot be computed (see note). */
  phys: number | null;
  unit: string;
  /** Value table text for this raw value, when there is one. */
  text?: string;
  /**
   * Why the value is missing or needs care, in words: "frame shorter than the signal", "raw value above 2^53:
   * physical value rounded", ... Absent when there is nothing to say.
   */
  note?: string;
}
