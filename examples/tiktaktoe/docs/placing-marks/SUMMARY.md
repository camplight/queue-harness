# nwstep summary

kit: 3136d8ff64b46f92076ab9374de051a2a8db966dcdc5b460d9bec9bfa2edd282 commit: none

## Request coverage

- S1: This repository holds a 3D tic-tac-toe web app built with TypeScript, Vite, Vitest and Three.js.
  - not-testable (challenge this): a statement of what the repository already holds, not a behaviour this change adds.
- S2: It already shows an empty 3x3 board in 3D with mouse-drag camera orbiting and wheel zoom, a static `X to move` status line, and a pure game-rules module with `createGame()` plus Vitest tests for it.
  - not-testable (challenge this): the behaviour already delivered, which the existing cases prove and keep proving.
- S3: Read the existing code before changing it.
  - not-testable (challenge this): a working instruction to the author, with no observable behaviour of its own.
- S4: Add placing marks by clicking:
  - not-testable (challenge this): a heading that introduces the list of behaviours below it.
- S5: - Clicking a cell of the board with the mouse places the current player's mark in that cell, as a distinct 3D object standing on the board (for example an extruded cross for X and a ring/torus for O).
  - promises: P1, P11
  - tests P1: tests/marks-on-the-board.test.ts::Marks on the board > clicking an empty cell stands a mark on that cell and asks O to move
  - tests P1: tests/marks-on-the-board.test.ts::Marks on the board > pressing a button that is not the primary one over an empty cell places no mark
  - tests P11: tests/the-rules-of-a-move.test.ts::The rules of a move > a mark lands in the cell it was addressed to
- S6: X and O must be told apart at a glance from the default camera angle and in colour-blind-safe terms (different shapes, not colour alone).
  - promises: P7
  - tests P7: tests/marks-on-the-board.test.ts::Marks on the board > the first mark is the shape with a filled middle and the second the shape open at its middle, with no colour read
- S7: - Turns alternate: X places first, then O, then X, and so on.
  - promises: P2
  - tests P2: tests/the-rules-of-a-move.test.ts::The rules of a move > the first mark placed on the board is an X
  - tests P2: tests/the-rules-of-a-move.test.ts::The rules of a move > the mark placed after the first one is an O
- S8: - Clicking a cell that already holds a mark changes nothing: no mark is replaced, the turn does not pass, and the status line is unchanged.
  - promises: P3, P8
  - tests P3: tests/marks-on-the-board.test.ts::Marks on the board > clicking a cell that already holds a mark adds nothing and leaves the status line as it was
  - tests P3: tests/marks-on-the-board.test.ts::Marks on the board > clicking a mark that already stands adds nothing, even where the mark hides another cell
  - tests P3: tests/marks-on-the-board.test.ts::Marks on the board > a click that meets a mark already standing changes nothing, from every angle the view can be turned to
  - tests P8: tests/the-rules-of-a-move.test.ts::The rules of a move > placing a mark where one already stands leaves the board and the turn as they were
- S9: - Clicking outside the board (empty background) changes nothing.
  - promises: P4
  - tests P4: tests/marks-on-the-board.test.ts::Marks on the board > clicking the background away from the board changes nothing
- S10: - The status line updates to show whose turn it is: `X to move` / `O to move`.
  - promises: P5, P12
  - tests P5: tests/marks-on-the-board.test.ts::Marks on the board > clicking a second empty cell stands another mark there and asks X to move
  - tests P12: tests/page.test.ts::Opening page > the status line the page opens with is the one a new game asks for
- S11: - Cell picking must work from any camera angle reached by orbiting (use 3D picking against the actual cells, not fixed screen coordinates).
  - promises: P6
  - tests P6: tests/marks-on-the-board.test.ts::Marks on the board > a mark lands in the cell the pointer is over, from every angle the view can be turned to
- S12: Extend the pure game-rules module (no DOM, no Three.js imports there) with a move function that returns a new immutable game state and rejects a move into an occupied cell, leaving the state and the current player untouched.
  - promises: P8, P9, P11
  - tests P8: tests/the-rules-of-a-move.test.ts::The rules of a move > placing a mark where one already stands leaves the board and the turn as they were
  - tests P9: tests/the-rules-of-a-move.test.ts::The rules of a move > a sequence of moves leaves every game it was given untouched
  - tests P11: tests/the-rules-of-a-move.test.ts::The rules of a move > a mark lands in the cell it was addressed to
- S13: Keep data immutable — no mutation of arrays or objects.
  - promises: P9
  - tests P9: tests/the-rules-of-a-move.test.ts::The rules of a move > a sequence of moves leaves every game it was given untouched
- S14: Add Vitest tests through the module's public API covering: first mark is X, the next is O, a move into an occupied cell leaves the board and the current player unchanged, and marks land in the cell that was addressed.
  - promises: P2, P8, P11
  - tests P2: tests/the-rules-of-a-move.test.ts::The rules of a move > the first mark placed on the board is an X
  - tests P2: tests/the-rules-of-a-move.test.ts::The rules of a move > the mark placed after the first one is an O
  - tests P8: tests/the-rules-of-a-move.test.ts::The rules of a move > placing a mark where one already stands leaves the board and the turn as they were
  - tests P11: tests/the-rules-of-a-move.test.ts::The rules of a move > a mark lands in the cell it was addressed to
- S15: Use factory functions for test data; no `let`/`beforeEach` shared mutable state.
  - not-testable (challenge this): a rule about how the cases themselves are written; it is read in review, no case can fail for it.
- S16: What must not change:
  - not-testable (challenge this): a heading that introduces the constraints below it.
- S17: - `npm ci && npm run build && npm test` must still pass in a fresh checkout, non-interactively, with package-lock.json committed and consistent with package.json.
  - not-testable (challenge this): proved by the project check that runs the three commands end to end, outside the suite.
- S18: If you add dependencies, commit the updated lockfile.
  - not-testable (challenge this): no dependency is added, and the committed lockfile is read by that same project check.
- S19: - The existing scripts (`dev`, `build`, `preview`, `test`) keep their names and meanings; `test` stays a single non-watch run.
  - not-testable (challenge this): the four scripts are proved by running them, which the project check does.
- S20: - Existing tests must keep passing without being weakened or deleted.
  - not-testable (challenge this): proved by the whole suite staying green, not by a case of its own.
- S21: - Camera orbiting and zoom must keep working exactly as before, and dragging the camera must not be interpreted as a move.
  - promises: P10
  - tests P10: tests/marks-on-the-board.test.ts::Marks on the board > dragging to turn the view places no mark, not even in the cell it is let go over
  - tests P10: tests/marks-on-the-board.test.ts::Marks on the board > turning the view and letting go where the press began places no mark
- S22: - `node_modules/` and `dist/` stay ignored and uncommitted.
  - not-testable (challenge this): an ignore rule read from .gitignore and from git status, not from a case.
- S23: - TypeScript strict mode, no `any`, no unjustified type assertions, in tests too.
  - not-testable (challenge this): strict typing is proved by the type check inside 'npm run build'.
- S24: - Do not add win/draw detection, a restart control, an AI opponent, online play, persistence, sound or i18n in this ticket.
  - not-testable (challenge this): an exclusion; nothing is built for it, so no case can fail for it.
- S25: Do not add a backend or any runtime network call.
  - not-testable (challenge this): an exclusion; no dependency and no runtime call is added.
- S26: It is done when a person can confirm:
  - not-testable (challenge this): a heading that introduces the acceptance list below it.
- S27: - In a fresh clone run `npm ci && npm run build && npm test` — all pass.
  - not-testable (challenge this): proved by the project check in a clean tree.
- S28: - Run `npm run dev` and open the printed URL in a desktop browser.
  - not-testable (challenge this): starting the dev server and opening a browser is done by a person, not by the suite.
- S29: - Click an empty cell: an X-shaped mark appears standing on that cell, and the status line changes to `O to move`.
  - promises: P1, P2, P5
  - tests P1: tests/marks-on-the-board.test.ts::Marks on the board > clicking an empty cell stands a mark on that cell and asks O to move
  - tests P1: tests/marks-on-the-board.test.ts::Marks on the board > pressing a button that is not the primary one over an empty cell places no mark
  - tests P2: tests/the-rules-of-a-move.test.ts::The rules of a move > the first mark placed on the board is an X
  - tests P2: tests/the-rules-of-a-move.test.ts::The rules of a move > the mark placed after the first one is an O
  - tests P5: tests/marks-on-the-board.test.ts::Marks on the board > clicking a second empty cell stands another mark there and asks X to move
