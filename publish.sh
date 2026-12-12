#!/usr/bin/env bash
# Build locally with the original signing identity. Only the public certificate
# fingerprint and three build outputs are used by the hosted release job.
set -euo pipefail
cd "$(dirname "$0")"
: "${STRAWBERRY_KEY_DIR:?Select the original signing directory outside version control}"
[[ -z $(git status --porcelain --untracked-files=normal) ]] || { echo 'Commit changes before publishing'; exit 1; }
commit=$(git rev-parse HEAD)
version=$(node -p "require('./package.json').version")
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
tag="v$version"
bash package.sh
bt="$ANDROID_HOME/build-tools/35.0.0"
"$bt/apksigner" verify --print-certs dist/StrawberryTown.apk >dist/certificate.txt
grep -Fx 'Signer #1 certificate SHA-256 digest: 39a2abada29e0c266faa5bf36f44eb548f86b23a140055b5e4af6adbb5abc94c' dist/certificate.txt
"$bt/aapt2" dump badging dist/StrawberryTown.apk >dist/badging.txt
(
  cd dist
  node - "$commit" "$version" <<'JS'
const fs = require('node:fs')
const apk = fs.readFileSync('StrawberryTown.apk')
const [source, versionName] = process.argv.slice(2)
const [, code, name] = fs.readFileSync('badging.txt','utf8').match(
  /^package: name='cn\.strawberrytown\.dressparty' versionCode='(\d+)' versionName='([^']+)'/)
if (name !== versionName) throw new Error('Android and npm versions must match')
const sha256 = require('node:crypto').createHash('sha256').update(apk).digest('hex')
fs.writeFileSync('update.json',JSON.stringify({versionName,versionCode:+code,source,size:apk.length,sha256},null,2)+'\n')
JS
  zip -Xq - StrawberryTown.apk > StrawberryTown-Android.zip
  cat update.json
)
if [[ ${1:-} != --publish ]]; then echo 'Local build only'; exit 0; fi
[[ $(git remote get-url origin) =~ ^(git@github.com:|https://github.com/)younfor/strawberry-town(\.git)?$ ]]
refs=$(git ls-remote origin refs/heads/main refs/heads/downloads "refs/tags/$tag")
[[ $(awk '$2=="refs/heads/main"{print $1}' <<<"$refs") == "$commit" ]] || { echo 'Push main first'; exit 1; }
if grep -q "refs/tags/$tag" <<<"$refs"; then echo 'Version already published'; exit 1; fi
parent=()
if grep -q 'refs/heads/downloads' <<<"$refs"; then
  git fetch --no-tags origin refs/heads/downloads
  parent=(-p "$(git rev-parse FETCH_HEAD)")
  git show FETCH_HEAD:update.json >dist/previous.json
  node -e "if (require('./dist/update.json').versionCode <= require('./dist/previous.json').versionCode) throw Error('Increase versionCode')"
fi
tree=$(
  for name in StrawberryTown.apk StrawberryTown-Android.zip update.json; do
    printf '100644 blob %s\t%s\n' "$(git hash-object -w "dist/$name")" "$name"
  done | git mktree
)
if [[ ${#parent[@]} -gt 0 ]]; then
  payload=$(git commit-tree "$tree" "${parent[@]}" -m "Signed build $tag")
else
  payload=$(git commit-tree "$tree" -m "Signed build $tag")
fi
git push --atomic origin "$payload:refs/heads/downloads" "$commit:refs/tags/$tag"
