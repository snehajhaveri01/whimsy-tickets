import { useState } from 'react'
import { motion } from 'framer-motion'
import { colorEdge, colorFill } from '../colors.js'
import { noteToText, pinOffsetFor, tiltFor } from '../utils.js'
import { CopyIcon } from './Icons.jsx'

function Pushpin({ color }) {
  return (
    <svg className="pushpin" viewBox="0 0 40 46" width="26" height="30" aria-hidden="true">
      <ellipse cx="20" cy="42" rx="4" ry="2" fill="rgba(0,0,0,0.18)" />
      <rect x="19" y="20" width="2" height="20" fill="#9a6b4f" />
      <circle cx="20" cy="14" r="12" fill={color} stroke="rgba(0,0,0,0.15)" />
      <circle cx="16" cy="10" r="4" fill="rgba(255,255,255,0.55)" />
    </svg>
  )
}

// A read-only "ticket" preview. Click anywhere to open the detail modal.
export default function StickyNote({ note, onOpen }) {
  const [copied, setCopied] = useState(false)
  const fill = colorFill(note.color)
  const accent = colorEdge(note.color)
  const tilt = tiltFor(note.id)
  const pinLeft = pinOffsetFor(note.id)
  const isList = note.type === 'list'

  const previewItems = isList ? note.items.slice(0, 6) : []
  const moreItems = isList ? note.items.length - previewItems.length : 0
  const isEmpty = !note.title && !note.text && (!isList || note.items.length === 0)

  const copy = async (e) => {
    e.stopPropagation()
    try {
      await navigator.clipboard.writeText(noteToText(note))
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <motion.li
      className="note-slot"
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      whileHover={{ y: -6 }}
    >
      <div
        className="note note-card"
        style={{ '--tilt': `${tilt}deg`, background: fill }}
        role="button"
        tabIndex={0}
        onClick={() => onOpen(note.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpen(note.id)
          }
        }}
      >
        <div className="note-grab" style={{ left: `${pinLeft}%` }}>
          {note.pinned ? (
            <Pushpin color={accent} />
          ) : (
            <span className="tape" style={{ background: `${accent}88` }} />
          )}
        </div>

        <button className="card-copy" title="copy note" onClick={copy} aria-label="copy note">
          {copied ? <span className="copied-mini">copied ✓</span> : <CopyIcon size={15} />}
        </button>

        {note.title && <div className="note-title-static">{note.title}</div>}

        {isList ? (
          <ul className="preview-list">
            {previewItems.map((it) => (
              <li key={it.id} className={it.checked ? 'done' : ''}>
                <span className="preview-box" style={{ borderColor: accent }}>
                  {it.checked ? '✓' : ''}
                </span>
                <span className="preview-item-text">{it.text || '…'}</span>
              </li>
            ))}
            {moreItems > 0 && <li className="preview-more">+{moreItems} more</li>}
            {note.items.length === 0 && <li className="preview-empty">empty list</li>}
          </ul>
        ) : note.text ? (
          <div className="note-body-static">{note.text}</div>
        ) : (
          isEmpty && <div className="preview-empty">empty note</div>
        )}

        {note.labels?.length > 0 && (
          <div className="note-labels">
            {note.labels.map((l) => (
              <span key={l} className="label-chip" style={{ background: `${accent}55` }}>
                {l}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.li>
  )
}
