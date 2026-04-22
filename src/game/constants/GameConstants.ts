/**
 * Global game constants
 */

// Grid & display
export const GRID_COLS = 16;
export const GRID_ROWS = 12;
export const TILE_SIZE = 64;
export const CANVAS_WIDTH = GRID_COLS * TILE_SIZE;  // 1024
export const CANVAS_HEIGHT = GRID_ROWS * TILE_SIZE; // 768

// Economy rewards
export const REWARD_ENEMY_KILLED = 10;
export const REWARD_COMBO = 25;
export const REWARD_WAVE_COMPLETE = 50;
export const REWARD_BOSS_KILLED = 100;
export const PENALTY_WRONG_TOWER = 5;

// Game defaults
export const DEFAULT_BASE_HEALTH = 20;
export const DEFAULT_INITIAL_COINS = 100;
export const WAVE_START_DELAY = 3000;
export const WAVE_COMPLETE_DELAY = 5000;

// Projectile
export const PROJECTILE_SPEED = 300; // pixels per second
export const PROJECTILE_RADIUS = 4;

// UI depth layers
export const DEPTH_MAP = 0;
export const DEPTH_PATH = 1;
export const DEPTH_TOWER = 10;
export const DEPTH_ENEMY = 20;
export const DEPTH_PROJECTILE = 30;
export const DEPTH_EFFECTS = 40;
export const DEPTH_HUD = 100;

// Tile colors
export const COLOR_PATH = 0xC4A265;
export const COLOR_BUILDABLE = 0x6ABF69;
export const COLOR_BUILDABLE_HOVER = 0x8FD98E;
export const COLOR_BASE = 0xE74C3C;
export const COLOR_SPAWN = 0x3498DB;

// Enemy display
export const ENEMY_RADIUS = 20;
export const ENEMY_FONT_SIZE = 16;
export const HEALTH_BAR_WIDTH = 36;
export const HEALTH_BAR_HEIGHT = 4;
export const HEALTH_BAR_OFFSET_Y = -28;

// Quiz
export const PENALTY_WRONG_ANSWER = 5;
export const DEPTH_QUIZ = 90;

// Speed-based damage
export const SPEED_FAST_MS = 3000;
export const SPEED_MEDIUM_MS = 6000;
export const SPEED_SLOW_MS = 10000;
export const DAMAGE_MULT_FAST = 3;
export const DAMAGE_MULT_MEDIUM = 2;
export const DAMAGE_MULT_NORMAL = 1;
