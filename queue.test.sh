#!/usr/bin/env bash
# Runs queue.sh with fake `claude` and `nwstep` commands; real git, no tokens.
HERE=$(cd "$(dirname "$0")" && pwd); FAILED=0 ORIGINAL_PATH=$PATH
trap 'rm -rf "${TMPDIR:-/tmp}"/queue-test.*' EXIT

new_repo() {
  T=$(mktemp -d "${TMPDIR:-/tmp}/queue-test.XXXXXX") || exit 1
  mkdir -p "$T/bin" "$T/repo" "$T/home"; cd "$T/repo" || exit 1
  export HOME="$T/home" T PATH="$T/bin:$ORIGINAL_PATH"
  export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t
  git init -qb main . && git commit -q --allow-empty -m init
  cat > "$T/bin/claude" <<'X'
#!/usr/bin/env bash
id=$(basename "$PWD"); all="$*"; prompt="${!#}"
# Like the real CLI with agents that have a fixed tool list: no structured_output, only text.
reply() { jq -nc --arg out "$1" --argjson cost "${COST:-1}" \
  '{total_cost_usd:$cost,structured_output:null,result:("Some prose first.\n\n```json\n" + $out + "\n```")}'; }
echo "$all" >> "$T/sessions"
case "$all" in
  *"--agent nw-product-owner "*)
    echo plan >> "$T/calls"; n=$(grep -c '^plan$' "$T/calls")
    [ -f "$T/plan-$n.json" ] || n=1; reply "$(cat "$T/plan-$n.json")";;
  *"--model haiku "*"-- /nw-dynamic auto "*)
    echo "build $id" >> "$T/calls"; n=$(grep -c "^build $id$" "$T/calls")
    if [ "$id" = "$CAPPED" ] && [ "$n" = 1 ]; then
      echo half >> "$id.txt"; echo '{"subtype":"error_max_budget_usd","total_cost_usd":1}'; exit 1; fi
    echo x >> "$id.txt"; git add . && git commit -qm "$id"
    case " $LAZY " in *" $id "*) ;; *) [ "$id$n" = "${LAZY_ONCE}1" ] || touch "$T/handoff-$id";; esac
    reply null;;
  *) echo "unexpected session: $all" >> "$T/calls";;
esac
X
  cat > "$T/bin/nwstep" <<'X'
#!/usr/bin/env bash
id=$(basename "$PWD"); all="$*"; echo "$all" >> "$T/nwstep"
arg() { while [ $# -gt 0 ]; do [ "$1" = "$NAME" ] && echo "$2"; shift; done; }
case "$1" in
  init) [ -z "$NO_INIT" ] || exit 2; d=$(NAME=--workspace arg "$@"); mkdir -p "$d"; touch "$d/schema.toml";;
  status) [ -f "$T/handoff-$id" ] && echo "handoff  revisions=1 ok" || echo "handoff  revisions=0 pending";;
esac
X
  chmod +x "$T/bin/"*; unset LAZY LAZY_ONCE CAPPED NO_INIT COST BUDGET MAX_TICKETS; export CHECK=true
}
# ticket ID "AFTER..." [SIZE]
ticket() { jq -nc --arg id "$1" --arg after "$2" --arg size "${3:-S}" \
  '{id:$id,size:$size,after:($after|split(" ")|map(select(.!=""))),request:"Do \($id).",verify:["see \($id)"]}'; }
# plan N TICKET... : the Nth answer of the planner
plan() { local n=$1; shift; printf '%s\n' "$@" | jq -sc '{title:"T",assumptions:["guessed-this"],tickets:.}' > "$T/plan-$n.json"; }
run() { bash "$HERE/queue.sh" "$@" > "$T/out" 2>&1; CODE=$?; }
calls() { grep "$1" "$T/calls" 2>/dev/null | xargs; }
ok() { if eval "$2"; then echo "ok   - $1"; else echo "FAIL - $1"; FAILED=1; sed 's/^/       /' "$T/out"; fi; }

