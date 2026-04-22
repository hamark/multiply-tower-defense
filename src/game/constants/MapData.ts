import { TileType } from '../types/GameTypes';
import { TILE_SIZE } from './GameConstants';

const B = TileType.BUILDABLE;
const P = TileType.PATH;
const S = TileType.SPAWN;
const E = TileType.BASE;

/**
 * World 1 map — S-shaped path (16 cols × 12 rows)
 *
 * Spawn at top-left (0,2), base at bottom-right (15,8).
 * Path goes: right → down → left → down → right.
 */
export const WORLD1_GRID: TileType[][] = [
  //  0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
  [B, B, B, B, B, B, B, B, B, B, B, B, B, B, B, B], // row 0
  [B, B, B, B, B, B, B, B, B, B, B, B, B, B, B, B], // row 1
  [S, P, P, P, P, P, P, P, P, P, P, P, P, P, B, B], // row 2
  [B, B, B, B, B, B, B, B, B, B, B, B, B, P, B, B], // row 3
  [B, B, B, B, B, B, B, B, B, B, B, B, B, P, B, B], // row 4
  [B, B, P, P, P, P, P, P, P, P, P, P, P, P, B, B], // row 5
  [B, B, P, B, B, B, B, B, B, B, B, B, B, B, B, B], // row 6
  [B, B, P, B, B, B, B, B, B, B, B, B, B, B, B, B], // row 7
  [B, B, P, P, P, P, P, P, P, P, P, P, P, P, P, E], // row 8
  [B, B, B, B, B, B, B, B, B, B, B, B, B, B, B, B], // row 9
  [B, B, B, B, B, B, B, B, B, B, B, B, B, B, B, B], // row 10
  [B, B, B, B, B, B, B, B, B, B, B, B, B, B, B, B], // row 11
];

/** Tile-coordinate to pixel-center helper */
function tileToPixel(col: number, row: number): { x: number; y: number } {
  return { x: col * TILE_SIZE + TILE_SIZE / 2, y: row * TILE_SIZE + TILE_SIZE / 2 };
}

/**
 * Waypoints for enemy movement in pixel coordinates.
 * Enemies walk from waypoint[0] to the last waypoint in order.
 */
export const WORLD1_WAYPOINTS: { x: number; y: number }[] = [
  tileToPixel(0, 2),   // spawn
  tileToPixel(13, 2),  // turn down
  tileToPixel(13, 5),  // turn left
  tileToPixel(2, 5),   // turn down
  tileToPixel(2, 8),   // turn right
  tileToPixel(15, 8),  // base
];

export const WORLD1_SPAWN = tileToPixel(0, 2);
export const WORLD1_BASE = tileToPixel(15, 8);
