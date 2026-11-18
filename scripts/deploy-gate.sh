#!/bin/bash
# Layer 1 — Deployment validation gate (curl against the GitHub Pages edge).
#
# Verifies the live substrate the same way curl does: status codes, content
# lengths, server headers, and route availability.  A route that returns the
# canonical expected status is a pass; everything else is a failure.
#
# Classification (ground truth from 2026-11-13 browser + curl checks):
#   production = must be 200      (root + 7 subsidiaries)
#   gap        = must be 404      (still-alive-arcade, deliberately absent)
set -u

KDCI_URL="https://kingdesignshoecompany.github.io/KingDesignCollectiveinc"
BASE="$KDCI_URL"

# {name,url,expected}
declare -a ROUTES=(
  "root,$KDCI_URL/,200"
  "quantum-wearables,$KDCI_URL/quantum-wearables/,200"
  "travel-index,$KDCI_URL/travel-index/,200"
  "shoe-brand,$KDCI_URL/shoe-brand/,200"
  "kids-channel,$KDCI_URL/kids-channel/,200"
  "innovation-hub,$KDCI_URL/innovation-hub/,200"
  "game-design,$KDCI_URL/game-design/,200"
  "ewaste-recycling,$KDCI_URL/ewaste-recycling/,200"
  "still-alive-arcade,$KDCI_URL/still-alive-arcade/,404"
)

echo "=== KDCI deployment gate (Layer 1: curl on GitHub Pages edge) ==="
fails=0
for entry in "${ROUTES[@]}"; do
  IFS=',' read -r name url expected <<< "$entry"
  code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 15 "$url")
  size=$(curl -s -o /dev/null --max-time 15 "$url" -w "%{size_download}")
  if [ "$code" = "$expected" ]; then
    echo "  [PASS] $name -> HTTP $code (${size} bytes)"
  else
    echo "  [FAIL] $name -> expected HTTP $expected, got HTTP $code (${size} bytes)"
    fails=$((fails + 1))
  fi
done

echo "=== Layer 1 headers check (root dashboard) ==="
curl -sI "$KDCI_URL/" | grep -E "HTTP|Content-Type|Content-Length|Server|x-origin-cache" | head -5

echo "DEPLOY-GATE: $fails route(s) failed"
if [ "$fails" -gt 0 ]; then
  echo "DEPLOY-GATE: FAIL"
  exit 1
fi
echo "DEPLOY-GATE: PASS"
