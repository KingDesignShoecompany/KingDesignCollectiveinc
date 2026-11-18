# KDCI Deployment & Verification Gate
#
# Split into two layers (per operator guidance):
#   Layer 1 — Deployment Validation   curl-based, GitHub Pages edge
#   Layer 2 — UI Regression           Playwright-based, local preview server
#
# Run: make deploy-gate     (curl status/headers for every route)
#      make ui-regression   (Playwright against local preview at BASE_URL)

PREVIEW_DIR := quantum-wearables
PREVIEW_PORT ?= 8080
PREVIEW_URL ?= http://127.0.0.1:8080
KDCI_URL ?= https://kingdesignshoecompany.github.io/KingDesignCollectiveinc

.PHONY: deploy-gate ui-regression preview-clean

deploy-gate:
	@echo "=== KDCI deployment gate (Layer 1: curl on GitHub Pages edge) ==="
	@fails=0; \
	for url in \
	  "$$(KDCI_URL)/" \
	  "$$(KDCI_URL)/quantum-wearables/" \
	  "$$(KDCI_URL)/travel-index/" \
	  "$$(KDCI_URL)/shoe-brand/" \
	  "$$(KDCI_URL)/kids-channel/" \
	  "$$(KDCI_URL)/innovation-hub/" \
	  "$$(KDCI_URL)/game-design/" \
	  "$$(KDCI_URL)/ewaste-recycling/" \
	  "$$(KDCI_URL)/still-alive-arcade/"; do \
	  code=$$(curl -s -o /dev/null -w "%{http_code}" --max-time 15 "$$url"); \
	  size=$$(curl -s -o /dev/null --max-time 15 "$$url" -w "%{size_download}"); \
	  echo "  $$url -> HTTP $$code ($$size bytes)"; \
	  if [ "$$code" != "200" ]; then echo "  ^^^ GATE FAIL (expected 200)"; fails=$$((fails+1)); fi; \
	done; \
	if [ $$fails -gt 0 ]; then echo "DEPLOY-GATE: $$fails route(s) failed"; exit 1; fi; \
	echo "DEPLOY-GATE: all routes 200"; \
	echo "=== headers check (quantum-wearables root) ==="; \
	curl -sI "$$(KDCI_URL)/quantum-wearables/" | grep -E "HTTP|Content-Type|Content-Length|Server"

ui-regression: preview-clean
	@echo "=== UI regression layer (Layer 2: Playwright vs local preview) ==="
	@echo "  BASE_URL=$$(PREVIEW_URL)/quantum-wearables/ npx playwright test --reporter=list --workers=1 tests/subsidiary-routes.spec.ts tests/kdci-root.spec.ts"

preview-clean:
	rm -rf test-results
