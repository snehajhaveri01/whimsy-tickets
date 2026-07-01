import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import GrowText from './GrowText.jsx'
import { CloseIcon } from './Icons.jsx'

function Checkbox({ checked, accent, onToggle }) {
  return (
    <button
      type="button"
      className={`check-box ${checked ? 'is-checked' : ''}`}
      style={{ borderColor: accent, color: accent }}
      onClick={onToggle}
      aria-pressed={checked}
      aria-label={checked ? 'uncheck' : 'check'}
    >
      <svg viewBox="0 0 24 24" width="16" height="16">
        <AnimatePresence>
          {checked && (
            <motion.path
              d="M4 12.5 10 18 20 5.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              exit={{ pathLength: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            />
          )}
        </AnimatePresence>
      </svg>
    </button>
  )
}

function Row({ item, accent, onToggle, onEditText, onDelete }) {
  return (
    <motion.li
      layout
      className={`check-row ${item.checked ? 'done' : ''}`}
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 8 }}
    >
      <Checkbox
        checked={item.checked}
        accent={accent}
        onToggle={() => onToggle(item.id, !item.checked)}
      />
      <GrowText
        className="check-text"
        value={item.text}
        placeholder="…"
        submitOnEnter
        onCommit={(v) => onEditText(item.id, v)}
      />
      <button
        type="button"
        className="check-remove"
        onClick={() => onDelete(item.id)}
        aria-label="remove item"
      >
        <CloseIcon size={13} />
      </button>
    </motion.li>
  )
}

export default function Checklist({ items, accent, onToggle, onEditText, onAddItem, onDeleteItem }) {
  const [draft, setDraft] = useState('')

  const unchecked = items.filter((i) => !i.checked)
  const checked = items.filter((i) => i.checked)

  const commitDraft = () => {
    const v = draft.trim()
    if (v) onAddItem(v)
    setDraft('')
  }

  return (
    <div className="checklist">
      <ul className="check-list">
        <AnimatePresence initial={false}>
          {unchecked.map((item) => (
            <Row
              key={item.id}
              item={item}
              accent={accent}
              onToggle={onToggle}
              onEditText={onEditText}
              onDelete={onDeleteItem}
            />
          ))}
        </AnimatePresence>
      </ul>

      <div className="check-add">
        <span className="check-plus" style={{ color: accent }}>
          +
        </span>
        <input
          className="check-text"
          value={draft}
          placeholder="add a little thing…"
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitDraft}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitDraft()
          }}
        />
      </div>

      {checked.length > 0 && (
        <>
          <div className="check-divider">
            <span>{checked.length} done</span>
          </div>
          <ul className="check-list">
            <AnimatePresence initial={false}>
              {checked.map((item) => (
                <Row
                  key={item.id}
                  item={item}
                  accent={accent}
                  onToggle={onToggle}
                  onEditText={onEditText}
                  onDelete={onDeleteItem}
                />
              ))}
            </AnimatePresence>
          </ul>
        </>
      )}
    </div>
  )
}