- S30: - Click a different empty cell: an O-shaped mark appears there, and the status reads `X to move` again.
  - promises: P2, P5
  - tests P2: tests/the-rules-of-a-move.test.ts::The rules of a move > the first mark placed on the board is an X
  - tests P2: tests/the-rules-of-a-move.test.ts::The rules of a move > the mark placed after the first one is an O
  - tests P5: tests/marks-on-the-board.test.ts::Marks on the board > clicking a second empty cell stands another mark there and asks X to move
- S31: - Click a cell that already has a mark: nothing is added or replaced and the status line does not change.
  - promises: P3
  - tests P3: tests/marks-on-the-board.test.ts::Marks on the board > clicking a cell that already holds a mark adds nothing and leaves the status line as it was
  - tests P3: tests/marks-on-the-board.test.ts::Marks on the board > clicking a mark that already stands adds nothing, even where the mark hides another cell
  - tests P3: tests/marks-on-the-board.test.ts::Marks on the board > a click that meets a mark already standing changes nothing, from every angle the view can be turned to
- S32: - Click the empty background away from the board: nothing changes.
  - promises: P4
  - tests P4: tests/marks-on-the-board.test.ts::Marks on the board > clicking the background away from the board changes nothing
- S33: - Drag to orbit the view to a very different angle, then click an empty cell: the mark appears in the cell you clicked, not in another one.
  - promises: P6, P10
  - tests P6: tests/marks-on-the-board.test.ts::Marks on the board > a mark lands in the cell the pointer is over, from every angle the view can be turned to
  - tests P10: tests/marks-on-the-board.test.ts::Marks on the board > dragging to turn the view places no mark, not even in the cell it is let go over
  - tests P10: tests/marks-on-the-board.test.ts::Marks on the board > turning the view and letting go where the press began places no mark
- S34: - Confirm X marks and O marks are distinguishable by shape, not only by colour.
  - promises: P7
  - tests P7: tests/marks-on-the-board.test.ts::Marks on the board > the first mark is the shape with a filled middle and the second the shape open at its middle, with no colour read

## Edge matrix

- I1.empty: a move on a new game whose 9 cells are empty => the mark lands and the turn passes to O | self-probe: not probed | pre-feature not probed
- I1.unknown: row 3 column 0 on a board of 3 rows => no cell position is built, so no move can be addressed | self-probe: not probed | pre-feature not probed
- I1.malformed: row 1.5 column 1, not a whole number => no cell position is built; the move takes a built position only | self-probe: not probed | pre-feature not probed
- I1.dependency-gone: n/a (challenge this): the rules module brings in nothing outside src/game, which the existing architectural case proves
- I1.repeated: the same cell addressed twice => the second move is refused and board and player stay as they were | self-probe: not probed | pre-feature not probed
- I1.concurrent: n/a (challenge this): every rules function is pure and returns a new value, so two callers share no state at all
- I1.crash: n/a (challenge this): nothing is persisted, so a reloaded page starts a new game of 9 empty cells
- I2.empty: a click on the background with no cell under the pointer => nothing is added and the words stay | self-probe: not probed | pre-feature not probed
- I2.malformed: a pointer that left the press point by more than 4 px at any moment, let go far away or back where it began => the view turns and no mark is placed | self-probe: not probed | pre-feature not probed
- I2.dependency-gone: a browser that gives no WebGL context => the existing refusal names what to do and no board is drawn | self-probe: not probed | pre-feature not probed
- I2.repeated: the same cell clicked twice => 1 mark stands and the status line still reads 'O to move' | self-probe: not probed | pre-feature not probed
- I2.concurrent: n/a (challenge this): the browser delivers pointer events one after another on one thread, over one game value
- I2.crash: n/a (challenge this): the page keeps nothing anywhere, so a reload starts a new game
- I2.unknown: a click on a mark that already stands, from a view where that mark hides another cell => the ray meets the mark, the cell it stands on is occupied, so nothing is added and the words stay | self-probe: not probed | pre-feature not probed

## Definition of done

- SC1 (P1): not-held (no held self-probe case)
  - GIVEN a board with 9 empty cells
  - WHEN a person clicks the cell at row 0 column 2
  - THEN 1 mark stands on that cell and on no other
  - test: tests/marks-on-the-board.test.ts::Marks on the board > clicking an empty cell stands a mark on that cell and asks O to move
- SC2 (P2): not-held (no held self-probe case)
  - GIVEN a board where 1 mark of X already stands
  - WHEN a person clicks the empty cell at row 2 column 0
  - THEN the second mark is an 'O' and 2 marks stand
  - test: tests/the-rules-of-a-move.test.ts::The rules of a move > the mark placed after the first one is an O
- SC3 (P3): not-held (no held self-probe case)
  - GIVEN a board where 1 mark stands at row 1 column 1
  - WHEN a person clicks that same cell again
  - THEN 1 mark still stands, the same object, and the words are unchanged
  - test: tests/marks-on-the-board.test.ts::Marks on the board > clicking a cell that already holds a mark adds nothing and leaves the status line as it was
- SC4 (P4): not-held (no held self-probe case)
  - GIVEN a board with 0 marks on it
  - WHEN a person clicks the background 5 px from the corner
  - THEN 0 marks stand and the line still reads 'X to move'
  - test: tests/marks-on-the-board.test.ts::Marks on the board > clicking the background away from the board changes nothing
- SC5 (P5): not-held (no held self-probe case)
  - GIVEN a board where 1 mark of X stands
  - WHEN a person clicks a second empty cell
  - THEN the status line reads 'X to move' again
  - test: tests/marks-on-the-board.test.ts::Marks on the board > clicking a second empty cell stands another mark there and asks X to move
- SC6 (P6): not-held (no held self-probe case)
  - GIVEN a view turned 8 to 88 degrees above or below the board
  - WHEN a person clicks the cell at row 2 column 1
  - THEN the mark stands on that cell and 0 marks elsewhere
  - test: tests/marks-on-the-board.test.ts::Marks on the board > a mark lands in the cell the pointer is over, from every angle the view can be turned to
- SC7 (P7): not-held (no held self-probe case)
  - GIVEN 2 marks standing, the first placed by X and the second by O
  - WHEN each of the 2 is looked at from the opening camera
  - THEN exactly 1 of the 2 fills its own middle, and it is the first one placed
  - test: tests/marks-on-the-board.test.ts::Marks on the board > the first mark is the shape with a filled middle and the second the shape open at its middle, with no colour read
- SC8 (P8): not-held (no held self-probe case)
  - GIVEN a game whose cell at row 1 column 1 holds 'X'
  - WHEN a move addresses that same cell
  - THEN the move is refused, 1 mark on the board, 'O' still to move
  - test: tests/the-rules-of-a-move.test.ts::The rules of a move > placing a mark where one already stands leaves the board and the turn as they were
- SC9 (P9): not-held (no held self-probe case)
  - GIVEN a new game of 9 empty cells and up to 9 moves
  - WHEN every move is played in turn
  - THEN all 9 cells of the first game are still empty and 'X' is still to move
  - test: tests/the-rules-of-a-move.test.ts::The rules of a move > a sequence of moves leaves every game it was given untouched
- SC10 (P10): not-held (no held self-probe case)
  - GIVEN a board with 0 marks and the pointer pressed on a cell
  - WHEN the pointer is moved 200 px across and let go over the cell at row 2 column 2
  - THEN the view has turned, that cell is under the release point and 0 marks stand
  - test: tests/marks-on-the-board.test.ts::Marks on the board > dragging to turn the view places no mark, not even in the cell it is let go over
- SC11 (P11): not-held (no held self-probe case)
  - GIVEN a new game for each of the 9 cells
  - WHEN a move addresses 1 of those cells
  - THEN only that 1 cell holds a mark and the other 8 stay empty
  - test: tests/the-rules-of-a-move.test.ts::The rules of a move > a mark lands in the cell it was addressed to
- SC12 (P12): not-held (no held self-probe case)
  - GIVEN the page as it ships with 1 status line
  - WHEN a new game is asked whose turn it is
  - THEN the words are the same, 'X to move'
  - test: tests/page.test.ts::Opening page > the status line the page opens with is the one a new game asks for
- SC13 (P10): not-held (no held self-probe case)
  - GIVEN a board with 0 marks and the pointer pressed on the middle cell
  - WHEN the pointer is moved 25 px, which turns the view, and let go 2.8 px from where it was pressed, over that same cell
  - THEN the view has turned, the cell is under the release point and 0 marks stand
  - test: tests/marks-on-the-board.test.ts::Marks on the board > turning the view and letting go where the press began places no mark
