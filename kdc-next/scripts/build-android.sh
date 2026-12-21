#!/usr/bin/env bash
# KDCI Capacitor build: clean web build -> strip basePath -> sync into Android assets.
# The previous manual patch was applied by hand and the APK shipped with the
# basePath build, so the WebView had no JS chunks and nothing was interactive.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="$ROOT"
WEBDIR="$APP/android/app/src/main/assets/public"
APP_OUT="$APP/out-app"

cd "$APP"

echo "==> 1/4 clean build output"
rm -rf "$APP_OUT"

echo "==> 2/4 next build (root-relative, no basePath)"
KDC_APP_BUILD=1 npx next build >/dev/null

# NOTE: next build writes the export directly into distDir (here .next-app);
# it does NOT create a nested /out directory, and it ignores `outDir` when
# distDir is set. Promote .next-app -> out-app so Capacitor sync paths stay
# stable and the gitignored build output is not confused with the source tree.
if [ -f "$APP/.next-app/index.html" ]; then
  rm -rf "$APP_OUT"
  mv "$APP/.next-app" "$APP_OUT"
else
  echo "ERROR: expected $APP/.next-app/index.html after build" >&2
  exit 1
fi

echo "==> 3/4 strip basePath + rewrite hero/preload URLs (build-time, not manual)"
MSYS_NO_PATHCONV=1 node "./scripts/strip-basepath.mjs" "./out-app"

echo "==> 4/4 sync into Capacitor webDir"
rm -rf "$WEBDIR"
cp -R "$APP_OUT/." "$WEBDIR/"

echo "OK"
echo "  app webDir: $WEBDIR"
echo "  verify with: bash $ROOT/kdc-next/scripts/verify-apk.sh"
