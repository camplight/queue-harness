#!/usr/bin/env bash
# Planner -> queue -> one result for a person to verify.
#   CHECK="npm ci && npm test" ./queue.sh "Describe what you want"   plan it, then run the queue
#   CHECK="npm ci && npm test" ./queue.sh                            continue an unfinished run
# Accepted work collects on the branch `queue`. Exit: 0 complete, 1 incomplete, 2 usage, 75 out of budget.
set -uo pipefail
: "${CHECK:?set CHECK to the command that proves the project is healthy}"
BUDGET=${BUDGET:-50} SESSION_BUDGET=${SESSION_BUDGET:-10} ROUNDS=${ROUNDS:-4} MAX_TICKETS=${MAX_TICKETS:-8}
BASE=${BASE:-main} SCHEMA=${SCHEMA:-dynamic-v12} CRAFTER=${CRAFTER:-nw-software-crafter}
Q=$PWD/.queue REPO=$(basename "$PWD") CACHE=$HOME/.cache/nwave
TREES=$CACHE/queue/$REPO OUT_OF_BUDGET=75

VERDICT_SCHEMA='{"type":"object","required":["outcome","findings"],"properties":{
  "outcome":{"enum":["accepted","rejected"]},"findings":{"type":"string"}}}'
PLAN_SCHEMA='{"type":"object","required":["title","assumptions","tickets"],"properties":{
  "title":{"type":"string"},"assumptions":{"type":"array","items":{"type":"string"}},
  "tickets":{"type":"array","items":{"type":"object","required":["id","size","after","request","verify"],"properties":{
    "id":{"type":"string"},"size":{"enum":["S","M"]},"after":{"type":"array","items":{"type":"string"}},
    "request":{"type":"string"},"verify":{"type":"array","items":{"type":"string"}}}}}}}'

# --- sessions: every model call goes through here, and is paid from one budget ---

remaining() { awk -v b="$BUDGET" '{ b -= $1 } END { printf "%.2f", b }' "$Q/spent"; }
broke() { awk -v r="$(remaining)" 'BEGIN { exit !(r <= 0) }'; }

session() {
  local agent=$1 cap reply code; shift
  broke && return $OUT_OF_BUDGET
  cap=$(awk -v r="$(remaining)" -v s="$SESSION_BUDGET" 'BEGIN { printf "%.2f", (r < s ? r : s) }')
  reply=$(claude -p --agent "$agent" --permission-mode auto --permission-prompts none \
    --output-format json --max-budget-usd "$cap" "$@" < /dev/null); code=$?
  reply=$(jq -c 'if type == "array" then last else . end' <<< "$reply" 2>/dev/null)
  jq -er '.total_cost_usd | numbers' <<< "$reply" >> "$Q/spent" 2>/dev/null || echo "$cap" >> "$Q/spent"
  printf '%s\n' "$reply"
  return $code
}

# --- planner: one session turns the description into tickets; the script validates them ---

plan_errors() {
  jq -r --argjson max "$MAX_TICKETS" --arg used "$(git for-each-ref --format='%(refname:lstrip=3)' refs/heads/q/)" '
    ($used | split("\n")) as $used | [.tickets[].id] as $ids |
    (if ($ids | length) < 1 or ($ids | length) > $max then "the plan needs 1 to \($max) tickets, it has \($ids | length)" else empty end),
    (.tickets | to_entries[] | .key as $n | .value |
      (if .id | test("\\A[a-z0-9][a-z0-9-]{0,48}\\z") then empty else "ticket id \(.id | @json): use lower-case letters, digits and hyphens" end),
      (if .id | IN($ids[:$n][], $used[]) then "ticket id \(.id | @json) is already used" else empty end),
      (.after[] | select(IN($ids[:$n][]) | not) | "ticket \($ids[$n] | @json) comes after \(@json), which is not an earlier ticket in the list"))'
}

