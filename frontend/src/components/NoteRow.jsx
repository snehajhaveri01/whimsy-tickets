import { motion } from 'framer-motion'
import { colorFill, colorEdge } from '../colors.js'
import { useCopyNote } from '../useCopyNote.js'
import { CopyIcon, ListGlyph, NoteGlyph, PinIcon } from './Icons.jsx'

// Compact one-line row used by the "list" view. Click opens the same detail modal.
export default function NoteRow({ note, onOpen }) {
  const [copied, copy] = useCopyNote(note)
  const fill = colorFill(note.color)
  const edge = colorEdge(note.color)
  const isList = note.type === 'list'

  const snippet = isList
    ? `${note.items.filter((i) => !i.checked).length} to do · ${
        note.items.filter((i) => i.checked).length
      } done`
    : (note.text || '').replace(/\s+/g, ' ').trim().slice(0, 100)

  return (
    <motion.li
      className="note-row"
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 8 }}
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
      <span className="row-swatch" style={{ background: fill, borderColor: `${edge}44` }} />
      <span className="row-type" title={isList ? 'checklist' : 'note'}>
        {isList ? <ListGlyph size={16} /> : <NoteGlyph size={16} />}
      </span>
      <span className="row-main">
        <span className="row-title">
          {note.title || (isList ? 'untitled list' : 'untitled note')}
        </span>
        {snippet && <span className="row-snippet">{snippet}</span>}
      </span>
      {note.labels?.length > 0 && (
        <span className="row-labels">
          {note.labels.map((l) => (
            <span key={l} className="row-label">
              {l}
            </span>
          ))}
        </span>
      )}
      {note.pinned && (
        <span className="row-pin" title="pinned">
          <PinIcon size={15} />
        </span>
      )}
      <button className="row-copy" onClick={copy} title="copy note" aria-label="copy note">
        {copied ? <span className="copied-mini">✓</span> : <CopyIcon size={15} />}
      </button>
    </motion.li>
  )
}
