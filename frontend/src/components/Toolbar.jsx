import { motion } from 'framer-motion'
import { ListGlyph, MoonIcon, NoteGlyph, RefreshIcon, SunIcon } from './Icons.jsx'
import { timeAgo } from '../utils.js'

function Spinner() {
  return (
    <motion.span
      className="sync-icon"
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, ease: 'linear', duration: 0.9 }}
    >
      <RefreshIcon size={18} />
    </motion.span>
  )
}

export default function Toolbar({
  status,
  syncing,
  creating,
  theme,
  onTheme,
  onSync,
  onNewNote,
  onNewList,
}) {
  const synced = timeAgo(status?.last_synced)
  const demo = status?.demo_mode

  return (
    <header className="toolbar">
      <div className="brand">
        <h1>my little desk</h1>
        <p className="tagline">everything you scribbled, gathered gently ✦</p>
      </div>

      <div className="controls">
        <button type="button" className="paper-btn" onClick={onNewNote} disabled={!!creating}>
          {creating === 'note' ? <Spinner /> : <NoteGlyph size={18} />}
          <span>note</span>
        </button>
        <button type="button" className="paper-btn" onClick={onNewList} disabled={!!creating}>
          {creating === 'list' ? <Spinner /> : <ListGlyph size={18} />}
          <span>checklist</span>
        </button>

        <button
          type="button"
          className="sync-btn"
          onClick={onSync}
          disabled={syncing}
          title="sync with Google Keep"
        >
          <motion.span
            className="sync-icon"
            animate={syncing ? { rotate: 360 } : { rotate: 0 }}
            transition={
              syncing ? { repeat: Infinity, ease: 'linear', duration: 1 } : { duration: 0.2 }
            }
          >
            <RefreshIcon size={18} />
          </motion.span>
          <span className="sync-label">
            {syncing ? 'tidying up…' : synced ? `synced ${synced}` : 'sync'}
          </span>
        </button>

        <button
          type="button"
          className="paper-btn theme-btn"
          onClick={onTheme}
          title={theme === 'dark' ? 'switch to daylight desk' : 'switch to midnight desk'}
          aria-label="toggle dark mode"
        >
          {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
        </button>

        {demo && <span className="demo-badge" title="Sample notes — no Google account connected">demo desk</span>}
      </div>
    </header>
  )
}