plan() {
  local tree=$TREES/.plan prompt reply draft errors="" id
  if [ -n "$(ls "$Q/todo" "$Q/doing" "$Q/blocked" | grep '\.md$')" ]; then
    echo "an earlier run is unfinished: run without a description to continue it"; return 1; fi
  if ! git merge-base --is-ancestor queue "$BASE"; then
    echo "branch queue holds work that is not in $BASE: verify and merge it first"; return 1; fi
  git branch -qf queue "$BASE" || return 1
  if [ -f "$Q/plan.json" ]; then
    local old; old=$Q/archive/$(date +%Y%m%d-%H%M%S)-$$; mkdir -p "$old"
    mv "$Q/plan.json" "$Q/REPORT.md" "$Q/spent" "$Q"/done/*.md "$old/" 2>/dev/null; fi
  : > "$Q/spent"
  [ -d "$tree" ] || git worktree add -q --detach "$tree" queue || return 1
  git -C "$tree" checkout -q --detach queue || return 1

  for _ in 1 2; do
    prompt="Split this description into tickets for an unattended queue:

$1

Read the repository first. Change no files. Nobody can answer questions: choose the smallest reasonable reading and list each choice under assumptions.
Each ticket is one thin, observable increment that leaves the project working. A technical layer is not a ticket. Use as few tickets as you can, at most $MAX_TICKETS.
A different agent builds each ticket and sees only its request, so make every request complete on its own, including what must not change.
after: ids of the earlier tickets it needs. List tickets in an order where every dependency comes first.
size: S for a simple change, M when it needs design. Split anything larger.
After every ticket, in a fresh checkout, the queue runs this project check: $CHECK
It must pass from the first ticket on, so the first ticket sets up whatever the check needs.
verify: steps a person can follow to see the result, without reading code.
${errors:+Your previous plan was refused: $errors}"
    reply=$(cd "$tree" && session nw-product-owner --json-schema "$PLAN_SCHEMA" "$prompt") || { broke && return $OUT_OF_BUDGET; }
    draft=$(jq -c '.structured_output // empty' <<< "$reply")
    if [ -z "$draft" ]; then errors="no plan was returned"; else errors=$(plan_errors <<< "$draft" 2>&1); fi
    [ -z "$errors" ] && break
    echo "plan refused: $errors"
  done
  git worktree remove --force "$tree"
  [ -z "$errors" ] || return 1

  for id in $(jq -r '.tickets[].id' <<< "$draft"); do
    jq -r --arg id "$id" '.tickets[] | select(.id == $id) |
      "after: \(.after | join(" "))\nsize: \(.size)\n\n\(.request)\n\nIt is done when a person can confirm:\n\(.verify | map("- " + .) | join("\n"))"' \
      <<< "$draft" > "$Q/todo/$id.md"
  done
  printf '%s\n' "$draft" > "$Q/plan.json"
}

# --- queue: plain code decides what runs next and what counts as done ---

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

recorded() { grep -qE "^$1 +revisions=[1-9]" <<< "$2"; }

build() {
  local rules prompt
  rules="These rules come from the queue that started you. No person is present.
- Decide open questions yourself and record the decision. Never wait for an answer.
- Do not start other agents, push, merge or switch branch. Commit all your work and leave the tree clean.
- The size is already declared. Keep it.
- Your commit must pass this project check: $CHECK
- You cannot write the independent review. When selfreview needs one and none is given below, commit and end your turn: the queue will review your work and start you again.
- When a review is given below, first correct every defect it names, then record it with reviewer=queue-reviewer and continue to the handoff. If the handoff was already recorded, use finding and replay.
FEEDBACK FROM THE QUEUE: ${2:-none, this is your first turn}"
  prompt=$(nwstep prompt --workspace "$WORK" --root . --request "$WORK/request.md" --mode auto --authority "$rules") || return 1
  session "$CRAFTER" "$prompt" > /dev/null
}

review() {
  local packet
  packet=$(nwstep packet --workspace "$WORK" --root .) || return 1
  session nw-software-crafter-reviewer --json-schema "$VERDICT_SCHEMA" "Review this candidate against the request below. Change no files. Do not record the verdict: return it.
The builder may still be waiting for your review before its selfreview and handoff steps. Do not reject for those two missing records.

REQUEST
$(cat "$WORK/request.md")

$packet" | jq -c '.structured_output // empty'
}

deliver() {
  local id=$1 feedback="" status commit verdict outcome
  WORK=$CACHE/nwstep-runs/$REPO-$id
  [ -d "$TREES/$id" ] || git worktree add -q -b "q/$id" "$TREES/$id" queue || return 1
  cd "$TREES/$id" || return 1
  if [ ! -f "$WORK/schema.toml" ]; then
    nwstep init --schema "$SCHEMA" --workspace "$WORK" --mode auto &&
      nwstep size --workspace "$WORK" --size "$(sed -n 's/^size: //p' "$Q/doing/$id.md" | head -1)" --why "Sized by the planner" || return 1
  fi
  sed '1,3d' "$Q/doing/$id.md" > "$WORK/request.md"

  for round in $(seq "$ROUNDS"); do
    echo "== $id round $round, \$$(remaining) left"
    build "$id" "$feedback"
    broke && return $OUT_OF_BUDGET
    status=$(nwstep status --workspace "$WORK"); commit=$(git rev-parse HEAD)
    if [ -n "$(git status --porcelain)" ]; then feedback="The tree has uncommitted changes."
    elif ! recorded craft "$status"; then feedback="The craft step is not recorded. Continue from nwstep next."
    elif ! feedback=$(eval "$CHECK" 2>&1); then feedback="The project check failed: $(tail -n 40 <<< "$feedback")"
    else
      verdict=$(review)
      outcome=$(jq -r .outcome <<< "$verdict")
      feedback="Independent review by queue-reviewer of commit $commit: ${outcome:-no answer}. $(jq -r .findings <<< "$verdict")"
      if [ -n "$outcome" ] && recorded handoff "$status" && ! grep -q '^stale' <<< "$status"; then
        nwstep verdict --workspace "$WORK" --root . --reviewer queue-reviewer --candidate "commit:$commit" --outcome "$outcome" &&
          [ "$outcome" = accepted ] && { git fetch -q . "q/$id:queue"; return; }
      fi
      broke && return $OUT_OF_BUDGET
    fi
    echo "-- $feedback"
  done
  return 1
}

# --- result: one report for the person ---

report() {
  local id state result=COMPLETE
  [ -z "$(ls "$Q/todo" "$Q/doing" "$Q/blocked" | grep '\.md$')" ] || result=INCOMPLETE
  {
    jq -r --arg result "$result" --arg spent "$(awk '{ s += $1 } END { printf "%.2f", s }' "$Q/spent")" \
      '"# \(.title)\n\nResult: \($result). Cost: about $\($spent).\n\n## Assumptions the planner made\n\n\(.assumptions | map("- " + .) | join("\n"))\n\n## Verify\n"' "$Q/plan.json"
    for id in $(jq -r '.tickets[].id' "$Q/plan.json"); do
      state=$(cd "$Q" && ls -d ./*/"$id.md" 2>/dev/null | cut -d/ -f2)
      jq -r --arg id "$id" --arg state "$state" \
        '.tickets[] | select(.id == $id) | "### \(.id) (\($state))\n\n\(.verify | map("- [ ] " + .) | join("\n"))\n"' "$Q/plan.json"
    done
    printf '## Decide\n\n- See the change: `git diff %s...queue`\n- Try it: `git switch queue`\n- Accept it: `git switch %s && git merge queue`\n- Reject it: `git branch -f queue %s`\n' "$BASE" "$BASE" "$BASE"
    [ $result = COMPLETE ] || printf -- '- Blocked tickets: read `.queue/logs/<id>.log`\n'
  } > "$Q/REPORT.md"
  echo "$result: read .queue/REPORT.md"
  [ $result = COMPLETE ]
}

