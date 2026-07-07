import type { Board, Piece, PieceType } from "../types/gameTypes";
import { PIECE_SHAPES, PIECE_COLORS } from "../constants/pieces";
import { BOARD_WIDTH } from "../constants/config";
import { RandomBag } from "../utils/randomBag";
import { rotateMatrix } from "../utils/rotateMatrix";
import type { CollisionManager } from "./CollisionManager";

/** 負責目前方塊與下一個方塊的生成、移動、旋轉 */
export class PieceManager {
  currentPiece: Piece | null = null;
  nextPiece: Piece | null = null;

  private bag = new RandomBag();
  private collisionManager: CollisionManager;

  constructor(collisionManager: CollisionManager) {
    this.collisionManager = collisionManager;
  }

  /** 用 7-bag 產生新方塊（置於棋盤頂部中央） */
  generatePiece(): Piece {
    const type: PieceType = this.bag.next();
    const shape = PIECE_SHAPES[type].map((row) => [...row]);
    return {
      type,
      shape,
      x: Math.floor((BOARD_WIDTH - shape[0].length) / 2),
      y: 0,
      color: PIECE_COLORS[type],
      rotationIndex: 0,
    };
  }

  /**
   * 讓 nextPiece 成為 currentPiece 並補新的 nextPiece。
   * @returns 生成後的 currentPiece
   */
  spawnPiece(): Piece {
    this.currentPiece = this.nextPiece ?? this.generatePiece();
    this.nextPiece = this.generatePiece();
    return this.currentPiece;
  }

  moveLeft(board: Board): boolean {
    return this.tryMove(board, -1, 0);
  }

  moveRight(board: Board): boolean {
    return this.tryMove(board, 1, 0);
  }

  moveDown(board: Board): boolean {
    return this.tryMove(board, 0, 1);
  }

  /** 旋轉；撞牆時嘗試簡易 wall kick（x±1、x±2） */
  rotate(board: Board): boolean {
    if (!this.currentPiece) return false;
    const rotatedShape = rotateMatrix(this.currentPiece.shape);
    const kicks = [0, -1, 1, -2, 2];

    for (const offset of kicks) {
      const candidate: Piece = {
        ...this.currentPiece,
        shape: rotatedShape,
        x: this.currentPiece.x + offset,
        rotationIndex: (this.currentPiece.rotationIndex + 1) % 4,
      };
      if (this.collisionManager.isValidPosition(candidate, board)) {
        this.currentPiece = candidate;
        return true;
      }
    }
    return false;
  }

  /**
   * 硬降：直接下降到最低合法位置。
   * @returns 下降的格數
   */
  hardDrop(board: Board): number {
    let distance = 0;
    while (this.moveDown(board)) {
      distance++;
    }
    return distance;
  }

  /** 計算 ghost piece（目前方塊直落到底的位置） */
  getGhostPiece(board: Board): Piece | null {
    if (!this.currentPiece) return null;
    const ghost: Piece = {
      ...this.currentPiece,
      shape: this.currentPiece.shape.map((row) => [...row]),
    };
    while (
      this.collisionManager.isValidPosition({ ...ghost, y: ghost.y + 1 }, board)
    ) {
      ghost.y++;
    }
    return ghost;
  }

  reset(): void {
    this.bag.reset();
    this.currentPiece = null;
    this.nextPiece = null;
  }

  private tryMove(board: Board, dx: number, dy: number): boolean {
    if (!this.currentPiece) return false;
    const moved: Piece = {
      ...this.currentPiece,
      x: this.currentPiece.x + dx,
      y: this.currentPiece.y + dy,
    };
    if (this.collisionManager.isValidPosition(moved, board)) {
      this.currentPiece = moved;
      return true;
    }
    return false;
  }
}
