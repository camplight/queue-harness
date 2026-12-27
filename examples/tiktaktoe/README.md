# Example: "create a 3d web tiktaktoe"

This game was planned and built by queue-harness from that one sentence, in an empty repository.

![X wins with the back row highlighted](run/x-wins.jpg)

```bash
npm ci && npm run dev
```

The code, tests and `docs` folder are as the queue produced them, except that a home folder path in the documents was replaced with `~`. This README and the `run` folder were added afterwards:

- [run/plan.json](run/plan.json): the planner's tickets
- [run/REPORT.md](run/REPORT.md): the report for the person who verifies the result

## Checked in a browser afterwards

Placing marks, clicking an occupied cell, a win with its highlight, a click after the win, a draw, orbiting, and New game with the camera left in place. All worked, with no console errors. The install, build and 71 tests also passed in a fresh clone.

## What it cost

The harness was still being developed during this run. The first three tickets used an earlier, heavier version: full nWave steps on Opus, with separate reviewer sessions. The last ticket used the current version.

| Ticket | Version | Cost |
|---|---|---|
| Planning, two attempts | Opus | $1.22 |
| `t1` empty 3D board | earlier | about $23 |
| `t2` place marks | earlier | about $37 |
| `t3` win and draw | earlier | about $26 |
| `t4` New game button | current, Haiku | about $2.50 |

The whole run took close to four hours. `t4` took about 25 minutes, half of it lost to a sandbox problem that is now fixed. The tickets differ in size, and `t4` was the easiest, so this is not a fair comparison of the models.

## What the run taught us

- Agents with a fixed tool list cannot use Claude Code's `--json-schema`. The first plan was lost because of this.
- nWave's record folder must be writable inside the sandbox. Without that, an unattended session stops at an approval nobody can give.
- A low session cap stops a builder halfway and wastes the work around it.
- Seven separate reviews cost about $17, and one of them found a real bug: on a turned board, a click on a mark could place a piece in the cell behind it. The current version has no separate review session.
- In `t4`, nWave recorded that no independent review took place. The harness now asks for one inside the session, but this has not been tried in a real run yet.
