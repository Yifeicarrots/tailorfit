#!/usr/bin/env bash
# PreToolUse hook (Edit|Write|MultiEdit|NotebookEdit): block edits to .env*
# files anywhere and to the three session-log .txt files at the repo root.
# Exit 2 blocks the tool call and shows the reason to Claude.
# Fails closed: if the path can't be checked, the edit is blocked.
set -uo pipefail

if ! command -v jq >/dev/null 2>&1; then
  echo "Blocked: jq is not installed, so the file-protection hook can't read the tool input. Install jq (macOS: brew install jq) and retry." >&2
  exit 2
fi

input=$(cat)
file=$(printf '%s' "$input" | jq -r '.tool_input.file_path // .tool_input.notebook_path // empty')
[ -z "$file" ] && exit 0
case "$file" in *$'\n'*) echo "Blocked: the file path contains a newline, so it can't be checked safely." >&2; exit 2 ;; esac

lower() { printf '%s' "$1" | tr '[:upper:]' '[:lower:]'; }

# Make the path absolute and resolve "." and ".." without touching the disk,
# so folders that don't exist yet can't hide a "..".
normalize() {
  local p=$1 seg out="" segs
  case "$p" in /*) ;; *) p="$PWD/$p" ;; esac
  # Split with read, not an unquoted $p, so *, ? and [...] are never globbed.
  IFS=/ read -r -a segs <<< "$p"
  for seg in "${segs[@]}"; do
    case "$seg" in
      "" | .) ;;
      ..) out="${out%/*}" ;;
      *) out="$out/$seg" ;;
    esac
  done
  printf '%s' "${out:-/}"
}

# Resolve symlinks in the deepest folder that exists, then re-append the rest.
physical() {
  local p=$1 rest=""
  while [ "$p" != "/" ] && [ ! -d "$p" ]; do
    rest="/${p##*/}$rest"
    p="${p%/*}"
    [ -z "$p" ] && p="/"
  done
  local real
  real=$(cd "$p" 2>/dev/null && pwd -P) || real="$p"
  [ "$real" = "/" ] && real=""
  printf '%s' "$real$rest"
}

path=$(physical "$(normalize "$file")")
name=$(lower "${path##*/}")
dir=$(lower "${path%/*}")
root=$(lower "$(physical "$(normalize "${CLAUDE_PROJECT_DIR:-$PWD}")")")

case "$name" in
  .env*)
    echo "Blocked: $file is an environment file (.env*). Edit it by hand, never through Claude." >&2
    exit 2
    ;;
esac

if [ "$dir" = "$root" ]; then
  case "$name" in
    mcp-demo.txt | run1-issue3.txt | run2-issue2.txt)
      echo "Blocked: $file is a protected session log at the repo root and must not be edited." >&2
      exit 2
      ;;
  esac
fi
exit 0
