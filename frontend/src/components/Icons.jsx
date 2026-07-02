// Tiny hand-drawn UI icons. Slightly wobbly stroke work to match the cozy vibe.
// All use currentColor so they inherit the button's color.

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

function Svg({ size = 20, children, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} {...rest}>
      {children}
    </svg>
  )
}

export const PinIcon = (p) => (
  <Svg {...p}>
    <path d="M9.5 3.5h5l-1 5 3 3.5H7.5l3-3.5-1-5Z" />
    <path d="M12 15v5.5" />
  </Svg>
)

export const PaletteIcon = (p) => (
  <Svg {...p}>
    <path d="M12 3.5c-4.7 0-8.5 3.4-8.5 7.7 0 3.2 2.5 4.9 5 4.9 1.4 0 1.9.9 1.4 2-.4.9.2 2.4 2.1 2.4 4.7 0 8.5-3.8 8.5-8.5S16.7 3.5 12 3.5Z" />
    <circle cx="7.5" cy="10" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="11" cy="7.5" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="15" cy="8" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="16.5" cy="11.5" r="0.9" fill="currentColor" stroke="none" />
  </Svg>
)

export const ArchiveIcon = (p) => (
  <Svg {...p}>
    <path d="M4 7.5h16M5.5 7.5 6 19a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l.5-11.5" />
    <path d="M4 4.5h16v3H4z" />
    <path d="M10 11h4" />
  </Svg>
)

export const TrashIcon = (p) => (
  <Svg {...p}>
    <path d="M5 6.5h14M9.5 6.5V4.5h5v2M7 6.5 7.7 20a1 1 0 0 0 1 .9h6.6a1 1 0 0 0 1-.9L17 6.5" />
    <path d="M10 10v6M14 10v6" />
  </Svg>
)

export const RefreshIcon = (p) => (
  <Svg {...p}>
    <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
    <path d="M18 3.5v3.7h-3.7" />
  </Svg>
)

export const NoteGlyph = (p) => (
  <Svg {...p}>
    <path d="M6 3.5h9l3 3v14H6z" />
    <path d="M14.5 3.5V7h3.4" />
    <path d="M8.5 12h7M8.5 15.5h5" />
  </Svg>
)

export const ListGlyph = (p) => (
  <Svg {...p}>
    <path d="M4.5 7h2l1 1.5M4.5 16.5h2l1 1.5" />
    <path d="M10.5 7.5h9M10.5 16.5h9" />
  </Svg>
)

export const CloseIcon = (p) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
)

export const CopyIcon = (p) => (
  <Svg {...p}>
    <rect x="8.5" y="8.5" width="11" height="12" rx="2" />
    <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2" />
  </Svg>
)

export const MoonIcon = (p) => (
  <Svg {...p}>
    <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" />
    <path d="M17 4.5l.5 1.8 1.8.5-1.8.5-.5 1.8-.5-1.8-1.8-.5 1.8-.5.5-1.8Z" />
  </Svg>
)

export const SunIcon = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="4.5" />
    <path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M18 6l-1.4 1.4M7.4 16.6 6 18" />
  </Svg>
)

export const GridIcon = (p) => (
  <Svg {...p}>
    <rect x="4" y="4" width="7" height="7" rx="1.5" />
    <rect x="13" y="4" width="7" height="7" rx="1.5" />
    <rect x="4" y="13" width="7" height="7" rx="1.5" />
    <rect x="13" y="13" width="7" height="7" rx="1.5" />
  </Svg>
)

export const RowsIcon = (p) => (
  <Svg {...p}>
    <path d="M4 6.5h16M4 12h16M4 17.5h16" />
  </Svg>
)