- SC14 (P3): not-held (no held self-probe case)
  - GIVEN 1 mark standing at row 1 column 1 and the view turned 20 degrees above the board
  - WHEN a person clicks a point that meets that mark and hides a cell it does not stand on
  - THEN 1 mark still stands, the same object, and the line still reads 'O to move'
  - test: tests/marks-on-the-board.test.ts::Marks on the board > clicking a mark that already stands adds nothing, even where the mark hides another cell
- SC15 (P1): not-held (no held self-probe case)
  - GIVEN a board with 0 marks
  - WHEN a button that is not the primary one is pressed and released over the cell at row 0 column 0
  - THEN 0 marks stand and the line still reads 'X to move'
  - test: tests/marks-on-the-board.test.ts::Marks on the board > pressing a button that is not the primary one over an empty cell places no mark

## Questions for the owner

- S5: may a mark be a child of the board group, added only when a mark is placed, so a freshly built scene still holds exactly 9 cells?
  - existing behaviour: the existing case 'the board is lit from above over a plain background' counts exactly 9 meshes in a newly built scene, and 'the board is nine separated cells' counts exactly 9 children of the board group, so any mark object that exists before a click would break them
  - status: decided at oracle
- S11: should picking be promised only at the angles where the cell can be seen, or should the orbit be limited to above the board?
  - existing behaviour: checked src/scene/board-controls.ts: the controls keep the default polar range, so the view can be turned to the board's own plane and under it, where a cell is seen edge-on or hidden behind its neighbours, and no picking can promise a cell at literally every angle
  - status: decided at oracle
- S21: is a press, a 25 px turn of the view and a release 2.8 px from the press point a click or a drag?
  - existing behaviour: checked src/scene/board-controls.ts and tests/camera-controls.test.ts: the controls are left exactly as they are, but a gesture that turns the view and comes back near the press point was read as a click, which contradicts the sentence that dragging the camera must not be interpreted as a move
  - status: decided at oracle

## Observed side effects (git, BASE to HEAD)

- A docs/placing-marks/DECISIONS.md (+30 -0 lines)
- A docs/placing-marks/SUMMARY.md (+565 -0 lines)
- A docs/placing-marks/TEST-COST.md (+118 -0 lines)
- A docs/placing-marks/TRACE.md (+18 -0 lines)
- A src/game/cell-position.ts (+31 -0 lines)
- M src/game/game.ts (+53 -0 lines)
- M src/main.ts (+15 -0 lines)
- A src/scene/board-mark.ts (+56 -0 lines)
- M src/scene/board.ts (+52 -19 lines)
- A src/scene/placing-marks.ts (+118 -0 lines)
- A src/scene/status-line.ts (+4 -0 lines)
- A tests/marks-on-the-board.test.ts (+510 -0 lines)
- M tests/page.test.ts (+12 -0 lines)
- M tests/support/browser.ts (+27 -6 lines)
- A tests/the-rules-of-a-move.test.ts (+251 -0 lines)

## Commits (git log, BASE to HEAD)

- 7df53cc refactor: let the board build its cells from the positions a player can address
- 941590c feat: place marks by clicking a cell of the board
- 68411b7 docs: record the design, the decisions and the measured test cost
- 4bfd71e fix: let a turned view end the gesture, so a drag never places a mark
- e6a37d7 docs: record the review, the finding it raised and the measured test cost
- 2b45c37 fix: let a click meet the marks standing on the board, not only its cells

## Review

- candidate frozen: commit:68411b75055f56c2590851613a65b4db56353f7a (recorded 2026-12-27T19:39:15+00:00)
- candidate frozen: commit:e6a37d7fba351db30f6b79cc0300415b8169c237 (recorded 2026-12-27T20:02:55+00:00)
- verdict: rejected by queue-reviewer for commit:e6a37d7fba351db30f6b79cc0300415b8169c237 (recorded 2026-12-27T20:08:40+00:00); it holds for that identity only
- finding F1 by queue-reviewer: Note 3 of the independent review: the 4 px slack reads an orbit-and-return as a click. A press over a cell, a 25 px move that turns the view, and a release 2.8 px from the press point places a mark, although the request says dragging the camera must not be interpreted as a move. The gesture must be remembered, not only the distance from press to release.
  - case seen failing by the tool: `node_modules/.bin/vitest run tests/marks-on-the-board.test.ts -t turning the view and letting go where the press began places no mark` exited 1
  - state: closed by craft revision 2
- finding F2 by queue-reviewer: Blocker of the independent review: a click that lands on a mark already standing is placed in another cell. Picking casts the ray against the nine cells only, so a standing mark is transparent to it: measured through the real pointer path, 6 percent of the screen points that meet the mark resolve to another cell at 25 degrees elevation and 17 percent at 20 degrees, where the click adds a second mark and passes the turn. This breaks 'clicking a cell that already holds a mark changes nothing' and 'the mark appears in the cell you clicked, not in another one'.
  - case seen failing by the tool: `node_modules/.bin/vitest run tests/marks-on-the-board.test.ts -t 'already stand'` exited 1
  - state: closed by craft revision 3
- finding F3 by queue-reviewer: Note of the independent review, taken as a defect: any mouse button places a mark. The press and release handlers never look at which button the pointer event carries, so in a browser a right or middle button press and release over a cell places a mark, and the orbit controls suppress the context menu, so the person sees only the unasked-for mark. A click of the request is a press and release of the primary button.
  - case seen failing by the tool: `node_modules/.bin/vitest run tests/marks-on-the-board.test.ts -t 'not the primary one'` exited 1
  - state: closed by craft revision 3

## 9. oracle: Frame the work and write the oracle (revision 3)

- **request**:
  - ~/.cache/nwave/nwstep-runs/tiktaktoe-t2/request.md
- **promises**:
  - P1: A person who clicks an empty cell sees a mark stand on that cell.
  - P2: X places the first mark and O the next, turn after turn.
  - P3: A click on a cell that already holds a mark changes nothing.
  - P4: A click on the background away from the board changes nothing.
  - P5: The status line says whose turn it is, 'X to move' or 'O to move'.
  - P6: A click picks the cell under the pointer from every angle the view can be turned to.
  - P7: X and O are told apart by shape alone, with no colour read.
  - P8: A move into a cell that already holds a mark is refused and leaves the board and the player as they were.
  - P9: Every move returns a new game value and leaves the one it was given untouched.
  - P10: Dragging to turn the view places no mark.
  - P11: A mark lands in the cell it was addressed to.
  - P12: The status line the page opens with is the one a new game asks for.
- **sentence_map**:
  - S1 => not-testable: a statement of what the repository already holds, not a behaviour this change adds.
  - S2 => not-testable: the behaviour already delivered, which the existing cases prove and keep proving.
  - S3 => not-testable: a working instruction to the author, with no observable behaviour of its own.
  - S4 => not-testable: a heading that introduces the list of behaviours below it.
  - S5 => P1,P11
  - S6 => P7
  - S7 => P2
  - S8 => P3,P8
  - S9 => P4
  - S10 => P5,P12
  - S11 => P6
  - S12 => P8,P9,P11
  - S13 => P9
  - S14 => P2,P8,P11
  - S15 => not-testable: a rule about how the cases themselves are written; it is read in review, no case can fail for it.
  - S16 => not-testable: a heading that introduces the constraints below it.
  - S17 => not-testable: proved by the project check that runs the three commands end to end, outside the suite.
  - S18 => not-testable: no dependency is added, and the committed lockfile is read by that same project check.
  - S19 => not-testable: the four scripts are proved by running them, which the project check does.
  - S20 => not-testable: proved by the whole suite staying green, not by a case of its own.
  - S21 => P10
  - S22 => not-testable: an ignore rule read from .gitignore and from git status, not from a case.
  - S23 => not-testable: strict typing is proved by the type check inside 'npm run build'.
  - S24 => not-testable: an exclusion; nothing is built for it, so no case can fail for it.
  - S25 => not-testable: an exclusion; no dependency and no runtime call is added.
  - S26 => not-testable: a heading that introduces the acceptance list below it.
  - S27 => not-testable: proved by the project check in a clean tree.
  - S28 => not-testable: starting the dev server and opening a browser is done by a person, not by the suite.
  - S29 => P1,P2,P5
  - S30 => P2,P5
  - S31 => P3
  - S32 => P4
  - S33 => P6,P10
  - S34 => P7
