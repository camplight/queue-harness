# queue-harness

Describe what you want. A planner agent splits it into tickets, a queue builds them one by one, and you verify the result.

```mermaid
flowchart LR
  you([Your description]) --> planner[Planner<br/>one agent session]
  planner -->|tickets| queue[Queue<br/>plain code, no model]
  queue --> result[One branch and<br/>one report]
  result --> verify([You verify])
```

No agent is in charge of the queue. One session writes the plan. Then each ticket gets one session of nWave's dynamic mode (`/nw-dynamic auto`) on Claude Haiku. A bash script decides what runs next, what counts as done and when to stop.

The agents and the delivery steps come from [nWave](https://nwave.ai). The queue idea comes from Ian Johnson's article [Your queue is your agentic SDLC](https://blog.tacoda.dev/your-queue-is-your-agentic-sdlc-2a89b2aa5332). [docs/concept.md](docs/concept.md) explains both and where this project differs.

## Example

[examples/tiktaktoe](examples/tiktaktoe) was built from the sentence "create a 3d web tiktaktoe". Its page shows the plan, the report, the real cost and what went wrong.

![3D tic-tac-toe built by the queue](examples/tiktaktoe/run/x-wins.jpg)

> **Status: experimental.** The example is the only real run so far, and only its last ticket used the current, simpler version. Start with something small and a low budget.

## What you need

- [Claude Code](https://code.claude.com/docs), logged in, with auto mode available
- [nWave](https://github.com/nWave-ai/nWave) installed for Claude Code, with `nwstep` on your `PATH` (written against nWave 4.6.0)
- `git`, `jq` and `bash`
- A git repository with a `main` branch and a command that proves the project is healthy

## Quick start

1. Copy `queue.sh` into the root of your repository.

2. Describe what you want:

   ```bash
   CHECK="npm ci && npm test" ./queue.sh "Let users export their data as CSV"
   ```

   For a longer description, use a file: `./queue.sh "$(cat description.md)"`.
   `CHECK` runs in a fresh git worktree, so include the install step.

3. When it finishes, open `.queue/REPORT.md`. It lists what to verify, what the planner assumed, and the commands to accept or reject the work.

If a run stops early, continue it with the same command and no description.

## Who decides what

| Decision | Made by |
|---|---|
| What you want | You |
| Which tickets, in which order | Planner session, checked by the script |
| What runs next | Script |
| How to build a ticket | nWave session, which records its decisions |
| Whether a ticket is done | Script: committed work, nWave handoff and `CHECK` |
| Whether the result is good | You |

Accepted tickets collect on a local `queue` branch. The script never pushes and never writes to `main`. Sessions are told not to push or merge either, but that is an instruction and not a technical block.

## Before you leave it running

- **Cost.** `BUDGET` limits the whole run, $20 by default. The script stops when it is spent, and you can continue with a larger one. The real cost can end slightly above the limit, because a session can overshoot its own cap.
- **Review.** nWave asks for an independent review inside each ticket, but the script cannot prove that it happened. Your verification matters.
- **Permissions.** Sessions use Claude Code's auto mode. Requests that would normally ask you are denied. Sessions do not load your own MCP servers. All sessions run as your user.
- **Data.** nWave can send questions about your work to its remote Jev service, and allows this by default when a key is set. To refuse, commit `{"jev": "unauthorized"}` in `.nwave/config.json`.

## Documentation

- [Concept](docs/concept.md): why a planner and a queue, and no orchestrator
- [Reference](docs/reference.md): settings, plan rules, gates, recovery and limits

## Tests

```bash
bash queue.test.sh
```

The tests use real git and fake agent commands, so they cost nothing.

## License

[MIT](LICENSE)
