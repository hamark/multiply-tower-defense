import { Tower } from '../entities/Tower';
import { Enemy } from '../entities/Enemy';
import { canTowerAttack, distance } from '../utils/MathUtils';

export interface IActiveQuestion {
  tower: Tower;
  enemy: Enemy;
  factorA: number;
  factorB: number;
  answer: number;
}

export interface QuizCallbacks {
  onCorrectAnswer: (question: IActiveQuestion) => void;
  onWrongAnswer: (question: IActiveQuestion) => void;
}

export class QuizSystem {
  private currentQuestion: IActiveQuestion | null = null;
  private playerInput: string = '';
  private callbacks: QuizCallbacks;

  constructor(callbacks: QuizCallbacks) {
    this.callbacks = callbacks;
  }

  /**
   * Each frame: validate current question still makes sense,
   * then find a new one if needed.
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
      this.currentQuestion = this.findNextQuestion(towers, enemies);
      this.playerInput = '';
    }
  }

  /**
   * Find the most urgent question: the enemy furthest along the path
   * that is in range of at least one tower.
   */
  private findNextQuestion(towers: Tower[], enemies: Enemy[]): IActiveQuestion | null {
    let bestQuestion: IActiveQuestion | null = null;
    let bestProgress = -1;

    for (const enemy of enemies) {
      if (!enemy.getIsAlive()) continue;
      if (enemy.getPathProgress() <= bestProgress) continue;

      for (const tower of towers) {
        if (!canTowerAttack(tower.getConfig().factors, enemy.getNumber())) continue;
        if (distance(tower.x, tower.y, enemy.x, enemy.y) > tower.getConfig().range) continue;

        bestProgress = enemy.getPathProgress();
        bestQuestion = {
          tower,
          enemy,
          factorA: enemy.getOperandA(),
          factorB: enemy.getOperandB(),
          answer: enemy.getNumber(),
        };
        break;
      }
    }

    return bestQuestion;
  }

  /**
   * Validate the player's current input against the active question.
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
      this.currentQuestion = null;
      this.playerInput = '';
      this.callbacks.onCorrectAnswer(q);
      return 'correct';
    } else {
      this.playerInput = '';
      this.callbacks.onWrongAnswer(this.currentQuestion);
      return 'wrong';
    }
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
