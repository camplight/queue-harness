# Reference

## Tickets

A ticket is a Markdown file. Its file name, without `.md`, is its id. Use letters, digits, `-` and `_`, because the id also becomes a branch name.

```markdown
after: export-model user-auth

Add GET /export. It returns the signed-in user's data as CSV.
```

- Line 1 is `after:` followed by the ids it depends on, separated by spaces. Leave the list empty if there are none.
- The rest is the request.

Tickets that are ready run in file name order. A ticket with a misspelled dependency, or one that is part of a cycle, never becomes ready and stays in `todo`.

## Folders

| Folder | Meaning |
|---|---|
| `.queue/todo` | Waiting |
| `.queue/doing` | Running, or interrupted |
| `.queue/done` | Accepted and landed on the `queue` branch |
| `.queue/blocked` | Refused in every round; needs a person |
| `.queue/logs` | One log per ticket |

The script adds `.queue/` to `.git/info/exclude`, so git ignores it in your clone. Worktrees are created in `~/.cache/nwave/queue/<repo>/<id>`, and nWave records in `~/.cache/nwave/nwstep-runs/<repo>-<id>`. Two repositories with the same folder name would share these paths.

## Settings

Set these as environment variables.

| Name | Default | Meaning |
|---|---|---|
| `CHECK` | required | Command that must succeed in the ticket's worktree |
| `BUDGET` | `20` | Maximum US dollars for each Claude session |
| `ROUNDS` | `2` | Attempts before a ticket is blocked |
| `BASE` | `main` | Branch that `queue` is created from the first time |
| `SCHEMA` | `dynamic-v12` | `nwstep` schema used for new tickets |

## Gates

The gates run in this order. The first refusal ends the round, and its reason goes to the next one.

1. **Handoff.** `nwstep` has a recorded handoff, no step is stale, and the worktree has no uncommitted changes.
2. **Check.** `CHECK` exits with 0.
3. **Review.** A separate `nw-software-crafter-reviewer` session returns `accepted`. The script records the verdict with `nwstep`, which refuses it if the code changed since the review began.

Accepted work lands on `queue` as a fast-forward only.

## Recovery

**A ticket is blocked.** Read `.queue/logs/<id>.log`. Then move the ticket back and run the queue again:

```bash
mv .queue/blocked/export-api.md .queue/todo/
```

It continues in the same worktree with its earlier nWave record.

**You want a clean start for a ticket.** This deletes the ticket's work:

```bash
git worktree remove --force ~/.cache/nwave/queue/<repo>/<id>
git branch -D q/<id>
rm -r ~/.cache/nwave/nwstep-runs/<repo>-<id>
```

**The run was interrupted.** Run the script again. Tickets in `doing` go first.

**It says another runner holds the lock.** If you are sure no runner is active, remove the lock with `rmdir .queue/lock`.

**A ticket passed every gate but was still blocked.** Other tickets probably landed on `queue` after this one started, so it can no longer fast-forward. In the ticket's worktree, run `git rebase queue`, move the ticket back to `todo` and run the queue again. Or start the ticket clean.

**You merged `queue` into `main`.** The script does not update `queue` afterwards. Bring it level with `main` before you add tickets:

```bash
git fetch . main:queue
```

This works after a merge commit or fast-forward. After a squash or rebase merge git refuses it. In that case, check that `main` contains everything you need, then run `git branch -f queue main`.

## Limits

- The complete flow has not been proven on real tickets. The automated tests replace `claude` and `nwstep` with fakes.
- The script stops at nWave's handoff. It does not run nWave's separate EXAMINE step, which nWave makes due for large tickets.
- There is no time limit for a session or for `CHECK`. Only the budget stops a session.
- Finished worktrees and `q/<id>` branches are kept. Remove them when you no longer need them.
- The builder, the reviewer and the script run as the same user. The gates catch mistakes, not a hostile process.
- Tickets are instructions to an agent with access to your machine. Only queue tickets you trust.
