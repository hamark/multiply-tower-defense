/**
 * Math utilities for the multiplication tower defense
 */

/** Check if `number` is a multiple of `factor` */
export function isMultipleOf(number: number, factor: number): boolean {
  return factor !== 0 && number % factor === 0;
}

/** Get all integer factors of a number (excluding 1 and itself unless they are small) */
export function getFactors(n: number): number[] {
  const factors: number[] = [];
  for (let i = 2; i <= n; i++) {
    if (n % i === 0) {
      factors.push(i);
    }
  }
  return factors;
}

/** Check if a tower with the given factors can attack an enemy carrying `enemyNumber` */
export function canTowerAttack(towerFactors: number[], enemyNumber: number): boolean {
  return towerFactors.some(factor => isMultipleOf(enemyNumber, factor));
}

/**
 * Generate a random number that is a multiple of at least one table,
 * within the [min, max] range.
 */
export function generateMultiple(tables: number[], min: number, max: number): number {
  const validNumbers = new Set<number>();
  for (const table of tables) {
    for (let n = Math.ceil(min / table) * table; n <= max; n += table) {
      if (n >= min) {
        validNumbers.add(n);
      }
    }
  }
  const arr = Array.from(validNumbers);
  if (arr.length === 0) {
    const fallback = tables[0] * Math.ceil(min / tables[0]);
    return Math.min(fallback, max);
  }
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Calculate the distance between two points.
 */
export function distance(x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Calculate total path length from an array of waypoints.
 */
export function totalPathLength(waypoints: { x: number; y: number }[]): number {
  let length = 0;
  for (let i = 1; i < waypoints.length; i++) {
    length += distance(waypoints[i - 1].x, waypoints[i - 1].y, waypoints[i].x, waypoints[i].y);
  }
  return length;
}

/**
 * Get position on path given a progress value (0 = start, 1 = end).
 */
export function getPositionOnPath(
  waypoints: { x: number; y: number }[],
  progress: number,
): { x: number; y: number } {
  const total = totalPathLength(waypoints);
  let targetDist = progress * total;

  for (let i = 1; i < waypoints.length; i++) {
    const segLen = distance(
      waypoints[i - 1].x, waypoints[i - 1].y,
      waypoints[i].x, waypoints[i].y,
    );
    if (targetDist <= segLen) {
      const t = segLen > 0 ? targetDist / segLen : 0;
      return {
        x: waypoints[i - 1].x + (waypoints[i].x - waypoints[i - 1].x) * t,
        y: waypoints[i - 1].y + (waypoints[i].y - waypoints[i - 1].y) * t,
      };
    }
    targetDist -= segLen;
  }

  // Past the end — return last waypoint
  return { ...waypoints[waypoints.length - 1] };
}

/**
 * Generated question with operands and answer.
 */
export interface IGeneratedQuestion {
  operandA: number;
  operandB: number;
  answer: number;
}

/**
 * Generate a random multiplication question from the given tables,
 * ensuring the answer (product) falls within [min, max].
 */
export function generateQuestion(tables: number[], min: number, max: number): IGeneratedQuestion {
  const operandA = tables[Math.floor(Math.random() * tables.length)];
  const minB = Math.max(2, Math.ceil(min / operandA));
  const maxB = Math.floor(max / operandA);

  if (minB > maxB) {
    const b = Math.max(2, minB);
    return { operandA, operandB: b, answer: operandA * b };
  }

  const operandB = Math.floor(Math.random() * (maxB - minB + 1)) + minB;
  return { operandA, operandB, answer: operandA * operandB };
}
