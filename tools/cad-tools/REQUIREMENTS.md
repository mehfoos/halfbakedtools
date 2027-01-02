# 3D CAD: requirements

What the tool shall do, written from what it did on 2 January 2027. Requirements shared with other tools are in
[`docs/REQUIREMENTS.md`](../../docs/REQUIREMENTS.md), which also explains the IDs and the ✓ (an automated test checks
it). Reasons are in [`DECISIONS.md`](DECISIONS.md).

**Purpose.** Open a STEP file without CAD software, turn it around, measure it exactly, and save a smaller or
simplified copy, without uploading it.

**Not in scope.** Designing or editing parts, and IGES files. It is made for a computer: phones get the basics.

The shared requirements for tools that open visitors' files apply here (`docs/REQUIREMENTS.md`, section 4).

## 1. Opening

- **CAD-101** The tool shall open STEP files, zipped or not, with their exact geometry, tree, names and colours. ✓
  (tree and names)
- **CAD-102** Sizes shall be shown in millimetres, whatever unit the file uses. ✓
- **CAD-103** STL, OBJ, PLY, glTF/GLB and 3MF files shall open for viewing and simple measuring only. Compressed GLB
  files shall open too. ✓ (compressed GLB)
- **CAD-104** Several STEP files shall be openable together, and each whole file movable and turnable. ✓
- **CAD-105** Large assemblies shall show their tree first, then their parts, biggest first. ✓
- **CAD-106** Test models shall be offered.

## 2. Viewing

- **CAD-201** The visitor shall be able to turn, move and zoom by mouse or touch, and use standard views, a grid and
  edges.
- **CAD-202** The tree shall let them hide, show and isolate parts.
- **CAD-203** A section view shall cut the model. The page shall say that the cut is only drawn.
- **CAD-204** Views shall be savable and playable as a tour or turntable, with an optional video. They shall last only
  until another file is opened.

## 3. Measuring

- **CAD-301** For STEP files, measurements shall come from the exact geometry, not the drawn triangles. ✓
- **CAD-302** They shall cover the overall size, the smallest rotated box, a face (holes, arcs, area), two faces
  (distance and angle), two points, and volume, mass and centre of mass. ✓ (all but the points and centre of mass)

## 4. Saving

- **CAD-401** The visitor shall be able to save the parts shown as STEP, STL or GLB, with a choice of unit and triangle
  detail. ✓ (the formats)
- **CAD-402** A saved STEP shall keep the tree, positions, colours and names, unless the visitor chooses otherwise. ✓
  (the structure)
- **CAD-403** Options shall be to remove small parts, fill small holes, compress GLB, and zip. A part where filling
  fails shall be kept and counted. ✓ (the options)
- **CAD-404** A largest file size shall be settable. The mildest change that fits shall be used, and the real size
  shown before download. ✓ (the search)
- **CAD-405** Names shall be replaceable with numbers or random codes, and the file's author and organisation cleared.
  ✓
- **CAD-406** Shrink-wrap shall replace the parts with their outside only, as a hollow skin or one filled solid, and be
  undoable. The page shall say what may be lost and that it can fail. ✓ (the wrapping and undo)

## 5. Software

- **CAD-501** The engine shall run in a sealed frame that can't reach the page or any site. ✓
- **CAD-502** The engine's version shall be fixed, and a copy of it and its source kept in a release on this
  repository.
- **CAD-503** The tool shall also be one downloadable file that works offline. ✓ (that it blocks every connection)

## Known gaps

- Firefox and large real assemblies haven't been tried.
- Shrink-wrap is slow and can fail on complex models.
