/**
 * Colour codes used by the puzzle artwork. Any non-'.' character is a filled cell;
 * the character only decides the colour shown once the puzzle is solved.
 */
export const PALETTE: Record<string, string> = {
  '#': '#6366f1',
  K: '#1e293b', // black
  A: '#94a3b8', // gray
  a: '#64748b', // dark gray
  W: '#ffffff', // white
  R: '#ef4444', // red
  r: '#b91c1c', // dark red
  O: '#f97316', // orange
  Y: '#facc15', // yellow
  G: '#22c55e', // green
  g: '#15803d', // dark green
  B: '#3b82f6', // blue
  b: '#7dd3fc', // light blue
  V: '#1e3a8a', // navy
  P: '#a855f7', // purple
  p: '#f472b6', // pink
  N: '#92400e', // brown
  T: '#d6a36a', // tan
  S: '#f5c9a0', // skin
  C: '#22d3ee', // cyan
};

/** Background used behind the revealed, coloured artwork. */
export const REVEAL_PAPER = '#dbe3ee';
