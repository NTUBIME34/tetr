import type { PieceType } from "../types/gameTypes";

export const PIECE_COLORS: Record<PieceType, string> = {
  I: "#00e5ff",
  O: "#ffd500",
  T: "#b849f7",
  S: "#3ddc57",
  Z: "#ff4d4d",
  J: "#3d7bff",
  L: "#ff9f1a",
};

/** board 中的數字 (1~7) 對應顏色，0 為空格 */
export const CELL_COLORS: Record<number, string> = {
  1: PIECE_COLORS.I,
  2: PIECE_COLORS.O,
  3: PIECE_COLORS.T,
  4: PIECE_COLORS.S,
  5: PIECE_COLORS.Z,
  6: PIECE_COLORS.J,
  7: PIECE_COLORS.L,
};

export const BOARD_BG_COLOR = "#0d1117";
export const GRID_LINE_COLOR = "#21262d";
export const GHOST_ALPHA = 0.25;