- **scenarios**:
  - SC1 | P1 | GIVEN a board with 9 empty cells | WHEN a person clicks the cell at row 0 column 2 | THEN 1 mark stands on that cell and on no other
  - SC2 | P2 | GIVEN a board where 1 mark of X already stands | WHEN a person clicks the empty cell at row 2 column 0 | THEN the second mark is an 'O' and 2 marks stand
  - SC3 | P3 | GIVEN a board where 1 mark stands at row 1 column 1 | WHEN a person clicks that same cell again | THEN 1 mark still stands, the same object, and the words are unchanged
  - SC4 | P4 | GIVEN a board with 0 marks on it | WHEN a person clicks the background 5 px from the corner | THEN 0 marks stand and the line still reads 'X to move'
  - SC5 | P5 | GIVEN a board where 1 mark of X stands | WHEN a person clicks a second empty cell | THEN the status line reads 'X to move' again
  - SC6 | P6 | GIVEN a view turned 8 to 88 degrees above or below the board | WHEN a person clicks the cell at row 2 column 1 | THEN the mark stands on that cell and 0 marks elsewhere
  - SC7 | P7 | GIVEN 2 marks standing, the first placed by X and the second by O | WHEN each of the 2 is looked at from the opening camera | THEN exactly 1 of the 2 fills its own middle, and it is the first one placed
  - SC8 | P8 | GIVEN a game whose cell at row 1 column 1 holds 'X' | WHEN a move addresses that same cell | THEN the move is refused, 1 mark on the board, 'O' still to move
  - SC9 | P9 | GIVEN a new game of 9 empty cells and up to 9 moves | WHEN every move is played in turn | THEN all 9 cells of the first game are still empty and 'X' is still to move
  - SC10 | P10 | GIVEN a board with 0 marks and the pointer pressed on a cell | WHEN the pointer is moved 200 px across and let go over the cell at row 2 column 2 | THEN the view has turned, that cell is under the release point and 0 marks stand
  - SC11 | P11 | GIVEN a new game for each of the 9 cells | WHEN a move addresses 1 of those cells | THEN only that 1 cell holds a mark and the other 8 stay empty
  - SC12 | P12 | GIVEN the page as it ships with 1 status line | WHEN a new game is asked whose turn it is | THEN the words are the same, 'X to move'
  - SC13 | P10 | GIVEN a board with 0 marks and the pointer pressed on the middle cell | WHEN the pointer is moved 25 px, which turns the view, and let go 2.8 px from where it was pressed, over that same cell | THEN the view has turned, the cell is under the release point and 0 marks stand
  - SC14 | P3 | GIVEN 1 mark standing at row 1 column 1 and the view turned 20 degrees above the board | WHEN a person clicks a point that meets that mark and hides a cell it does not stand on | THEN 1 mark still stands, the same object, and the line still reads 'O to move'
  - SC15 | P1 | GIVEN a board with 0 marks | WHEN a button that is not the primary one is pressed and released over the cell at row 0 column 0 | THEN 0 marks stand and the line still reads 'X to move'
- **conflicts**:
  - S1 | NONE | checked package.json, src and tests: the project is the TypeScript, Vite, Vitest and Three.js app the sentence describes
  - S2 | NONE | checked src/scene and src/game: the empty board, the orbit and zoom controls, the static heading and createGame all exist as described
  - S3 | NONE | the existing code was read before anything was written; nothing in the repository contradicts reading it
  - S4 | NONE | a heading; nothing in the repository contradicts adding the behaviours listed under it
  - S5 | CONFLICT | the existing case 'the board is lit from above over a plain background' counts exactly 9 meshes in a newly built scene, and 'the board is nine separated cells' counts exactly 9 children of the board group, so any mark object that exists before a click would break them | may a mark be a child of the board group, added only when a mark is placed, so a freshly built scene still holds exactly 9 cells?
  - S6 | NONE | checked src/scene/board.ts: the cells share one material and no shape tells anything apart today, so nothing contradicts shape-based marks
  - S7 | NONE | checked src/game/game.ts: createGame gives the first turn to X and nothing else changes the player, so alternation only adds to it
  - S8 | NONE | checked src/game/game.ts: no move exists yet, so no existing behaviour decides what an occupied cell does
  - S9 | NONE | checked src/scene: nothing listens for a click today, so no existing behaviour reacts to the background
  - S10 | NONE | checked index.html and tests/page.test.ts: the page ships the words 'X to move' and a case counts them once; writing the same words from the game value at startup keeps that case true
  - S11 | CONFLICT | checked src/scene/board-controls.ts: the controls keep the default polar range, so the view can be turned to the board's own plane and under it, where a cell is seen edge-on or hidden behind its neighbours, and no picking can promise a cell at literally every angle | should picking be promised only at the angles where the cell can be seen, or should the orbit be limited to above the board?
  - S12 | NONE | checked src/game/game.ts and tests/game-rules-are-pure.test.ts: the module exports createGame only and already brings in nothing outside src/game
  - S13 | NONE | checked src/game/game.ts: createGame already freezes the game, the rows and the board, so immutability only continues
  - S14 | NONE | checked tests/new-game.test.ts: the existing cases reach the module through its public API, so new cases join them in the same style
  - S15 | NONE | checked tests: no let and no beforeEach is used anywhere today, so the rule matches what is there
  - S16 | NONE | a heading; nothing in the repository contradicts the constraints under it
  - S17 | NONE | checked package.json and package-lock.json: the lockfile is committed and the three commands run non-interactively today
  - S18 | NONE | no dependency is added by this change, so the committed lockfile stays as it is
  - S19 | NONE | checked package.json: dev, build, preview and test keep their names, and test is 'vitest run', a single non-watch run
  - S20 | NONE | checked the 6 existing test files: this change adds cases and adds one helper, and weakens or deletes none of them
  - S21 | CONFLICT | checked src/scene/board-controls.ts and tests/camera-controls.test.ts: the controls are left exactly as they are, but a gesture that turns the view and comes back near the press point was read as a click, which contradicts the sentence that dragging the camera must not be interpreted as a move | is a press, a 25 px turn of the view and a release 2.8 px from the press point a click or a drag?
  - S22 | NONE | checked .gitignore: node_modules/, dist/ and reports/ are ignored, and this change adds nothing that would be committed from them
  - S23 | NONE | checked tsconfig.json: strict, noUncheckedIndexedAccess and exactOptionalPropertyTypes are on and the new code and cases are written under them
  - S24 | NONE | checked src: nothing decides a winner, restarts, plays by itself, stores or translates, and this change adds none of that
  - S25 | NONE | checked package.json and src: there is no backend and no runtime network call today, and this change adds none
  - S26 | NONE | a heading; nothing in the repository contradicts the acceptance list under it
  - S27 | NONE | the project check passes on the tree as it stands, so nothing contradicts it passing after the change
  - S28 | NONE | checked package.json: the dev script is 'vite', which prints a URL to open
  - S29 | NONE | checked index.html and src/scene: an empty cell holds nothing today and the heading never changes, so this only adds behaviour
  - S30 | NONE | checked src/game/game.ts: nothing changes the current player today, so nothing contradicts the turn going back to X
  - S31 | NONE | no mark exists today, so no existing behaviour decides what a second click on the same cell does
  - S32 | NONE | checked src/scene: the background is a plain colour with nothing behind the board, so a click there meets no object
  - S33 | NONE | checked tests/camera-controls.test.ts: a drag turns the view and this change leaves that case and the controls untouched
  - S34 | NONE | checked src/scene/board.ts: one material is shared by all 9 cells, so no colour meaning exists that shapes could contradict
