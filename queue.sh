#!/usr/bin/env bash
# Planner -> queue -> one result for a person to verify.
#   CHECK="npm ci && npm test" ./queue.sh "Describe what you want"   plan it, then run the queue
#   CHECK="npm ci && npm test" ./queue.sh                            continue an unfinished run
# Accepted work collects on the branch `queue`. Exit: 0 complete, 1 incomplete, 2 usage, 75 out of budget.
set -uo pipefail
: "${CHECK:?set CHECK to the command that proves the project is healthy}"
BUDGET=${BUDGET:-20} SESSION_BUDGET=${SESSION_BUDGET:-10} ROUNDS=${ROUNDS:-3} MAX_TICKETS=${MAX_TICKETS:-8}
BASE=${BASE:-main} SCHEMA=${SCHEMA:-dynamic-v12} MODEL=${MODEL:-haiku}
Q=$PWD/.queue REPO=$(basename "$PWD") CACHE=$HOME/.cache/nwave
TREES=$CACHE/queue/$REPO OUT_OF_BUDGET=75

PLAN_SHAPE='{"title": "text", "assumptions": ["text"], "tickets": [
  {"id": "text", "size": "S" or "M", "after": ["id"], "request": "text", "verify": ["text"]}]}'
JSON_ONLY="End your reply with exactly one \`\`\`json block in this shape. A script reads that block and ignores everything else:"

# --- sessions: every model call goes through here, and is paid from one budget ---

remaining() { awk -v b="$BUDGET" '{ b -= $1 } END { printf "%.2f", b }' "$Q/spent"; }
broke() { awk -v r="$(remaining)" 'BEGIN { exit !(r <= 0) }'; }

session() {
  local cap reply code
  broke && return $OUT_OF_BUDGET
  cap=$(awk -v r="$(remaining)" -v s="$SESSION_BUDGET" 'BEGIN { printf "%.2f", (r < s ? r : s) }')
  reply=$(claude -p --permission-mode auto --permission-prompts none --strict-mcp-config \
    --output-format json --max-budget-usd "$cap" "$@" < /dev/null); code=$?
  reply=$(jq -c 'if type == "array" then last else . end' <<< "$reply" 2>/dev/null)
  jq -er '.total_cost_usd | numbers' <<< "$reply" >> "$Q/spent" 2>/dev/null || echo "$cap" >> "$Q/spent"
  printf '%s\n' "$reply" | tee -a "$Q/logs/replies.jsonl"
  return $code
}

# Agents with a fixed tool list cannot use --json-schema, so the answer is read from the last json block of the text.
answer() {
  jq -r '.result // empty' | awk '/^```json/ { on = 1; block = ""; next } /^```/ { on = 0 } on { block = block $0 "\n" } END { printf "%s", block }' |
    jq -c . 2>/dev/null
}

# --- planner: one session turns the description into tickets; the script validates them ---

plan_errors() {
  jq -e '(.title | type) == "string" and (.assumptions | type) == "array" and (.tickets | type) == "array" and
    all(.tickets[]; (.id | type) == "string" and (.request | type) == "string" and (.size | IN("S", "M")) and
      ([.after, .verify] | all(type == "array" and all(type == "string"))))' > /dev/null 2>&1 <<< "$1" ||
    { echo "the plan does not have the requested shape"; return; }
  jq -r --argjson max "$MAX_TICKETS" --arg used "$(git for-each-ref --format='%(refname:lstrip=3)' refs/heads/q/)" '
    ($used | split("\n")) as $used | [.tickets[].id] as $ids |
    (if ($ids | length) < 1 or ($ids | length) > $max then "the plan needs 1 to \($max) tickets, it has \($ids | length)" else empty end),
    (.tickets | to_entries[] | .key as $n | .value |
      (if .id | test("\\A[a-z0-9][a-z0-9-]{0,48}\\z") then empty else "ticket id \(.id | @json): use lower-case letters, digits and hyphens" end),
      (if .id | IN($ids[:$n][], $used[]) then "ticket id \(.id | @json) is already used" else empty end),
      (.after[] | select(IN($ids[:$n][]) | not) | "ticket \($ids[$n] | @json) comes after \(@json), which is not an earlier ticket in the list"))' <<< "$1"
}

