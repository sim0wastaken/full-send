#!/usr/bin/env bash
# PreToolUse hook on Write | Edit | MultiEdit.
# Denies writes to protected paths:
#   - raw/** is append-only: Write may CREATE a new file;
#     Write on an existing file, Edit and MultiEdit are denied
#   - .git/ internals (any repository, not only this vault's)
#   - the hook pipeline itself: .claude/settings.json, .claude/hooks/*,
#     .codex/hooks.json, .codex/hooks/* (self-modification requires --force in
#     the edit description)
#
# The same script ships as .claude/hooks/ (Claude Code) and .codex/hooks/
# (Codex). Keep the two copies byte-identical.
#
# Stdin: hook JSON with tool_name and tool_input.{file_path,path}, or an
# apply_patch call (Codex) whose patch names the target files.
# Stdout: hookSpecificOutput JSON with permissionDecision deny; nothing on allow.

set -eu
set -o pipefail

input="$(cat)"

# jq parses the payload. Without it the hook cannot decide: fail open, loudly.
if ! command -v jq >/dev/null 2>&1; then
  echo "WARN block_dangerous_writes.sh: jq not installed; write guard disabled" >&2
  exit 0
fi

# Extract the target path (Write / Edit / MultiEdit all use file_path). If the
# shape is unexpected, let the write through (fail-open for agent UX).
target="$(printf '%s' "$input" | jq -r '.tool_input.file_path // .tool_input.path // empty' 2>/dev/null || true)"
tool="$(printf '%s' "$input" | jq -r '.tool_name // empty' 2>/dev/null || true)"

deny() {
  local reason="$1"
  jq -n --arg r "$reason" '{
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: $r
    }
  }'
  exit 0
}

# Codex reports file edits as tool_name "apply_patch", with the patch text in
# tool_input and no file_path. Read every target from the patch headers in any
# string field (so the field name does not matter) and re-run this hook on each
# one as a Write (Add File, Move to: creates a file) or an Edit (Update File,
# Delete File: changes one). The first deny wins. Headers are matched after
# trimming whitespace and ignoring case. Unlike the rest of this hook, the patch
# path fails closed: an unknown "***" header, no target at all, or more targets
# than the cap is denied (the agent can split or fix the patch).
if [ "$tool" = "apply_patch" ]; then
  patch="$(printf '%s' "$input" | jq -r '[.tool_input | .. | strings] | join("\n")' 2>/dev/null || true)"
  max_targets=40
  # Codex trims Unicode whitespace; this shell trims only ASCII. So both
  # parsers read the same path, a header must be plain ASCII up to its path,
  # and the path must start and end with a printable ASCII character (accented
  # names inside a path stay allowed). A line that reaches "***" only after
  # non-ASCII bytes is refused too.
  targets=()
  saved_lc="${LC_ALL-}"; LC_ALL=C
  shopt -s nocasematch
  while IFS= read -r line; do
    line="${line#"${line%%[![:space:]]*}"}"; line="${line%"${line##*[![:space:]]}"}"
    case "$line" in
      "***"*) ;;
      *)
        if [[ "$line" =~ ^[^\ -~]([^\ -~]|[[:space:]])*\*\*\* ]]; then
          deny "apply_patch header preceded by non-ASCII characters; refused to be safe."
        fi
        continue ;;
    esac
    case "$line" in
      "*** Add File: "*)    as=Write; path="${line:14}" ;;
      "*** Move to: "*)     as=Write; path="${line:13}" ;;
      "*** Update File: "*) as=Edit;  path="${line:17}" ;;
      "*** Delete File: "*) as=Edit;  path="${line:17}" ;;
      "*** Begin Patch"|"*** End Patch"|"*** End of File") continue ;;
      *) deny "apply_patch header not recognised, refused to be safe: $line" ;;
    esac
    path="${path#"${path%%[![:space:]]*}"}"
    if ! [[ "$path" =~ ^[!-~]$|^[!-~].*[!-~]$ ]]; then
      deny "apply_patch path must start and end with a printable ASCII character; refused to be safe: $path"
    fi
    targets+=("$as:$path")
  done <<< "$patch"
  shopt -u nocasematch
  if [ -n "$saved_lc" ]; then LC_ALL="$saved_lc"; else unset LC_ALL; fi
  [ "${#targets[@]}" -gt 0 ] || deny "apply_patch with no file headers the write guard can read; refused to be safe."
  [ "${#targets[@]}" -le "$max_targets" ] || deny "apply_patch touches ${#targets[@]} files (cap $max_targets for the write guard); split it into smaller patches."
  for t in "${targets[@]}"; do
    as="${t%%:*}"; path="${t#*:}"
    path="${path#"${path%%[![:space:]]*}"}"
    verdict="$(jq -n --arg t "$as" --arg p "$path" '{tool_name: $t, tool_input: {file_path: $p}}' | "${BASH_SOURCE[0]}")"
    if [ -n "$verdict" ]; then printf '%s\n' "$verdict"; exit 0; fi
  done
  exit 0