- **decisions**:
  - S5: marks are children of the board group and are added only when a mark is placed, so a newly built scene still holds exactly 9 cell meshes and both existing board cases keep passing unchanged; the view tells a mark from a cell by asking the board which cell an object is, not by counting children.
  - S11: the controls are left exactly as they are, because S21 forbids changing them, and picking is done with a ray from the camera the view is at now, so it follows every angle the orbit reaches; the generated law is stated and checked for the angles 8 to 88 degrees above or below the board, where a cell can be seen, and the documents name the angles at the board's own plane as the limit that is not proved.
  - DEC1: the move returns a tagged outcome, 'placed' with the new game, the mark and the cell, or 'refused' with the unchanged game and its reason, because the view must know whether to add an object and the refusal is part of the contract; the new game value is carried in both, which is what S12 asks for.
  - DEC2: a cell is addressed by a built position value, cellPositionAt({row, column}), which returns null for anything outside the 3 by 3 grid, so the rules take a value object and never a raw pair of numbers; null is the whole reason, there is exactly one, this board has no such cell.
  - DEC3: the 3 by 3 size has one owner, src/game/cell-position.ts, and the view asks it instead of building a game value to count rows; a case asserts the positions it offers and the cells of a new game are the same 9, so the tuple types in game.ts and the index type cannot drift apart.
  - DEC4: the words of the status line have one owner, src/scene/status-line.ts; index.html keeps shipping 'X to move' because the existing page case proves it is there before any script runs, and a new case asserts the shipped words are exactly what a new game asks for, so the two cannot drift apart.
  - DEC5: a click is a pointer press and release within 4 px with no move beyond those 4 px in between; a gesture that left the press point at any moment is a view turn, which the orbit controls own, so dragging the view places no mark.
  - DEC7: X is an extruded cross and O is a flat ring with an open middle, so from the opening camera the line of sight through the middle is blocked by the cross and passes through the ring; the two are told apart with no colour read.
  - DEC8: no formal model (Quint or TLA+) is written: the change is one pure value, one pointer event at a time and no protocol, no concurrency and no crash behaviour for a bounded model to explore.
  - DEC9: Jev was asked the 3 open choices of this step, the shape of the move result, whether the line-of-sight observation proves the colour-blind-safe difference, and whether a formal model pays; the client exited 3 because TYPESAFE_API_KEY is not set in this process, so all 3 were decided locally.
  - DEC10: the cases keep the pattern the repository already uses, a dynamic import of the module under test inside the case, so a module that does not exist yet makes the case fail instead of stopping the file from being collected.
  - DEC11: the RED run uses the installed packages of the working tree through a symlink in the pre-feature tree, because that tree has a manifest but no installed packages and copying them would cost a full install per run.
  - S21: the orbit-and-return gesture is a drag, not a click, because the sentence 'dragging the camera must not be interpreted as a move' speaks of the gesture and not of the release point; the view moves on the first pixel beyond the slack, so a mark placed after it would be a move the person did not ask for. The gesture now remembers that it left the press point, and finding F1 carries the case that proves it.
  - DEC12: the review's third note is taken as a defect and fixed, not left as a tolerance: the handler keeps one gesture value per press, with the press point and whether the pointer ever left it, and the 4 px rule has one owner, hasLeftThePressPoint.
  - DEC13: the colour-blind-safe promise is bound to the players, not only to the difference between the shapes: a case asserts that the mark the first click places fills its own middle and the mark the second click places does not, so swapping the cross and the ring fails, which the review's second note asked for.
  - DEC14: the cases make a frame be drawn, scene.updateMatrixWorld and camera.updateMatrixWorld, where a browser would render one. Without it jsdom leaves every cell's world matrix at the origin, so the ray met a heap of cells stacked at the board centre instead of the cells a person sees. This is a test harness decision; no hook is added to the production code, which is reached through the same pointer events as before.
  - DEC15: Jev was asked the 2 open choices of this round, whether the orbit-and-return gesture breaks the drag promise and whether a shape case that does not name the player leaves the acceptance sentence unproved; the client exited 3 because TYPESAFE_API_KEY is not set in this process, so both were decided locally and the request is kept in the run notes.
  - DEC6: picking casts the ray against the 9 cells and every mark standing on them together, takes the nearest hit and resolves a hit on a mark to the cell that mark stands on, so a click on a standing mark is refused as occupied. The earlier decision, to cast against the cells only, was refuted by the review and by measurement: a standing mark was transparent to the ray, so at 20 to 25 degrees elevation a click on the visible mark landed in the cell behind it, which added a second mark and passed the turn. The board keeps the single owner of the question which cell an object sits at; it now answers it for a mark and for an arm or a ring of one, by looking up the object's parents.
  - DEC16: a click is a press and a release of the primary button alone; a press of any other button starts no gesture and a release of any other button ends the one in progress without placing anything. The review read it from the source and the suite could not see it, because every event the cases send carries button 0; a case now sends the right button and observes that nothing is placed.
  - DEC17: the cases that state the rules of a move live in tests/the-rules-of-a-move.test.ts and the cases that state what a click does to the board live in tests/marks-on-the-board.test.ts, so no file is named after a module other than the one it exercises. Only the file name and the suite name changed; no case was weakened, renamed or removed.
  - DEC18: the case that proves a click on a standing mark changes nothing searches the silhouette of the mark for a point that both meets the mark and hides a cell it does not stand on, and fails loudly when the view offers none, instead of hard-coding a screen coordinate. This keeps the case honest about its premise: the point it clicks is one that a mark-blind pick would answer with the wrong cell.
  - DEC19: Jev was asked the 2 open choices of this round, whether a hit on a standing mark should resolve to the cell under it or the orbit should be limited instead, and whether a non-primary button press is the click the request promises; the client exited 3 because TYPESAFE_API_KEY is not set in this process, so both were decided locally.
- **mapping**:
  - P1 => tests/marks-on-the-board.test.ts::Marks on the board > clicking an empty cell stands a mark on that cell and asks O to move
  - P2 => tests/the-rules-of-a-move.test.ts::The rules of a move > the first mark placed on the board is an X
  - P2 => tests/the-rules-of-a-move.test.ts::The rules of a move > the mark placed after the first one is an O
  - P3 => tests/marks-on-the-board.test.ts::Marks on the board > clicking a cell that already holds a mark adds nothing and leaves the status line as it was
  - P4 => tests/marks-on-the-board.test.ts::Marks on the board > clicking the background away from the board changes nothing
  - P5 => tests/marks-on-the-board.test.ts::Marks on the board > clicking a second empty cell stands another mark there and asks X to move
  - P6 => tests/marks-on-the-board.test.ts::Marks on the board > a mark lands in the cell the pointer is over, from every angle the view can be turned to
  - P7 => tests/marks-on-the-board.test.ts::Marks on the board > the first mark is the shape with a filled middle and the second the shape open at its middle, with no colour read
  - P8 => tests/the-rules-of-a-move.test.ts::The rules of a move > placing a mark where one already stands leaves the board and the turn as they were
  - P9 => tests/the-rules-of-a-move.test.ts::The rules of a move > a sequence of moves leaves every game it was given untouched
  - P10 => tests/marks-on-the-board.test.ts::Marks on the board > dragging to turn the view places no mark, not even in the cell it is let go over
  - P11 => tests/the-rules-of-a-move.test.ts::The rules of a move > a mark lands in the cell it was addressed to
  - P12 => tests/page.test.ts::Opening page > the status line the page opens with is the one a new game asks for
  - P10 => tests/marks-on-the-board.test.ts::Marks on the board > turning the view and letting go where the press began places no mark
  - P3 => tests/marks-on-the-board.test.ts::Marks on the board > clicking a mark that already stands adds nothing, even where the mark hides another cell
  - P3 => tests/marks-on-the-board.test.ts::Marks on the board > a click that meets a mark already standing changes nothing, from every angle the view can be turned to
  - P1 => tests/marks-on-the-board.test.ts::Marks on the board > pressing a button that is not the primary one over an empty cell places no mark
- **covers_scenarios**:
  - SC1 => tests/marks-on-the-board.test.ts::Marks on the board > clicking an empty cell stands a mark on that cell and asks O to move
  - SC2 => tests/the-rules-of-a-move.test.ts::The rules of a move > the mark placed after the first one is an O
  - SC3 => tests/marks-on-the-board.test.ts::Marks on the board > clicking a cell that already holds a mark adds nothing and leaves the status line as it was
  - SC4 => tests/marks-on-the-board.test.ts::Marks on the board > clicking the background away from the board changes nothing
  - SC5 => tests/marks-on-the-board.test.ts::Marks on the board > clicking a second empty cell stands another mark there and asks X to move
  - SC6 => tests/marks-on-the-board.test.ts::Marks on the board > a mark lands in the cell the pointer is over, from every angle the view can be turned to
  - SC7 => tests/marks-on-the-board.test.ts::Marks on the board > the first mark is the shape with a filled middle and the second the shape open at its middle, with no colour read
  - SC8 => tests/the-rules-of-a-move.test.ts::The rules of a move > placing a mark where one already stands leaves the board and the turn as they were
  - SC9 => tests/the-rules-of-a-move.test.ts::The rules of a move > a sequence of moves leaves every game it was given untouched
  - SC10 => tests/marks-on-the-board.test.ts::Marks on the board > dragging to turn the view places no mark, not even in the cell it is let go over
  - SC11 => tests/the-rules-of-a-move.test.ts::The rules of a move > a mark lands in the cell it was addressed to
  - SC12 => tests/page.test.ts::Opening page > the status line the page opens with is the one a new game asks for
  - SC13 => tests/marks-on-the-board.test.ts::Marks on the board > turning the view and letting go where the press began places no mark
  - SC14 => tests/marks-on-the-board.test.ts::Marks on the board > clicking a mark that already stands adds nothing, even where the mark hides another cell
  - SC15 => tests/marks-on-the-board.test.ts::Marks on the board > pressing a button that is not the primary one over an empty cell places no mark
