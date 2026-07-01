// Hand-drawn doodles scattered around the desk. Purely decorative: the wrapper is
// pointer-events:none so they never get in the way. Each drifts gently (see notes.css).

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

function Sun() {
  return (
    <svg viewBox="0 0 60 60" {...stroke}>
      <circle cx="30" cy="30" r="11" />
      <path d="M30 6v7M30 47v7M6 30h7M47 30h7M13 13l5 5M42 42l5 5M47 13l-5 5M18 42l-5 5" />
    </svg>
  )
}

function Cloud() {
  return (
    <svg viewBox="0 0 80 50" {...stroke}>
      <path d="M18 38c-7 0-11-5-11-10s5-9 10-8c1-7 7-11 13-11 7 0 12 5 12 11 6-1 11 3 11 9s-5 9-11 9H18Z" />
    </svg>
  )
}

function Sparkle() {
  return (
    <svg viewBox="0 0 40 40" {...stroke}>
      <path d="M20 4c1 8 4 12 12 13-8 1-11 5-12 15-1-10-4-14-12-15 8-1 11-5 12-13Z" />
    </svg>
  )
}

function Coffee() {
  return (
    <svg viewBox="0 0 60 60" {...stroke}>
      <path d="M14 26h30v12a10 10 0 0 1-10 10H24a10 10 0 0 1-10-10V26Z" />
      <path d="M44 29h5a5 5 0 0 1 0 10h-5" />
      <path d="M22 10c-2 3 2 5 0 8M31 9c-2 3 2 5 0 8" />
    </svg>
  )
}

function Snail() {
  return (
    <svg viewBox="0 0 70 50" {...stroke}>
      <path d="M8 40h34" />
      <circle cx="30" cy="28" r="13" />
      <circle cx="30" cy="28" r="7" />
      <path d="M17 34c-4 0-8 2-9 6M43 30c3-6 8-8 13-8M56 22v-5M56 22h5" />
    </svg>
  )
}

function Squiggle() {
  return (
    <svg viewBox="0 0 120 20" {...stroke}>
      <path d="M4 12c8-10 16 8 24 0s16 8 24 0 16 8 24 0 16 8 24 0" />
    </svg>
  )
}

function PaperPlane() {
  return (
    <svg viewBox="0 0 60 60" {...stroke}>
      <path d="M52 8 8 26l17 6 4 16 8-12 15 4Z" />
      <path d="M25 32 52 8" />
    </svg>
  )
}

function Heart() {
  return (
    <svg viewBox="0 0 44 44" {...stroke}>
      <path d="M22 36S6 26 6 16c0-5 4-8 8-8 3 0 6 2 8 5 2-3 5-5 8-5 4 0 8 3 8 8 0 10-16 20-16 20Z" />
    </svg>
  )
}

function Plant() {
  return (
    <svg viewBox="0 0 50 60" {...stroke}>
      <path d="M16 54h18l-2-14H18l-2 14Z" />
      <path d="M25 40V24M25 30c-6-1-10-5-10-11 6 0 10 4 10 11ZM25 26c5-1 9-4 9-9-5 0-9 3-9 9Z" />
    </svg>
  )
}

// position (as % of viewport), size in px, drift class, gentle tint
const DOODLES = [
  { C: Sun, top: '6%', left: '4%', size: 88, drift: 'drift-a', tint: '#e8a94e' },
  { C: Cloud, top: '12%', left: '82%', size: 120, drift: 'drift-b', tint: '#a9b6c9' },
  { C: Sparkle, top: '30%', left: '92%', size: 46, drift: 'drift-c', tint: '#d9a441' },
  { C: Coffee, top: '76%', left: '3%', size: 74, drift: 'drift-b', tint: '#a9805c' },
  { C: Snail, top: '86%', left: '20%', size: 86, drift: 'drift-a', tint: '#8a9a6b' },
  { C: PaperPlane, top: '68%', left: '90%', size: 78, drift: 'drift-c', tint: '#8fa7bd' },
  { C: Heart, top: '48%', left: '2%', size: 44, drift: 'drift-c', tint: '#d98aa6' },
  { C: Plant, top: '84%', left: '80%', size: 84, drift: 'drift-a', tint: '#7fa06a' },
  { C: Sparkle, top: '4%', left: '54%', size: 34, drift: 'drift-b', tint: '#d9a441' },
]

export default function Doodles() {
  return (
    <div className="doodles" aria-hidden="true">
      {DOODLES.map((d, i) => (
        <div
          key={i}
          className={`doodle ${d.drift}`}
          style={{ top: d.top, left: d.left, width: d.size, height: d.size, color: d.tint }}
        >
          <d.C />
        </div>
      ))}
    </div>
  )
}
