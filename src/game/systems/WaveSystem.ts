import * as Phaser from 'phaser';
import { IWaveConfig } from '../types/GameTypes';
import { ENEMY_CONFIGS } from '../constants/EnemyData';
import { generateQuestion } from '../utils/MathUtils';
import { Enemy } from '../entities/Enemy';

export interface WaveCallbacks {
  onEnemyDied?: (enemy: Enemy) => void;
  onEnemyReachedBase?: (enemy: Enemy) => void;
  onWaveComplete?: (waveNumber: number) => void;
  onAllWavesComplete?: () => void;
}

export class WaveSystem {
  private scene: Phaser.Scene;
  private waveConfigs: IWaveConfig[];
  private tables: number[];
  private waypoints: { x: number; y: number }[];
  private enemies: Enemy[] = [];
  private currentWaveIndex: number = -1;
  private totalToSpawn: number = 0;
  private totalSpawned: number = 0;
  private spawnComplete: boolean = false;
  private waveActive: boolean = false;
  private callbacks: WaveCallbacks;

  constructor(
    scene: Phaser.Scene,
    waveConfigs: IWaveConfig[],
    tables: number[],
    waypoints: { x: number; y: number }[],
    callbacks: WaveCallbacks = {},
  ) {
    this.scene = scene;
    this.waveConfigs = waveConfigs;
    this.tables = tables;
    this.waypoints = waypoints;
    this.callbacks = callbacks;
  }

  startNextWave(): boolean {
    if (this.waveActive) return false;
    if (this.currentWaveIndex >= this.waveConfigs.length - 1) return false;

    this.currentWaveIndex++;
    const wave = this.waveConfigs[this.currentWaveIndex];
    this.totalToSpawn = wave.enemies.reduce((sum, g) => sum + g.count, 0);
    this.totalSpawned = 0;
    this.spawnComplete = false;
    this.waveActive = true;

    for (const group of wave.enemies) {
      this.scene.time.addEvent({
        delay: group.spawnInterval,
        repeat: group.count - 1,
        callback: () => this.spawnEnemy(group.enemyType, group.numberMin, group.numberMax),
      });
    }

    return true;
  }

  private spawnEnemy(type: string, min: number, max: number): void {
    const config = ENEMY_CONFIGS[type];
    if (!config) return;

    const question = generateQuestion(this.tables, min, max);
    const enemy = new Enemy(this.scene, config, question.operandA, question.operandB, this.waypoints);

    enemy.on('enemy-died', (e: Enemy) => this.handleEnemyDied(e));
    enemy.on('enemy-reached-base', (e: Enemy) => this.handleEnemyReachedBase(e));

    this.enemies.push(enemy);
    this.totalSpawned++;

    if (this.totalSpawned >= this.totalToSpawn) {
      this.spawnComplete = true;
    }
  }

  private handleEnemyDied(enemy: Enemy): void {
    this.callbacks.onEnemyDied?.(enemy);
  }

  private handleEnemyReachedBase(enemy: Enemy): void {
    this.callbacks.onEnemyReachedBase?.(enemy);
  }

  update(time: number, delta: number): void {
    // Update alive enemies
    for (const enemy of this.enemies) {
      if (enemy.getIsAlive()) {
        enemy.update(time, delta);
      }
    }

    // Remove dead / destroyed enemies
    this.enemies = this.enemies.filter(e => e.getIsAlive());

    // Check wave completion
    if (this.waveActive && this.spawnComplete && this.enemies.length === 0) {
      this.waveActive = false;
      const waveNum = this.currentWaveIndex + 1;
      this.callbacks.onWaveComplete?.(waveNum);

      if (!this.hasMoreWaves()) {
        this.callbacks.onAllWavesComplete?.();
      }
    }
  }

  getEnemies(): Enemy[] { return this.enemies; }
  isWaveActive(): boolean { return this.waveActive; }
  getCurrentWaveNumber(): number { return this.currentWaveIndex + 1; }
  getTotalWaves(): number { return this.waveConfigs.length; }
  hasMoreWaves(): boolean { return this.currentWaveIndex < this.waveConfigs.length - 1; }

  destroy(): void {
    for (const enemy of this.enemies) {
      if (enemy.getIsAlive()) {
        enemy.destroy();
      }
    }
    this.enemies = [];
  }
}
