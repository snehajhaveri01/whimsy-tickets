# 🗒️ Whimsy Desk

A cozy, hand-drawn **digital desk** for your Google Keep notes. It syncs your notes with an
unofficial Keep client, caches them locally, and lays them out as pastel sticky-notes with
handwritten type, paper textures, doodles, and gentle animations.

> Runs in **demo mode out of the box** — a beautiful desk of sample notes, no Google account
> required. Add your credentials when you're ready to sync the real thing.

<p align="center"><em>“everything you scribbled, gathered gently ✦”</em></p>

| daylight desk | midnight desk |
| :---: | :---: |
| ![Whimsy Desk — light](docs/screenshot-light.png) | ![Whimsy Desk — dark](docs/screenshot-dark.png) |

## What it does

- 🔄 **Two-way sync** with Google Keep (via `gkeepapi`) — read, create, edit, pin, recolor,
  archive, and delete notes; changes are pushed back to Keep.
- 🎟️ **Ticket-style cards** — the desk shows note previews; click any card to open a detail
  view to read/edit it, with one-tap **copy to clipboard**.
- 🗓️ **Date filters** — `all · today · this week · this month`, each with a live count.
- ✅ **Checklists** render as checkboxes you can tick, edit, add to, and remove.
- 🌙 **Midnight desk** — a dark theme (moon/sun toggle in the toolbar, remembered per browser).
- 📱 **Installable** — PWA manifest + icons, so it opens in its own window like a real app.
- 💾 **Local cache** in SQLite so the desk loads instantly and survives Keep hiccups.
- 🎨 **Cozy UI**: sticky notes with tape & pushpins, Keep colors mapped to soft pastels,
  handwriting fonts, scattered doodles, drag-to-peel, and a background auto-refresh.
- 🧸 **Demo mode**: explore the whole experience with zero setup.

## How it works

```
Google Keep  ──gkeepapi──▶  FastAPI backend  ──▶  SQLite cache  ──REST──▶  React desk
     ▲                          │
     └────── writes ────────────┘   (background refresh every SYNC_INTERVAL seconds)
```

- **Backend** (`backend/`): FastAPI serves a small JSON API and, in production, the built
  frontend. `keep_client.py` wraps `gkeepapi`; `sync_service.py` pulls Keep → SQLite and pushes
  edits back; `db.py` is the cache. In **demo mode** it skips Keep and serves seeded notes.
- **Frontend** (`frontend/`): React + Vite + framer-motion. Talks to the API with relative
  `/api` URLs (proxied to the backend in dev, same-origin in production).

## Requirements

