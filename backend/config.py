"""Configuration loaded from the environment / ``.env``.

DEMO_MODE lets the whole app run with zero Google setup: it seeds the SQLite cache
with sample notes and routes writes to the local cache only. It defaults to ``True``
whenever no Keep credentials are present, so the desk is beautiful out of the box.
"""

from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(exist_ok=True)

# Load .env from the project root if present.
load_dotenv(BASE_DIR / ".env")


def _as_bool(value: str | None, default: bool = False) -> bool:
    if value is None:
        return default
    return value.strip().lower() in ("1", "true", "yes", "on")


KEEP_EMAIL = os.getenv("KEEP_EMAIL", "").strip()
KEEP_MASTER_TOKEN = os.getenv("KEEP_MASTER_TOKEN", "").strip()
# The 16-hex device id the master token was minted with (printed by backend.get_token).
# Pinning it makes auth use the SAME device id at mint- and consume-time. None -> gkeepapi
# falls back to a MAC-derived id, which can mismatch the token and fail (esp. on Workspace).
KEEP_DEVICE_ID = os.getenv("KEEP_DEVICE_ID", "").strip() or None

# If DEMO_MODE isn't explicitly set, turn it on automatically when credentials are missing.
_demo_env = os.getenv("DEMO_MODE")
if _demo_env is None:
    DEMO_MODE = not (KEEP_EMAIL and KEEP_MASTER_TOKEN)
else:
    DEMO_MODE = _as_bool(_demo_env)

DB_PATH = Path(os.getenv("DB_PATH", str(DATA_DIR / "whimsy.db")))
STATE_PATH = Path(os.getenv("STATE_PATH", str(DATA_DIR / "keep_state.json")))

# How often (seconds) to pull from Google Keep in the background. Keep this generous
# (>= 60s) to respect Keep's rate limits and avoid tripping bot detection.
SYNC_INTERVAL = int(os.getenv("SYNC_INTERVAL", "120"))

# (Server bind host/port are read from the environment by run.sh / uvicorn directly.)

# Allow the Vite dev server to call the API during development.
CORS_ORIGINS = [
    o.strip()
    for o in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if o.strip()
]

# Built frontend (``npm run build``) is served from here in production.
FRONTEND_DIST = BASE_DIR / "frontend" / "dist"
