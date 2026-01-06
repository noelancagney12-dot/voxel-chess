
export type Color = 'w' | 'b';
export type PieceSymbol = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

export interface PieceInfo {
  type: PieceSymbol;
  color: Color;
}

export interface SquareInfo {
  file: number;
  rank: number;
}

export interface GameState {
  fen: string;
  isCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
  turn: Color;
  history: string[];
}

export interface Move {
  from: string;
  to: string;
  promotion?: string;
}
