#!/bin/bash
set -eu
export PORT=17683
"${1:-./start.sh}" python3 -c 'import tty,os
tty.setraw(0)
print("READY",end="\r\n",flush=True)
while True: print(os.read(0,1024).hex(),end="\r\n",flush=True)' &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" || true' EXIT
for ((i=0;i<100;i++)); do
  curl -fs http://127.0.0.1:$PORT/ >/dev/null && break
  sleep .05
done
kill -0 "$pid"
node test.cjs
