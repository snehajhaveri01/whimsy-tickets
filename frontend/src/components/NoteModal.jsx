import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { colorEdge, colorFill, COLOR_ORDER } from '../colors.js'
import { formatDate, noteToText } from '../utils.js'
import Checklist from './Checklist.jsx'
import GrowText from './GrowText.jsx'
import { ArchiveIcon, CloseIcon, CopyIcon, PaletteIcon, PinIcon, TrashIcon } from './Icons.jsx'

export default function NoteModal({ note, onClose, handlers }) {
  const [showColors, setShowColors] = useState(false)
  const [copied, setCopied] = useState(false)
  const titleRef = useRef(null)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // Focus the title of a brand-new (empty) note so you can start typing immediately.
  useEffect(() => {
    if (note && !note.title && !note.text && (note.items?.length ?? 0) === 0) {
      titleRef.current?.focus()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note?.id])

  if (!note) return null
  const fill = colorFill(note.color)
  const accent = colorEdge(note.color)
  const isList = note.type === 'list'

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(noteToText(note))
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="modal-note"
        style={{ background: fill }}
        initial={{ scale: 0.9, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.92, y: 12, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-top">
          <button
            type="button"
            className={`copy-btn ${copied ? 'done' : ''}`}
            onClick={copy}
            title="copy to clipboard"
          >
            {copied ? 'copied ✓' : (<><CopyIcon size={15} /> copy</>)}
          </button>
          <button type="button" className="tool" title="close" onClick={onClose}>
            <CloseIcon size={18} />
          </button>
        </div>

        <input
          ref={titleRef}
          className="note-title"
          defaultValue={note.title}
          placeholder="title"
          onBlur={(e) => {
            if (e.target.value !== note.title) handlers.onUpdate(note.id, { title: e.target.value })
          }}
        />

        {isList ? (
          <Checklist
            items={note.items}
            accent={accent}
            onToggle={(itemId, checked) => handlers.onToggleItem(note.id, itemId, checked)}
            onEditText={(itemId, text) => handlers.onEditItemText(note.id, itemId, text)}
            onAddItem={(text) => handlers.onAddItem(note.id, text)}
            onDeleteItem={(itemId) => handlers.onDeleteItem(note.id, itemId)}
          />
        ) : (
          <GrowText
            className="note-body modal-body"
            value={note.text}
            placeholder="write something lovely…"
            onCommit={(text) => handlers.onUpdate(note.id, { text })}
          />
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

        <div className="modal-meta">
          {note.edited && `edited ${formatDate(note.edited)}`}
          {note.created && ` · created ${formatDate(note.created)}`}
        </div>

        {showColors && (
          <div className="color-pop">
            {COLOR_ORDER.map((name) => (
              <button
                key={name}
                type="button"
                className={`swatch ${note.color === name ? 'active' : ''}`}
                style={{ background: colorFill(name), borderColor: colorEdge(name) }}
                title={name}
                onClick={() => {
                  handlers.onUpdate(note.id, { color: name })
                  setShowColors(false)
                }}
              />
            ))}
          </div>
        )}

        <div className="modal-tools">
          <button
            type="button"
            className={`tool ${note.pinned ? 'on' : ''}`}
            title={note.pinned ? 'unpin' : 'pin'}
            onClick={() => handlers.onUpdate(note.id, { pinned: !note.pinned })}
          >
            <PinIcon size={18} />
          </button>
          <button
            type="button"
            className={`tool ${showColors ? 'on' : ''}`}
            title="color"
            onClick={() => setShowColors((s) => !s)}
          >
            <PaletteIcon size={18} />
          </button>
          <button
            type="button"
            className="tool"
            title="archive"
            onClick={() => {
              handlers.onArchive(note.id)
              onClose()
            }}
          >
            <ArchiveIcon size={18} />
          </button>
          <button
            type="button"
            className="tool danger"
            title="delete"
            onClick={() => {
              handlers.onTrash(note.id)
              onClose()
            }}
          >
            <TrashIcon size={18} />
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
