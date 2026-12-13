#!/usr/bin/env bash
# PreToolUse hook (Edit|Write|MultiEdit|NotebookEdit): block edits to .env*
# files anywhere and to the three session-log .txt files at the repo root.
# Exit 2 blocks the tool call and shows the reason to Claude.
set -uo pipefail

input=$(cat)
file=$(printf '%s' "$input" | jq -r '.tool_input.file_path // .tool_input.notebook_path // empty')
[ -z "$file" ] && exit 0

name=$(basename "$file")
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"

case "$name" in
  .env*)
    echo "Blocked: $file is an environment file (.env*). Edit it by hand, never through Claude." >&2
    exit 2
    ;;
esac

# Resolve the parent directory so relative paths and ../ tricks still match.
dir=$(cd "$(dirname "$file")" 2>/dev/null && pwd -P) || dir=""
root_real=$(cd "$root" 2>/dev/null && pwd -P) || root_real="$root"

if [ "$dir" = "$root_real" ]; then
  case "$name" in
    mcp-demo.txt | run1-issue3.txt | run2-issue2.txt)
      echo "Blocked: $name is a protected session log at the repo root and must not be edited." >&2
      exit 2
      ;;
  esac
fi
exit 0
