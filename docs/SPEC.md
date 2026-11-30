# SPEC — peces

Static web (`peces.step-quiz.net`): manipulable pieces for ESO maths, built on the shared pieces engine of
`step-quiz-commons` (`docs/PECES.md`). Decisions: `step-quiz-commons/docs/PECES.md` §9.1 (review artifact
"Propostes de peces noves", 2026-11-30). Catalan UI.

## Hard constraints
- Classic scripts, `file://`; no ES modules, `fetch`, network, `Math.random`, inline scripts/styles, `style` attributes
  (CSP in `_headers`). `FITXER:` header in every JS; no `http(s)://` literal in JS. Student texts ≤ 40 words (tested).
- D1 no embed; D2 no Mathigon/Polypad text; D3 verdict = «Fet!» + one sentence, never scores/counts/tolerances.
- G4: "find them all" galleries show one empty slot per missing item, never a number.

## Pages
| Page | Controller | Content |
|---|---|---|
| `index.html` | — | Landing: three cards |
| `tangram.html` | `js/ui/tangram.js` | 21 challenges in 4 groups (T1 silhouettes S1–S8, T2 fractions F1–F5, T3 squares Q1–Q7, T4 convex collection K1) |
| `poliominos.html` | `js/ui/poliominos.js` | P1: collections of 3-, 4-, 5-ominoes (2, 5, 12) |
| `regletes.html` | `js/ui/regletes.js` | R1: 5 rod challenges (fractions, fraction wall) |
| `algebra.html` | `js/ui/algebra.js` | A1 multiply/factorise (AM1–AM3, AF1–AF3), A3 squares (AC1–AC3) |
| `taula.html` | `js/ui/taula.js` | G2 free table (no verdict) |

## Tangram model (`js/motor/tangram.js`, pure, depends on `Peces`)
- Engine tangram = 4×4 square, areas 4,4,2,2,1,1,2 (small triangle = 1 = 1/16).
- Silhouettes are given in the **tangram lattice**: integer vertices, edges at 0/45/90°. In it every piece rotated by a
  multiple of 90° has integer vertices, so `tools/resol-tangram.js` (exact cover over quarter cells: each unit cell split
  by both diagonals into 4) can prove a silhouette is solvable. `gir` (multiple of 45°) = display rotation. When
  `gir % 90 ≠ 0`, the board has no grid (`xarxa: 0`) and `ancoratges` = rotated lattice points within the silhouette's
  bbox (every solution vertex is one: tested).
- `prepara(r)` → `{caixa, zona, objectiu, ancoratges, xarxa, peces}`: assembly zone on the left (silhouette centred
  vertically, x from 1), storage (`MAGATZEM` = 9.5 units) on the right; initial pieces packed in storage, lattice
  orientations, no overlap.
- Verdicts: T1/T2 `omple(aLaZona(peces), objectiu)` = `Peces.compara(...).exacte` with only the pieces whose centroid is
  in the zone. T2 also needs the typed fraction (`fraccio()` parses `a/b`, `a:b`, `a`; `iguals` cross-multiplies).
  T3: pieces in the zone, count = n, `quadrat()` = no overlaps (`Peces.solapades`), convex hull is a square (points
  rounded to 1e-7 and deduplicated; collinearity tolerance 1e-6), hull area = sum of areas (tol 1e-4). Q6 is impossible
  (6 pieces sum 12, 14 or 15; lattice squares have area s² or 2k²): solved by the «No es pot fer» button.
- Chain: first of each group open; each done challenge opens the next of its group.
- Board options: `gir: 45`, `mirall: true`, `tol: 0.35`, `marcaSolapaments: true`. «Reflecteix» acts on the last
  focused piece. Gesture hint once (`peces:v1:gest`).

## T4 · the 13 convex polygons (`js/motor/tangram.js`)
`CONVEXOS` = the 13 lattice polygons (enumeration of convex area-16 polygons with 0/45/90° edges, kept if `resol()`
solves them: exactly 13, re-checked in the test). `signatura(pol)` = convex hull → sequence "angle/side" (angles rounded
to degrees, sides to 1e-3), min over cyclic starts and reversal ⇒ invariant under translation, any rotation and
reflection. `convex(peces)` → index 0–12 when the 7 pieces in the zone don't overlap and fill their hull, else −1.
Collection stored as indices in `peces:v1:convexos`; gallery of 13 slots (G4); K1 done when all 13 are found.

## Algebra tiles (`js/motor/algebra.js`, pure, depends on `Peces`, `Tangram.envolupant`)
- Tiles `x2` (x×x), `x` (x×1), `1`; ids `<type>-<n>`; classes `x2`, `xx`, `u`. x is drawn with `X0` = 2.618 and can be
  switched among `XS` = [1.618, 2.236, 2.618, 3.236, 3.732, 4.236] (none a simple fraction: with x = 3 positions
  m·x + n would be ambiguous — tested for |Δm| ≤ 14).
