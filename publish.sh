#!/usr/bin/env bash
# Push an existing, reviewed main commit as a release tag. No signing material required.
set -euo pipefail
cd "$(dirname "$0")"
case "${1:-}" in ""|--publish) ;; *) echo 'Usage: bash publish.sh [--publish]' >&2; exit 2 ;; esac
[[ -z $(git status --porcelain --untracked-files=normal) ]] || { echo 'Commit changes before tagging'; exit 1; }
[[ $(git remote get-url origin) =~ ^(git@github.com:|https://github.com/)younfor/strawberry-town(\.git)?$ ]]
commit=$(git rev-parse HEAD)
git fetch --no-tags origin refs/heads/main:refs/remotes/origin/main refs/heads/downloads:refs/remotes/origin/downloads
[[ $(git rev-parse origin/main) == "$commit" ]] || { echo 'Push main first'; exit 1; }
version=$(node -p "require('./package.json').version")
tag=v$version
git show origin/downloads:update.json | node .github/release-check.cjs "$tag"
[[ -z $(git ls-remote origin "refs/tags/$tag") ]] || { echo 'Tag already exists'; exit 1; }
if [[ ${1:-} != --publish ]]; then
  echo "Ready to tag $commit as $tag. No tag pushed."
  exit 0
fi
git push origin "$commit:refs/tags/$tag"
