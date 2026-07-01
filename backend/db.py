"""Tiny SQLite cache for notes.

One row per Keep note, keyed by Keep's note id. A fresh connection is opened per call
(SQLite in WAL mode handles our low write volume fine), which keeps things thread-safe
across the FastAPI request handlers and the background sync thread.
"""

from __future__ import annotations

import json
import sqlite3
import time
from typing import Any

from . import config

_COLUMNS = [
    "id",
    "server_id",
    "type",
    "title",
    "text",
    "color",
    "pinned",
    "archived",
    "trashed",
    "labels",
    "items",
    "created",
    "updated",
    "edited",
    "synced_at",
]

_SCHEMA = """
CREATE TABLE IF NOT EXISTS notes (
    id          TEXT PRIMARY KEY,
    server_id   TEXT,
    type        TEXT    NOT NULL DEFAULT 'note',
    title       TEXT    NOT NULL DEFAULT '',
    text        TEXT    NOT NULL DEFAULT '',
    color       TEXT    NOT NULL DEFAULT 'White',
    pinned      INTEGER NOT NULL DEFAULT 0,
    archived    INTEGER NOT NULL DEFAULT 0,
    trashed     INTEGER NOT NULL DEFAULT 0,
    labels      TEXT    NOT NULL DEFAULT '[]',
    items       TEXT    NOT NULL DEFAULT '[]',
    created     TEXT,
    updated     TEXT,
    edited      TEXT,
    synced_at   REAL
);

CREATE TABLE IF NOT EXISTS meta (
    key   TEXT PRIMARY KEY,
    value TEXT
);
"""


def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(config.DB_PATH, timeout=30)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA foreign_keys=ON;")
    return conn


def init_db() -> None:
    config.DATA_DIR.mkdir(exist_ok=True)
    with _connect() as conn:
        conn.executescript(_SCHEMA)


def _row_to_note(row: sqlite3.Row) -> dict[str, Any]:
    note = dict(row)
    note["pinned"] = bool(note["pinned"])
    note["archived"] = bool(note["archived"])
    note["trashed"] = bool(note["trashed"])
    note["labels"] = json.loads(note["labels"] or "[]")
    note["items"] = json.loads(note["items"] or "[]")
    return note


def _params(note: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": note["id"],
        "server_id": note.get("server_id"),
        "type": note.get("type", "note"),
        "title": note.get("title", "") or "",
        "text": note.get("text", "") or "",
        "color": note.get("color", "White") or "White",
        "pinned": int(bool(note.get("pinned"))),
        "archived": int(bool(note.get("archived"))),
        "trashed": int(bool(note.get("trashed"))),
        "labels": json.dumps(note.get("labels", []) or []),
        "items": json.dumps(note.get("items", []) or []),
        "created": note.get("created"),
        "updated": note.get("updated"),
        "edited": note.get("edited"),
        "synced_at": note.get("synced_at") or time.time(),
    }


def _upsert(conn: sqlite3.Connection, note: dict[str, Any]) -> None:
    placeholders = ", ".join(f":{c}" for c in _COLUMNS)
    collist = ", ".join(_COLUMNS)
    updates = ", ".join(f"{c}=excluded.{c}" for c in _COLUMNS if c != "id")
    conn.execute(
        f"INSERT INTO notes ({collist}) VALUES ({placeholders}) "
        f"ON CONFLICT(id) DO UPDATE SET {updates}",
        _params(note),
    )


def upsert_note(note: dict[str, Any]) -> None:
    with _connect() as conn:
        _upsert(conn, note)


def replace_all(notes: list[dict[str, Any]]) -> None:
    """Reconcile the cache with a full snapshot from Keep: delete rows that are gone,
    upsert everything else. Runs in a single transaction."""
    ids = [n["id"] for n in notes]
    conn = _connect()
    try:
        conn.execute("BEGIN")
        if ids:
            placeholders = ",".join("?" for _ in ids)
            conn.execute(f"DELETE FROM notes WHERE id NOT IN ({placeholders})", ids)
        else:
            conn.execute("DELETE FROM notes")
        for note in notes:
            _upsert(conn, note)
        conn.commit()
    finally:
        conn.close()


def list_notes(include_archived: bool = False) -> list[dict[str, Any]]:
    query = "SELECT * FROM notes WHERE trashed = 0"
    if not include_archived:
        query += " AND archived = 0"
    query += " ORDER BY pinned DESC, COALESCE(edited, updated, created) DESC"
    with _connect() as conn:
        rows = conn.execute(query).fetchall()
    return [_row_to_note(r) for r in rows]


def get_note(note_id: str) -> dict[str, Any] | None:
    with _connect() as conn:
        row = conn.execute("SELECT * FROM notes WHERE id = ?", (note_id,)).fetchone()
    return _row_to_note(row) if row else None


def delete_note(note_id: str) -> None:
    with _connect() as conn:
        conn.execute("DELETE FROM notes WHERE id = ?", (note_id,))


def count_notes(include_archived: bool = True) -> int:
    query = "SELECT COUNT(*) FROM notes WHERE trashed = 0"
    if not include_archived:
        query += " AND archived = 0"
    with _connect() as conn:
        return int(conn.execute(query).fetchone()[0])
