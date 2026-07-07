import type { Board, Piece } from "../types/gameTypes";
import { BOARD_WIDTH, BOARD_HEIGHT } from "../constants/config";

/** 負責碰撞判斷 */
export class CollisionManager {
  /**
   * 檢查方塊在目前位置是否合法：
   * 不超出左右邊界、不超出底部、不與已固定方塊重疊。
   */
  isValidPosition(piece: Piece, board: Board): boolean {
    for (let row = 0; row < piece.shape.length; row++) {
      for (let col = 0; col < piece.shape[row].length; col++) {
        if (piece.shape[row][col] === 0) continue;

        const boardX = piece.x + col;
        const boardY = piece.y + row;

        if (boardX < 0) return false;
        if (boardX >= BOARD_WIDTH) return false;
        if (boardY >= BOARD_HEIGHT) return false;
        // 允許方塊在頂部之上（剛生成時）
        if (boardY < 0) continue;
        if (board[boardY][boardX] !== 0) return false;
      }
    }
    return true;
  }
}