fi

[ -n "$target" ] || exit 0

cwd="$(pwd -P)"
# Project root for the hook-pipeline checks. Claude Code sets
# CLAUDE_PROJECT_DIR; Codex does not, so fall back to the git top level.
root="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || printf '%s' "$cwd")}"
root="$(cd "$root" 2>/dev/null && pwd -P || printf '%s' "$root")"

# Parser differentials: `$(...)` strips trailing newlines and the shell sees
# control characters differently from the tool, so the path checked here could
# differ from the path written. Refuse any path carrying control characters.
has_ctrl="$(printf '%s' "$input" | jq -r '(.tool_input.file_path // .tool_input.path // "") | test("[[:cntrl:]]")' 2>/dev/null || echo false)"
if [ "$has_ctrl" = "true" ]; then
  deny "Paths with control characters (newline, tab, …) are refused. Path: $target"
fi

# Expand a leading `~` the way the tool does, so `~/vault/.claude/...`
# is checked as the home path it resolves to, not as a vault-relative path.
case "$target" in
  "~")   target="$HOME" ;;
  "~/"*) target="$HOME/${target#"~/"}" ;;
esac

# `..` segments can make a protected path look like an allowed one
# (raw/../.claude/hooks/x matches raw/*). Refuse them outright.
case "/$target/" in
  */../*) deny "Paths with '..' segments are refused; use a direct path. Path: $target" ;;
esac

# Canonical absolute path: resolve the nearest existing ancestor with pwd -P so
# a symlinked directory cannot move a write into or out of a protected tree.
# Every check below matches on this canonical form, never on the path as typed.
case "$target" in
  /*) abs="$target" ;;
  *)  abs="$cwd/$target" ;;
esac
anc="$(dirname "$abs")"
while [ ! -d "$anc" ] && [ "$anc" != "/" ]; do anc="$(dirname "$anc")"; done
anc_real="$(cd "$anc" 2>/dev/null && pwd -P || printf '%s' "$anc")"
abs="$anc_real${abs#"$anc"}"
# The unresolved tail can still hold `./` segments or doubled slashes; fold them.
abs="$(printf '%s' "$abs" | sed -E -e ':a' -e 's#/\./#/#' -e 'ta' -e 's#//+#/#g' -e 's#/\.$##')"

# macOS volumes are case-insensitive by default: `.CLAUDE/hooks/x` and `RAW/x`
# reach the same files. Match every protected pattern in lower case.
lc() { printf '%s' "$1" | tr '[:upper:]' '[:lower:]'; }
cwd_lc="$(lc "$cwd")"
root_lc="$(lc "$root")"
abs_lc="$(lc "$abs")"
rel="${abs_lc#"$cwd_lc"/}"

case "$rel" in
  raw/*|*/raw/*)
    # Capture is append-only: a Write that creates a new, non-symlink file is
    # allowed and falls through to the remaining checks. Anything that would
    # change an existing raw file is denied.
    if [ "$tool" != "Write" ] || [ -e "$abs" ] || [ -L "$abs" ]; then
      deny "raw/ is append-only: Write may create new files, but existing raw files are never edited or overwritten. Capture a new file, or move a wrong one to raw/_archive/. Path: $target"
    fi
    ;;
esac

# Absolute path checks (canonical, lower-cased form)
case "$abs_lc" in
  */.git|*/.git/*)
    deny "Refuse to edit .git/ internals. Use git commands instead. Path: $target"
    ;;
  "$root_lc"/.claude/settings.json|"$root_lc"/.claude/hooks/*|"$root_lc"/.codex/hooks.json|"$root_lc"/.codex/hooks/*)
    # Allow only if the tool_input's own description/new content carries
    # --force. Practical safety net; the user can always edit manually.
    has_force="$(printf '%s' "$input" | jq -r '.tool_input.description // .tool_input.new_string // ""' 2>/dev/null | grep -Fc -- '--force' || true)"
    if [ "${has_force:-0}" -eq 0 ]; then
      deny "Editing the hook pipeline (.claude/settings.json, .claude/hooks/, .codex/hooks.json, .codex/hooks/) requires --force in the edit description (prevents accidental self-modification). Path: $target"
    fi
    ;;
esac

# Default: allow (emit nothing so the harness proceeds).
exit 0
