#!/usr/bin/env bash
# Stop hook: run the unit tests when Claude finishes a turn.
# On failure, exit 2 keeps Claude going and hands it the failing summary.
# stop_hook_active guards against an endless loop: it reports once per stop.
set -uo pipefail

active=$(jq -r '.stop_hook_active // false')
[ "$active" = "true" ] && exit 0

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

# A failing suite is intended right after a [red] TDD commit, i.e. a subject
# like "test(scope): [red] …". "[red]" elsewhere in the subject doesn't count.
red_marker='^[a-z]+(\([^)]*\))?!?: \[red\]'
if [[ "$(git log -1 --format=%s 2>/dev/null)" =~ $red_marker ]]; then
  exit 0
fi

if output=$(npm test --silent 2>&1); then
  exit 0
fi

{
  echo "npm test failed. Tell the user which tests fail. If this is an intended [red] TDD step, say so and stop; otherwise fix them."
  echo
  printf '%s\n' "$output" | grep -E 'FAIL|✗|×|AssertionError|Error:|Test Files|Tests ' | head -40
} >&2
exit 2
