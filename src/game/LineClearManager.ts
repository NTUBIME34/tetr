import type { BoardManager } from "./BoardManager";
import { BOARD_HEIGHT } from "../constants/config";

/** 負責消除滿行 */
export class LineClearManager {
  /**
   * 從最底行往上檢查，移除滿行並在頂部補空行。
   * @returns 本次消除的行數
   */
  clearCompletedLines(boardManager: BoardManager): number {
    let clearedLines = 0;
    for (let row = BOARD_HEIGHT - 1; row >= 0; row--) {
      if (boardManager.isRowFull(row)) {
        boardManager.removeRow(row);
        boardManager.addEmptyRowOnTop();
        clearedLines++;
        row++; // 補行後同一列需重新檢查
      }
    }
    return clearedLines;
  }
}
