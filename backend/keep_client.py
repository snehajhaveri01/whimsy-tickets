"""Thin wrapper around the unofficial ``gkeepapi`` Google Keep client.

Auth uses a master token (password login is permanently broken by Google). Local state
is persisted to disk via ``keep.dump()`` so we don't re-authenticate on every start.
All public methods are guarded by a re-entrant lock because ``gkeepapi`` objects are not
safe to touch from multiple threads at once.
"""

from __future__ import annotations

import copy
import datetime as _dt
import json
import threading
from typing import Any

import gkeepapi

from . import config


class KeepError(Exception):
    """Raised for auth/sync/write failures so the API can surface a clean message."""


def _iso(value: Any) -> str | None:
    if isinstance(value, _dt.datetime):
        return value.isoformat()
    return None


def _color_name(node: "gkeepapi.node.TopLevelNode") -> str:
    color = getattr(node, "color", None)
    name = getattr(color, "name", None)
    return name or "White"


def _color_value(name: str):
    """Map our stored color name back to a gkeepapi ColorValue, defaulting to White."""
    try:
        return gkeepapi.node.ColorValue[name]
    except (KeyError, AttributeError):
        return gkeepapi.node.ColorValue.White


def normalize(node: "gkeepapi.node.TopLevelNode") -> dict[str, Any]:
    """Turn a gkeepapi node into a plain dict matching our DB/schema shape."""
    is_list = isinstance(node, gkeepapi.node.List)
    items: list[dict[str, Any]] = []
    if is_list:
        for index, item in enumerate(node.items):
            items.append(
                {
                    "id": item.id,
                    "text": item.text or "",
                    "checked": bool(item.checked),
                    "sort": index,
                }
            )
    return {
        "id": node.id,
        "server_id": getattr(node, "server_id", None),
        "type": "list" if is_list else "note",
        "title": node.title or "",
        "text": node.text or "",
        "color": _color_name(node),
        "pinned": bool(node.pinned),
        "archived": bool(node.archived),
        "trashed": bool(node.trashed),
        "labels": [label.name for label in node.labels.all()],
        "items": items,
        "created": _iso(node.timestamps.created),
        "updated": _iso(node.timestamps.updated),
        "edited": _iso(node.timestamps.edited),
    }


