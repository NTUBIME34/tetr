import type { GameController } from "../game/GameController";

/**
 * 負責玩家鍵盤操作：
 * ← 左移、→ 右移、↓ 軟降、↑ 旋轉、Space 硬降、P 暫停、R 重新開始
 */
export class InputManager {
  private game: GameController;

  constructor(game: GameController) {
    this.game = game;
  }

  bindKeyboardEvents(): void {
    document.addEventListener("keydown", this.handleInput);
  }

  unbindKeyboardEvents(): void {
    document.removeEventListener("keydown", this.handleInput);
  }

  private handleInput = (event: KeyboardEvent): void => {
    switch (event.code) {
      case "ArrowLeft":
        event.preventDefault();
        this.game.moveLeft();
        break;
      case "ArrowRight":
        event.preventDefault();
        this.game.moveRight();
        break;
      case "ArrowDown":
        event.preventDefault();
        this.game.softDrop();
        break;
      case "ArrowUp":
        event.preventDefault();
        this.game.rotate();
        break;
      case "Space":
        event.preventDefault();
        this.game.hardDrop();
        break;
      case "KeyP":
        this.game.togglePause();
        break;
      case "KeyR":
        this.game.restartGame();
        break;
      case "Enter":
        this.game.startGame();
        break;
    }
  };
}
