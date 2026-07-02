// ---- Brand palette (the "colour-card" set) ----------------------------------
// Module-local: consumers go through colorFill()/colorEdge()/nextColor().
const PALETTE = {
  airplane: '#80B0E8', // Airplane View — periwinkle blue
  peony: '#FFC0C0', // Peony Bundle — blush
  tropical: '#008471', // Tropical Rain — deep teal
  lavender: '#D1CAEA', // Autumn Lavender
  limeade: '#D6D35F', // Limeade — chartreuse
  tomato: '#C45F3F', // Tomato Jam — terracotta
  sun: '#F4D242', // Pure Sun — golden yellow
  monet: '#898E46', // Monet Ponds — olive
  bubblegum: '#F29CC3', // Bubble Gum — pink
  cream: '#FBF3E1', // paper / desk background
  ink: '#22302B', // dark text on light fills
  inkLight: '#FBF3E1', // cream text on dark fills
}

// Google Keep colour names -> palette fills. The four Keep has that the palette
// doesn't (Orange, DarkBlue, Gray, White) are gentle derivatives that stay in family.
const NOTE_COLORS = {
  White: '#FFFBEF',
  Red: '#C45F3F', // tomato
  Orange: '#E68C5A', // warm peach (derived)
  Yellow: '#F4D242', // sun
  Green: '#D6D35F', // limeade
  Teal: '#008471', // tropical rain
  Blue: '#80B0E8', // airplane
  DarkBlue: '#5E86C6', // deeper periwinkle (derived)
  Purple: '#D1CAEA', // lavender
  Pink: '#F29CC3', // bubble gum
  Brown: '#898E46', // monet olive
  Gray: '#D8D4C6', // warm gray (derived)
}

function hexToRgb(hex) {
  const h = hex.replace('#', '')
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  }
}

// Pick cream or dark ink for legible text on a given fill (luminance-based).
function readableInk(hex) {
  const { r, g, b } = hexToRgb(hex)
  const L = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return L < 0.56 ? PALETTE.inkLight : PALETTE.ink
}

export function colorFill(name) {
  return NOTE_COLORS[name] || NOTE_COLORS.White
}

// Back-compat name used across components as the note "accent": now the readable ink,
// so tape / checkboxes / labels always contrast with the fill.
export function colorEdge(name) {
  return readableInk(colorFill(name))
}

// Order the swatches appear in the little palette popover.
export const COLOR_ORDER = [
  'White',
  'Yellow',
  'Orange',
  'Red',
  'Pink',
  'Purple',
  'DarkBlue',
  'Blue',
  'Teal',
  'Green',
  'Brown',
  'Gray',
]

// Colors handed out to freshly created notes, cycled for variety.
const NEW_NOTE_CYCLE = ['Yellow', 'Pink', 'Blue', 'Green', 'Purple', 'Orange', 'Teal']
export function nextColor(seed) {
  return NEW_NOTE_CYCLE[seed % NEW_NOTE_CYCLE.length]
}
