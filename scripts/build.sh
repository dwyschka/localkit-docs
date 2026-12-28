#!/bin/sh
# Builds the site with git history available.
#
# VitePress takes the "Last updated" dates, the sitemap <lastmod> and the
# structured data's dateModified from `git log`. Coolify clones shallow, and
# some build packs leave .git out of the build entirely; either way every
# page would end up without a date. So before building:
#
#   - shallow clone: fetch the rest of the history;
#   - no .git at all: fetch the commit history alone (no file contents)
#     from GitHub and point git at it via GIT_DIR / GIT_WORK_TREE.
#
# Without git, or without network, the site still builds, just without dates.
set -u

repo="${LOCALKIT_DOCS_REPO:-https://github.com/dwyschka/localkit-docs.git}"
branch="${LOCALKIT_DOCS_BRANCH:-main}"
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"

# The build may run as a different user than the one owning the checkout.
export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=safe.directory GIT_CONFIG_VALUE_0='*'

if ! command -v git >/dev/null 2>&1; then
  echo "build: git not found, pages are built without dates" >&2
elif [ "$(git rev-parse --is-inside-work-tree 2>/dev/null)" = true ]; then
  if [ "$(git rev-parse --is-shallow-repository)" = true ]; then
    git fetch --unshallow --quiet \
      || echo "build: could not unshallow, dates may be missing" >&2
  fi
else
  history="$root/.vitepress/cache/git-history"
  rm -rf "$history"
  if git clone --quiet --bare --filter=blob:none --single-branch --branch "$branch" "$repo" "$history"; then
    export GIT_DIR="$history" GIT_WORK_TREE="$root"
  else
    echo "build: could not fetch the history from $repo, pages are built without dates" >&2
  fi
fi

exec npx vitepress build "$@"
