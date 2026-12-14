#!/bin/bash
set -euo pipefail
pnpm check
pnpm build
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
tar -czf "$tmp/ttyd-web-ui.tar.gz" start.sh README.md -C dist toolbar.html
tar -xzf "$tmp/ttyd-web-ui.tar.gz" -C "$tmp"
bash test.sh "$tmp/start.sh"
mv "$tmp/ttyd-web-ui.tar.gz" dist/
