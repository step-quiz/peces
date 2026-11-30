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
| `tangram.html` | `js/ui/tangram.js` | 20 challenges in 3 groups (T1 silhouettes S1–S8, T2 fractions F1–F5, T3 squares Q1–Q7) |
| `poliominos.html` | `js/ui/poliominos.js` | P1: collections of 3-, 4-, 5-ominoes (2, 5, 12) |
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

## Polyominoes (`js/motor/poliominos.js`, pure)
`canonica(cells)` = lexicographically smallest of the 8 symmetries normalised to the origin; `connectat`; `avalua(cells,
n, found)` → `buit|mida|solt|repetit|nou`; `tots(n)` generates free polyominoes (1,1,2,5,12,35); `valida` filters stored
lists (canonical, size n, connected, unique, ≤ count). UI: 6×6 grid of `role=checkbox` rects with roving tabindex
(arrows + Enter/Space); gallery `<ul>` of slots; outlines drawn with `Peces.FORMES.poliomino`.

## Free table (`js/ui/taula.js`)
Board 24×14, grid 1, `gir: 45`, mirror. Add tangram / 12 pentominoes (first free spot, top-left scan), rotate,
mirror, duplicate, remove (last focused piece), undo/redo, clear (two clicks), download JSON (`Peces.serialitza`,
Blob + `a[download]`), open file (≤ 500 kB, `Peces.llegeix`, clamped to the board). Max 120 pieces. First visit opens
with one tangram.

## Storage (`js/ui/comu.js`)
`peces:v1:fets`, `peces:v1:tangram` ({id: serialised pieces}, restored only if the ids match the challenge),
`peces:v1:actual`, `peces:v1:poliominos` ({3:[…],4:[…],5:[…]} canonical strings), `peces:v1:taula`, `peces:v1:gest`.
All reads in try/catch and validated.

## Tests (`node tests/run-all.js`)
`tests/tangram.test.js`, `tests/poliominos.test.js`, `tests/repo.test.js`, `tools/versio.py --comprova`,
`tests/docs_vs_codi.py`. Browser checks are manual (Playwright with the CSP served from `_headers`); see `docs/STATE.md`.