- **Python ≥ 3.10** (the `gkeepapi` client requires it). The easy path uses
  [`uv`](https://docs.astral.sh/uv/) which will fetch a suitable Python for you.
- **Node ≥ 18** (only needed to build/run the frontend).

## Quick start (demo mode — no Google needed)

The one-liner below creates the Python env, builds the frontend, and starts everything on
**http://127.0.0.1:8000**:

```bash
./run.sh
```

Prefer to do it by hand? See [Running](#running) below.

## Connect your real Google Keep

Google no longer allows password login, so `gkeepapi` needs a **master token**, obtained via
the browser once.

1. In an incognito window, sign in at <https://accounts.google.com/EmbeddedSetup>. Click
   "I agree" — the page will hang on a spinner (expected). Open DevTools → Application →
   Cookies → `https://accounts.google.com` and copy the **value** of the `oauth_token` cookie
   (it starts with `oauth2_4/`). It's single-use and short-lived, so grab it right before the
   next step.

2. Run the helper and choose method **1 (browser)**, pasting the value:

   ```bash
   .venv/bin/python -m backend.get_token
   # or: .venv/bin/python -m backend.get_token --email you@gmail.com --method browser
   ```

3. Paste the printed lines into your `.env` (copy from `.env.example`) and restart (`./run.sh`):

   ```dotenv
   KEEP_EMAIL=you@gmail.com
   KEEP_MASTER_TOKEN=aas_et/AK...   # keep this secret!
   KEEP_DEVICE_ID=1a2b3c...         # pins the device id the token was minted with
   DEMO_MODE=false
   ```

   Your real notes appear within one sync interval, and edits on the desk show up in Keep.

> 🔐 The master token grants full access to your Keep account — treat it like a password. `.env`
> and everything in `data/` are gitignored; never commit them.

### ⚠️ Google Workspace / custom-domain accounts (e.g. `you@yourcompany.com`)

`gkeepapi` speaks Google's private **mobile** Keep API, and Workspace tenants often gate that
path. For a custom-domain account, expect extra hurdles the app **can't fix in code**:

- **Password login won't work** → `NeedsBrowser` / `BadAuthentication`. Use the browser method above.
- **`DeviceManagementRequiredOrSyncDisabled`** at first sync → a Workspace **admin** must, for
  your account's OU, set *Devices → Mobile & endpoints → Universal Settings → Mobile Management*
  to **Unmanaged** ([admin console](https://admin.google.com/ac/devices/settings/general)) and
  make sure **Keep is enabled** (*Apps → Google Workspace → Keep*).
- **Custom/SAML SSO or Advanced Protection** can block even the browser flow entirely.

If you don't control the Workspace admin console, the reliable fallback is to use a **personal
`@gmail.com` account** with the Keep notes shared to it, and run the app against that. (Demo mode
always works regardless.)

## Running

**One process (serves the built app + API):**

```bash
./run.sh
# → http://127.0.0.1:8000
```

**Development (hot reload):** run two terminals —

```bash
# 1) backend API
.venv/bin/python -m uvicorn backend.main:app --reload

# 2) frontend dev server (proxies /api → :8000)
cd frontend && npm install && npm run dev
# → http://localhost:5173
```

## Install as an app

With the server running at `http://127.0.0.1:8000`:

- **Chrome / Edge / Brave**: open the URL → ⋮ menu → *Cast, save and share* → **Install page as
  app…** (or the install icon in the address bar). Whimsy opens in its own window with its own
  dock icon.
- **Safari (macOS)**: open the URL → **File → Add to Dock…**
- **iOS / Android**: share menu → **Add to Home Screen**.

The app icon, name, and standalone window come from [manifest.webmanifest](frontend/public/manifest.webmanifest).

## API

| Method   | Path                                  | Purpose                                  |
| -------- | ------------------------------------- | ---------------------------------------- |
| `GET`    | `/api/notes`                          | Cached notes (pinned first)              |
| `GET`    | `/api/status`                         | Mode, connection, last-synced, count     |
| `POST`   | `/api/sync`                           | Pull from Keep now                       |
| `POST`   | `/api/notes`                          | Create a note or list                    |
| `PATCH`  | `/api/notes/{id}`                     | Edit title/text/color/pinned/archived    |
| `DELETE` | `/api/notes/{id}`                     | Trash a note                             |
| `POST`   | `/api/notes/{id}/items`               | Add a checklist item                     |
| `PATCH`  | `/api/notes/{id}/items/{item_id}`     | Edit item text / toggle checked          |
| `DELETE` | `/api/notes/{id}/items/{item_id}`     | Remove a checklist item                  |

## Configuration (`.env`)

| Variable            | Default             | Notes                                              |
| ------------------- | ------------------- | -------------------------------------------------- |
| `KEEP_EMAIL`        | –                   | Your Google account email                          |
| `KEEP_MASTER_TOKEN` | –                   | From `backend.get_token`                           |
| `KEEP_DEVICE_ID`    | –                   | Device id the token was minted with (from `get_token`) |
| `DEMO_MODE`         | auto                | `true` when credentials are missing                |
| `SYNC_INTERVAL`     | `120`               | Seconds between background pulls (keep ≥ 60)        |
| `HOST` / `PORT`     | `127.0.0.1` / `8000`| Server bind                                        |

## Project structure

```
backend/    FastAPI app, gkeepapi client, SQLite cache, demo seed, token helper
frontend/   React + Vite desk (components, styles, doodles)
data/        SQLite db + Keep state cache (gitignored)
run.sh       one-command demo run
```

## Safety & notes

- This uses an **unofficial** Keep API — fine for a personal project, but writes carry a small
  risk of tripping Google's automation checks. Sync is throttled and single-flight to be gentle.
- If Keep is unreachable, the desk keeps showing the last cached notes and surfaces the error.
- Not affiliated with Google. For personal use.

## License

MIT — see [LICENSE](LICENSE). Not affiliated with Google; for personal use.

## Troubleshooting

- **`gkeepapi` won't install / import** → you're on Python < 3.10. Use `uv` or install Python 3.12.
- **Auth says `NeedsBrowser` / `BadAuthentication`** → use the browser `oauth_token` method in
  `backend.get_token`.
- **Rate limited (429)** → increase `SYNC_INTERVAL`; avoid syncing in a tight loop.
- **Just want to see the UI** → leave credentials blank; it runs in demo mode.
