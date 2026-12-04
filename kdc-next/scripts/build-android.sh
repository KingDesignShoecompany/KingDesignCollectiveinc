#!/usr/bin/env bash
# KDCI Capacitor build: clean web build -> strip basePath -> sync into Android assets.
# The previous manual patch was applied by hand and the APK shipped with the
# basePath build, so the WebView had no JS chunks and nothing was interactive.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
APP="$ROOT/kdc-next/kdc-next"
WEBDIR="$ROOT/kdc-next/kdc-next/android/app/src/main/assets/public"
APP_OUT="$APP/out-app"

cd "$APP"

echo "==> 1/4 clean build output"
rm -rf "$APP_OUT"

echo "==> 2/4 next build (root-relative, no basePath)"
KDC_APP_BUILD=1 npx next build >/dev/null

echo "==> 3/4 strip basePath + rewrite hero/preload URLs (build-time, not manual)"
node "$ROOT/kdc-next/scripts/strip-basepath.mjs" "$APP_OUT"

echo "==> 4/4 sync into Capacitor webDir"
rm -rf "$WEBDIR"
cp -R "$APP_OUT/." "$WEBDIR/"

echo "OK"
echo "  app webDir: $WEBDIR"
echo "  verify with: bash $ROOT/kdc-next/scripts/verify-apk.sh"
