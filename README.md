# queue-harness

A small queue that runs coding agents through a delivery process without stopping for approval at every step.

You write small tickets and say which ones depend on which. A bash script runs them one at a time. For each ticket, an [nWave](https://nwave.ai) session does the work, your own tests check it, and a separate reviewer session judges it. Accepted work collects on a `queue` branch. You review that branch and merge it.

The idea comes from Ian Johnson's article [Your queue is your agentic SDLC](https://blog.tacoda.dev/your-queue-is-your-agentic-sdlc-2a89b2aa5332): let a queue decide what runs next, and use a model only inside each job. [docs/concept.md](docs/concept.md) explains the idea and where this project differs.

> **Status: experimental.** The tests cover the queue logic with fake `claude` and `nwstep` commands. The full flow has not yet been proven on real tickets. Start with one small ticket and a low budget.

## What you need

- [Claude Code](https://code.claude.com/docs), logged in, with auto mode available
- [nWave](https://github.com/nWave-ai/nWave) installed for Claude Code, with `nwstep` on your `PATH` (written against nWave 4.6.0)
- `git`, `jq` and `bash`
- A git repository with a `main` branch and a command that proves the project is healthy

## Quick start

1. Copy `queue.sh` into the root of your repository.

2. Write a ticket at `.queue/todo/export-api.md`. The first line lists its dependencies and can be empty:

   ```markdown
   after:

   Add GET /export. It returns the signed-in user's data as CSV.
   ```

3. Run the queue from the repository root:

   ```bash
   CHECK="npm ci && npm test" BUDGET=5 ./queue.sh
   ```

   `CHECK` runs in a fresh git worktree, so include the install step.

4. Review the result and merge it yourself:

   ```bash
   git diff main...queue
   ```

There is a two-ticket example in [examples/tickets](examples/tickets).

## What happens to a ticket

```mermaid
flowchart LR
  todo -->|dependencies done| build[nWave session builds it]
  build --> gates{Handoff recorded?<br/>CHECK passes?<br/>Reviewer accepts?}
  gates -->|yes| done[done: lands on queue branch]
  gates -->|no, first round| build
  gates -->|no, second round| blocked[blocked: waits for you]
  done -.->|you merge| main
```

A blocked ticket also holds back every ticket that depends on it. Independent tickets keep running.

## What is approved for you

| Step | Who decides |
|---|---|
| What to build, and in what order | You, in the tickets |
| Design and implementation decisions | The nWave session, which records them |
| Whether the work is finished | The script: recorded handoff, `CHECK`, reviewer verdict |
| Landing on the local `queue` branch | Automatic |
| Merging `queue` into `main` | You |

The script never pushes and never writes to `main`. Sessions are told not to push or merge either, but that is an instruction and not a technical block.

## Before you leave it running

- **Cost.** `BUDGET` caps each session, not each ticket. With the defaults, a ticket can use four sessions of up to $20 each.
- **Permissions.** Sessions use Claude Code's auto mode. Requests that would normally ask you are denied. This is not a sandbox: the builder and the reviewer run as your user.
- **Data.** nWave can send questions about your work to its remote Jev service, and allows this by default when a key is set. To refuse, commit `{"jev": "unauthorized"}` in `.nwave/config.json`.

## Documentation

- [Concept](docs/concept.md): why a queue, and what is left to the model
- [Reference](docs/reference.md): tickets, settings, gates, recovery and limits

## Tests

```bash
bash queue.test.sh
```

The tests use real git and fake agent commands, so they cost nothing.

## License

[MIT](LICENSE)
