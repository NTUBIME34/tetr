import { BoardManager } from "./BoardManager";
import { PieceManager } from "./PieceManager";
import { CollisionManager } from "./CollisionManager";
import { LineClearManager } from "./LineClearManager";
import { ScoreManager } from "./ScoreManager";
import { StateManager } from "./StateManager";
import { RenderManager } from "../render/RenderManager";
import { SOFT_DROP_SCORE, HARD_DROP_SCORE } from "../constants/config";

/** 遊戲主控中心：控制流程、遊戲 loop、串接各模組 */
export class GameController {
  private boardManager = new BoardManager();
  private collisionManager = new CollisionManager();
  private pieceManager = new PieceManager(this.collisionManager);
  private lineClearManager = new LineClearManager();
  private scoreManager = new ScoreManager();
  private stateManager = new StateManager();
  private renderManager: RenderManager;

  private dropTimer = 0;
  private lastTime = 0;
  private rafId = 0;

  constructor(boardCanvas: HTMLCanvasElement, nextCanvas: HTMLCanvasElement) {
    this.renderManager = new RenderManager(boardCanvas, nextCanvas);
  }

  /** 初始化並顯示 READY 畫面 */
  init(): void {
    this.render();
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  startGame(): void {
    if (this.stateManager.is("PLAYING")) return;
    if (this.stateManager.is("PAUSED")) {
      this.resumeGame();
      return;
    }
    if (this.stateManager.is("GAME_OVER")) {
      this.resetGameData();
    }
    if (!this.pieceManager.currentPiece) {
      this.pieceManager.spawnPiece();
    }
    this.stateManager.start();
    this.dropTimer = 0;
    this.render();
  }

  pauseGame(): void {
    this.stateManager.pause();
    this.render();
  }

  resumeGame(): void {
    this.stateManager.resume();
    this.dropTimer = 0;
    this.render();
  }

  togglePause(): void {
    if (this.stateManager.is("PLAYING")) this.pauseGame();
    else if (this.stateManager.is("PAUSED")) this.resumeGame();
  }

  restartGame(): void {
    this.resetGameData();
    this.pieceManager.spawnPiece();
    this.stateManager.state = "PLAYING";
    this.dropTimer = 0;
    this.render();
  }

  // ---- 玩家操作 ----

  moveLeft(): void {
    if (!this.stateManager.is("PLAYING")) return;
    if (this.pieceManager.moveLeft(this.boardManager.board)) this.render();
  }

  moveRight(): void {
    if (!this.stateManager.is("PLAYING")) return;
    if (this.pieceManager.moveRight(this.boardManager.board)) this.render();
  }

  rotate(): void {
    if (!this.stateManager.is("PLAYING")) return;
    if (this.pieceManager.rotate(this.boardManager.board)) this.render();
  }

  /** 軟降：往下一格，每格 +1 分 */
  softDrop(): void {
    if (!this.stateManager.is("PLAYING")) return;
    if (this.pieceManager.moveDown(this.boardManager.board)) {
      this.scoreManager.addDropScore(SOFT_DROP_SCORE);
      this.dropTimer = 0;
      this.render();
    } else {
      this.lockAndAdvance();
    }
  }

  /** 硬降：直接落到最低合法位置並固定 */
  hardDrop(): void {
    if (!this.stateManager.is("PLAYING")) return;
    const distance = this.pieceManager.hardDrop(this.boardManager.board);
    this.scoreManager.addDropScore(distance * HARD_DROP_SCORE);
    this.lockAndAdvance();
  }

  // ---- 遊戲 Loop ----

  private loop = (time: number): void => {
    const delta = time - this.lastTime;
    this.lastTime = time;

    if (this.stateManager.is("PLAYING")) {
      this.dropTimer += delta;
      if (this.dropTimer >= this.scoreManager.dropInterval) {
        this.dropTimer = 0;
        this.update();
      }
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  /** 每個 tick：嘗試下落一格，失敗則固定並進入消行流程 */
  private update(): void {
    if (this.pieceManager.moveDown(this.boardManager.board)) {
      this.render();
    } else {
      this.lockAndAdvance();
    }
  }

  /** 固定方塊 → 消行 → 計分 → 生成新方塊 → Game Over 判斷 */
  private lockAndAdvance(): void {
    const piece = this.pieceManager.currentPiece;
    if (piece) {
      this.boardManager.lockPiece(piece);
    }

    const clearedLines = this.lineClearManager.clearCompletedLines(
      this.boardManager,
    );
    if (clearedLines > 0) {
      this.scoreManager.addScore(clearedLines);
    }

    const newPiece = this.pieceManager.spawnPiece();
    if (
      !this.collisionManager.isValidPosition(newPiece, this.boardManager.board)
    ) {
      this.gameOver();
      return;
    }

    this.dropTimer = 0;
    this.render();
  }

  private gameOver(): void {
    this.stateManager.gameOver();
    this.render();
  }

  private resetGameData(): void {
    this.boardManager.reset();
    this.scoreManager.reset();
    this.pieceManager.reset();
    this.stateManager.reset();
  }

  private render(): void {
    this.renderManager.render(
      this.boardManager.board,
      this.pieceManager.currentPiece,
      this.pieceManager.getGhostPiece(this.boardManager.board),
      this.pieceManager.nextPiece,
      this.scoreManager.score,
      this.scoreManager.level,
      this.scoreManager.lines,
      this.stateManager.state,
    );
  }

  destroy(): void {
    cancelAnimationFrame(this.rafId);
  }
}