new_repo; plan 1 "$(ticket b "")" "$(ticket a "b" M)"; run "Build the thing"
ok "one description becomes planned, built and landed tickets" '[ "$CODE" = 0 ] && git cat-file -e queue:a.txt && git cat-file -e queue:b.txt'
ok "plans once, before any building" '[ "$(head -1 $T/calls)" = plan ] && [ "$(calls plan)" = plan ]'
ok "gives the description to the planner" 'grep -q "Build the thing" $T/sessions'
ok "runs one session per ticket, in dependency order" '[ "$(calls build)" = "build b build a" ]'
ok "forces the cheap model on the agents a session starts" '[ "$(grep -c "model option set to haiku" $T/sessions)" = 2 ]'
ok "asks for a review by an agent other than the builder" '[ "$(grep -c "separate reviewer agent" $T/sessions)" = 2 ]'
ok "starts every session without the user's own MCP servers" '[ "$(grep -c -- "--strict-mcp-config" $T/sessions)" = 3 ]'
ok "lets a session write to the nWave record of its own ticket only" '[ "$(grep -c -- "--add-dir $HOME/.cache/nwave/nwstep-runs/repo-a " $T/sessions)" = 1 ] && [ "$(grep -c -- "--add-dir" $T/sessions)" = 2 ]'
ok "tells planner and builder which check they must pass" '[ "$(grep -c "project check: true" $T/sessions)" = 3 ]'
ok "builds from the ticket text without its header" 'r=$HOME/.cache/nwave/nwstep-runs/repo-b/request.md; grep -q "Do b." $r && grep -q "see b" $r && ! grep -qE "^(after|size):" $r'
ok "uses only planner and nw-dynamic sessions" '! grep -q unexpected $T/calls'
ok "declares the planned size" 'grep -q "size .*--size M" $T/nwstep'
ok "never touches main" '[ "$(git rev-list --count main)" = 1 ]'
ok "report tells the person what to verify and what was assumed" 'grep -q "see a" .queue/REPORT.md && grep -q guessed-this .queue/REPORT.md && grep -q "COMPLETE" .queue/REPORT.md'
run "Another thing"
ok "refuses a new description while earlier work is not merged" '[ "$CODE" != 0 ] && [ "$(calls plan)" = plan ]'
git merge -q --no-ff queue -m accept; plan 1 "$(ticket c "")"; run "Another thing"
ok "starts the next description from the merged main" '[ -f .queue/done/c.md ] && [ ! -f .queue/done/a.md ] && git merge-base --is-ancestor main queue'

new_repo; plan 1 "$(ticket a "ghost")"; plan 2 "$(ticket a "")"; run "x"
ok "sends an invalid plan back with the reason" '[ "$CODE" = 0 ] && [ "$(calls plan)" = "plan plan" ] && grep -q "ghost" $T/sessions'
ok "shows the planner its refused plan" 'grep -q "Your previous answer" $T/sessions && [ "$(grep -c "Do a" $T/sessions)" -ge 1 ]'
ok "keeps every raw reply for diagnosis" '[ "$(grep -c "Some prose first" .queue/logs/replies.jsonl)" = "$(wc -l < $T/calls | xargs)" ]'
new_repo; echo "just prose" > $T/plan-1.json; plan 2 "$(ticket a "")"; run "x"
ok "asks again when the planner answers without a plan" '[ "$CODE" = 0 ] && [ "$(calls plan)" = "plan plan" ]'
new_repo; echo '{"title":"T","assumptions":[],"tickets":[{"id":"a","size":"XL","after":[],"request":"r"}]}' > $T/plan-1.json; run "x"
ok "never runs a plan with missing or wrong fields" '[ "$CODE" != 0 ] && [ -z "$(calls build)" ]'
new_repo; plan 1 "$(ticket a "b")" "$(ticket b "a")"; run "x"
ok "never runs a circular plan" '[ "$CODE" != 0 ] && [ -z "$(calls build)" ] && [ -z "$(ls .queue/todo)" ]'
new_repo; plan 1 "$(ticket B "")" "$(ticket Add_Rules "B")"; run "x"
ok "repairs ticket id spelling instead of paying for a new plan" '[ "$CODE" = 0 ] && [ "$(calls plan)" = plan ] && [ -f .queue/done/add-rules.md ]'
new_repo; plan 1 "$(ticket ../evil "")"; run "x"
ok "rejects unsafe ticket ids" '[ "$CODE" != 0 ] && [ -z "$(calls build)" ]'
new_repo; plan 1 "$(ticket a "")" "$(ticket b "")"; export MAX_TICKETS=1; run "x"
ok "limits how many tickets a plan may hold" '[ "$CODE" != 0 ] && [ -z "$(calls build)" ]'

