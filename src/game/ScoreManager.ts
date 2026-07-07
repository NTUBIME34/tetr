import {
  INITIAL_LEVEL,
  INITIAL_SCORE,
  LINES_PER_LEVEL,
  LINE_SCORES,
  dropIntervalForLevel,
} from "../constants/config";

/** 負責分數、等級與消除行數 */
export class ScoreManager {
  score = INITIAL_SCORE;
  level = INITIAL_LEVEL;
  lines = 0;

  /** 依一次消除的行數加分：100/300/500/800 × level */
  addScore(clearedLines: number): void {
    if (clearedLines <= 0) return;
    const base = LINE_SCORES[clearedLines] ?? 0;
    this.score += base * this.level;
    this.lines += clearedLines;
    this.updateLevel();
  }

  /** 軟降 / 硬降 的額外加分 */
  addDropScore(points: number): void {
    this.score += points;
  }

  /** 每消除 10 行，level + 1 */
  updateLevel(): void {
    this.level = INITIAL_LEVEL + Math.floor(this.lines / LINES_PER_LEVEL);
  }

  get dropInterval(): number {
    return dropIntervalForLevel(this.level);
  }

  reset(): void {
    this.score = INITIAL_SCORE;
    this.level = INITIAL_LEVEL;
    this.lines = 0;
  }
}
