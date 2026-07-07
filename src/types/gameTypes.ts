export type PieceType = "I" | "O" | "T" | "S" | "Z" | "J" | "L";

export type Board = number[][];

export interface Piece {
  type: PieceType;
  shape: number[][];
  x: number;
  y: number;
  color: string;
  rotationIndex: number;
}

export type GameState = "READY" | "PLAYING" | "PAUSED" | "GAME_OVER";
