#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BUILD="$ROOT/build"
SDK="${ANDROID_HOME:-/opt/android-sdk}"
BT="$SDK/build-tools/35.0.0"
AJ="$SDK/platforms/android-35/android.jar"

: "${KEYSTORE:?Set KEYSTORE=/path/to/your.jks}"
: "${KEY_ALIAS:?Set KEY_ALIAS=your_alias}"
: "${KEY_PASS:?Set KEY_PASS=your_password}"

rm -rf "$BUILD"
mkdir -p "$BUILD/compiled" "$BUILD/gen" "$BUILD/obj" "$BUILD/dex"

"$BT/aapt2" compile --dir "$ROOT/res" -o "$BUILD/compiled/res.zip"
"$BT/aapt2" link -I "$AJ" --manifest "$ROOT/AndroidManifest.xml" -o "$BUILD/unsigned.apk" \
  --java "$BUILD/gen" -A "$ROOT/assets" --auto-add-overlay "$BUILD/compiled/res.zip"
javac --release 11 -cp "$AJ" -d "$BUILD/obj" \
  "$BUILD/gen/com/portalshift/game/R.java" "$ROOT/src/com/portalshift/game/MainActivity.java"
"$BT/d8" --lib "$AJ" --min-api 24 --output "$BUILD/dex" $(find "$BUILD/obj" -name '*.class')
cp "$BUILD/unsigned.apk" "$BUILD/withdex.apk"
(cd "$BUILD/dex" && zip -q "$BUILD/withdex.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$BUILD/withdex.apk" "$BUILD/aligned.apk"
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-key-alias "$KEY_ALIAS" \
  --ks-pass "pass:$KEY_PASS" --key-pass "pass:$KEY_PASS" \
  --v2-signing-enabled true --v3-signing-enabled true \
  --out "$ROOT/PortalShift.apk" "$BUILD/aligned.apk"
echo "Built signed APK: $ROOT/PortalShift.apk"
