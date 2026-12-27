# Reference

## Commands

| Command | Effect |
|---|---|
| `./queue.sh "<description>"` | Plan the description, then run the queue |
| `./queue.sh` | Continue the current run without planning again |

| Exit code | Meaning |
|---|---|
| 0 | Every ticket landed |
| 1 | The run is incomplete, or it could not start |
| 2 | Nothing to continue and no description given |
| 75 | The budget is spent |

A new description is refused while an earlier run is unfinished, or while `queue` holds work that is not in `main`. This keeps one description on the branch at a time.

## Settings

Set these as environment variables.

| Name | Default | Meaning |
|---|---|---|
| `CHECK` | required | Command that must succeed in each ticket's worktree |
| `BUDGET` | `20` | US dollars for the whole run |
| `SESSION_BUDGET` | `10` | US dollars for one session, or less when less is left |
| `ROUNDS` | `3` | Attempts before a ticket is blocked |
| `MAX_TICKETS` | `8` | Largest plan that is accepted |
| `MODEL` | `haiku` | Model for each ticket and the agents it starts. The planner uses nWave's own setting |
| `BASE` | `main` | Branch the work starts from |
| `SCHEMA` | `dynamic-v12` | `nwstep` schema for new tickets |

The script adds up the cost that each session reports. If a session reports none, it counts that session's full cap.

## Plan rules

The script refuses a plan unless:

- it has between 1 and `MAX_TICKETS` tickets
- each id uses letters, digits and hyphens, and was not used before (the script changes capitals and spaces itself)
- each ticket depends only on tickets listed before it

The planner gets one more attempt with the reasons. If that fails too, nothing is built.

Sizes are `S` and `M`, which set the nWave steps that are due. The planner must split anything larger.

## Gates

They run in this order after each session. The first refusal goes back to the next attempt.

1. **Committed.** The worktree has no uncommitted changes.
2. **Handed off.** `nwstep` has a recorded handoff and no stale step. It accepts a step only with the evidence it asks for.
3. **Check.** `CHECK` exits with 0.

Accepted work lands on `queue` as a fast-forward only.

## Files

| Path | Content |
|---|---|
| `.queue/REPORT.md` | What to verify and how to accept or reject it |
| `.queue/plan.json` | The planner's answer |
| `.queue/todo`, `doing`, `done`, `blocked` | One file per ticket; the folder is its state |
| `.queue/logs/<id>.log` | Attempts and refusals of a ticket |
| `.queue/logs/replies.jsonl` | Every raw session reply, with cost and duration |
| `.queue/archive` | Plans, reports and tickets of earlier runs |
| `~/.cache/nwave/queue/<repo>/<id>` | Worktree of a ticket, on branch `q/<id>` |
| `~/.cache/nwave/nwstep-runs/<repo>-<id>` | nWave record of a ticket |

The script adds `.queue/` to `.git/info/exclude`, so git ignores it in your clone. Two repositories with the same folder name would share the paths under `~/.cache`.

## Recovery

**The budget is spent, or the run was interrupted.** Run `./queue.sh` again without a description, with a larger `BUDGET` if needed. `BUDGET` includes what the run has already cost.

**A ticket is blocked.** Read its log. You can edit the ticket's request below the header lines. Then retry it:

```bash
mv .queue/blocked/<id>.md .queue/todo/
```

If other tickets landed in the meantime, first run `git rebase queue` in the ticket's worktree. Otherwise it cannot land.

**Give up on an unfinished run.** This keeps the ticket branches, but takes the work off `queue`:

```bash
rm -f .queue/todo/*.md .queue/doing/*.md .queue/blocked/*.md
git branch -f queue main
```

**You accepted the work with a squash or rebase merge.** Git cannot see that `queue` is merged, so the next description is refused. Check that `main` contains everything you need, then run `git branch -f queue main`.

**It says another runner holds the lock.** If you are sure no runner is active, run `rmdir .queue/lock`.

## Limits

- There has been one real run, and only its last ticket used the current version. The automated tests replace `claude` and `nwstep` with fakes.
- The script cannot prove that the review inside a ticket was independent. Read the `docs` folder that nWave adds for each ticket.
- The model setting reaches nWave's agents through an instruction. Check `modelUsage` in `replies.jsonl` if the cost looks too high.
- Nobody checks the plan before it is built. Read the assumptions in the report.
- nWave's separate EXAMINE step is not run. Your verification takes its place.
- There is no time limit for a session or for `CHECK`. Only the budget stops a session.
- Finished worktrees and `q/<id>` branches are kept. Remove them when you no longer need them.
- All sessions and the script run as the same user. The gates catch mistakes, not a hostile process.
- Your description and your repository instruct agents that can act on your machine. Use only sources you trust.
