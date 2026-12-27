#!/usr/bin/env bash
# Runs queue.sh with fake `claude` and `nwstep` commands; real git, no tokens.
HERE=$(cd "$(dirname "$0")" && pwd); FAILED=0

new_repo() {
  T=$(mktemp -d "${TMPDIR:-/tmp}/queue.XXXXXX") || exit 1; mkdir -p "$T/bin" "$T/repo" "$T/home"; cd "$T/repo" || exit 1
  export HOME="$T/home" T PATH="$T/bin:$ORIGINAL_PATH"
  export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t
  git init -qb main . && git commit -q --allow-empty -m init
  mkdir -p .queue/todo
  cat > "$T/bin/claude" <<'X'
#!/usr/bin/env bash
id=$(basename "$PWD")
case "$*" in
  *json-schema*) echo "review $id" >> "$T/calls"
     n=$(grep -c "^review $id$" "$T/calls"); out=accepted
     case " $REJECT_ONCE " in *" $id "*) [ "$n" = 1 ] && out=rejected;; esac
     case " $REJECT " in *" $id "*) out=rejected;; esac
     echo "{\"structured_output\":{\"outcome\":\"$out\",\"findings\":\"wrong thing\"}}";;
  *) echo "build $id" >> "$T/calls"; echo "$*" >> "$T/prompts"
     [ "$id" = "$LAZY" ] && exit 0
     touch "$T/handoff-$id"; date +%s%N >> "$id.txt"; git add . && git commit -qm "$id";;
esac
X
  cat > "$T/bin/nwstep" <<'X'
#!/usr/bin/env bash
id=$(basename "$PWD")
case "$1" in
  init) echo "$*" >> "$T/inits"; [ -z "$NO_INIT" ] || exit 2
        while [ $# -gt 0 ]; do [ "$1" = --workspace ] && { mkdir -p "$2"; touch "$2/schema.toml"; }; shift; done;;
  status) if [ -f "$T/handoff-$id" ]; then echo "handoff        revisions=1 recorded"; else echo "handoff        revisions=0 pending"; fi;;
  packet) echo "candidate: commit:$(git rev-parse HEAD)";;
  verdict) echo "$*" >> "$T/verdicts";;
esac
X
  chmod +x "$T/bin/"*; unset REJECT REJECT_ONCE LAZY NO_INIT; export CHECK=true
}
ticket() { printf 'after: %s\n\n%s\n' "$2" "Do $1" > ".queue/todo/$1.md"; }
run() { bash "$HERE/queue.sh" > "$T/out" 2>&1; }
ok() { if eval "$2"; then echo "ok   - $1"; else echo "FAIL - $1"; FAILED=1; sed 's/^/       /' "$T/out"; fi; }
ORIGINAL_PATH=$PATH

new_repo; ticket a "b"; ticket b ""; run
ok "runs tickets in dependency order" '[ "$(grep build $T/calls | xargs)" = "build b build a" ]'
ok "lands accepted work on the queue branch" 'git cat-file -e queue:a.txt && git cat-file -e queue:b.txt'
ok "never touches main" '[ "$(git rev-list --count main)" = 1 ]'
ok "records the verdict for the reviewed commit" 'grep -q "commit:$(git rev-parse queue) --outcome accepted" $T/verdicts'

new_repo; ticket a ""; ticket b "a"; ticket c ""; export REJECT="a"; run
ok "blocks a ticket after two rejected rounds" '[ -f .queue/blocked/a.md ] && [ "$(grep -c "build a" $T/calls)" = 2 ]'
ok "does not start a ticket whose dependency is blocked" '[ -f .queue/todo/b.md ]'
ok "keeps running independent tickets" '[ -f .queue/done/c.md ]'
ok "does not land rejected work" '! git cat-file -e queue:a.txt 2>/dev/null'

new_repo; ticket a ""; export REJECT_ONCE="a"; run
ok "sends findings back once and lands the rework" '[ -f .queue/done/a.md ] && grep -q "wrong thing" $T/prompts'

ok "initialises the nWave workspace once per ticket, in auto mode" '[ "$(grep -c "schema dynamic-v12 .*--mode auto" $T/inits)" = 1 ]'

new_repo; ticket a ""; export NO_INIT=1; run
ok "blocks a ticket whose workspace cannot be created, without a session" '[ -f .queue/blocked/a.md ] && [ ! -f $T/calls ]'

new_repo; ticket a ""; export CHECK=false; run
ok "blocks work that fails the project check, without a review" '[ -f .queue/blocked/a.md ] && ! grep -q review $T/calls'

new_repo; ticket a ""; export LAZY=a; run
ok "does not believe a session that recorded no handoff" '[ -f .queue/blocked/a.md ] && ! grep -q review $T/calls'

new_repo; mkdir -p .queue/doing; ticket a ""; ticket z ""; mv .queue/todo/z.md .queue/doing/; run
ok "resumes an interrupted ticket first" '[ "$(grep build $T/calls | head -1)" = "build z" ]'

new_repo; ticket a ""; mkdir -p .queue/lock; run
ok "refuses a second runner" '[ ! -f $T/calls ]'
exit $FAILED