tidy_ids() {
  jq -c 'def tidy: if type == "string" then ascii_downcase | gsub("[ _]+"; "-") else . end;
    (.tickets[]?.id, .tickets[]?.after[]?) |= tidy' 2>/dev/null
}

plan() {
  local tree=$TREES/.plan prompt reply="" draft errors="" id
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
Each ticket is one thin, observable increment that leaves the project working. A technical layer is not a ticket. Every ticket has a fixed overhead, so use as few as you can: one or two for a small app, never more than $MAX_TICKETS.
A different agent builds each ticket and sees only its request, so make every request complete on its own, including what must not change.
id: two to four words that name the increment, such as export-csv.
after: ids of the earlier tickets it needs. List tickets in an order where every dependency comes first.
size: S for a simple change, M when it needs design. Split anything larger.
After every ticket, in a fresh checkout, the queue runs this project check: $CHECK
It must pass from the first ticket on, so the first ticket sets up whatever the check needs.
verify: steps a person can follow to see the result, without reading code.
${errors:+
Your previous plan was refused: $errors
Your previous answer: $(jq -r '.result // empty' <<< "$reply")}

$JSON_ONLY
$PLAN_SHAPE"
    reply=$(cd "$tree" && session --agent nw-product-owner "$prompt") || { broke && return $OUT_OF_BUDGET; }
    draft=$(answer <<< "$reply" | tidy_ids)
    errors=$(plan_errors "$draft" 2>&1)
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

build() {
  session --model "$MODEL" --add-dir "$WORK" -- "/nw-dynamic auto $WORK/request.md

Project root: the current directory. Workspace: $WORK. It is initialised and its size is declared: skip nwstep init and nwstep size.
Start every agent with the Agent tool's model option set to $MODEL.
You supply the independent review: before the executor records selfreview, give its committed work to one separate reviewer agent and pass the findings back to the executor.
No person is present: decide open questions, record the decision and continue until the handoff is recorded.
Commit all work on the current branch and leave the tree clean. Do not push, merge or switch branch.
The commit must pass this project check: $CHECK
FEEDBACK FROM THE QUEUE: ${1:-none, this is the first attempt}" | jq -r '.subtype // empty'
}

deliver() {
  local id=$1 feedback="" ended status
  WORK=$CACHE/nwstep-runs/$REPO-$id
  [ -d "$TREES/$id" ] || git worktree add -q -b "q/$id" "$TREES/$id" queue || return 1
  cd "$TREES/$id" || return 1
  if [ ! -f "$WORK/schema.toml" ]; then
    nwstep init --schema "$SCHEMA" --workspace "$WORK" --mode auto &&
      nwstep size --workspace "$WORK" --size "$(sed -n 's/^size: //p' "$Q/doing/$id.md" | head -1)" --why "Sized by the planner" || return 1
  else feedback="This ticket was started earlier and interrupted. Its work is in this tree and in nwstep: continue from there."
  fi
  sed '1,3d' "$Q/doing/$id.md" > "$WORK/request.md"

  for round in $(seq "$ROUNDS"); do
    broke && return $OUT_OF_BUDGET
    echo "== $id round $round, \$$(remaining) left"
    ended=$(build "$feedback")
    status=$(nwstep status --workspace "$WORK")
    if [ "$ended" = error_max_budget_usd ]; then feedback="The previous session hit its spending cap. Its work is in this tree and in nwstep: continue from there."
    elif [ -n "$(git status --porcelain)" ]; then feedback="The tree has uncommitted changes."
    elif ! grep -qE '^handoff +revisions=[1-9]' <<< "$status" || grep -q '^stale' <<< "$status"; then feedback="The handoff is not recorded, or a step is stale. Continue from nwstep next."
    elif ! feedback=$(eval "$CHECK" 2>&1); then feedback="The project check failed: $(tail -n 40 <<< "$feedback")"
    else git fetch -q . "q/$id:queue"; return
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
