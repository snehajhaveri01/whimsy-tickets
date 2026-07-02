import { AnimatePresence } from 'framer-motion'
import StickyNote from './StickyNote.jsx'
import NoteRow from './NoteRow.jsx'

export default function NotesBoard({ notes, loading, filtered, view, onOpen }) {
  if (loading) {
    return <p className="board-note">unfolding your notes…</p>
  }
  if (notes.length === 0) {
    return (
      <div className="board-empty">
        <div className="board-empty-doodle">✿</div>
        {filtered ? (
          <>
            <p>nothing on the desk for this filter.</p>
            <p className="muted">try “all”, or a wider date range.</p>
          </>
        ) : (
          <>
            <p>your desk is beautifully empty.</p>
            <p className="muted">tap “note” or “list” up top to start scribbling.</p>
          </>
        )}
      </div>
    )
  }

  if (view === 'list') {
    return (
      <ul className="board-list">
        <AnimatePresence>
          {notes.map((note) => (
            <NoteRow key={note.id} note={note} onOpen={onOpen} />
          ))}
        </AnimatePresence>
      </ul>
    )
  }

  return (
    <ul className="board">
      <AnimatePresence>
        {notes.map((note) => (
          <StickyNote key={note.id} note={note} onOpen={onOpen} />
        ))}
      </AnimatePresence>
    </ul>
  )
}
