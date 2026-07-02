"""FastAPI application: the notes API plus (optionally) serving the built frontend.

Run it with:  uvicorn backend.main:app --reload
"""

from __future__ import annotations

import asyncio
from contextlib import asynccontextmanager
from typing import List

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from . import __version__, config, db, schemas
from .keep_client import KeepError
from .sync_service import SyncService

service = SyncService()


@asynccontextmanager
async def lifespan(app: FastAPI):
    await service.startup()
    task: asyncio.Task | None = None
    if not service.demo:
        task = asyncio.create_task(service.background_loop())
    try:
        yield
    finally:
        if task is not None:
            task.cancel()


app = FastAPI(title="Whimsy Desk", version=__version__, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -- API ------------------------------------------------------------------------


@app.get("/api/health")
async def health() -> dict:
    return {"ok": True}


@app.get("/api/status", response_model=schemas.Status)
async def status() -> schemas.Status:
    return schemas.Status(
        demo_mode=service.demo,
        connected=service.connected,
        last_synced=service.last_synced,
        last_error=service.last_error,
        count=db.count_notes(),
        sync_interval=config.SYNC_INTERVAL,
    )


@app.get("/api/notes", response_model=List[schemas.Note])
async def get_notes(include_archived: bool = False) -> list:
    return db.list_notes(include_archived=include_archived)


@app.post("/api/sync", response_model=schemas.Status)
async def do_sync() -> schemas.Status:
    try:
        await service.pull()
    except KeepError as exc:
        raise HTTPException(status_code=502, detail=str(exc))
    return await status()


@app.post("/api/notes", response_model=schemas.Note)
async def create_note(payload: schemas.NoteCreate) -> dict:
    try:
        return await service.create_note(payload)
    except KeepError as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.patch("/api/notes/{note_id}", response_model=schemas.Note)
async def update_note(note_id: str, payload: schemas.NoteUpdate) -> dict:
    try:
        return await service.update_note(note_id, payload)
    except KeepError as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.post("/api/notes/{note_id}/items", response_model=schemas.Note)
async def add_item(note_id: str, payload: schemas.ItemCreate) -> dict:
    try:
        return await service.add_item(note_id, payload.text, payload.checked)
    except KeepError as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.patch("/api/notes/{note_id}/items/{item_id}", response_model=schemas.Note)
async def update_item(note_id: str, item_id: str, payload: schemas.ItemUpdate) -> dict:
    try:
        return await service.update_item(note_id, item_id, payload.model_dump(exclude_unset=True))
    except KeepError as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.delete("/api/notes/{note_id}/items/{item_id}", response_model=schemas.Note)
async def delete_item(note_id: str, item_id: str) -> dict:
    try:
        return await service.delete_item(note_id, item_id)
    except KeepError as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.delete("/api/notes/{note_id}", status_code=204)
async def delete_note(note_id: str) -> None:
    try:
        await service.trash_note(note_id)
    except KeepError as exc:
        raise HTTPException(status_code=502, detail=str(exc))


# -- Static frontend (production build) -----------------------------------------
# In development you'll run the Vite dev server instead; this only kicks in once you
# have run `npm run build`, and it must be registered AFTER the API routes above.

if config.FRONTEND_DIST.exists():
    app.mount(
        "/",
        StaticFiles(directory=str(config.FRONTEND_DIST), html=True),
        name="frontend",
    )
else:

    @app.get("/")
    async def root() -> dict:
        return {
            "app": "Whimsy Desk",
            "demo_mode": service.demo,
            "hint": "Frontend not built yet. Run the Vite dev server "
            "(cd frontend && npm run dev) or `npm run build`.",
        }