- Positions are m·x + n (m ∈ [−2, 12], n multiple of 0.5): `logica(peces, x)` decomposes bbox minima, `amb(log, x')`
  rebuilds at another x. Storage layout respects this (spacing 0.5/1.5). On an x change the UI rebuilds pieces; a piece
  with no logical position goes back to storage.
- `forma(r, peces, x, zona)`: pieces in the zone, checked at x **and** at `X_PROVA` (3.414, or X0 when x ≈ X_PROVA):
  multiplica = `compara` with the frame (a·x + b) × (c·x + d) at (1, 1); factoritza/quadrat = exact tile counts +
  `rectangle(ps, quadrat)` (no overlaps, hull with 4 right angles, equal sides for squares, hull area = sum);
  completa = x² and x counts + square (any number of units).
- `expressio(text)`: recursive-descent parser (numbers, x, + − · * ^digit ², parentheses, implicit product; no eval),
  ≤ 60 chars. `respon(r, text)` → `bona|forma|no|nopot`: compared at 5 values of x; AM needs no parentheses, AF/AC need
  them. Board: `xarxa: 1`, `gir: 90`, frame corners as anchors. Storage: `peces:v1:algebra` (logical positions, validated),
  `peces:v1:x`, `peces:v1:actualalgebra`. Ids prefixed with A to avoid clashing with tangram F1–F3 in `peces:v1:fets`.

## Polyominoes (`js/motor/poliominos.js`, pure)
`canonica(cells)` = lexicographically smallest of the 8 symmetries normalised to the origin; `connectat`; `avalua(cells,
n, found)` → `buit|mida|solt|repetit|nou`; `tots(n)` generates free polyominoes (1,1,2,5,12,35); `valida` filters stored
lists (canonical, size n, connected, unique, ≤ count). UI: 6×6 grid of `role=checkbox` rects with roving tabindex
(arrows + Enter/Space); gallery `<ul>` of slots; outlines drawn with `Peces.FORMES.poliomino`.

## Rods (`js/motor/regletes.js`, pure, depends on `Peces`)
- Rod n = rectangle n×1, class `r1…r10` (colour tokens `--r1…--r10`); never the trademark name.
- Challenge `{id, ref, files: [{mida}|{quantes}], magatzem: [lengths], resposta, denominador?}`. The reference bar
  (0..ref × 0..1) is drawn in `fons`, **not a piece** (a fixed piece gets an `aria-label` without role from the shared
  view: axe violation). Row k = y ∈ [k+1, k+2]. `deLaFila`: rods with centroid in the row band and `x0 < ref + 0.5`
  (a rod glued right after the bar makes the row overflow; storage starts at ref + 1).
- `fila()` → `buida|feta|no`: sorted by x, contiguous from 0, all the same length, ends at ref, y0 exact, then `mida`
  or `quantes`. `feta()` = every row. `respon(r, f)`: equivalent fraction; with `denominador`, that denominator only.
- Board: `xarxa: 1`, `gir: 180` (a tap does nothing visible), no mirror. Storage packed longest first.
- R1 ref 10 two equal; R2 ref 9 threes (1/3); R3 ref 8 four equal (1/4); R4 ref 10 twos + ones (2/10); R5 ref 12 wall
  6/4/3/2 (4/6). Chain: sequential. Storage keys `peces:v1:regletes`, `peces:v1:actualregletes`; done ids in
  `peces:v1:fets` (shared with the tangram; each page filters its own ids).

## Free table (`js/ui/taula.js`)
Board 24×14, grid 1, `gir: 45`, mirror. Add tangram / 12 pentominoes / rods 10…1 / algebra tiles (x², 2x, 3) (first free spot, top-left scan), rotate,
mirror, duplicate, remove (last focused piece), undo/redo, clear (two clicks), download JSON (`Peces.serialitza`,
Blob + `a[download]`), open file (≤ 500 kB, `Peces.llegeix`, clamped to the board). Max 120 pieces. First visit opens
with one tangram.

## Storage (`js/ui/comu.js`)
`peces:v1:fets`, `peces:v1:tangram` ({id: serialised pieces}, restored only if the ids match the challenge),
`peces:v1:actual`, `peces:v1:poliominos` ({3:[…],4:[…],5:[…]} canonical strings), `peces:v1:taula`, `peces:v1:gest`.
All reads in try/catch and validated.

## Tests (`node tests/run-all.js`)
`tests/tangram.test.js`, `tests/poliominos.test.js`, `tests/regletes.test.js`, `tests/algebra.test.js`, `tests/repo.test.js`, `tools/versio.py --comprova`,
`tests/docs_vs_codi.py`. Browser checks are manual (Playwright with the CSP served from `_headers`); see `docs/STATE.md`.