new_repo; plan 1 "$(ticket a "")" "$(ticket b "a")" "$(ticket c "")"; export LAZY=a; run "x"
ok "blocks a ticket that never reaches a handoff" '[ -f .queue/blocked/a.md ] && ! git cat-file -e queue:a.txt 2>/dev/null'
ok "holds back its dependants and runs the rest" '[ -f .queue/todo/b.md ] && [ -f .queue/done/c.md ]'
ok "reports an incomplete result as incomplete" '[ "$CODE" = 1 ] && grep -q INCOMPLETE .queue/REPORT.md'
unset LAZY; mv .queue/blocked/a.md .queue/todo/; (cd "$HOME/.cache/nwave/queue/repo/a" && git rebase -q queue); run
ok "resumes without planning again" '[ "$CODE" = 0 ] && [ -f .queue/done/b.md ] && [ "$(calls plan)" = plan ]'

new_repo; plan 1 "$(ticket a "")"; export LAZY_ONCE=a; run "x"
ok "sends a refusal back and lands the second attempt" '[ -f .queue/done/a.md ] && grep -q "FROM THE QUEUE: .*handoff" $T/sessions'
new_repo; plan 1 "$(ticket a "")"; export CAPPED=a; run "x"
ok "lets a builder that hit its spending cap continue its own work" '[ -f .queue/done/a.md ] && grep -q "FROM THE QUEUE: The previous session hit its spending cap" $T/sessions'
new_repo; plan 1 "$(ticket a "")"; export CHECK=false; run "x"
ok "blocks work that fails the project check" '[ -f .queue/blocked/a.md ] && ! git cat-file -e queue:a.txt 2>/dev/null'
new_repo; plan 1 "$(ticket a "")"; export NO_INIT=1; run "x"
ok "blocks a ticket whose workspace cannot be created" '[ -f .queue/blocked/a.md ] && [ -z "$(calls build)" ]'

new_repo; plan 1 "$(ticket a "")" "$(ticket b "")"; export BUDGET=2 COST=1; run "x"
ok "stops the whole run when the budget is spent" '[ "$CODE" = 75 ] && [ "$(wc -l < $T/calls | xargs)" = 2 ] && [ -z "$(ls .queue/blocked)" ]'
ok "never gives a session more than what is left" 'grep -q -- "--max-budget-usd 2.00" $T/sessions && grep -q -- "--max-budget-usd 1.00" $T/sessions'
export BUDGET=50; run
ok "continues where it stopped with a larger budget" '[ "$CODE" = 0 ] && [ -f .queue/done/a.md ] && [ -f .queue/done/b.md ]'

new_repo; plan 1 "$(ticket a "")"; export LAZY=a; run "x"; unset LAZY; mv .queue/blocked/a.md .queue/doing/; run
ok "tells a resumed session that work already exists" '[ "$CODE" = 0 ] && grep -q "FROM THE QUEUE: This ticket was started earlier" $T/sessions'

new_repo; plan 1 "$(ticket a "")"; mkdir -p .queue/lock; run "x"
ok "refuses a second runner" '[ ! -f $T/calls ]'
new_repo; run
ok "asks for a description when there is nothing to resume" '[ "$CODE" = 2 ] && [ ! -f $T/calls ]'
exit $FAILED
