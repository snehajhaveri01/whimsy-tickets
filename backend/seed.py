"""Whimsical sample notes for DEMO_MODE, plus helpers to fabricate/patch local notes
so that create/edit/toggle all work against the cache without a Google account.
"""

from __future__ import annotations

import datetime as _dt
import uuid
from typing import Any


def _now() -> _dt.datetime:
    return _dt.datetime.now(_dt.timezone.utc)


def _iso(offset_minutes: int = 0) -> str:
    return (_now() - _dt.timedelta(minutes=offset_minutes)).isoformat()


def _note(**kwargs: Any) -> dict[str, Any]:
    base: dict[str, Any] = {
        "id": "demo." + uuid.uuid4().hex[:16],
        "server_id": None,
        "type": "note",
        "title": "",
        "text": "",
        "color": "White",
        "pinned": False,
        "archived": False,
        "trashed": False,
        "labels": [],
        "items": [],
        "created": _iso(60 * 24),
        "updated": _iso(30),
        "edited": _iso(30),
    }
    base.update(kwargs)
    return base


def _items(*pairs: tuple[str, bool]) -> list[dict[str, Any]]:
    return [
        {"id": "demo-item." + uuid.uuid4().hex[:12], "text": text, "checked": checked, "sort": i}
        for i, (text, checked) in enumerate(pairs)
    ]


def sample_notes() -> list[dict[str, Any]]:
    """A cozy little desk to greet you on first run."""
    return [
        _note(
            title="a note to future me",
            text="you're doing better than you think. drink some water, "
            "stretch your arms up to the ceiling, and remember that "
            "small progress is still progress. 💌",
            color="Yellow",
            pinned=True,
            labels=["cozy"],
            edited=_iso(12),
        ),
        _note(
            title="little joys today",
            type="list",
            color="Pink",
            labels=["cozy"],
            items=_items(
                ("watered the sleepy fern 🌿", True),
                ("found a heart-shaped cloud", True),
                ("call grandma", False),
                ("doodle a snail with a tiny hat 🐌", False),
            ),
            edited=_iso(45),
        ),
        _note(
            title="morning pages ☕",
            text="three pages, no editing, no judging. just let the "
            "sleepy thoughts spill onto the paper and see what's "
            "underneath them.",
            color="Orange",
            edited=_iso(180),
        ),
        _note(
            title="books to reread",
            type="list",
            color="Blue",
            items=_items(
                ("The Wind in the Willows", False),
                ("Tove Jansson — Moomin anything", False),
                ("A Wizard of Earthsea", True),
            ),
            edited=_iso(600),
        ),
        _note(
            title="garden dreams 🌱",
            text="a fat terracotta pot of basil on the sill, sweet peas "
            "climbing a bit of string, and one very ambitious tomato "
            "plant named Gerald.",
            color="Green",
            labels=["home"],
            edited=_iso(90),
        ),
        _note(
            title="song of the week 🎧",
            text="that gentle piano one that sounds like rain on a "
            "window. play it twice, then dance a little.",
            color="Purple",
            edited=_iso(240),
        ),
        _note(
            title="lazy sunday pancakes 🥞",
            text="1 mug flour · 1 egg · 1 mug milk · a pinch of salt · "
            "a happy splash of vanilla. rest the batter while the "
            "kettle sings. flip with confidence.",
            color="Brown",
            labels=["home"],
            edited=_iso(1440),
        ),
        _note(
            title="tiny reminders",
            type="list",
            color="Teal",
            items=_items(
                ("look at the moon tonight 🌙", False),
                ("text a friend just to say hi", False),
                ("no plans is a plan too", True),
            ),
            edited=_iso(20),
        ),
    ]


# -- helpers for demo-mode writes -------------------------------------------------


def new_local_note(payload: dict[str, Any]) -> dict[str, Any]:
    """Build a brand-new local note dict from a create payload."""
    type_ = payload.get("type", "note")
    items = payload.get("items") or []
    if type_ == "list":
        items = _items(*[(i.get("text", ""), bool(i.get("checked"))) for i in items])
    return _note(
        type=type_,
        title=payload.get("title", "") or "",
        text=payload.get("text", "") or "",
        color=payload.get("color", "White") or "White",
        items=items,
        created=_iso(0),
        updated=_iso(0),
        edited=_iso(0),
    )
