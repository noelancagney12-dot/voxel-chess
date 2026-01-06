
export const BOARD_SIZE = 8;
export const SQUARE_SIZE = 1.2;
export const COLORS = {
  white: '#f8fafc',
  black: '#1e293b',
  boardLight: '#e2e8f0',
  boardDark: '#64748b',
  highlight: '#34d399',
  selected: '#fbbf24',
  lastMove: '#60a5fa',
};

export const PIECE_MAP: Record<string, string> = {
  p: 'PAWN',
  r: 'ROOK',
  n: 'KNIGHT',
  b: 'BISHOP',
  q: 'QUEEN',
  k: 'KING',
};
