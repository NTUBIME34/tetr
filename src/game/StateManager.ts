import type { GameState } from "../types/gameTypes";

/** 負責遊戲狀態流轉：READY → PLAYING ⇄ PAUSED → GAME_OVER */
export class StateManager {
  state: GameState = "READY";

  is(state: GameState): boolean {
    return this.state === state;
  }

  start(): void {
    if (this.state === "READY" || this.state === "GAME_OVER") {
      this.state = "PLAYING";
    }
  }

  pause(): void {
    if (this.state === "PLAYING") {
      this.state = "PAUSED";
    }
  }

  resume(): void {
    if (this.state === "PAUSED") {
      this.state = "PLAYING";
    }
  }

  gameOver(): void {
    this.state = "GAME_OVER";
  }

  reset(): void {
    this.state = "READY";
  }
}
