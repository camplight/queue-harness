# Test cost receipt and stated limits

Measured on this machine, darwin 25.6.0, node v24.9.0, vitest 5.1.2, idle load.
Not derived by nwstep; written by hand because the tool records no cost field.
The numbers are those of the candidate this round delivers: the end of a game,
its announcement and the winning line standing above the board.

## Commands run

- `node_modules/.bin/vitest run --reporter=junit --outputFile=reports/junit.xml`
  on the whole suite -> 10 files, 51 cases, 0 failures, 0 errors, 0.222 s of
  per-case time. This is the GREEN the craft step recorded, re-run after the
  four notes of the queue review were corrected.
- `node_modules/.bin/tsc --noEmit` as the scorecard, on this clone and on the
  pre-feature tree -> exit 0 on both, so the change adds no new finding.
- The RED the oracle step recorded: the same vitest command on the pre-feature
  tree with this round's test files copied over it -> exit 1, 51 cases, 18
  failed and 0 errored, and every case a promise maps to was among the 18. The
  18th is the case added for note N2, the colour of the three winning cells,
  which the pre-feature code does not give them. The
  one case that failed in the first recording and passed in the second is the
  existing generated property the board holds exactly the cells the accepted
  moves addressed, in turn: on the pre-feature code it fails only when a
  generated play order reaches a win, which not every run of 40 orders does.
- `node_modules/.bin/vitest run tests/the-end-of-a-game.test.ts
  tests/the-end-of-a-game-on-the-board.test.ts --reporter=junit
  --outputFile=reports/run-$i.xml`, nine times in a row, i = 1..9: nine green
  runs of 17 cases, exit 0 every time, 0 failures in any of them.
- `npm ci && npm run build && npm test` -> exit 0, exit 0, exit 0.

## The budget this delivery states

| Budget | Value |
|---|---|
| One unit case | under 10 ms |
| One integration case, which builds a scene and dispatches pointer events | within seconds |
| LAW1, `a_finished_game_never_changes_again` | 30 generated play orders |
| LAW2, `the_outcome_is_the_one_the_eight_lines_say` | 40 generated play orders |
| LAW3, `a_game_still_in_progress_accepts_any_open_cell` | 25 generated play orders |
| LAW4, `the_raised_line_and_the_words_stay_from_every_angle` | 12 generated views |

## Observed cost of the new files, medians of nine runs

Re-measured after the correction round, so these are the numbers of the files
as they are committed now.

| Measure | Value |
|---|---|
| Cases in the two new files | 17 |
| Sum of per-case times, median of 9 runs | 73.2 ms |
| Sum of per-case times, slowest of 9 runs | 78.7 ms |
| Cases over the 10 ms unit budget, by median | 2 of 17 |

| Case | median ms | slowest ms |
|---|---|---|
| `the winning line is seen and the announcement stays, from every angle the view can be turned to` | 22.8 | 27.6 |
| `completing the top row announces that X wins and stands that row above the rest of the board` | 14.3 | 17.5 |
| `a game that has ended is unchanged by every further move asked of it` | 6.8 | 7.8 |
| `the three winning cells are shown in a colour no other cell of the board has` | 4.8 | 5.4 |
| `the view still turns and zooms after the game has ended` | 4.5 | 10.8 |
| `three marks across a row end the game and name the player who made them` | 4.1 | 5.0 |
| `a game that has not ended accepts a mark in any cell that is still open` | 3.8 | 4.3 |
| `the end a game reports is the one the eight lines of the board say it is` | 3.0 | 3.6 |
| `filling the last cell with no line of three announces a draw and stands no row above the rest` | 2.3 | 2.5 |
| `clicking an empty cell after the game has ended places nothing and leaves the announcement` | 2.1 | 4.1 |
| `three marks down a column end the game and name the player who made them` | 0.4 | 0.4 |
| `nine marks with no line of three end the game in a draw` | 0.3 | 0.3 |
| `a move asked of a game that has ended leaves the board and the turn as they were` | 0.2 | 0.3 |
| `three marks along the diagonal from the top left corner end the game` | 0.2 | 0.4 |
| `three marks along the diagonal from the top right corner end the game` | 0.2 | 0.2 |
| `a board with cells still open and no line of three has ended in neither` | 0.2 | 0.2 |
| `the outcome of a game that has ended refuses every attempt to overwrite it` | 0.2 | 0.2 |

