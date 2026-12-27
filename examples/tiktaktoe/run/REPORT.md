# 3D web tic-tac-toe (two players, one device)

Result: COMPLETE. Cost: about $89.79.

## Assumptions the planner made

- "3d" is read as classic 3x3 tic-tac-toe rendered with real-time 3D graphics (Three.js/WebGL), not a 3x3x3 or 4x4x4 cube variant.
- Two human players alternate on the same device (hot seat). X moves first. No AI opponent, no online/multiplayer, no accounts.
- Stack is TypeScript + Vite + Vitest + three, installed with npm; package-lock.json is committed so `npm ci` works in a fresh checkout.
- Automated tests cover the pure game-rules module only; the 3D scene is verified by a person in a browser, because headless WebGL/E2E is out of scope.
- Target is a desktop browser with a mouse. Touch input and mobile layout are not required.
- No persistence, no score across games, no sound, no internationalisation (English UI only).
- Output is a static site built by `npm run build` into dist/; no backend and no hosting/deployment configuration.
- `npm test` runs the suite once and exits (non-watch), so the unattended queue check cannot hang.

## Verify

### t1 (done)

- [ ] In a fresh clone of the repository run `npm ci`, then `npm run build`, then `npm test` — all three finish successfully, and `npm test` exits by itself without waiting for input.
- [ ] Run `npm run dev` and open the URL it prints (usually http://localhost:5173/) in a desktop browser.
- [ ] See a 3x3 tic-tac-toe board drawn in 3D, viewed at an angle so you can tell it has depth; all nine cells are empty and fully visible on screen.
- [ ] Drag with the mouse on the canvas: the view orbits around the board. Scroll the wheel: the view zooms in and out.
- [ ] See the text `X to move` on the page.
- [ ] Check that the repository contains a committed package-lock.json, and that `git status` is clean after the build (no node_modules/ or dist/ shown as untracked changes).

### t2 (done)

- [ ] In a fresh clone run `npm ci && npm run build && npm test` — all pass.
- [ ] Run `npm run dev` and open the printed URL in a desktop browser.
- [ ] Click an empty cell: an X-shaped mark appears standing on that cell, and the status line changes to `O to move`.
- [ ] Click a different empty cell: an O-shaped mark appears there, and the status reads `X to move` again.
- [ ] Click a cell that already has a mark: nothing is added or replaced and the status line does not change.
- [ ] Click the empty background away from the board: nothing changes.
- [ ] Drag to orbit the view to a very different angle, then click an empty cell: the mark appears in the cell you clicked, not in another one.
- [ ] Confirm X marks and O marks are distinguishable by shape, not only by colour.

### t3 (done)

- [ ] In a fresh clone run `npm ci && npm run build && npm test` — all pass.
- [ ] Run `npm run dev` and open the printed URL in a desktop browser.
- [ ] Play X in the top-left, O in the middle-left, X in the top-middle, O in the centre, X in the top-right: the status line announces that X wins and the top row is highlighted.
- [ ] Click any remaining empty cell: nothing is placed and the announcement stays.
- [ ] Drag to orbit the view: the camera still moves and the highlighted winning line is visible from other angles.
- [ ] Reload the page and play all nine cells so that no three in a row is made (for example X top-left, O centre, X top-right, O top-middle, X middle-left, O middle-right, X bottom-middle, O bottom-left, X bottom-right): the status line announces a draw.

### t4 (done)

- [ ] In a fresh clone run `npm ci && npm run build && npm test` — all pass.
- [ ] Run `npm run dev` and open the printed URL in a desktop browser.
- [ ] See a `New game` button on the page while the board is empty.
- [ ] Place a few marks, then press `New game`: all marks disappear, the status line reads `X to move`, and the page does not reload.
- [ ] Click a cell after resetting: an X is placed, so the board accepts moves again.
- [ ] Play a full game until a win is announced, then press `New game`: the board is empty, the winning-line highlight is gone, and the status reads `X to move`.
- [ ] Orbit the camera to an unusual angle, then press `New game`: the board clears but the viewing angle stays where you left it.

## Decide

- See the change: `git diff main...queue`
- Try it: `git switch queue`
- Accept it: `git switch main && git merge queue`
- Reject it: `git branch -f queue main`