- **interfaces**:
  - I1: the game-rules module's public API: a new game, a move, and the cell positions a player can address
  - I2: the board page: the mouse on the 3D canvas and the status line the page shows
- **matrix**:
  - I1.empty => a move on a new game whose 9 cells are empty => the mark lands and the turn passes to O
  - I1.unknown => row 3 column 0 on a board of 3 rows => no cell position is built, so no move can be addressed
  - I1.malformed => row 1.5 column 1, not a whole number => no cell position is built; the move takes a built position only
  - I1.dependency-gone => n/a: the rules module brings in nothing outside src/game, which the existing architectural case proves
  - I1.repeated => the same cell addressed twice => the second move is refused and board and player stay as they were
  - I1.concurrent => n/a: every rules function is pure and returns a new value, so two callers share no state at all
  - I1.crash => n/a: nothing is persisted, so a reloaded page starts a new game of 9 empty cells
  - I2.empty => a click on the background with no cell under the pointer => nothing is added and the words stay
  - I2.malformed => a pointer that left the press point by more than 4 px at any moment, let go far away or back where it began => the view turns and no mark is placed
  - I2.dependency-gone => a browser that gives no WebGL context => the existing refusal names what to do and no board is drawn
  - I2.repeated => the same cell clicked twice => 1 mark stands and the status line still reads 'O to move'
  - I2.concurrent => n/a: the browser delivers pointer events one after another on one thread, over one game value
  - I2.crash => n/a: the page keeps nothing anywhere, so a reload starts a new game
  - I2.unknown => a click on a mark that already stands, from a view where that mark hides another cell => the ray meets the mark, the cell it stands on is occupied, so nothing is added and the words stay
- **laws**:
  - LAW1 | a move leaves the game value it was given untouched | generator=marks_never_change_the_game_they_were_given | observation=every earlier state still reads as it did when it was made | mutant=the move writes the mark into the board it was given instead of building a new one
    - LAW1: could-not-verify: no tool can check, in any language, that the generator 'marks_never_change_the_game_they_were_given' generates inputs; the law is recorded as stated, and the review judges it
  - LAW2 | a click picks the cell the pointer is over, from every angle the view can be turned to | generator=a_mark_lands_in_the_cell_the_pointer_is_over_from_every_angle | observation=the mark stands on the clicked cell and on no other | mutant=picking uses the opening camera instead of the camera the view is at now
    - LAW2: could-not-verify: no tool can check, in any language, that the generator 'a_mark_lands_in_the_cell_the_pointer_is_over_from_every_angle' generates inputs; the law is recorded as stated, and the review judges it
  - LAW3 | the board holds exactly the cells the accepted moves addressed, X and O in turn | generator=the_game_is_the_record_of_the_moves_it_accepted | observation=the filled cells are the first address of each cell and X is to move after an even number of marks | mutant=a refused move passes the turn to the other player
    - LAW3: could-not-verify: no tool can check, in any language, that the generator 'the_game_is_the_record_of_the_moves_it_accepted' generates inputs; the law is recorded as stated, and the review judges it
  - LAW4 | an object standing on the board addresses the cell it stands on, so a click that meets a mark already standing is a click on an occupied cell | generator=a_click_that_meets_a_standing_mark_changes_nothing_from_every_angle | observation=the mark that stands is still the only one on the board and the words are unchanged | mutant=picking casts the ray against the 9 cells only, so a standing mark is transparent and the click lands in the cell behind it
    - LAW4: could-not-verify: no tool can check, in any language, that the generator 'a_click_that_meets_a_standing_mark_changes_nothing_from_every_angle' generates inputs; the law is recorded as stated, and the review judges it
- **messages**:
  - MSG0 | none: both refusals this change adds are silent by promise, a click on an occupied cell and a click on the background change nothing a person can see, so no words are written; the only refusal with words on this page stays the existing WebGL one.
- **tests**:
  - tests/the-rules-of-a-move.test.ts
  - tests/marks-on-the-board.test.ts
  - tests/page.test.ts
  - tests/support/browser.ts
- **red**: `node_modules/.bin/vitest run --reporter=junit --outputFile=reports/junit.xml` exited 1 in 0.674s
  - failing on the pre-feature tree (17): Marks on the board > clicking an empty cell stands a mark on that cell and asks O to move, The rules of a move > the first mark placed on the board is an X, The rules of a move > the mark placed after the first one is an O, Marks on the board > clicking a cell that already holds a mark adds nothing and leaves the status line as it was, Marks on the board > clicking the background away from the board changes nothing, Marks on the board > clicking a second empty cell stands another mark there and asks X to move, Marks on the board > a mark lands in the cell the pointer is over, from every angle the view can be turned to, Marks on the board > the first mark is the shape with a filled middle and the second the shape open at its middle, with no colour read, The rules of a move > placing a mark where one already stands leaves the board and the turn as they were, The rules of a move > a sequence of moves leaves every game it was given untouched, Marks on the board > dragging to turn the view places no mark, not even in the cell it is let go over, The rules of a move > a mark lands in the cell it was addressed to, Opening page > the status line the page opens with is the one a new game asks for, Marks on the board > turning the view and letting go where the press began places no mark, Marks on the board > clicking a mark that already stands adds nothing, even where the mark hides another cell, Marks on the board > a click that meets a mark already standing changes nothing, from every angle the view can be turned to, Marks on the board > pressing a button that is not the primary one over an empty cell places no mark
  - tests (read from the run): 0 errors, 20 failures, 14 passed, 0 skipped, 34 tests in 0.14s
  - slowest: 0.02s call Board on screen > the board is nine separated cells in a flat three by three grid
  - slowest: 0.02s call The rules of a move > the first mark placed on the board is an X
  - slowest: 0.01s call Board on screen > the whole board is inside the view at the opening camera position
  - slowest: 0.01s call New game > a new game starts with nine empty cells
  - slowest: 0.01s call Opening page > the page shows the status line X to move
  - slowest: 0.01s call Board on screen > the board is lit from above over a plain background
  - slowest: 0.01s call New game > the cells of a new game refuse every attempt to overwrite them
  - slowest: 0.01s call Looking at the board > dragging the mouse across the canvas turns the view around the board
  - slowest: 0.01s call Marks on the board > a click that meets a mark already standing changes nothing, from every angle the view can be turned to
  - slowest: 0.01s call A browser that cannot draw in 3D > a browser without WebGL gets a message naming what to do next
  ```text
  JUNIT report written to ~/.cache/nwave/nwstep-runs/tiktaktoe-t2/red-tree/reports/junit.xml
  ```
- **red_bound**: 300
- **results**:
  - reports/junit.xml

## 12. design: Find the owners and design the change (revision 4)

- **owners**:
  - a new game, its board and whose turn it is => src/game/game.ts
  - whether a move is accepted and who moves next => src/game/game.ts
  - which cell a player addresses, and the 3 by 3 size of the board => new: src/game/cell-position.ts, nothing owns a cell address today, the view says 'cell 1 2' in a name and the rules count rows from a game value
  - what an X and an O look like => new: src/scene/board-mark.ts, nothing draws a mark today
  - the words of the status line => new: src/scene/status-line.ts, index.html ships the words and nothing computes them
  - turning a click into a move and showing it => new: src/scene/placing-marks.ts, nothing listens to the pointer today except the orbit controls
  - turning and zooming the view => src/scene/board-controls.ts, unchanged
  - finding the canvas and the status line in the page and wiring the pieces => src/main.ts
  - where a cell sits in 3D, where a mark stands, and which cell any object on the board sits at, itself or by its parent => src/scene/board.ts
