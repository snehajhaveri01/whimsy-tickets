"""Orchestrates the cache: pulls from Keep into SQLite, pushes edits back to Keep, and
runs a throttled background refresh. In DEMO_MODE every operation is served purely from
the local cache (seeded from ``seed.py``) so the app runs with no Google account.
"""

from __future__ import annotations

import asyncio
import time
import uuid
from typing import Any

from . import config, db, seed
from .keep_client import KeepClient, KeepError
from .schemas import NoteCreate, NoteUpdate


class SyncService:
    def __init__(self) -> None:
        self.demo: bool = config.DEMO_MODE
        self.keep: KeepClient | None = None if self.demo else KeepClient()
        self._lock = asyncio.Lock()
        self.last_synced: float | None = None
        self.last_error: str | None = None

    # -- lifecycle --------------------------------------------------------------

    async def startup(self) -> None:
        db.init_db()
        if self.demo:
            if db.count_notes() == 0:
                for note in seed.sample_notes():
                    db.upsert_note(note)
            self.last_synced = time.time()
            return
        # Real mode: try an initial pull, but don't crash the server if Keep is down —
        # we can still serve whatever is already cached.
        try:
            await self.pull()
        except Exception as exc:  # noqa: BLE001 - surfaced via /api/status
            self.last_error = str(exc)

    async def background_loop(self) -> None:
        if self.demo:
            return
        while True:
            await asyncio.sleep(config.SYNC_INTERVAL)
            try:
                await self.pull()
            except Exception:  # noqa: BLE001 - transient; recorded on last_error already
                pass

    @property
    def connected(self) -> bool:
        if self.demo:
            return True
        return bool(self.keep and self.keep.connected)

    # -- demo-mode cache helpers ------------------------------------------------

    @staticmethod
    def _require_note(note_id: str) -> dict[str, Any]:
        note = db.get_note(note_id)
        if note is None:
            raise KeepError("Note not found")
        return note

    @staticmethod
    def _touch_and_save(note: dict[str, Any]) -> dict[str, Any]:
        note["edited"] = seed._iso(0)
        db.upsert_note(note)
        return db.get_note(note["id"])

    # -- pull -------------------------------------------------------------------

    async def pull(self) -> None:
        if self.demo:
            self.last_synced = time.time()
            return
        async with self._lock:
            try:
                notes = await asyncio.to_thread(self.keep.sync_and_fetch)
            except KeepError as exc:
                self.last_error = str(exc)
                raise
            db.replace_all(notes)
            self.last_synced = time.time()
            self.last_error = None

    # -- writes -----------------------------------------------------------------

    async def create_note(self, payload: NoteCreate) -> dict[str, Any]:
        if self.demo:
            note = seed.new_local_note(payload.model_dump())
            db.upsert_note(note)
            return db.get_note(note["id"])
        async with self._lock:
            note = await asyncio.to_thread(
                self.keep.create,
                type_=payload.type,
                title=payload.title,
                text=payload.text,
                color=payload.color,
                items=[i.model_dump() for i in payload.items],
            )
        db.upsert_note(note)
        return db.get_note(note["id"])

    async def update_note(self, note_id: str, payload: NoteUpdate) -> dict[str, Any]:
        fields = payload.model_dump(exclude_unset=True)
        if self.demo:
            note = self._require_note(note_id)
            note.update(fields)
            return self._touch_and_save(note)
        async with self._lock:
            note = await asyncio.to_thread(self.keep.update, note_id, fields)
        db.upsert_note(note)
        return db.get_note(note_id)

    async def update_item(self, note_id: str, item_id: str, fields: dict[str, Any]) -> dict[str, Any]:
        if self.demo:
            note = self._require_note(note_id)
            for item in note["items"]:
                if item.get("id") == item_id:
                    if fields.get("text") is not None:
                        item["text"] = fields["text"]
                    if fields.get("checked") is not None:
                        item["checked"] = bool(fields["checked"])
                    break
            else:
                raise KeepError("Checklist item not found")
            return self._touch_and_save(note)
        async with self._lock:
            note = await asyncio.to_thread(self.keep.update_item, note_id, item_id, fields)
        db.upsert_note(note)
        return db.get_note(note_id)

    async def add_item(self, note_id: str, text: str, checked: bool) -> dict[str, Any]:
        if self.demo:
            note = self._require_note(note_id)
            note["items"].append(
                {"id": "demo-item." + uuid.uuid4().hex[:12], "text": text, "checked": bool(checked),
                 "sort": len(note["items"])}
            )
            return self._touch_and_save(note)
        async with self._lock:
            note = await asyncio.to_thread(self.keep.add_item, note_id, text, checked)
        db.upsert_note(note)
        return db.get_note(note_id)

    async def delete_item(self, note_id: str, item_id: str) -> dict[str, Any]:
        if self.demo:
            note = self._require_note(note_id)
            note["items"] = [i for i in note["items"] if i.get("id") != item_id]
            return self._touch_and_save(note)
        async with self._lock:
            note = await asyncio.to_thread(self.keep.delete_item, note_id, item_id)
        db.upsert_note(note)
        return db.get_note(note_id)

    async def trash_note(self, note_id: str) -> None:
        if self.demo:
            db.delete_note(note_id)
            return
        async with self._lock:
            await asyncio.to_thread(self.keep.trash, note_id)
        db.delete_note(note_id)
