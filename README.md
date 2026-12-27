# queue-harness

Describe what you want. A planner agent splits it into tickets, a queue builds them one by one, and you verify the result.

```mermaid
flowchart LR
  you([Your description]) --> planner[Planner<br/>one agent session]
  planner -->|tickets| queue[Queue<br/>plain code, no model]
  queue --> result[One branch and<br/>one report]
  result --> verify([You verify])
```

No agent is in charge. Models write the plan, build tickets and review them. A bash script decides what runs next, what counts as done and when to stop.

The agents and the delivery steps inside each ticket come from [nWave](https://nwave.ai). The queue idea comes from Ian Johnson's article [Your queue is your agentic SDLC](https://blog.tacoda.dev/your-queue-is-your-agentic-sdlc-2a89b2aa5332). [docs/concept.md](docs/concept.md) explains both and where this project differs.

> **Status: experimental.** The tests cover the script with fake agent sessions. The full flow has not yet been proven with real ones. Start with something small and a low budget.

## What you need

- [Claude Code](https://code.claude.com/docs), logged in, with auto mode available
- [nWave](https://github.com/nWave-ai/nWave) installed for Claude Code, with `nwstep` on your `PATH` (written against nWave 4.6.0)
- `git`, `jq` and `bash`
- A git repository with a `main` branch and a command that proves the project is healthy

## Quick start

1. Copy `queue.sh` into the root of your repository.

2. Describe what you want:

   ```bash
   CHECK="npm ci && npm test" BUDGET=20 ./queue.sh "Let users export their data as CSV"
   ```

   For a longer description, use a file: `./queue.sh "$(cat examples/greeter.md)"`.
   `CHECK` runs in a fresh git worktree, so include the install step.

3. When it finishes, open `.queue/REPORT.md`. It lists what to verify, what the planner assumed, and the commands to accept or reject the work.

If a run stops early, continue it with the same command and no description.

## Who decides what

| Decision | Made by |
|---|---|
| What you want | You |
| Which tickets, in which order | Planner session, checked by the script |
| What runs next | Script |
| How to build a ticket | Builder session, which records its decisions |
| Whether a ticket is done | Script: nWave record, `CHECK` and a separate reviewer session |
| Whether the result is good | You |

Accepted tickets collect on a local `queue` branch. The script never pushes and never writes to `main`. Sessions are told not to push or merge either, but that is an instruction and not a technical block.

## Before you leave it running

- **Cost.** `BUDGET` limits the whole run, $50 by default. The script stops when it is spent, and you can continue with a larger one. The real cost can end slightly above the limit, because a session can overshoot its own cap.
- **Permissions.** Sessions use Claude Code's auto mode. Requests that would normally ask you are denied. This is not a sandbox: all sessions run as your user.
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
