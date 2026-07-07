export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;
export const CELL_SIZE = 30;

export const INITIAL_LEVEL = 1;
export const INITIAL_SCORE = 0;
export const LINES_PER_LEVEL = 10;

export const INITIAL_DROP_INTERVAL = 1000;
export const MIN_DROP_INTERVAL = 100;
export const DROP_INTERVAL_STEP = 100;

export const SOFT_DROP_SCORE = 1;
export const HARD_DROP_SCORE = 2;

export const LINE_SCORES: Record<number, number> = {
  1: 100,
  2: 300,
  3: 500,
  4: 800,
};

export function dropIntervalForLevel(level: number): number {
  return Math.max(
    MIN_DROP_INTERVAL,
    INITIAL_DROP_INTERVAL - (level - 1) * DROP_INTERVAL_STEP,
  );
}
