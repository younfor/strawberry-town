#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_HOME:?Set ANDROID_HOME to the Android SDK directory}"
bt="$ANDROID_HOME/build-tools/35.0.0"
sdk="$ANDROID_HOME/platforms/android-36/android.jar"
case "${1:-}" in
  ""|--preview|--unsigned) ;;
  *) echo "Usage: bash package.sh [--preview|--unsigned]" >&2; exit 2 ;;
esac
keys="${STRAWBERRY_KEY_DIR:-$PWD/android/private}"
mkdir -p dist
tmp=$(mktemp -d "$PWD/dist/build.XXXXXX")
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/assets" "$tmp/classes" "$tmp/dex"
node build.cjs "$tmp/assets"
"$bt/aapt2" compile --dir android/res -o "$tmp/compiled.zip"
manifest=android/AndroidManifest.xml
if [[ ${1:-} == --preview ]]; then
  # Preview artifacts use a separate ID, storage and throwaway signing key.
  [[ -z ${STRAWBERRY_KEY_DIR:-} ]] || { echo "No production key in CI previews"; exit 1; }
  keys="$tmp/preview-keys"
  manifest="$tmp/AndroidManifest.xml"
  sed -e 's/package="cn.strawberrytown.dressparty"/package="cn.strawberrytown.dressparty.preview"/' \
      -e 's/="\.UpdateFile"/="cn.strawberrytown.dressparty.UpdateFile"/' \
      -e 's/="\.Game"/="cn.strawberrytown.dressparty.Game"/' \
      -e 's/dressparty.update/dressparty.preview.update/' \
      -e 's/android:label="儿童中英游戏"/android:label="儿童中英游戏·预览"/' \
      -e '/<uses-permission/d' android/AndroidManifest.xml > "$manifest"
fi
"$bt/aapt2" link -o "$tmp/unsigned.apk" -I "$sdk" --manifest "$manifest" -A "$tmp/assets" "$tmp/compiled.zip"
javac -encoding UTF-8 --release 8 -classpath "$sdk" -d "$tmp/classes" android/src/*.java
"$bt/d8" --min-api 26 --lib "$sdk" --output "$tmp/dex" "$tmp/classes/cn/strawberrytown/dressparty/"*.class
(cd "$tmp/dex" && zip -q ../unsigned.apk classes.dex)
"$bt/zipalign" -f 4 "$tmp/unsigned.apk" "$tmp/aligned.apk"
if [[ ${1:-} == --unsigned ]]; then
  mv "$tmp/aligned.apk" dist/StrawberryTown-unsigned.apk
  exit 0
fi
if [[ ! -f "$keys/release.jks" && ! -f "$keys/pass" && -z "${STRAWBERRY_KEY_DIR:-}" ]]; then
  (
    umask 077
    mkdir -p "$keys"
    openssl rand -hex 20 > "$keys/pass"
    keytool -genkeypair -keystore "$keys/release.jks" -storepass:file "$keys/pass" -keypass:file "$keys/pass" -alias strawberry -keyalg RSA -keysize 3072 -validity 12000 -dname 'CN=Strawberry Town, O=Strawberry Town'
  )
fi
out=dist/StrawberryTown.apk
"$bt/apksigner" sign --ks "$keys/release.jks" --ks-pass "file:$keys/pass" --ks-key-alias strawberry --out "$out" "$tmp/aligned.apk"
"$bt/apksigner" verify --verbose "$out"
echo "$out"
