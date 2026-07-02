import { GridIcon, RowsIcon } from './Icons.jsx'

const RANGES = [
  { key: 'all', label: 'all' },
  { key: 'today', label: 'today' },
  { key: 'week', label: 'this week' },
  { key: 'month', label: 'this month' },
]

export default function FilterBar({ filter, counts, onChange, view, onView }) {
  return (
    <div className="filterbar">
      <span className="filter-label">show</span>
      {RANGES.map((r) => (
        <button
          key={r.key}
          type="button"
          className={`filter-chip ${filter === r.key ? 'active' : ''}`}
          onClick={() => onChange(r.key)}
        >
          {r.label}
          <span className="filter-count">{counts?.[r.key] ?? 0}</span>
        </button>
      ))}

      <div className="view-toggle" role="group" aria-label="view">
        <button
          type="button"
          className={`view-btn ${view === 'board' ? 'active' : ''}`}
          onClick={() => onView('board')}
          title="board view"
          aria-pressed={view === 'board'}
        >
          <GridIcon size={17} />
        </button>
        <button
          type="button"
          className={`view-btn ${view === 'list' ? 'active' : ''}`}
          onClick={() => onView('list')}
          title="list view"
          aria-pressed={view === 'list'}
        >
          <RowsIcon size={17} />
        </button>
      </div>
    </div>
  )
}
