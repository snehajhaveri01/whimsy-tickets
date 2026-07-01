import { motion } from 'framer-motion'
import { ListGlyph, NoteGlyph, RefreshIcon } from './Icons.jsx'
import { timeAgo } from '../utils.js'

export default function Toolbar({ status, syncing, onSync, onNewNote, onNewList }) {
  const synced = timeAgo(status?.last_synced)
  const demo = status?.demo_mode

  return (
    <header className="toolbar">
      <div className="brand">
        <h1>my little desk</h1>
        <p className="tagline">everything you scribbled, gathered gently ✦</p>
      </div>

      <div className="controls">
        <button type="button" className="paper-btn" onClick={onNewNote}>
          <NoteGlyph size={18} />
          <span>note</span>
        </button>
        <button type="button" className="paper-btn" onClick={onNewList}>
          <ListGlyph size={18} />
          <span>list</span>
        </button>

        <button
          type="button"
          className={`sync-btn ${syncing ? 'busy' : ''}`}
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

        {demo && <span className="demo-badge" title="Sample notes — no Google account connected">demo desk</span>}
      </div>
    </header>
  )
}
