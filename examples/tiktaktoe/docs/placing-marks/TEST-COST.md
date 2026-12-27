# Test cost receipt and stated limits

Measured on this machine, darwin 25.6.0, node v24.9.0, vitest 5.1.2, idle load.
Not derived by nwstep; written by hand because the tool records no cost field.
The numbers below are those of the current candidate, which answers the second
independent review: a click now meets the marks standing on the board as well as
its cells, and only the primary button places a mark.

## Commands run

- `node_modules/.bin/vitest run --reporter=junit --outputFile=reports/junit.xml`
  on the whole suite -> 34 passed, 0 failed, 0.152 s of per-case time.
- `node_modules/.bin/vitest run tests/marks-on-the-board.test.ts
  --reporter=junit --outputFile=cost-$i.xml`, nine times in a row, i = 1..9:
  nine green runs of 11 cases, no failure in any of them. This is the only test
  file whose cases changed; `tests/the-rules-of-a-move.test.ts` is the former
  `tests/placing-marks.test.ts` under its new name, with the suite renamed and
  no case touched, and `tests/support/browser.ts` holds no case.
- `npm ci && npm run build && npm test` in a fresh clone of commit `2b45c37`,
  which carries the code and the cases of this round -> exit 0, exit 0, exit 0;
  8 files, 34 cases; `git status` reports 0 lines in the clone after the build.
  This file and the generated documents beside it are committed in the commit
  that follows it, which touches nothing outside `docs/placing-marks/`; the same
  gate was run again on that commit, with the same three results.

## The budget this delivery states

| Budget | Value |
|---|---|
| One unit case | under 10 ms |
| One integration case, which builds a scene and dispatches pointer events | within seconds |
| LAW1, `marks_never_change_the_game_they_were_given` | 40 generated runs |
| LAW3, `the_game_is_the_record_of_the_moves_it_accepted` | 40 generated runs |
| LAW2, `a_mark_lands_in_the_cell_the_pointer_is_over_from_every_angle` | 25 generated views |
| LAW4, `a_click_that_meets_a_standing_mark_changes_nothing_from_every_angle` | 10 generated views |

## Observed cost of the changed file, medians of nine runs

| Measure | Value |
|---|---|
| Cases in `tests/marks-on-the-board.test.ts` | 11 |
| Sum of per-case times, median of 9 runs | 0.059 s |
| Sum of per-case times, slowest of 9 runs | 0.065 s |
| Cases over the 10 ms unit budget, by median | 1 of 11 |

| Cases of the changed file | median ms | slowest ms |
|---|---|---|
| `a click that meets a mark already standing changes nothing, from every angle the view can be turned to` | 26.3 | 34.5 |
| `a mark lands in the cell the pointer is over, from every angle the view can be turned to` | 9.5 | 10.0 |
| `clicking an empty cell stands a mark on that cell and asks O to move` | 9.0 | 9.1 |
| `clicking a mark that already stands adds nothing, even where the mark hides another cell` | 4.4 | 4.8 |
| `clicking a second empty cell stands another mark there and asks X to move` | 2.4 | 2.6 |
| `the first mark is the shape with a filled middle and the second the shape open at its middle, with no colour read` | 2.2 | 2.3 |
| `dragging to turn the view places no mark, not even in the cell it is let go over` | 1.7 | 1.7 |
| `clicking a cell that already holds a mark adds nothing and leaves the status line as it was` | 1.0 | 1.0 |
| `turning the view and letting go where the press began places no mark` | 0.8 | 0.9 |
| `pressing a button that is not the primary one over an empty cell places no mark` | 0.7 | 0.7 |
| `clicking the background away from the board changes nothing` | 0.6 | 0.6 |

The one case over the 10 ms unit budget is named here with its reason instead of
being made cheaper. For each of 10 generated views it builds a board, clicks a
cell, turns the camera and then searches the silhouette of the standing mark,
two pixels at a time, for a point that meets the mark and hides a cell the mark
does not stand on; each probe is a ray against the real geometry. It is an
integration case and 34.5 ms is far inside the seconds budget. Cutting its
generated views or widening the search step would weaken the law it checks, so
the cost is kept.

No sleep and no wall-clock reading decides the outcome of any case in this suite.

