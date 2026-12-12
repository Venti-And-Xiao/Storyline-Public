#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
if [[ ! -x FrontEnd/node_modules/.bin/ng ]]; then
    npm --prefix FrontEnd ci
fi

# Angular starts build workers. Stop the whole isolated process group on exit.
stop_servers() {
    kill "$api_pid" 2>/dev/null || true
    if [[ -n ${web_pid:-} ]]; then
        kill -- "-$web_pid" 2>/dev/null || kill "$web_pid" 2>/dev/null || true
    fi
    wait
}

python -m server.app "$@" &
api_pid=$!
trap stop_servers EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
(
    cd FrontEnd
    if command -v setsid >/dev/null; then
        exec setsid ./node_modules/.bin/ng serve
    fi
    exec ./node_modules/.bin/ng serve
) &
web_pid=$!
wait -n "$api_pid" "$web_pid"
