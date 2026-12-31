#!/bin/bash
# Weekly token refresh for the hero card. Runs on Diego's Mac (the logs only exist
# here), started by launchd: ~/Library/LaunchAgents/com.diegocaputo.tokens.plist
# (Mondays 9:00; a run missed while the Mac slept happens on wake).
#
# launchd runs the copy of this script inside a separate clone of the repo,
# ~/.local/share/diegocaputo.com, because macOS won't let background jobs open the
# Desktop. The clone is never edited by hand, so the job can't get in the way of
# work in progress here; pull before publishing from the Desktop copy.
#
# Recounts with scripts/count-tokens.mjs, then commits and pushes content/tokens.json
# only; the push redeploys the site, and the build refreshes the assistant's copy.
# Log: ~/Library/Logs/diegocaputo-tokens.log
set -u
REPO="$(cd "$(dirname "$0")/.." && pwd)"
NODE="$(ls -d "$HOME"/.nvm/versions/node/*/bin/node 2>/dev/null | sort -V | tail -1)"
[ -x "$NODE" ] || NODE="$(command -v node)"
export PATH="$(dirname "$NODE"):/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"

exec >>"$HOME/Library/Logs/diegocaputo-tokens.log" 2>&1
echo "== $(date '+%Y-%m-%d %H:%M')"
cd "$REPO" || { echo "no repo"; exit 1; }

# never touch work in progress: only on main, with no merge or rebase under way
[ "$(git branch --show-current)" = main ] || { echo "not on main, skipped"; exit 0; }
if [ -d .git/rebase-merge ] || [ -d .git/rebase-apply ] || [ -f .git/MERGE_HEAD ]; then
  echo "merge or rebase in progress, skipped"; exit 0
fi
git pull --ff-only -q origin main || { echo "pull failed (diverged or local edits in the way), skipped"; exit 0; }

"$NODE" scripts/count-tokens.mjs || { echo "count failed"; exit 1; }
if git diff --quiet -- content/tokens.json; then echo "no change"; exit 0; fi

# `git commit -- <path>` commits that file alone, whatever else is staged
git commit -q -m "Hero: weekly Claude Code and Codex token count" -- content/tokens.json || exit 1
git push -q origin main && echo "pushed $(git rev-parse --short HEAD)" || echo "push failed"