# --- main ---

if [ $# -eq 0 ] && [ ! -f "$Q/plan.json" ]; then echo 'usage: CHECK="<command>" ./queue.sh "<description>"'; exit 2; fi
mkdir -p "$Q"/{todo,doing,done,blocked,logs} "$CACHE/nwstep-runs" "$TREES"
mkdir "$Q/lock" 2>/dev/null || { echo "another runner holds $Q/lock"; exit 1; }
trap 'rmdir "$Q/lock"' EXIT
touch "$Q/spent"
grep -qx .queue/ .git/info/exclude 2>/dev/null || echo .queue/ >> .git/info/exclude
git rev-parse -q --verify refs/heads/queue > /dev/null || git branch queue "$BASE" || exit 1

if [ $# -gt 0 ]; then plan "$*" || exit; fi

while id=$(next_ticket); do
  [ -f "$Q/doing/$id.md" ] || mv "$Q/todo/$id.md" "$Q/doing/"
  (deliver "$id") >> "$Q/logs/$id.log" 2>&1
  case $? in
    0) state=done ;;
    "$OUT_OF_BUDGET") echo "budget of \$$BUDGET is spent: raise BUDGET and run again to continue"; report; exit $OUT_OF_BUDGET ;;
    *) state=blocked ;;
  esac
  mv "$Q/doing/$id.md" "$Q/$state/"
  echo "$state: $id"
done
report
