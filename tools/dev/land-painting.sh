#!/bin/zsh
# Merge one finished painting's branch, rerun the art guarantee on the merged build, and only then bump and push.
#   tools/dev/land-painting.sh <branch> <work id> "<commit subject after the build number>"   (serve the repo on 8871 first)
set -u
cd "$(git rev-parse --show-toplevel)"
# Another session may have pushed to main since the last landing: take its work first, or the push at the end is refused.
git fetch -q origin
if ! git merge -q --ff-only origin/main 2>/dev/null && ! git merge-base --is-ancestor origin/main HEAD; then echo "NOT LANDED: origin/main has moved and local main has commits of its own; merge them by hand first"; exit 1; fi
git merge -q --no-edit "$1" >/dev/null 2>&1
python3 - <<'PY'
import re
for p in ['src/life/index.js', 'src/escapes.js', 'tools/dev/escapes.mjs']:      # (each painting adds a line in the same place in each: keep both)
    s=open(p).read()
    if '<<<<<<<' in s:
        s=re.sub(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n', lambda m: m.group(1)+m.group(2), s, flags=re.S); open(p,'w').write(s)
PY
git add src/life/index.js src/escapes.js tools/dev/escapes.mjs; git commit -q --no-edit 2>/dev/null
if [ -n "$(git status --short | grep -v '^??' | grep -v 'tools/dev/queue')" ]; then echo "MERGE NOT CLEAN"; git status --short | grep -v '^??'; exit 1; fi      # (the queue's own state rides along with the bump)
R=$(node tools/lifesheet.mjs "$2" --port 8871 --no-sheet --out /tmp/lifecheck 2>&1 | grep -E "^guarantee" | cut -c1-80)
[ -z "$R" ] && R=$(node tools/lifesheet.mjs "$2" --port 8871 --no-sheet --out /tmp/lifecheck 2>&1 | grep -E "^guarantee" | cut -c1-80)
echo "$R"
case "$R" in *PASS*) ;; *) echo "NOT DEPLOYED: the check did not pass"; exit 1;; esac
# The culling table (data/pvs.json) goes stale whenever the plan changes, and then the game culls nothing anywhere (build .114). Say so.
node tools/dev/pvs-stale.mjs 8871 >/dev/null 2>&1 || echo "WARNING: data/pvs.json is stale: remake it (node tools/dev/pvs.mjs 8871) and land it"
cur=$(grep -o "^const BUILD = '[^']*'" src/main.js | grep -o "[0-9.]*[0-9]"); n=${cur##*.}; next="${cur%.*}.$((n + 1))"
sed -i '' "s/^const BUILD = '$cur'/const BUILD = '$next'/" src/main.js
node tools/dev/stamp.mjs >/dev/null      # (every module stamped into index.html with its hash, after the bump: a browser never mixes two builds)
git commit -qam "Bump build $next: $3

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git push -q origin main 2>/dev/null || git push -q origin main
echo "live: $(git ls-remote origin main | cut -c1-8)  head: $(git rev-parse --short HEAD)  build $next  alive $(ls src/life | grep -c '^[0-9]')"
