import type { Board, Piece } from "../types/gameTypes";
import { BOARD_WIDTH, BOARD_HEIGHT } from "../constants/config";
import { PIECE_IDS } from "../constants/pieces";

/** 負責棋盤資料：建立、寫入方塊、消行 */
export class BoardManager {
  board: Board;

  constructor() {
    this.board = this.createEmptyBoard();
  }

  createEmptyBoard(): Board {
    return Array.from({ length: BOARD_HEIGHT }, () =>
      new Array<number>(BOARD_WIDTH).fill(0),
    );
  }

  reset(): void {
    this.board = this.createEmptyBoard();
  }

  /** 將已落地的方塊寫入棋盤 */
  lockPiece(piece: Piece): void {
    const id = PIECE_IDS[piece.type];
    for (let row = 0; row < piece.shape.length; row++) {
      for (let col = 0; col < piece.shape[row].length; col++) {
        if (piece.shape[row][col] === 0) continue;
        const boardY = piece.y + row;
        const boardX = piece.x + col;
        if (
          boardY >= 0 &&
          boardY < BOARD_HEIGHT &&
          boardX >= 0 &&
          boardX < BOARD_WIDTH
        ) {
          this.board[boardY][boardX] = id;
        }
      }
    }
  }

  isRowFull(row: number): boolean {
    return this.board[row].every((cell) => cell !== 0);
  }

  removeRow(rowIndex: number): void {
    this.board.splice(rowIndex, 1);
  }

  addEmptyRowOnTop(): void {
    this.board.unshift(new Array<number>(BOARD_WIDTH).fill(0));
  }
}
