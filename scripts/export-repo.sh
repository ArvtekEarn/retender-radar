#!/usr/bin/env bash
# Standalone copy for ArvtekEarn/retender-radar: vendors the shared TED client.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"; out="${1:?usage: export-repo.sh <dir>}"
mkdir -p "$out"
tar -C "$here" --exclude=./data --exclude=./site --exclude=./dist --exclude=./node_modules --exclude=./.git \
  --exclude=./SPEC.md --exclude=./LAUNCH.md --exclude=./GUMROAD-STEPS.md --exclude=./DISTRIBUTION.md --exclude=./scripts/make-gumroad-bundle.sh --exclude=./tools/make_gumroad_images.py -cf - . | tar -C "$out" -xf -
# Internal notes (pricing, launch plan, store steps) stay in the earn repo: the export becomes public at Go.
rm -f "$out/SPEC.md" "$out/LAUNCH.md" "$out/DISTRIBUTION.md" "$out/GUMROAD-STEPS.md" "$out/scripts/make-gumroad-bundle.sh" "$out/tools/make_gumroad_images.py"
mkdir -p "$out/src/vendor"
cp "$here/../eu-tenders/src/lib/ted.js" "$out/src/vendor/ted.js"
sed -i "s#'../../eu-tenders/src/lib/ted.js'#'./vendor/ted.js'#" "$out/src/ted-shared.js"
sed -i 's#^// scripts/export-repo.sh replaces.*#// Vendored from ArvtekEarn eu-tenders (src/vendor/ted.js).#' "$out/src/ted-shared.js"
