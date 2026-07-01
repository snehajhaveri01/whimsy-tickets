// Deterministic pseudo-random from a note id, so each note keeps the same gentle
// tilt / pin position across renders (no jitter on every re-render).
function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

// A stable value in [min, max] derived from an id + salt.
export function stableRange(id, salt, min, max) {
  const h = hash(id + ':' + salt)
  return min + (h % 1000) / 1000 * (max - min)
}

// Small tilt in degrees, e.g. -3.2°..3.2°.
export function tiltFor(id) {
  return stableRange(id, 'tilt', -3.2, 3.2)
}

// Where the pushpin / tape sits horizontally (as a %), so it's not always dead-center.
export function pinOffsetFor(id) {
  return stableRange(id, 'pin', 38, 62)
}

// Plain-text version of a note, for the "copy" button.
export function noteToText(note) {
  const parts = []
  if (note.title) parts.push(note.title)
  if (note.type === 'list') {
    const body = (note.items || [])
      .map((it) => `${it.checked ? '☑' : '☐'} ${it.text}`)
      .join('\n')
    if (body) parts.push(body)
  } else if (note.text) {
    parts.push(note.text)
  }
  return parts.join('\n\n')
}

// Date-range filter. Uses the note's most recent activity (edited > updated > created).
export function inDateRange(note, range) {
  if (!range || range === 'all') return true
  const ts = note.edited || note.updated || note.created
  if (!ts) return false
  const t = new Date(ts).getTime()
  if (Number.isNaN(t)) return false
  const now = Date.now()
  if (range === 'today') {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    return t >= start.getTime()
  }
  if (range === 'week') return t >= now - 7 * 24 * 3600 * 1000
  if (range === 'month') return t >= now - 30 * 24 * 3600 * 1000
  return true
}

export function formatDate(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export function timeAgo(epochSeconds) {
  if (!epochSeconds) return null
  const secs = Math.max(0, Math.floor(Date.now() / 1000 - epochSeconds))
  if (secs < 15) return 'just now'
  if (secs < 60) return `${secs}s ago`
  const mins = Math.floor(secs / 60)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}
