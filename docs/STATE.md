# STATE — peces

Agent memory. English. Update on every change.

## Lots (user decisions: `step-quiz-commons/docs/PECES.md` §9.1)
| Lot | Content | State |
|---|---|---|
| 1 | Web bootstrap, free table (G2), galleries (G4), tangram T1–T3, polyominoes P1 | **done 2026-11-30** |
| 2 | Rods and fractions (R1): rods 1–10, fraction wall; never the trademark name | pending |
| 3 | Algebra tiles: multiply/factorise with an x slider (A1), completing the square (A3) | pending |
| last | T4: the 13 convex tangram polygons (gallery). The 13 lattice polygons are already known: enumerate convex area-16 polygons with 0/45/90° edges and keep those `resol()` solves — exactly 13 (Wang & Hsiung). Needs congruence up to 45° rotations | pending |

Rejected: G3 printable sheets, P3 cube nets, P4 pentomino rectangles, R2, R3, A2. P2 (area & perimeter) dropped: it
exists in `step-quiz/operacions` (`step-quiz.net/area-perimetre.html`); the user may want a plain link (not asked yet).

## 2026-11-30 — lot 1
- Repo created by the user, Cloudflare Pages at `peces.step-quiz.net`. Delivery: branch `claude/brave-gates-auc33p`,
  PR merged by the agent (user authorised). Workflows copied from compas.
- Hand-drawn figurative silhouettes (house, arrow…) had wrong areas or no solution; T1 uses convex shapes from the
  13 + a boat, all proven by the solver. Height-2 shapes (2×8 rectangle, flat trapezia) are unsolvable.
- F5 changed from "half with 3 pieces" (impossible) to "half with the five small pieces".
- Bug found by the random test: convex hull lost a corner with 1e-12 duplicate vertices → rounding + dedupe.
- Browser-checked with Playwright (CSP served): see the PR description for what was exercised.

## Ideas not done
- Show one solution, named figurative silhouettes (design them with the solver), more fraction challenges.
