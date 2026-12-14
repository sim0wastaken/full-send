#!/usr/bin/env bash
# Tests .claude/hooks/block_dangerous_writes.sh (and its byte-identical .codex
# copy) on a disposable fixture vault. Never touches the live raw/.
# Run: .claude/tools/test_write_guard.sh
set -eu
repo="$(cd "$(dirname "$0")/../.." && pwd -P)"
hook="$repo/.claude/hooks/block_dangerous_writes.sh"
cmp -s "$hook" "$repo/.codex/hooks/block_dangerous_writes.sh" || { echo "FAIL .claude and .codex copies differ"; exit 1; }

fx="$(mktemp -d)"
trap 'rm -rf "$fx"' EXIT
mkdir -p "$fx/raw/articles" "$fx/wiki" "$fx/.claude/hooks"
echo x > "$fx/raw/articles/a.md"
cd "$fx"
export CLAUDE_PROJECT_DIR="$fx"

pass=0; fail=0
expect() { # expect <allow|deny> <name> <json>
  local out got
  out="$(printf '%s' "$3" | "$hook")"
  if [ -n "$out" ]; then got=deny; else got=allow; fi
  if [ "$got" = "$1" ]; then pass=$((pass+1)); echo "PASS $2"; else fail=$((fail+1)); echo "FAIL $2 (got $got, want $1)"; fi
}
patch() { jq -n --arg p "$1" '{tool_name: "apply_patch", tool_input: {command: $p}}'; }

expect allow "Write new raw file"       '{"tool_name":"Write","tool_input":{"file_path":"raw/articles/new.md"}}'
expect deny  "Write existing raw file"  '{"tool_name":"Write","tool_input":{"file_path":"raw/articles/a.md"}}'
expect deny  "Edit raw file"            '{"tool_name":"Edit","tool_input":{"file_path":"raw/articles/a.md"}}'
expect allow "Edit wiki page"           '{"tool_name":"Edit","tool_input":{"file_path":"wiki/p.md"}}'
expect deny  "Edit hook without --force" '{"tool_name":"Edit","tool_input":{"file_path":".claude/hooks/x.sh"}}'
expect allow "patch: add new raw file"  "$(patch $'*** Begin Patch\n*** Add File: raw/articles/new.md\n+hi\n*** End Patch')"
expect deny  "patch: update raw file"   "$(patch $'*** Begin Patch\n*** Update File: raw/articles/a.md\n@@\n-x\n+y\n*** End Patch')"
expect deny  "patch: delete raw file"   "$(patch $'*** Begin Patch\n*** Delete File: raw/articles/a.md\n*** End Patch')"
expect deny  "patch: wiki ok, raw bad"  "$(patch $'*** Begin Patch\n*** Update File: wiki/p.md\n*** Update File: raw/articles/a.md\n*** End Patch')"
expect allow "patch: update wiki page"  "$(patch $'*** Begin Patch\n*** Update File: wiki/p.md\n@@\n-a\n+b\n*** End Patch')"
expect deny  "patch: edit hook"         "$(patch $'*** Begin Patch\n*** Update File: .claude/hooks/x.sh\n*** End Patch')"
expect deny  "patch in other field"     '{"tool_name":"apply_patch","tool_input":{"input":"*** Begin Patch\n*** Update File: raw/articles/a.md\n*** End Patch"}}'

expect deny  "patch: indented, lower-case header" "$(patch $'*** Begin Patch\n   *** update file:   raw/articles/a.md\n*** End Patch')"
expect deny  "patch: unknown *** header"  "$(patch $'*** Begin Patch\n*** Rewrite File: raw/articles/a.md\n*** End Patch')"
expect deny  "patch: no file headers"     "$(patch $'*** Begin Patch\n*** End Patch')"
many="*** Begin Patch"$'\n'; for i in $(seq 1 41); do many+="*** Add File: wiki/n$i.md"$'\n'; done
expect deny  "patch: over target cap"     "$(patch "$many")"

expect deny  "patch: NBSP before path"   "$(patch $'*** Begin Patch\n*** Add File:\xc2\xa0raw/articles/a.md\n*** End Patch')"
expect deny  "patch: U+1680 before path"  "$(patch $'*** Begin Patch\n*** Add File: \xe1\x9a\x80raw/articles/a.md\n*** End Patch')"
expect deny  "patch: U+0085 after path"   "$(patch $'*** Begin Patch\n*** Add File: raw/articles/new.md\xc2\x85\n*** End Patch')"
expect deny  "patch: header after non-ASCII" "$(patch $'*** Begin Patch\n\xe1\xa0\x8e*** Update File: raw/articles/a.md\n*** End Patch')"
expect deny  "patch: NBSP, space, NBSP before header" "$(patch $'*** Begin Patch\n\xc2\xa0 \xc2\xa0*** Update File: raw/articles/a.md\n*** End Patch')"
expect allow "patch: accented word before *** in body" "$(patch $'*** Begin Patch\n*** Update File: wiki/p.md\n@@\n+citt\xc3\xa0 ***bold***\n*** End Patch')"
expect allow "patch: markdown *** in body" "$(patch $'*** Begin Patch\n*** Update File: wiki/p.md\n@@\n-a\n+***bold***\n*** End Patch')"
expect allow "patch: accented wiki name" "$(patch $'*** Begin Patch\n*** Add File: wiki/citt\xc3\xa0.md\n+x\n*** End Patch')"

echo "$pass passed, $fail failed"
[ "$fail" -eq 0 ]
