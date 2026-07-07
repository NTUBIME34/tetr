import type { Board, Piece, GameState } from "../types/gameTypes";
import { BOARD_WIDTH, BOARD_HEIGHT, CELL_SIZE } from "../constants/config";
import {
  BOARD_BG_COLOR,
  GRID_LINE_COLOR,
  GHOST_ALPHA,
  CELL_COLORS,
} from "../constants/colors";

/** 負責 Canvas 畫面渲染 */
export class RenderManager {
  private ctx: CanvasRenderingContext2D;
  private nextCtx: CanvasRenderingContext2D;
  private scoreEl: HTMLElement;
  private levelEl: HTMLElement;
  private linesEl: HTMLElement;
  private overlayEl: HTMLElement;
  private overlayTitleEl: HTMLElement;
  private overlayHintEl: HTMLElement;

  constructor(
    boardCanvas: HTMLCanvasElement,
    nextCanvas: HTMLCanvasElement,
  ) {
    boardCanvas.width = BOARD_WIDTH * CELL_SIZE;
    boardCanvas.height = BOARD_HEIGHT * CELL_SIZE;
    this.ctx = boardCanvas.getContext("2d")!;
    this.nextCtx = nextCanvas.getContext("2d")!;

    this.scoreEl = document.getElementById("score")!;
    this.levelEl = document.getElementById("level")!;
    this.linesEl = document.getElementById("lines")!;
    this.overlayEl = document.getElementById("overlay")!;
    this.overlayTitleEl = document.getElementById("overlay-title")!;
    this.overlayHintEl = document.getElementById("overlay-hint")!;
  }

  render(
    board: Board,
    currentPiece: Piece | null,
    ghostPiece: Piece | null,
    nextPiece: Piece | null,
    score: number,
    level: number,
    lines: number,
    state: GameState,
  ): void {
    this.clearCanvas();
    this.renderBoard(board);
    if (ghostPiece) this.renderPiece(ghostPiece, GHOST_ALPHA);
    if (currentPiece) this.renderPiece(currentPiece);
    this.renderNextPiece(nextPiece);
    this.renderScore(score, level, lines);
    this.renderOverlay(state);
  }

  clearCanvas(): void {
    this.ctx.fillStyle = BOARD_BG_COLOR;
    this.ctx.fillRect(
      0,
      0,
      BOARD_WIDTH * CELL_SIZE,
      BOARD_HEIGHT * CELL_SIZE,
    );
  }

  renderBoard(board: Board): void {
    // 格線
    this.ctx.strokeStyle = GRID_LINE_COLOR;
    this.ctx.lineWidth = 1;
    for (let x = 0; x <= BOARD_WIDTH; x++) {
      this.ctx.beginPath();
      this.ctx.moveTo(x * CELL_SIZE, 0);
      this.ctx.lineTo(x * CELL_SIZE, BOARD_HEIGHT * CELL_SIZE);
      this.ctx.stroke();
    }
    for (let y = 0; y <= BOARD_HEIGHT; y++) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y * CELL_SIZE);
      this.ctx.lineTo(BOARD_WIDTH * CELL_SIZE, y * CELL_SIZE);
      this.ctx.stroke();
    }

    // 已固定的方塊
    for (let y = 0; y < BOARD_HEIGHT; y++) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        const cell = board[y][x];
        if (cell !== 0) {
          this.drawCell(this.ctx, x, y, this.cellColor(cell));
        }
      }
    }
  }

  renderPiece(piece: Piece, alpha = 1): void {
    this.ctx.save();
    this.ctx.globalAlpha = alpha;
    for (let row = 0; row < piece.shape.length; row++) {
      for (let col = 0; col < piece.shape[row].length; col++) {
        if (piece.shape[row][col] === 0) continue;
        const y = piece.y + row;
        if (y < 0) continue;
        this.drawCell(this.ctx, piece.x + col, y, piece.color);
      }
    }
    this.ctx.restore();
  }

  renderNextPiece(piece: Piece | null): void {
    const canvas = this.nextCtx.canvas;
    this.nextCtx.fillStyle = BOARD_BG_COLOR;
    this.nextCtx.fillRect(0, 0, canvas.width, canvas.height);
    if (!piece) return;

    // 找出實際佔用的範圍，置中繪製
    const cells: Array<[number, number]> = [];
    for (let row = 0; row < piece.shape.length; row++) {
      for (let col = 0; col < piece.shape[row].length; col++) {
        if (piece.shape[row][col] !== 0) cells.push([col, row]);
      }
    }
    const minX = Math.min(...cells.map(([x]) => x));
    const maxX = Math.max(...cells.map(([x]) => x));
    const minY = Math.min(...cells.map(([, y]) => y));
    const maxY = Math.max(...cells.map(([, y]) => y));

    const size = 24;
    const offsetX = (canvas.width - (maxX - minX + 1) * size) / 2;
    const offsetY = (canvas.height - (maxY - minY + 1) * size) / 2;

    for (const [x, y] of cells) {
      this.nextCtx.fillStyle = piece.color;
      this.nextCtx.fillRect(
        offsetX + (x - minX) * size + 1,
        offsetY + (y - minY) * size + 1,
        size - 2,
        size - 2,
      );
    }
  }

  renderScore(score: number, level: number, lines: number): void {
    this.scoreEl.textContent = String(score);
    this.levelEl.textContent = String(level);
    this.linesEl.textContent = String(lines);
  }

  private renderOverlay(state: GameState): void {
    if (state === "PLAYING") {
      this.overlayEl.classList.add("hidden");
      return;
    }
    this.overlayEl.classList.remove("hidden");
    if (state === "READY") {
      this.overlayTitleEl.textContent = "TETRIS";
      this.overlayHintEl.textContent = "按 Start 或 Enter 開始";
    } else if (state === "PAUSED") {
      this.overlayTitleEl.textContent = "PAUSED";
      this.overlayHintEl.textContent = "按 P 繼續";
    } else if (state === "GAME_OVER") {
      this.overlayTitleEl.textContent = "GAME OVER";
      this.overlayHintEl.textContent = "按 R 重新開始";
    }
  }

  private drawCell(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    color: string,
  ): void {
    const px = x * CELL_SIZE;
    const py = y * CELL_SIZE;
    ctx.fillStyle = color;
    ctx.fillRect(px + 1, py + 1, CELL_SIZE - 2, CELL_SIZE - 2);
    // 簡單高光讓方塊有立體感
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(px + 1, py + 1, CELL_SIZE - 2, 4);
  }

  private cellColor(cellValue: number): string {
    return CELL_COLORS[cellValue] ?? "#888";
  }
}
