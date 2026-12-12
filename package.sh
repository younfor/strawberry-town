#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_HOME:?Set ANDROID_HOME to the Android SDK directory}"
bt="$ANDROID_HOME/build-tools/35.0.0"
sdk="$ANDROID_HOME/platforms/android-36/android.jar"
keys="${STRAWBERRY_KEY_DIR:-$PWD/android/private}"
node build.cjs
mkdir -p dist
tmp=$(mktemp -d "$PWD/dist/build.XXXXXX")
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/assets" "$tmp/classes" "$tmp/dex"
cp game.html "$tmp/assets/index.html"
"$bt/aapt2" compile --dir android/res -o "$tmp/compiled.zip"
"$bt/aapt2" link -o "$tmp/unsigned.apk" -I "$sdk" --manifest android/AndroidManifest.xml -A "$tmp/assets" "$tmp/compiled.zip"
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$sdk" -d "$tmp/classes" android/src/Game.java
"$bt/d8" --min-api 26 --lib "$sdk" --output "$tmp/dex" "$tmp/classes/cn/strawberrytown/dressparty/"*.class
(cd "$tmp/dex" && zip -q ../unsigned.apk classes.dex)
"$bt/zipalign" -f 4 "$tmp/unsigned.apk" "$tmp/aligned.apk"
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
