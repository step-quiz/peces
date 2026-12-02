# STATE — peces

Agent memory. English. Update on every change.

## Lots (user decisions: `step-quiz-commons/docs/PECES.md` §9.1)
| Lot | Content | State |
|---|---|---|
| 1 | Web bootstrap, free table (G2), galleries (G4), tangram T1–T3, polyominoes P1 | **done 2026-11-30** |
| 2 | Rods and fractions (R1): rods 1–10, fraction wall; never the trademark name | **done 2026-11-30** |
| 3 | Algebra tiles: multiply/factorise with an x slider (A1), completing the square (A3) | **done 2026-11-30** |
| last | T4: the 13 convex tangram polygons (gallery). The 13 lattice polygons are already known: enumerate convex area-16 polygons with 0/45/90° edges and keep those `resol()` solves — exactly 13 (Wang & Hsiung). Needs congruence up to 45° rotations | **done 2026-11-30** |

Rejected: G3 printable sheets, P3 cube nets, P4 pentomino rectangles, R2, R3, A2. P2 (area & perimeter) dropped: it
exists in `step-quiz/operacions` (`step-quiz.net/area-perimetre.html`); a plain link to it is in `poliominos.html` (user asked, 2026-11-30).

## 2026-11-30 — lot 1
- Repo created by the user, Cloudflare Pages at `peces.step-quiz.net`. Delivery: branch `claude/brave-gates-auc33p`,
  PR merged by the agent (user authorised). Workflows copied from compas.
- Hand-drawn figurative silhouettes (house, arrow…) had wrong areas or no solution; T1 uses convex shapes from the
  13 + a boat, all proven by the solver. Height-2 shapes (2×8 rectangle, flat trapezia) are unsolvable.
- F5 changed from "half with 3 pieces" (impossible) to "half with the five small pieces".
- Bug found by the random test: convex hull lost a corner with 1e-12 duplicate vertices → rounding + dedupe.
- Browser-checked with Playwright (CSP served): see the PR description for what was exercised.

## 2026-11-30 — lot 2
- `regletes.html`, `js/motor/regletes.js`, `js/ui/regletes.js`, `tests/regletes.test.js`; «+ Regletes» in the free table;
  menu link on every page; landing card.
- The random test found that a rod glued right after the bar was ignored (centroid outside): now it counts and the
  row overflows.
- axe found `aria-label` on a fixed piece without role (shared `peces-svg.js` labels fixed pieces but gives them no
  role). Worked around here by drawing the bar as background. **Not fixed in commons** (no web uses fixed pieces yet);
  fix there (role="img" for `.fixa`) before any web uses `fixa: true`.

## 2026-11-30 — lot 3 and T4
- `algebra.html` (AM1–AM3, AF1–AF3, AC1–AC3) with the x control; «+ Fitxes» in the free table. Algebra ids carry an A
  prefix: the first draft used F1–F3, which clashed with the tangram fractions in `peces:v1:fets` (caught by the docs
  test: duplicate README rows).
- T4 = group «Convexos» (K1) in `tangram.html`: collection of the 13 convex polygons, congruence by hull signature.
- Every item approved in the review artifact is done. Remaining ideas below.

## 2026-12-02 — student texts reviewed
- All student texts of `js/ui/textos.js` reviewed by the user sentence by sentence in the editable artifact
  `https://claude.ai/artifact/HZH4BAbkBxptQveir1rxUb` (collection `edicions`: original + text). 92 sentences changed
  (11 by the user, the rest proposed in the user's style and accepted or retouched). Style: second person about what
  the student did («Fet! Has omplert…», «Has cobert 1/8 part…»), short plain sentences, one fact, «per tant»,
  «Fixa’t que», «Curiositat:»; no colon-chained justifications. Applied by script and checked 169/169.
- `quadrats.enunciat(n)` is now a lookup with one sentence per n; the shared `quina` question variable is gone.

## Ideas not done
- Show one solution, named figurative silhouettes (design them with the solver), more fraction challenges.
