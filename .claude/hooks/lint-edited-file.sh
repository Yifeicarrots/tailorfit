#!/usr/bin/env bash
# PostToolUse hook (Edit|Write): run ESLint on the file Claude just changed.
# Exit 2 sends ESLint's output back to Claude so it fixes the problems.
set -uo pipefail

file=$(jq -r '.tool_input.file_path // empty')
[ -z "$file" ] && exit 0

case "$file" in
  *.ts | *.tsx | *.js | *.jsx | *.mjs | *.cjs) ;;
  *) exit 0 ;;
esac

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
[ -f "$file" ] || exit 0

if [ ! -x ./node_modules/.bin/eslint ]; then
  echo "ESLint hook skipped: node_modules isn't installed (run npm install)."
  exit 0
fi

output=$(./node_modules/.bin/eslint --no-warn-ignored "$file" 2>&1)
status=$?
# ESLint exits 1 for lint problems; 2 means a config error or crash, which
# Claude can't fix by editing the file, so it isn't reported as lint errors.
if [ "$status" -eq 1 ]; then
  printf 'ESLint found problems in %s:\n%s\n' "$file" "$output" >&2
  exit 2
fi
exit 0
