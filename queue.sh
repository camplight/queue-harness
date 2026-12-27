#!/usr/bin/env bash
# One-lane ticket queue for nWave dynamic mode. Run it from the root of your repository:
#   CHECK="npm test" ./queue.sh
# Tickets: .queue/todo/<id>.md, first line "after: <id> <id>" (or "after:"), then the request.
# Accepted work lands on the branch `queue`. A person merges `queue` into main.
set -uo pipefail
: "${CHECK:?set CHECK to the command that proves the project is healthy}"
BUDGET=${BUDGET:-20} ROUNDS=${ROUNDS:-2} BASE=${BASE:-main} SCHEMA=${SCHEMA:-dynamic-v12}
Q=$PWD/.queue REPO=$(basename "$PWD") CACHE=$HOME/.cache/nwave
VERDICT='{"type":"object","required":["outcome","findings"],"properties":{"outcome":{"enum":["accepted","rejected"]},"findings":{"type":"string"}}}'

mkdir -p "$Q"/{todo,doing,done,blocked,logs} "$CACHE/nwstep-runs" "$CACHE/queue/$REPO"
mkdir "$Q/lock" 2>/dev/null || { echo "another runner holds $Q/lock"; exit 1; }
trap 'rmdir "$Q/lock"' EXIT
grep -qx .queue/ .git/info/exclude 2>/dev/null || echo .queue/ >> .git/info/exclude
git rev-parse -q --verify queue >/dev/null || git branch queue "$BASE"

headless() { claude -p --permission-mode auto --permission-prompts none --max-budget-usd "$BUDGET" "$@" < /dev/null; }

next_ticket() {
  local file dep ready
  for file in "$Q"/doing/*.md "$Q"/todo/*.md; do
    [ -f "$file" ] || continue
    ready=yes
    for dep in $(sed -n '1s/^after://p' "$file"); do [ -f "$Q/done/$dep.md" ] || ready=no; done
    [ $ready = yes ] && { basename "$file" .md; return; }
  done
  return 1
}

build() {
  headless "/nw-dynamic auto $Q/doing/$1.md
Project root: the current directory. Workspace: $2. It is already initialised: skip \`nwstep init\` and continue from \`nwstep next\`.
Nobody is present: decide, record the decision, continue. Give the independent review to a separate reviewer agent.
Commit everything on the current branch. Do not push, merge or switch branch.
Findings to correct from the previous round: ${3:-none}"
}

handed_off() {
  local status; status=$(nwstep status --workspace "$1") || return 1
  grep -qE '^handoff +revisions=[1-9]' <<< "$status" && ! grep -q '^stale' <<< "$status" &&
    [ -z "$(git status --porcelain)" ]
}

review() {
  local commit packet reply outcome
  commit="commit:$(git rev-parse HEAD)"
  packet=$(nwstep packet --workspace "$2" --root .) || return 1
  reply=$(headless --agent nw-software-crafter-reviewer --output-format json --json-schema "$VERDICT" \
    "Review this candidate against the request in $Q/doing/$1.md. Change no files. Do not record the verdict: return it.
$packet") || return 1
  outcome=$(jq -r '.structured_output.outcome // empty' <<< "$reply")
  jq -r '.structured_output.findings // empty' <<< "$reply"
  nwstep verdict --workspace "$2" --root . --reviewer queue-reviewer --candidate "$commit" --outcome "$outcome" >&2 &&
    [ "$outcome" = accepted ]
}

deliver() {
  local id=$1 tree=$CACHE/queue/$REPO/$1 work=$CACHE/nwstep-runs/$REPO-$1 findings="" round
  [ -d "$tree" ] || git worktree add -q -b "q/$id" "$tree" queue || return 1
  cd "$tree" || return 1
  [ -f "$work/schema.toml" ] || nwstep init --schema "$SCHEMA" --workspace "$work" --mode auto || return 1
  for round in $(seq "$ROUNDS"); do
    echo "== $id round $round"
    build "$id" "$work" "$findings"
    if ! handed_off "$work"; then findings="no clean, committed handoff is recorded in $work"
    elif ! findings=$(eval "$CHECK" 2>&1); then findings="CHECK failed: $(tail -n 40 <<< "$findings")"
    elif findings=$(review "$id" "$work"); then git fetch -q . "q/$id:queue"; return
    fi
    echo "-- refused: $findings"
  done
  return 1
}

while id=$(next_ticket); do
  [ -f "$Q/doing/$id.md" ] || mv "$Q/todo/$id.md" "$Q/doing/"
  if (deliver "$id") >> "$Q/logs/$id.log" 2>&1; then state=done; else state=blocked; fi
  mv "$Q/doing/$id.md" "$Q/$state/"
  echo "$state: $id"
done
