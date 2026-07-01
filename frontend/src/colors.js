// Google Keep color names -> soft, cozy pastels for the sticky notes.
export const NOTE_COLORS = {
  White: '#fffdf7',
  Red: '#ffd9d9',
  Orange: '#ffe6c7',
  Yellow: '#fff3c4',
  Green: '#d8f0d0',
  Teal: '#cdeeea',
  Blue: '#d6e8ff',
  DarkBlue: '#cfd8ff',
  Purple: '#e8dbff',
  Pink: '#ffdaf0',
  Brown: '#ecdcc9',
  Gray: '#e6e6e6',
}

// A touch deeper than the note fill — used for tape, chips, checkbox accents.
export const NOTE_EDGE = {
  White: '#eadcbe',
  Red: '#f0aeae',
  Orange: '#f2c88c',
  Yellow: '#f2e096',
  Green: '#b6dfaa',
  Teal: '#a6ddd6',
  Blue: '#a9cdf5',
  DarkBlue: '#a8b6f0',
  Purple: '#ccb0f0',
  Pink: '#f2aedd',
  Brown: '#d8bf9c',
  Gray: '#cccccc',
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

export function colorFill(name) {
  return NOTE_COLORS[name] || NOTE_COLORS.White
}
export function colorEdge(name) {
  return NOTE_EDGE[name] || NOTE_EDGE.White
}