- **reuse_decision**: Three supplies the ray caster, the geometries and the orbit controls, so no picking maths, no cross or ring mesh builder and no drag handling is written here. The board keeps the single owner of where things sit: src/scene/board.ts already knew where every cell is and where a mark stands, so it also answers which cell an object sits at, for a mark and for an arm of a cross as well as for a cell, instead of the click module learning the spacing or keeping a second register of marks. src/game/game.ts already owns the game value, so the move joins it rather than starting a second rules module. Three owners are new because nothing in the repository answers their question: which cell a player addresses, what a mark looks like, and the words of the status line. The click wiring is new because the only pointer listener today is the orbit controls, which own turning the view and nothing else; this round adds no new module, it moves one question, which cell an object sits at, to the owner that already answered it for cells.
- **paradigm**: fp
- **boundaries**:
  - the browser pointer on the canvas => src/scene/placing-marks.ts, which turns one press and release into at most one move and leaves every other gesture to the orbit controls
  - the status line in the page => src/scene/placing-marks.ts writes it, with the words src/scene/status-line.ts owns
  - the 3D scene => src/scene/board.ts, the only place that knows where a cell is and which object is one
  - the rules => src/game stays free of the DOM and of the 3D library, which the existing architectural case keeps proving
  - the page => src/main.ts finds the canvas and the status line in the document and wires the pieces together
- **domain_types**:
  - CellPosition: a row and a column the board admits, built only by cellPositionAt
  - CellIndex: 0, 1 or 2, the only rows and columns a board of 3 by 3 cells has
  - Move: 'placed' with the new game, the mark and the cell, or 'refused' with the unchanged game and its reason
  - Game, Player, Cell, Row, Board: unchanged, the board stays an immutable 3 by 3 structure
- **invariants**:
  - INV1 | a cell is addressed only by a position the board admits, a row and a column of 0, 1 or 2 | witness=src/game/cell-position.ts:cellPositionAt | bypass=JavaScript code that builds the object literal itself skips the constructor; TypeScript code cannot, and no deserializer exists
  - INV2 | a move returns a new frozen game and never writes into the one it was given | witness=src/game/game.ts:placeMark | bypass=none
  - INV3 | the outcome of a move carries its decision: placed with the new game and the mark, refused with the unchanged game and the reason | witness=src/game/game.ts:Move | bypass=none
  - INV6 | the words of the status line have one owner | witness=src/scene/status-line.ts:turnSentence | bypass=index.html ships the same words for the moment before the script runs; a case asserts the two say the same thing
  - INV4 | the board alone says which cell an object on the board sits at, a cell by being one and a mark by standing on one, and it answers for a part of a mark by its parent | witness=src/scene/board.ts:cellPositionOf | bypass=none
  - INV5 | picking casts a ray from the camera the view is at now against the cells and the marks standing on them together, and the nearest object hit decides the cell | witness=src/scene/placing-marks.ts:whatAClickCanLandOn | bypass=none
  - INV7 | a mark is placed only by a press and a release of the primary button; any other button starts no gesture and ends the one in progress | witness=src/scene/placing-marks.ts:isThePrimaryButton | bypass=none
- **prefactoring**: yes
- **prefactoring_reason**: src/scene/board.ts builds its 9 cells from a game value and reads the grid size from that value. The change needs every cell to carry the position a player addresses, so the position type is introduced first and the board builds its cells from those positions instead of from a game value. Behaviour is identical, the same 9 cells at the same places with the same names, no test is edited, and the whole suite is green on the parent and on the refactor commit.

## 16. craft: Craft the change (revision 5)

- **refactor_commits**:
  - 7df53cc1cf81360778222f9a863fc29ff1346e27
- **refactor_check**: the check ran on the parent and on each refactor commit
  - 7df53cc1cf81 (refactor: let the board build its cells from the positions a player can address): before exit 0, after exit 0
- **refactor_check_bound**: 600
- **green**: `node_modules/.bin/vitest run --reporter=junit --outputFile=reports/junit.xml` exited 0 in 0.686s
  - tests (read from the run): 0 errors, 0 failures, 34 passed, 0 skipped, 34 tests in 0.15s
  - slowest: 0.04s call Marks on the board > a click that meets a mark already standing changes nothing, from every angle the view can be turned to
  - slowest: 0.01s call New game > the cells of a new game refuse every attempt to overwrite them
  - slowest: 0.01s call The rules of a move > a sequence of moves leaves every game it was given untouched
  - slowest: 0.01s call Board on screen > the board is nine separated cells in a flat three by three grid
  - slowest: 0.01s call Marks on the board > clicking an empty cell stands a mark on that cell and asks O to move
  - slowest: 0.01s call The rules of a move > the first mark placed on the board is an X
  - slowest: 0.01s call Marks on the board > a mark lands in the cell the pointer is over, from every angle the view can be turned to
  - slowest: 0.01s call Opening page > the page shows the status line X to move
  - slowest: 0.01s call Board on screen > the board is lit from above over a plain background
  - slowest: 0.01s call Board on screen > the whole board is inside the view at the opening camera position
  ```text
  JUNIT report written to ~/.cache/nwave/queue/tiktaktoe/t2/reports/junit.xml
  ```
- **green_bound**: 600
- **results**:
  - reports/junit.xml
- **scorecard**: `npm run build` exited 0 in 0.372s
  ```text

  > tiktaktoe-3d@0.1.0 build
  > tsc --noEmit && vite build

  vite v8.4.6 building client environment for production...
  transforming...
  ✓ 18 modules transformed.
  rendering chunks...
  computing gzip size...
  dist/index.html                  0.57 kB │ gzip:   0.39 kB
  dist/assets/index-ZjkApJ4R.js  569.06 kB │ gzip: 140.83 kB

  [plugin builtin:vite-reporter]
  (!) Some chunks are larger than 500 kB after minification. Consider:
  - Using dynamic import() to code-split the application
  - Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
  - Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
  ✓ built in 85ms
  ```
- **scorecard_bound**: 600
- **typesafe**: unavailable: TYPESAFE_API_KEY is not set in this process; the client printed its WHAT/WHY/HOW message and exited 3, so the 2 open choices of this round, whether a hit on a standing mark resolves to the cell it stands on or the orbit is limited instead, and whether a press of a button other than the primary one is the click the request promises, were decided locally and recorded as DEC6 and DEC16

## 19. selfreview: Self-review (revision 4)

- **answers**:
  - D1: pass - the owners the design names own their work: the rules in src/game/game.ts, the cell address in src/game/cell-position.ts, the click in src/scene/placing-marks.ts, the shapes in src/scene/board-mark.ts, the words in src/scene/status-line.ts, and where things sit on the board in src/scene/board.ts, which now answers which cell an object sits at for a mark as well as for a cell, as DEC6 was revised to say
  - D2: pass - the question 'which cell does this object sit at' has one answer, cellPositionOf at src/scene/board.ts:50, and the click module no longer keeps or needs a second register of marks; the 4 px rule, the words of the status line and the 3 by 3 size each keep the single owner they had
  - D3: pass - src/game brings in nothing outside src/game, which tests/game-rules-are-pure.test.ts keeps proving; the scene depends on the rules and never the other way, and only src/main.ts touches the document
  - D4: fixed:a standing mark was an object the board knew nothing about, so a click could meet it and be answered with another cell; a mark is now registered with the cell it stands on when it is stood up, src/scene/board.ts:80, and cellPositionOf at src/scene/board.ts:50 answers for the mark and for any part of it by its parent, so the state 'an object on the board that belongs to no cell' can no longer be picked
  - D5: pass - every added unit says one thing: isThePrimaryButton at src/scene/placing-marks.ts:28 decides the button and nothing else, whatAClickCanLandOn at src/scene/board.ts:58 names the objects a ray may meet, and cellPositionOf stays a single expression
  - D6: pass - no pattern is added for its own sake; a WeakSet of the cells and a WeakMap from object to cell are the two plainest structures that keep the board's register out of the objects themselves, and no abstraction was introduced for a single caller
  - D7: pass - the ubiquitous language of the request is kept: a board, a cell, a mark standing on a cell, a click that lands on something, a player to move; the new name whatAClickCanLandOn says what a person does, not how the library picks
  - D8: pass - no DOM type and no three.js type appears under src/game; the raycaster, the canvas, the pointer event and the status line element live only in src/scene and in src/main.ts
  - D9: pass - every case reaches the page through its public surface only, a canvas, pointer events and the status line; the new case at tests/marks-on-the-board.test.ts:385 presses and releases on the canvas and then reads the marks and the words, and it asks the production code for no private symbol
  - D10: pass - the two new case names say what is observed and under which condition: 'clicking a mark that already stands adds nothing, even where the mark hides another cell' and 'pressing a button that is not the primary one over an empty cell places no mark'; the renamed file tests/the-rules-of-a-move.test.ts is named after the rules it states, not after a module of the view
  - D11: pass - the search for a point over a standing mark has one owner in the test DSL, aPointOverTheMarkThatOtherwisePicksAnotherCell at tests/marks-on-the-board.test.ts:222, used by the deterministic case and by the law; the right button is a factory beside the existing one, aRightButtonMouseAction at tests/support/browser.ts:70, so no case builds a raw event
  - D12: pass - the new law draws 10 views, a random azimuth over the whole circle and an elevation of 12 to 30 degrees, and a random cell, tests/marks-on-the-board.test.ts:428; it is a real falsifier, the cells-only mutant and the unregistered-mark mutant both kill it, as the receipt records
  - D13: pass - measured, not guessed: the changed file was run nine times in a row, 11 cases, median 59 ms in sum, one case over the 10 ms unit budget at 26.3 ms median, named with its reason in docs/placing-marks/TEST-COST.md; no sleep and no clock reading decides any outcome
  - D14: pass - the deterministic case and the law share the same finder and the same observation but differ in what they state, one named view of 20 degrees where the defect was measured against 10 generated views; nothing else in the suite states either
  - D15: fixed:the case that needs a point where a mark hides another cell used to be impossible to tell from a case that found none; it now refuses with a WHAT/WHY/HOW message naming the view and the fix, tests/marks-on-the-board.test.ts:399, and theOnlyMarkOn at tests/marks-on-the-board.test.ts:176 names the count it saw
  - D16: pass - no formal model is written and the reason stands as DEC8: one pure value, one pointer event at a time, no protocol, no concurrency and no crash behaviour; this round adds no state, it only widens the set of objects one ray may meet
  - D17: fixed:DECISIONS DEC6 said picking casts the ray against the cells only and called a click on a standing mark harmless, which the measurement refuted; DEC6 now states what the code does, the edge matrix entry I2.unknown names the case that proves it, and docs/placing-marks/TEST-COST.md is rewritten on this candidate's measurements, including what these cases do not distinguish
