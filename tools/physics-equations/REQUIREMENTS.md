# Physics equations: requirements

What the tool shall do, written from what it did on 2 January 2027. Requirements shared with other tools are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Reasons are in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Show what an equation means, when it holds, where it comes from and what it gives for the visitor's
numbers, and how equations connect.

**Not in scope.** Pure mathematics, full derivations, solving differential equations in general, and values to design
real things with.

## 1. Finding an equation

- **PHYS-101** One search box shall find equations by name, other names, quantity, symbol and topic, however they are
  typed. ✓
- **PHYS-102** The contents shall open on the foundations, then the key laws, then everything, and also be browsable by
  subject, topic and quantity. ✓ (subjects and topics)
- **PHYS-103** "Find by quantities" shall take what the visitor wants and what they have, and list the equations that
  link them, closest first, including useful pairs of equations. ✓
- **PHYS-104** Pages shall work without JavaScript, except for calculators, graphs, moving drawings, the map and
  search.

## 2. Each equation's page

- **PHYS-201** The order shall be: formula, when it holds, symbols with the calculator, graph, drawing, connections,
  then dimensions, sources and checks folded.
- **PHYS-202** Every symbol in the formula shall be explained, with its unit and quantity. ✓
- **PHYS-203** The conditions the equation holds under shall always be shown.
- **PHYS-204** Simple and fuller versions of one equation shall be linked, with what the simple one leaves out. ✓ (that
  the fuller one approaches the simple one)
- **PHYS-205** Each page shall say whether it has been read twice against its source and compared with a second one.

## 3. Calculator and graph

- **PHYS-301** The calculator shall find any symbol from the others, and show every valid answer, with a reason for any
  it leaves out. ✓
- **PHYS-302** Inputs shall start empty, apart from constants. Common values with sources, the source's own example and
  values from the tables shall be one choice away.
- **PHYS-303** Equations shall use SI units, with other units offered for input and results. ✓
- **PHYS-304** The source's worked example shall be reproduced to the figures it prints. ✓
- **PHYS-305** An equation about rates of change shall say that it can't be worked with plain numbers, and offer its
  solved cases instead.
- **PHYS-306** Graphs shall let the visitor set the range and use a log axis, and shall never join a curve across a
  break. ✓ (the breaks)
- **PHYS-307** What is entered shall be kept in the page address. ✓

## 4. Drawings

- **PHYS-401** A drawing shall be added only where it helps, follow the formula, and have a description in words. ✓
  (the last two)
- **PHYS-402** Moving drawings shall stay still until Play is pressed.
- **PHYS-403** Adjustable drawings shall share their values with the calculator, and offer something to guess first.

## 5. Connections and map

- **PHYS-501** Every link between two equations shall say what it is, with a source or a note that it has none. ✓
- **PHYS-502** Each equation shall be marked by the weakest thing it rests on: foundations, a starting principle, a
  measured law, a model, or not connected yet. ✓
- **PHYS-503** Equations with the same mathematical form shall be listed together, with a note that this doesn't mean
  that the physics is related. ✓ (the forms)
- **PHYS-504** The map shall offer four views of the same links (Atlas, Step by step, From one equation, From the key
  equations), each linkable. ✓
- **PHYS-505** On a short window the map's controls shall stay in view.

## 6. Tables and shapes

- **PHYS-601** Tables of measured values shall keep the digits the source prints. A range shall be offered as its two
  ends, never a middle value. ✓ (the digits)
- **PHYS-602** A printed value that contradicts another source shall be shown, marked with the reason, and not offered
  to the calculators.
- **PHYS-603** Choosing a material in a calculator shall fill in its other properties from the same material, say so,
  and be undoable. ✓ (the filling)
- **PHYS-604** Shapes shall work out moments of inertia, areas and stiffness from their sizes, for use in the
  calculators. ✓

## 7. Records

- **PHYS-701** Every equation shall have at least two sources.
- **PHYS-702** Both sides and every term of each equation shall have matching dimensions. ✓
- **PHYS-703** Batches of equations may go live once their checks pass, without a preview.

## Known gaps

- Some equations aren't connected to anything yet, and some links need a source (`README.md`).
- Real phones, Safari, Firefox and screen readers haven't been tried with the adjustable drawings.
