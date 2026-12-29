#!/usr/bin/env bash
set -euo pipefail
branch=$1
body=$2
compare="$GITHUB_SERVER_URL/$GITHUB_REPOSITORY/compare/main...$branch?expand=1"
echo "[Review the CSV changes against the official PDFs]($compare)" >> "$GITHUB_STEP_SUMMARY"
if result=$(gh pr create --base main --head "$branch" --title "FIA/WEC document tables: new rows ($(date -u +%Y-%m-%d))" --body-file "$body" 2>&1); then
  printf '%s\n' "$result" | tee -a "$GITHUB_STEP_SUMMARY"
elif [[ $result == *"GitHub Actions is not permitted to create or approve pull requests"* ]]; then
  echo "::warning::Automatic PR creation is disabled. Open the review link in the run summary."
  echo "Manual PR required. The review branch is ready. No changes have been merged." >> "$GITHUB_STEP_SUMMARY"
else
  printf '%s\n' "$result" >&2
  exit 1
fi
