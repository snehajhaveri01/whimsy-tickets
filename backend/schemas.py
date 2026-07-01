"""Pydantic request/response models for the API."""

from __future__ import annotations

from typing import List, Literal, Optional

from pydantic import BaseModel


class Item(BaseModel):
    id: Optional[str] = None
    text: str = ""
    checked: bool = False
    sort: int = 0


class Note(BaseModel):
    id: str
    server_id: Optional[str] = None
    type: str = "note"
    title: str = ""
    text: str = ""
    color: str = "White"
    pinned: bool = False
    archived: bool = False
    trashed: bool = False
    labels: List[str] = []
    items: List[Item] = []
    created: Optional[str] = None
    updated: Optional[str] = None
    edited: Optional[str] = None


class NoteCreate(BaseModel):
    type: Literal["note", "list"] = "note"
    title: str = ""
    text: str = ""
    color: str = "White"
    items: List[Item] = []


class NoteUpdate(BaseModel):
    title: Optional[str] = None
    text: Optional[str] = None
    color: Optional[str] = None
    pinned: Optional[bool] = None
    archived: Optional[bool] = None


class ItemUpdate(BaseModel):
    text: Optional[str] = None
    checked: Optional[bool] = None


class ItemCreate(BaseModel):
    text: str = ""
    checked: bool = False


class Status(BaseModel):
    demo_mode: bool
    connected: bool
    last_synced: Optional[float] = None
    last_error: Optional[str] = None
    count: int
    sync_interval: int