- **independent_review**:
  - REV1 | reviewer=queue-reviewer | findings=Accepted on commit 68411b75055f56c2590851613a65b4db56353f7a in a fresh clone, npm ci, npm run build and npm test all exit 0, 8 files and 30 cases, with four non-blocking notes: (1) the drag case did not falsify the guard it names, because after the orbit the release point landed on no cell; (2) no case bound the cross to X, so swapping the two shapes left all 30 cases green; (3) the 4 px slack read an orbit-and-return as a click, the camera moved 1.763 and a mark was placed; (4) the test cost receipt named the fresh-clone gate on 941590c, not on the candidate. The reviewer could not call Jev, TYPESAFE_API_KEY unset, so the severities are local. | resolution=All four are corrected. (1) The case now makes a frame be drawn and lets go over the re-projected centre of cell 2,2, asserts that cell is under the release point, and fails when the slack rule is removed, which was injected and observed. That same frame fix uncovered a harness defect: jsdom kept every cell at the origin, so picking in the cases was not what a browser does; fixed in the cases, with no hook in the production code. (2) The shape case now asserts that the mark the first click places fills its own middle and the one the second click places does not; swapping the cross and the ring fails it, injected and observed. (3) Taken as a defect, not a tolerance: recorded as finding F1 with the case 'turning the view and letting go where the press began places no mark', which failed on the candidate and passes now; the handler remembers a gesture that ever left the press point and refuses it as a view turn. (4) The receipt is rewritten on the measurements of this candidate, 31 cases, nine green repeat runs and six injected mutants.
  - REV2 | reviewer=queue-reviewer | findings=Rejected on commit e6a37d7fba351db30f6b79cc0300415b8169c237. BLOCKER: a click that lands on a mark already standing places a mark in another cell, because picking cast the ray against the 9 cells only and a mark was transparent to it. Measured through the real pointer path with one X standing in cell 1,1: of the screen points that a ray proves land on the visible mark, 2 of 810 resolve to another cell at 30 degrees elevation, 50 of 850 at 25, 152 of 904 at 20 and 262 of 972 at 15; at 25 degrees that is a band of about 75 by 12 px across the top of the mark, where a click adds a second mark and passes the turn. The documents asserted the opposite and marked it not probed, and the stated limit covered only the angles at the board plane, so it was undisclosed. NOTE, not blocking: any mouse button places a mark, because the handlers never read event.button. NOTE, not blocking: tests/placing-marks.test.ts covered src/game/game.ts while tests/marks-on-the-board.test.ts covered src/scene/placing-marks.ts; rename for readability. The reviewer recorded npm ci, npm run build and npm test all exit 0 on that commit, 8 files and 31 cases, and five mutants that the suite killed. | resolution=All three are corrected on commit 2b45c37. The blocker is finding F2, whose case failed on the candidate and passes now: the ray is cast against the cells and the standing marks together, the nearest hit wins, and the board resolves a hit on a mark, or on an arm or a ring of one, to the cell that mark stands on, so the move is refused as occupied. Two cases state it, one at the named 20 degree view where the defect was measured and one law over 10 generated views; both prove their premise by showing that the point they click meets the mark and that a mark-blind pick answers it with a different cell. The button note is finding F3: a click is a press and a release of the primary button alone, and a case sends button 2 and observes that nothing is placed. The rename is done, tests/the-rules-of-a-move.test.ts, with no case weakened or removed. DEC6 is restated, the stated limits are rewritten on this candidate's measurements, and five mutants were injected and removed again, each killed by the cases the receipt names.

## 21. handoff: Hand off (revision 5)

- **summary** (sentences the diff backs):
  - Clicking a cell of the 3D board places the current player's mark, X first and O next, the status line says whose turn it is, a click on an occupied cell or on the background changes nothing, and picking follows the camera to every angle the orbit reaches.
  - This round answers the second independent review, which rejected the previous candidate.
  - A mark standing on a cell was transparent to picking: the ray met the 9 cells only, so from a view turned low over the board a click on the visible mark passed through it and landed in the cell behind, which added a second mark and passed the turn.
  - The ray now meets the cells and the standing marks together, takes the nearest object hit and asks the board which cell that object sits at, a cell by being one and a mark by standing on one, so such a click is refused as occupied by the same rule that refuses any occupied cell.
  - A click is also a press and a release of the primary button alone, so no other button places a mark.
  - Two cases state the first, one at the named 20 degree view where the defect was measured and one law over generated views, and both prove their premise from outside the production code: the point they click is one a ray proves to meet the mark and that a mark-blind pick answers with a different cell.
  - One case states the second by sending the right button.
  - The cases that state the rules of a move are renamed after those rules.
  - Five mutants were injected into a throwaway copy and removed again, each killed by the cases named in docs/placing-marks/TEST-COST.md, which also carries the nine repeat runs and the fresh-clone gate of this candidate.
- **not_verified**:
  - No real browser was used. Every case runs in jsdom with synthetic pointer events and no WebGL frame, so that an X reads as a cross and an O as a ring to a person's eye is checked as geometry only, and the acceptance items that need npm run dev and a pair of eyes were not run here.
  - That a right or middle button press does nothing is proved only as a jsdom pointer event carrying button 2. No real browser button, no context menu and no real input stack was exercised.
  - The cases do not distinguish resolving a hit on a standing mark to the cell it stands on from ignoring such a hit altogether: both leave the board and the words unchanged, which is all a person can observe.
  - Picking is not proved at the angles at the board's own plane. The angle law draws elevations of 8 to 88 degrees above or below the board and discards a view where the addressed cell is not the nearest under the pointer; the law for a click on a standing mark draws 12 to 30 degrees. The orbit is deliberately left free to reach every angle.
  - The 4 px slack is a stated choice, not a measured one: how many pixels of jitter a real hand makes between a press and a release was not measured.
  - Jev was not reachable: the client exited 3 because TYPESAFE_API_KEY is not set in this process, so the 2 open choices of this round, how a hit on a standing mark should be resolved and whether a non-primary button is the click the request promises, were decided locally and recorded as DEC6 and DEC16.
  - The fresh-clone gate was run on commit 2b45c37, which carries the code and the cases, and again on the documents commit that follows it; no gate was run on any tree between them.
- **pre-review receipt** (run by the tool when this record was written):
  - candidate: commit 2b45c378a0c91addba7aff2ebd4adb65900729b6 with uncommitted changes
  - no checks declared

## Not backed by the diff

- none: every checked sentence names a test or a file of the change
