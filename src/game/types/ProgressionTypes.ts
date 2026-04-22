/**
 * Progression and statistics type definitions
 */

export interface IStatistics {
  tableMultiplier: number;
  attemptCount: number;
  correctCount: number;
  mistakes: number;
  masteryLevel: number;
}

export interface ILevelProgress {
  levelId: string;
  completed: boolean;
  starsEarned: number;
  bestTime: number;
  totalAttempts: number;
  mistakes: number;
}

export interface IBadge {
  id: string;
  name: string;
  description: string;
  multiplier: number;
  unlockedAt: number;
}

export interface IPlayerProgress {
  lastUpdated: number;
  levelsProgress: Map<string, ILevelProgress>;
  statistics: Map<number, IStatistics>;
  badges: Map<string, IBadge>;
  totalCoinsEarned: number;
  totalEnemiesKilled: number;
}

export interface IMistakeEntry {
  towerFactor: number;
  enemyNumber: number;
  correctFactors: number[];
  timestamp: number;
}

export interface IGameOverData {
  levelId: string;
  waveNumber: number;
  coinsEarned: number;
  enemiesKilled: number;
  enemiesPassed: number;
  totalMistakes: number;
  starsEarned: number;
  gameOverReason: 'waves-complete' | 'base-destroyed';
  duration: number;
}
