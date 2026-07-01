#!/usr/bin/env bash
# One-command launcher: sets up the Python env, builds the frontend, and serves the
# whole app (API + desk) on http://127.0.0.1:8000. Runs in demo mode until you add a
# .env with KEEP_EMAIL / KEEP_MASTER_TOKEN.
set -euo pipefail
cd "$(dirname "$0")"

# --- Python backend venv (needs Python >= 3.10) ------------------------------
if [ ! -d .venv ]; then
  echo "🧶 Setting up the Python environment…"
  if command -v uv >/dev/null 2>&1; then
    uv venv .venv --python 3.12
    uv pip install --python .venv/bin/python -r requirements.txt
  else
    python3 -m venv .venv
    .venv/bin/python -m pip install --upgrade pip
    .venv/bin/python -m pip install -r requirements.txt
  fi
fi

# --- Frontend build ----------------------------------------------------------
if [ ! -d frontend/dist ]; then
  echo "🎨 Building the desk…"
  ( cd frontend && npm install && npm run build )
fi

HOST="${HOST:-127.0.0.1}"
PORT="${PORT:-8000}"
echo ""
echo "✦ Whimsy Desk is opening on http://${HOST}:${PORT}"
echo "  (demo mode until you add a .env — see README)"
echo ""
exec .venv/bin/python -m uvicorn backend.main:app --host "$HOST" --port "$PORT"