class KeepClient:
    def __init__(self) -> None:
        self._keep: gkeepapi.Keep | None = None
        self._lock = threading.RLock()

    @property
    def connected(self) -> bool:
        return self._keep is not None

    # -- auth / state -----------------------------------------------------------

    def _load_state(self) -> dict | None:
        if not config.STATE_PATH.exists():
            return None
        try:
            # deepcopy: keep.restore()/authenticate() mutate the state dict (gkeepapi #192).
            return copy.deepcopy(json.loads(config.STATE_PATH.read_text()))
        except (OSError, ValueError):
            return None

    def _save_state(self) -> None:
        try:
            config.STATE_PATH.write_text(json.dumps(self._keep.dump()))
        except Exception:
            # State caching is a best-effort optimisation; never fail a sync over it.
            pass

    def connect(self) -> None:
        if self._keep is not None:
            return
        if not (config.KEEP_EMAIL and config.KEEP_MASTER_TOKEN):
            raise KeepError(
                "KEEP_EMAIL and KEEP_MASTER_TOKEN must be set. "
                "Run `python -m backend.get_token` to obtain a master token, "
                "or set DEMO_MODE=true to explore without Google."
            )
        keep = gkeepapi.Keep()
        try:
            keep.authenticate(
                config.KEEP_EMAIL,
                config.KEEP_MASTER_TOKEN,
                state=self._load_state(),
                sync=False,
                device_id=config.KEEP_DEVICE_ID,
            )
        except Exception as exc:  # gkeepapi raises a variety of exception types
            raise KeepError(f"Google Keep authentication failed: {exc}") from exc
        self._keep = keep

    def _require(self) -> gkeepapi.Keep:
        if self._keep is None:
            self.connect()
        return self._keep  # type: ignore[return-value]

    # -- reads ------------------------------------------------------------------

    def sync(self) -> None:
        with self._lock:
            keep = self._require()
            try:
                keep.sync()
            except Exception as exc:
                raise KeepError(f"Keep sync failed: {exc}") from exc
            self._save_state()

    def all_notes(self) -> list[dict[str, Any]]:
        with self._lock:
            keep = self._require()
            return [normalize(n) for n in keep.all() if not n.trashed]

    def sync_and_fetch(self) -> list[dict[str, Any]]:
        """One locked round-trip: push/pull then return the fresh snapshot."""
        with self._lock:
            self.sync()
            return self.all_notes()

    # -- writes -----------------------------------------------------------------

    def create(
        self,
        *,
        type_: str = "note",
        title: str = "",
        text: str = "",
        color: str = "White",
        items: list[dict[str, Any]] | None = None,
    ) -> dict[str, Any]:
        with self._lock:
            keep = self._require()
            if type_ == "list":
                entries = [(i.get("text", ""), bool(i.get("checked"))) for i in (items or [])]
                node = keep.createList(title or "", entries)
            else:
                node = keep.createNote(title or "", text or "")
            if color and color != "White":
                node.color = _color_value(color)
            self._push(keep)
            return normalize(node)

    def update(self, note_id: str, fields: dict[str, Any]) -> dict[str, Any]:
        with self._lock:
            keep = self._require()
            node = keep.get(note_id)
            if node is None:
                raise KeepError("Note not found on Keep")
            if "title" in fields:
                node.title = fields["title"] or ""
            if "text" in fields and isinstance(node, gkeepapi.node.Note):
                node.text = fields["text"] or ""
            if fields.get("color"):
                node.color = _color_value(fields["color"])
            if "pinned" in fields and fields["pinned"] is not None:
                node.pinned = bool(fields["pinned"])
            if "archived" in fields and fields["archived"] is not None:
                node.archived = bool(fields["archived"])
            self._push(keep)
            return normalize(node)

    def _get_list(self, note_id: str) -> "gkeepapi.node.List":
        node = self._require().get(note_id)
        if node is None or not isinstance(node, gkeepapi.node.List):
            raise KeepError("Checklist not found on Keep")
        return node

    def update_item(self, note_id: str, item_id: str, fields: dict[str, Any]) -> dict[str, Any]:
        with self._lock:
            node = self._get_list(note_id)
            for item in node.items:
                if item.id == item_id:
                    if "text" in fields and fields["text"] is not None:
                        item.text = fields["text"]
                    if "checked" in fields and fields["checked"] is not None:
                        item.checked = bool(fields["checked"])
                    break
            else:
                raise KeepError("Checklist item not found")
            self._push(self._keep)
            return normalize(node)

    def add_item(self, note_id: str, text: str = "", checked: bool = False) -> dict[str, Any]:
        with self._lock:
            node = self._get_list(note_id)
            node.add(text or "", bool(checked))
            self._push(self._keep)
            return normalize(node)

    def delete_item(self, note_id: str, item_id: str) -> dict[str, Any]:
        with self._lock:
            node = self._get_list(note_id)
            for item in node.items:
                if item.id == item_id:
                    item.delete()
                    break
            else:
                raise KeepError("Checklist item not found")
            self._push(self._keep)
            return normalize(node)

    def trash(self, note_id: str) -> None:
        with self._lock:
            keep = self._require()
            node = keep.get(note_id)
            if node is None:
                raise KeepError("Note not found on Keep")
            node.trash()
            self._push(keep)

    def _push(self, keep: gkeepapi.Keep) -> None:
        try:
            keep.sync()
        except Exception as exc:
            raise KeepError(f"Keep write failed: {exc}") from exc
        self._save_state()
