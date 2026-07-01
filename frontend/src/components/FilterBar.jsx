const RANGES = [
  { key: 'all', label: 'all' },
  { key: 'today', label: 'today' },
  { key: 'week', label: 'this week' },
  { key: 'month', label: 'this month' },
]

export default function FilterBar({ filter, counts, onChange }) {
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
    </div>
  )
}
