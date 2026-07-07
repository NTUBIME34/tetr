import type { PieceType } from "../types/gameTypes";
import { PIECE_TYPES } from "../constants/pieces";

/**
 * 7-bag system：每輪把七種方塊打亂依序取出，
 * 取完後重新洗牌，避免長時間拿不到某種方塊。
 */
export class RandomBag {
  private bag: PieceType[] = [];

  next(): PieceType {
    if (this.bag.length === 0) {
      this.refill();
    }
    return this.bag.pop()!;
  }

  reset(): void {
    this.bag = [];
  }

  private refill(): void {
    this.bag = [...PIECE_TYPES];
    // Fisher–Yates shuffle
    for (let i = this.bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
    }
  }
}