The two cases over the 10 ms unit budget are named here with their reason
instead of being made cheaper. Both are integration cases: each builds a scene,
plays the five clicks that win the top row through real pointer events and casts
rays against the real geometry; the first does it for each of 12 generated
camera angles. 26.5 ms is far inside the seconds budget for an integration case.
Cutting the generated views, or replaying the win without the pointer events,
would weaken what the cases state, so the cost is kept.

No sleep and no wall-clock reading decides the outcome of any case in this suite.

## Seen RED before the code existed

Every case this round adds was watched failing against the tree as it stood
before the feature: the oracle step ran them on the pre-feature tree, which the
tool exported at the start, with the new and changed test files copied over it,
and accepted the record only because each mapped case failed there. The record
was made twice: once when the cases were first written, and once again after the
cases were tidied, so the files as they are committed are the files that were
seen red. The failures are the right ones, for example `expected 'X to move' to
be 'X wins'`, not a missing import or a collection error.

## The mutants that were re-injected, and what failed

The RED run is the first probe: with the production change absent, 18 of the 51
cases failed, among them every case a promise maps to and all four generated
laws. Five mutants were then re-injected by hand, each in a disposable copy of
the tree under the runner's temporary directory, and each was restored after
the run:

| Mutant | Result |
|---|---|
| the three winning cells are not recoloured | 1 failed, 50 passed; the failing case is the one added for note N2 |
| a draw carries the player who moved last | 1 failed, 50 passed |
| the anti-diagonal is not one of the lines | 3 failed, 48 passed |
| no column is one of the lines | 2 failed, 49 passed |
| a move is no longer refused after the game ended | 4 failed, 47 passed |

With every mutant restored the suite is green again, 51 passed. Two of the
mutants each law names in the record, a placeMark that stops asking whether the
game ended and an end that reads only rows and columns, are among the five above.
The other two, a game declared over at five marks and a line that is raised and
then put back, are stated in DECISIONS.md and were not injected separately.

## What this round's cases prove, and what they do not

- The rules cases state the end of a game through the public API only:
  `createGame`, `placeMark` and the value they answer with. A win is reached by
  playing the moves, never by building a board by hand, so a win that the rules
  could not reach by play could not pass them.
- `the end a game reports is the one the eight lines of the board say it is`
  compares the rules against a reference written from the request, which writes
  the eight lines down and replays the moves by hand. The reference is not the
  production algorithm: the production code derives its lines from the cell
  positions the board is built from.
- The board cases that state the line is seen read heights and the words of the
  heading, never a colour. The three winning cells and the marks on them stand
  0.45 above the rest, and that is what those cases observe, so a person who
  cannot tell the colours apart sees the line too. The second cue, the colour
  those three cells also take, has a case of its own since the correction
  round: it reads the colour of all nine cells and states that the three share
  one colour the other six do not have. It does not state which colour, and no
  case about seeing the line depends on it.
- Nothing is proved below 15 degrees of elevation. The generated law draws
  elevations of 15 to 80 degrees above the board at any azimuth; seen edge-on,
  the board itself is not promised to be readable, and the orbit is deliberately
  left free to reach those angles.
- The cases make a frame be drawn, `scene.updateMatrixWorld` and
  `camera.updateMatrixWorld`, after each click, where a browser renders one.
  Without it jsdom leaves a new mark's world matrix at the origin, so a later
  click meets a mark stacked at the board centre instead of the board a person
  sees. This is a decision about the cases only; no hook was added to the
  production code, which is still reached through the same pointer events.
- No case draws a real WebGL frame, and no case opens a real browser. That the
  raised line is obvious to a person is checked here as geometry and visibility:
  from the camera the page opens with, each of the three raised cells is the
  nearest thing under its own point on the screen.
- The acceptance items that need `npm run dev` and a pair of eyes are proved by
  running those commands and looking, not by the suite. They were not run in
  this session: no browser was opened.
