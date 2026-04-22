/**
 * Core game type definitions for Tower Defense Multiplication Game
 */

export enum TileType {
  PATH = 'P',
  BUILDABLE = 'B',
  SPAWN = 'S',
  BASE = 'E',
}

export interface ITowerConfig {
  id: string;
  name: string;
  factors: number[];
  range: number;
  fireRate: number;
  damage: number;
  cost: number;
  description: string;
  color: string;
}

export interface ITower {
  id: string;
  config: ITowerConfig;
  x: number;
  y: number;
  isActive: boolean;
}

export interface IEnemyConfig {
  id: string;
  name: string;
  speed: number;
  maxHealth: number;
  description: string;
  color: string;
}

export interface IEnemy {
  id: string;
  config: IEnemyConfig;
  number: number;
  currentHealth: number;
  maxHealth: number;
  x: number;
  y: number;
  pathProgress: number;
  isAlive: boolean;
}

export interface IProjectile {
  id: string;
  x: number;
  y: number;
  targetId: string;
  damage: number;
  speed: number;
  isActive: boolean;
}

export interface IWaveConfig {
  waveNumber: number;
  enemies: Array<{
    enemyType: string;
    numberMin: number;
    numberMax: number;
    count: number;
    spawnInterval: number;
  }>;
  difficulty: number;
}

export interface ILevelConfig {
  id: string;
  name: string;
  description: string;
  tables: number[];
  waves: IWaveConfig[];
  initialCoins: number;
  baseHealth: number;
}

export interface IGameState {
  currentLevel: string;
  currentWave: number;
  coins: number;
  baseHealth: number;
  totalEnemiesSpawned: number;
  totalEnemiesKilled: number;
  totalEnemiesPassed: number;
  mistakes: number;
  startTime: number;
  isPaused: boolean;
}

export interface IWaveResult {
  waveNumber: number;
  enemiesKilled: number;
  enemiesPassed: number;
  coinsEarned: number;
  mistakes: number;
  wrongTowersPlaced: string[];
  duration: number;
}
