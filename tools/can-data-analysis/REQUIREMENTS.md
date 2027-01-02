# CAN data analysis: requirements

What the tool shall do, written from what it did on 2 January 2027. Requirements shared with other tools are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Reasons are in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Let engineers open CAN bus logs in the browser, decode them, plot signals, find problems and convert
files, without uploading them.

**Not in scope.** Live connections to a bus, and sending frames. MF4, Kvaser KME and CSV logs aren't read yet.

The shared requirements for tools that open visitors' files apply here (`docs/REQUIREMENTS.md`, section 4).

## 1. Opening logs

- **CAN-101** The tool shall open Vector ASC and BLF, PEAK TRC and candump logs, for classic CAN and CAN FD, several at
  once. The format shall be recognised from the content. ✓
- **CAN-102** Lines or blocks it can't read shall be counted and shown, and the rest still read. ✓
- **CAN-103** Logs larger than memory shall still open. The visitor shall be able to set the memory budget. ✓ (the
  budget)
- **CAN-104** Long work shall run in the background, show progress and be cancellable.
- **CAN-105** Files shall be lined up by an event, one after another, or all from zero. Only shown times move, and an
  assumed order shall say that it is assumed. ✓ (the lining up)
- **CAN-106** A made-up example, labelled as made up, shall be offered to visitors with no log to hand. ✓

## 2. Layout

- **CAN-201** The tabs shall be Set-up, Overview, Trace, Plots, Diagnostics, Convert and Calculated. All but Set-up
  shall wait until a log is open.
- **CAN-202** The tab bar shall stay in view, with a compact view and, on wide windows, trace and plots side by side.
- **CAN-203** Common actions shall have keys, listed under the help buttons, without taking over the browser's own
  find.
- **CAN-204** Removing files, databases or plotted signals shall be undoable.
- **CAN-205** Overview shall show what the log holds and its main findings, each leading to the place in the trace. ✓
  (the findings)

## 3. Databases and decoding

- **CAN-301** The tool shall decode signals with DBC files, for Intel and Motorola byte order, signed and
  floating-point values, value tables, and simple and extended multiplexing. ✓
- **CAN-302** Databases shall be assignable to channels. Where two define the same message differently, the visitor
  shall be told and able to choose. ✓
- **CAN-303** J1939 shall be read: PGN and addresses, transport sessions, fault code messages (DM1 and DM2), requests
  and address claims. ✓
- **CAN-304** The visitor's own copy of SAE's Digital Annex shall be readable. Signals that can't be placed exactly
  shall be listed with the reason, and the Annex shall never be included in a saved configuration. ✓ (the reading)
- **CAN-305** The page shall say that the J1939 rules haven't been checked against the SAE standards.
- **CAN-306** A database shall be savable as a DBC file, with a list of what DBC can't hold. ✓

## 4. Trace

- **CAN-401** Every frame shall be shown, in time order or one row per identifier, with its decoded signals. ✓
- **CAN-402** The visitor shall be able to filter by identifier, message, J1939 field, channel, type, direction and
  time, search the rows, and go to a row or time. ✓

## 5. Plots

- **CAN-501** Signals shall be drawn against time or each other, as steps that hold each value until the next sample.
  Missing values shall break the line.
- **CAN-502** However far the view is zoomed out, the highest and lowest real samples shall still show. ✓
- **CAN-503** Two cursors shall give values and differences.
- **CAN-504** Plots shall be exportable as pictures, a report, or one interactive page with the exact samples, which
  can't connect to anything. ✓ (the exact samples)

## 6. Diagnostics

- **CAN-601** Fault codes shall be shown with when they were active and the gaps in what is known. ✓
- **CAN-602** Bus health shall be shown: gaps, wrong lengths, load and errors. The limits shall be the visitor's or the
  database's, and shown. ✓
- **CAN-603** Fault texts shall come from the visitor's table, then the databases, then built-in words. ✓ (the built-in
  words)

## 7. Converting

- **CAN-701** Logs shall be convertible between the formats the tool reads, with filters. Anything a format can't hold
  shall be counted. ✓
- **CAN-702** Signals shall be exportable to CSV and Excel, each at its own times (the default) or on a shared time
  base. ✓
- **CAN-703** Filled values shall be labelled as filled, not measured, with the method written in the file. Values in
  between shall never be worked out for signals that are on or off, have named values or are whole numbers. ✓
- **CAN-704** Nothing shall be converted from a file that is still being read.

## 8. Calculated signals

- **CAN-801** The visitor shall be able to make signals from formulas, checked as they type, and use them in plots,
  exports and other formulas. ✓ (the formulas)
- **CAN-802** A missing input shall give a missing result unless it can't change the answer. Dividing by zero shall
  give a missing result. ✓

## 9. Keeping the work

- **CAN-901** Every setting in every tab shall be savable in one configuration file. It shall hold file names and
  checksums, not the logs, and the database text only if the visitor asks. Older versions shall still load. ✓
- **CAN-902** On loading, files shall be matched by checksum, and anything that can't be put back shall be listed.
- **CAN-903** Remembering files on the device shall be optional and off by default.
- **CAN-904** The tool shall also be one downloadable file that works offline. ✓ (that it blocks every connection)

## Known gaps

- Saved files haven't been opened in Vector's or PEAK's own tools, and no real J1939 log or Digital Annex has been
  tried. `J1939-CHECKLIST.md` lists what to check against the standards.
- Screen readers, Safari, Firefox and real phones haven't been tried.
