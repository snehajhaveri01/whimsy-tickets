import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as api from './api.js'
import { nextColor } from './colors.js'
import { inDateRange } from './utils.js'
import Toolbar from './components/Toolbar.jsx'
import FilterBar from './components/FilterBar.jsx'
import NotesBoard from './components/NotesBoard.jsx'
import NoteModal from './components/NoteModal.jsx'
import Doodles from './components/Doodles.jsx'

const POLL_MS = 15000

export default function App() {
  const [notes, setNotes] = useState([])
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [dateFilter, setDateFilter] = useState('all')
  const [openId, setOpenId] = useState(null)
  const [view, setView] = useState(() => localStorage.getItem('whimsy-view') || 'board')
  const [theme, setTheme] = useState(() => localStorage.getItem('whimsy-theme') || 'light')
  const [creating, setCreating] = useState(null) // 'note' | 'list' | null
  const [toast, setToast] = useState(null)
  const createSeed = useRef(0)

  // "midnight desk" theme: applied via a data attribute so CSS vars can flip.
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('whimsy-theme', theme)
    } catch {
      /* private mode */
    }
  }, [theme])

  const toggleTheme = useCallback(
    () => setTheme((t) => (t === 'light' ? 'dark' : 'light')),
    [],
  )

  const changeView = useCallback((v) => {
    setView(v)
    try {
      localStorage.setItem('whimsy-view', v)
    } catch {
      /* private mode */
    }
  }, [])

  const flash = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => setToast((t) => (t === msg ? null : t)), 3200)
  }, [])

  const replaceNote = useCallback(
    (updated) => setNotes((ns) => ns.map((n) => (n.id === updated.id ? updated : n))),
    [],
  )
  const patchLocal = useCallback(
    (id, patch) => setNotes((ns) => ns.map((n) => (n.id === id ? { ...n, ...patch } : n))),
    [],
  )

  const refresh = useCallback(async () => {
    try {
      const [n, s] = await Promise.all([api.getNotes(), api.getStatus()])
      setNotes(n)
      setStatus(s)
    } catch (err) {
      console.error('refresh failed', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial load + gentle polling + refresh when the tab regains focus.
  useEffect(() => {
    let alive = true
    const tick = () => alive && refresh()
    tick()
    const id = setInterval(tick, POLL_MS)
    window.addEventListener('focus', tick)
    return () => {
      alive = false
      clearInterval(id)
      window.removeEventListener('focus', tick)
    }
  }, [refresh])

  const onSync = useCallback(async () => {
    setSyncing(true)
    try {
      const s = await api.sync()
      setStatus(s)
      const n = await api.getNotes()
      setNotes(n)
    } catch (err) {
      console.error('sync failed', err)
      flash(`sync failed: ${err.message}`)
    } finally {
      setSyncing(false)
    }
  }, [flash])

  const onUpdate = useCallback(
    async (id, patch) => {
      patchLocal(id, patch)
      try {
        replaceNote(await api.updateNote(id, patch))
      } catch (err) {
        console.error('update failed', err)
        refresh()
      }
    },
    [patchLocal, replaceNote, refresh],
  )

  const onToggleItem = useCallback(
    async (id, itemId, checked) => {
      setNotes((ns) =>
        ns.map((n) =>
          n.id === id
            ? { ...n, items: n.items.map((it) => (it.id === itemId ? { ...it, checked } : it)) }
            : n,
        ),
      )
      try {
        replaceNote(await api.updateItem(id, itemId, { checked }))
      } catch (err) {
        console.error('toggle failed', err)
        refresh()
      }
    },
    [replaceNote, refresh],
  )

  const onEditItemText = useCallback(
    async (id, itemId, text) => {
      try {
        replaceNote(await api.updateItem(id, itemId, { text }))
      } catch (err) {
        console.error('edit item failed', err)
        refresh()
      }
    },
    [replaceNote, refresh],
  )

  const onAddItem = useCallback(
    async (id, text) => {
      try {
        replaceNote(await api.addItem(id, { text, checked: false }))
      } catch (err) {
        console.error('add item failed', err)
        refresh()
      }
    },
    [replaceNote, refresh],
  )

  const onDeleteItem = useCallback(
    async (id, itemId) => {
      setNotes((ns) =>
        ns.map((n) =>
          n.id === id ? { ...n, items: n.items.filter((it) => it.id !== itemId) } : n,
        ),
      )
      try {
        replaceNote(await api.deleteItem(id, itemId))
      } catch (err) {
        console.error('delete item failed', err)
        refresh()
      }
    },
    [replaceNote, refresh],
  )

  const onArchive = useCallback(
    async (id) => {
      setNotes((ns) => ns.filter((n) => n.id !== id))
      try {
        await api.updateNote(id, { archived: true })
      } catch (err) {
        console.error('archive failed', err)
        refresh()
      }
    },
    [refresh],
  )

  const onTrash = useCallback(
    async (id) => {
      setNotes((ns) => ns.filter((n) => n.id !== id))
      try {
        await api.deleteNote(id)
      } catch (err) {
        console.error('trash failed', err)
        refresh()
      }
    },
    [refresh],
  )

  const create = useCallback(
    async (type) => {
      if (creating) return
      setCreating(type)
      const color = nextColor(createSeed.current++)
      try {
        const note = await api.createNote({
          type,
          title: '',
          text: '',
          color,
          items: [],
        })
        setNotes((ns) => [note, ...ns])
        setOpenId(note.id) // open the new note in the detail view to edit it
      } catch (err) {
        console.error('create failed', err)
        flash(`couldn’t create ${type}: ${err.message}`)
        refresh()
      } finally {
        setCreating(null)
      }
    },
    [creating, flash, refresh],
  )

  const handlers = useMemo(
    () => ({
      onUpdate,
      onToggleItem,
      onEditItemText,
      onAddItem,
      onDeleteItem,
      onArchive,
      onTrash,
    }),
    [onUpdate, onToggleItem, onEditItemText, onAddItem, onDeleteItem, onArchive, onTrash],
  )

  // Pinned notes float to the top; order is otherwise stable (no jumping while editing).
  const ordered = useMemo(() => {
    const pinned = notes.filter((n) => n.pinned)
    const rest = notes.filter((n) => !n.pinned)
    return [...pinned, ...rest]
  }, [notes])

  const counts = useMemo(
    () => ({
      all: notes.length,
      today: notes.filter((n) => inDateRange(n, 'today')).length,
      week: notes.filter((n) => inDateRange(n, 'week')).length,
      month: notes.filter((n) => inDateRange(n, 'month')).length,
    }),
    [notes],
  )

  const visible = useMemo(
    () => ordered.filter((n) => inDateRange(n, dateFilter)),
    [ordered, dateFilter],
  )

  const openNote = openId ? notes.find((n) => n.id === openId) || null : null

  return (
    <div className="desk">
      <Doodles />
      <div className="desk-inner">
        <Toolbar
          status={status}
          syncing={syncing}
          creating={creating}
          theme={theme}
          onTheme={toggleTheme}
          onSync={onSync}
          onNewNote={() => create('note')}
          onNewList={() => create('list')}
        />
        <FilterBar
          filter={dateFilter}
          counts={counts}
          onChange={setDateFilter}
          view={view}
          onView={changeView}
        />
        {status?.last_error && !status?.demo_mode && (
          <div className="error-strip">
            couldn’t reach Google Keep: {status.last_error} — showing the last synced notes.
          </div>
        )}
        <NotesBoard
          notes={visible}
          loading={loading}
          filtered={dateFilter !== 'all'}
          view={view}
          onOpen={setOpenId}
        />
      </div>

      <AnimatePresence>
        {openNote && (
          <NoteModal note={openNote} onClose={() => setOpenId(null)} handlers={handlers} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            onClick={() => setToast(null)}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