## The mutants that were re-injected this round, and what failed

Each mutant was put into a throwaway copy of the committed tree, the suite was
run, and the copy was deleted; the repository was never left dirty.

| Promise or law | Mutant injected | What failed |
|---|---|---|
| LAW4 | the ray is cast against the 9 cells only, so a standing mark is transparent to it (the code as it stood before finding F2) | `clicking a mark that already stands adds nothing, even where the mark hides another cell` and `a click that meets a mark already standing changes nothing, from every angle the view can be turned to`, 2 cases |
| LAW4, the register of what a click can land on | a mark is no longer registered with the cell it stands on, so it is not among the objects a click can land on | the same 2 cases |
| P1, which button places a mark | the press and the release no longer look at the button (the code as it stood before finding F3) | `pressing a button that is not the primary one over an empty cell places no mark` |
| LAW3 | a refused move passes the turn to the other player | 9 cases |
| P8, the occupied-cell guard | the move never refuses, so a mark is written over the one that stands | 5 cases |

After the last mutant was removed the whole suite is 34 green again. The
mutants of the first round, LAW1, LAW2, the slack rule, the memory of the
gesture and the swap of the two shapes, are recorded in the summary of that
round and were not re-injected here; the cases that killed them are unchanged.

## What this round's cases prove, and what they do not

- The case and the law that cover a click on a standing mark prove their
  premise from outside the production code: the point they click is one that a
  ray proves to meet the mark, and that a mark-blind pick answers with a
  different, non-null cell. That is exactly the point at which the previous
  candidate added a second mark in the wrong cell. When a view offers no such
  point, the deterministic case refuses with a WHAT/WHY/HOW message instead of
  passing, and the law discards that view.
- They do not distinguish resolving a hit on a mark to the cell it stands on
  from ignoring such a hit altogether: both leave the board and the words
  unchanged, which is all a person can observe. The board resolves it, so the
  refusal is the same one the rules state.
- `pressing a button that is not the primary one...` sends a jsdom pointer event
  carrying button 2. No real browser button, no context menu and no real input
  stack is exercised; what is proved is that the handler reads the button.

## How the drag cases prove their premise

A case that claims a drag places no mark proves nothing if no cell was under the
pointer when it was let go. Both drag cases therefore observe, from outside the
production code, that the premise really happened:

- the camera has moved more than 1 unit from where it stood, so the view really
  turned;
- a ray through the release point meets the cell the case names, so a click
  there would have placed a mark;
- and only then: 0 marks stand and the status line is unchanged.

The cases make a frame be drawn, `scene.updateMatrixWorld` and
`camera.updateMatrixWorld`, where a browser renders one. Without it jsdom leaves
every cell's world matrix at the origin, so a ray met a heap of cells stacked at
the board centre instead of the cells a person sees, and a drag case could pass
because the release point met nothing. This is a decision about the cases only;
no hook was added to the production code, which is still reached through the
same pointer events.

## What the tests do not prove

- Nothing is proved at the angles at the board's own plane. The angle property
  draws elevations of 8 to 88 degrees above or below the board, and discards a
  view in which the addressed cell is not the nearest cell under the pointer.
  Seen edge-on, or hidden behind a neighbour, a cell is not promised to be
  pickable, and the orbit is deliberately left free to reach those angles. A
  click on a mark is now refused at those angles too, because the mark itself is
  what the ray meets, but no case states it below 12 degrees of elevation.
- No case draws a real WebGL frame. That an X looks like a cross and an O like a
  ring to a person is checked here only as geometry: the mark the first click
  places fills its own middle against a ray from the opening camera, and the
  mark the second click places does not, which is the open middle of the ring
  against the solid crossing of the arms. The colours of the two marks are never
  read by any case; they are decoration, not evidence.
- The mouse is a jsdom pointer event, not a real browser's input stack. That a
  drag turns the view and places no mark is observed through those events on the
  real orbit controls, not through a human hand. How many pixels of jitter a
  real hand produces between a press and a release is not measured anywhere; the
  4 px slack is a stated choice, not a measured one.
- The acceptance items that need `npm run dev` and a pair of eyes are proved by
  running those commands and looking, not by the suite.
