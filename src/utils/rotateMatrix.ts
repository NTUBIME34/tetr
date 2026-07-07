/** 順時針旋轉 90 度 */
export function rotateMatrix(matrix: number[][]): number[][] {
  const size = matrix.length;
  const rotated: number[][] = [];
  for (let x = 0; x < size; x++) {
    const row: number[] = [];
    for (let y = size - 1; y >= 0; y--) {
      row.push(matrix[y][x]);
    }
    rotated.push(row);
  }
  return rotated;
}
