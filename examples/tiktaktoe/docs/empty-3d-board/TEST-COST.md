# Test cost receipt and stated limits

Measured on this machine, darwin 25.6.0, node v24.9.0, vitest 5.1.2, idle load.
Not derived by nwstep; written by hand because the tool records no cost field.

## Commands run

- `npm ci && npm run build && npm test` in a fresh clone of commit `1ac7a0f`
  -> exit 0, exit 0, exit 0; 6 files, 14 cases; `git status` clean after the build.
- `node_modules/.bin/vitest run --reporter=junit --outputFile=reports/run-$i.xml`,
  nine times in a row, i = 1..9: nine green runs, 14 cases each, no failure.

## The budget the design states

| Budget | Value |
|---|---|
| One case | under 10 ms |
| LAW2, `new_game_cells_refuse_every_write` | 50 generated runs, inside the case budget |
| LAW1, `board_stays_in_view_for_every_window_shape` | 40 generated runs, inside the case budget |
| The whole feature | under 0.5 s |

## Observed cost, medians of nine runs

| Measure | Value |
|---|---|
| Sum of per-case times, median of 9 runs | 0.053 s |
| Sum of per-case times, slowest of 9 runs | 0.057 s |
| Cases over the 10 ms budget, by median | 0 of 14 |

| Slowest four cases | median ms | slowest ms |
|---|---|---|
| `the page shows the status line X to move` | 7.54 | 9.95 |
| `the cells of a new game refuse every attempt to overwrite them` | 6.55 | 7.43 |
| `the board is nine separated cells in a flat three by three grid` | 5.99 | 7.32 |
| `the whole board is inside the view at the opening camera position` | 5.10 | 6.77 |

No sleep and no wall-clock reading decides any outcome in this suite.

## What the fixtures absorb, and what the numbers therefore mean

Two costs are paid once per test file, when the file is collected, and so are
not inside any case time above:

- `tests/support/browser.ts` builds one jsdom window when it is imported. Every
  document, canvas and event comes from that window.
- `tests/support/library.ts` loads the 3D library, and for the two orbit cases
  builds one throwaway orbit control on a canvas of its own.

A case time is therefore the cost of the behaviour the case exercises, not the
cost of starting a browser or a 3D library. Before this change each of three
cases built its own jsdom and the medians were 64.57, 53.52 and 53.35 ms.
No assertion changed with the fixtures: the orbit, the zoom and the WebGL
refusal cases were probed again afterwards and still fail when the behaviour
they name is switched off.

## What the tests do not prove

- No test draws a real WebGL frame: the pixels a person sees are unproven here.
  `npm run build` and the committed bundle are the only evidence that the entry
  module compiles and ships.
- The drag and the wheel are observed through jsdom events on the controls
  module, not through a real browser's input stack.
- "The canvas fills the browser window" is a CSS and layout fact, confirmed by a
  person in a browser, not by a case in this suite.
- The acceptance list items about the dev server and what a person sees on
  screen are proved by running those commands and looking, not by the suite.
- The architectural case reads imports and browser names in the source of every
  module under `src/game`. It would not catch a browser object reached by a name
  it builds at run time, for example `globalThis["docu" + "ment"]`.
