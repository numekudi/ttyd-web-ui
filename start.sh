#!/bin/bash
set -euo pipefail
root=$(cd "$(dirname "$0")" && pwd)
toolbar="$root/toolbar.html"
if [[ ! -f "$toolbar" ]]; then toolbar="$root/dist/toolbar.html"; fi
if [[ ! -f "$toolbar" ]]; then
  echo "toolbar.html がありません。pnpm install と pnpm build を実行してください。" >&2
  exit 1
fi
tmp=$(mktemp -d)
cleanup() {
  if [[ -n ${pid:-} ]]; then
    kill "$pid" 2>/dev/null || true
    wait "$pid" || true
  fi
  rm -f "$tmp"/{ttyd.sock,base,index.html,log}
  rmdir "$tmp"
}
trap cleanup EXIT
trap 'exit 130' INT TERM
# Obtain the installed client's HTML over a private socket.
ttyd -i "$tmp/ttyd.sock" true 2>"$tmp/log" &
pid=$!
for ((i=0;i<100;i++)); do
  [[ -S "$tmp/ttyd.sock" ]] && break
  kill -0 "$pid" 2>/dev/null || break
  sleep .03
done
curl --noproxy '*' --unix-socket "$tmp/ttyd.sock" --compressed -fsS http://localhost/ > "$tmp/base" || { cat "$tmp/log" >&2; exit 1; }
kill "$pid"
wait "$pid" || true
unset pid
python3 - "$tmp/base" "$toolbar" "$tmp/index.html" <<'PY'
from pathlib import Path
import sys
base, bar, output = map(Path, sys.argv[1:])
html = base.read_text()
if '</head>' not in html or '</body>' not in html:
    sys.exit('Unsupported ttyd HTML')
if 'name="viewport"' not in html:
    html = html.replace('</head>', '<meta name="viewport" content="width=device-width, initial-scale=1"></head>', 1)
output.write_text(html.rsplit('</body>', 1)[0] + bar.read_text() + '</body></html>')
PY
if (( ! $# )); then set -- bash; fi
ttyd -O -W -i 127.0.0.1 -p "${PORT:-8080}" -I "$tmp/index.html" "$@" &
pid=$!
wait "$pid"
unset pid
