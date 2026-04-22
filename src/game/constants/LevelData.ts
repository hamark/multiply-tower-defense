import { ILevelConfig } from '../types/GameTypes';

export const WORLD1_FOREST: ILevelConfig = {
  id: 'world1-forest',
  name: 'La Forêt',
  description: 'Monde 1 — Tables ×2, ×3, ×5',
  tables: [2, 3, 5],
  initialCoins: 100,
  baseHealth: 20,
  waves: [
    {
      waveNumber: 1,
      difficulty: 1,
      enemies: [
        { enemyType: 'slow-walker', numberMin: 2, numberMax: 10, count: 5, spawnInterval: 2000 },
      ],
    },
    {
      waveNumber: 2,
      difficulty: 2,
      enemies: [
        { enemyType: 'slow-walker', numberMin: 2, numberMax: 15, count: 4, spawnInterval: 2000 },
        { enemyType: 'fast-runner', numberMin: 3, numberMax: 15, count: 3, spawnInterval: 1500 },
      ],
    },
    {
      waveNumber: 3,
      difficulty: 3,
      enemies: [
        { enemyType: 'slow-walker', numberMin: 4, numberMax: 20, count: 5, spawnInterval: 1500 },
        { enemyType: 'fast-runner', numberMin: 5, numberMax: 25, count: 3, spawnInterval: 1500 },
      ],
    },
    {
      waveNumber: 4,
      difficulty: 4,
      enemies: [
        { enemyType: 'slow-walker', numberMin: 6, numberMax: 30, count: 4, spawnInterval: 1500 },
        { enemyType: 'fast-runner', numberMin: 4, numberMax: 25, count: 3, spawnInterval: 1200 },
        { enemyType: 'armored', numberMin: 10, numberMax: 30, count: 2, spawnInterval: 3000 },
      ],
    },
    {
      waveNumber: 5,
      difficulty: 5,
      enemies: [
        { enemyType: 'slow-walker', numberMin: 6, numberMax: 30, count: 3, spawnInterval: 1500 },
        { enemyType: 'fast-runner', numberMin: 4, numberMax: 20, count: 3, spawnInterval: 1200 },
        { enemyType: 'armored', numberMin: 12, numberMax: 30, count: 2, spawnInterval: 2500 },
        { enemyType: 'boss', numberMin: 30, numberMax: 30, count: 1, spawnInterval: 5000 },
      ],
    },
  ],
};

export const LEVELS: Record<string, ILevelConfig> = {
  [WORLD1_FOREST.id]: WORLD1_FOREST,
};
