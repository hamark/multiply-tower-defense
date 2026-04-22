import { Tower } from '../entities/Tower';
import { Enemy } from '../entities/Enemy';
import { distance } from '../utils/MathUtils';
import {
  SPEED_FAST_MS,
  SPEED_MEDIUM_MS,
  DAMAGE_MULT_FAST,
  DAMAGE_MULT_MEDIUM,
  DAMAGE_MULT_NORMAL,
} from '../constants/GameConstants';

export interface IActiveQuestion {
  tower: Tower;
  enemy: Enemy;
  factorA: number;
  factorB: number;
  answer: number;
  startTime: number;
}

export interface QuizCallbacks {
  onCorrectAnswer: (question: IActiveQuestion, damage: number) => void;
  onWrongAnswer: (question: IActiveQuestion) => void;
}

export class QuizSystem {
  private currentQuestion: IActiveQuestion | null = null;
  private playerInput: string = '';
  private callbacks: QuizCallbacks;
  private tables: number[];

  constructor(tables: number[], callbacks: QuizCallbacks) {
    this.tables = tables;
    this.callbacks = callbacks;
  }

  /**
   * Each frame: validate current question, find new one if needed.
   */
  update(towers: Tower[], enemies: Enemy[]): void {
    if (this.currentQuestion) {
      const q = this.currentQuestion;
      if (
        !q.enemy.getIsAlive() ||
        distance(q.tower.x, q.tower.y, q.enemy.x, q.enemy.y) > q.tower.getConfig().range
      ) {
        this.currentQuestion = null;
        this.playerInput = '';
      }
    }

    if (!this.currentQuestion) {
      this.findAndSetNextQuestion(towers, enemies);
    }
  }

  /**
   * Find the most urgent enemy in range of any tower, generate a random question.
   */
  private findAndSetNextQuestion(towers: Tower[], enemies: Enemy[]): void {
    let bestEnemy: Enemy | null = null;
    let bestTower: Tower | null = null;
    let bestProgress = -1;

    for (const enemy of enemies) {
      if (!enemy.getIsAlive()) continue;
      if (enemy.getPathProgress() <= bestProgress) continue;

      for (const tower of towers) {
        if (distance(tower.x, tower.y, enemy.x, enemy.y) > tower.getConfig().range) continue;

        bestProgress = enemy.getPathProgress();
        bestEnemy = enemy;
        bestTower = tower;
        break;
      }
    }

    if (bestEnemy && bestTower) {
      const q = this.generateQuestion();
      this.currentQuestion = {
        tower: bestTower,
        enemy: bestEnemy,
        ...q,
        startTime: Date.now(),
      };
      this.playerInput = '';
    }
  }

  private generateQuestion(): { factorA: number; factorB: number; answer: number } {
    const factorA = this.tables[Math.floor(Math.random() * this.tables.length)];
    const factorB = Math.floor(Math.random() * 9) + 2; // 2 to 10
    return { factorA, factorB, answer: factorA * factorB };
  }

  /**
   * Validate the player's input. On correct answer, calculate speed-based damage.
   */
  submitAnswer(): 'correct' | 'wrong' | 'empty' {
    if (!this.currentQuestion || !this.playerInput) return 'empty';

    const answer = parseInt(this.playerInput, 10);
    if (isNaN(answer)) {
      this.playerInput = '';
      return 'wrong';
    }

    if (answer === this.currentQuestion.answer) {
      const q = this.currentQuestion;
      const elapsed = Date.now() - q.startTime;
      const damage = this.calculateDamage(q.tower.getConfig().damage, elapsed);
      this.currentQuestion = null;
      this.playerInput = '';
      this.callbacks.onCorrectAnswer(q, damage);
      return 'correct';
    } else {
      this.playerInput = '';
      this.callbacks.onWrongAnswer(this.currentQuestion);
      return 'wrong';
    }
  }

  private calculateDamage(baseDamage: number, elapsedMs: number): number {
    if (elapsedMs < SPEED_FAST_MS) return baseDamage * DAMAGE_MULT_FAST;
    if (elapsedMs < SPEED_MEDIUM_MS) return baseDamage * DAMAGE_MULT_MEDIUM;
    return baseDamage * DAMAGE_MULT_NORMAL;
  }

  getCurrentQuestion(): IActiveQuestion | null {
    return this.currentQuestion;
  }

  getPlayerInput(): string {
    return this.playerInput;
  }

  addDigit(digit: string): void {
    if (this.playerInput.length < 4) this.playerInput += digit;
  }

  removeDigit(): void {
    this.playerInput = this.playerInput.slice(0, -1);
  }

  clearInput(): void {
    this.playerInput = '';
  }
}
