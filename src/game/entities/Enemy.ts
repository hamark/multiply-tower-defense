import * as Phaser from 'phaser';
import { IEnemyConfig } from '../types/GameTypes';
import {
  ENEMY_RADIUS,
  ENEMY_FONT_SIZE,
  HEALTH_BAR_WIDTH,
  HEALTH_BAR_HEIGHT,
  HEALTH_BAR_OFFSET_Y,
  DEPTH_ENEMY,
} from '../constants/GameConstants';
import { getPositionOnPath, totalPathLength } from '../utils/MathUtils';

export class Enemy extends Phaser.GameObjects.Container {
  private config: IEnemyConfig;
  private number: number;
  private operandA: number;
  private operandB: number;
  private currentHealth: number;
  private maxHealth: number;
  private pathProgress: number = 0;
  private speed: number;
  private alive: boolean = true;

  private body_circle: Phaser.GameObjects.Arc;
  private numberText: Phaser.GameObjects.Text;
  private healthBarBg: Phaser.GameObjects.Rectangle;
  private healthBarFill: Phaser.GameObjects.Rectangle;

  private waypoints: { x: number; y: number }[];
  private pathLength: number;

  constructor(
    scene: Phaser.Scene,
    config: IEnemyConfig,
    operandA: number,
    operandB: number,
    waypoints: { x: number; y: number }[],
  ) {
    const startPos = waypoints[0];
    super(scene, startPos.x, startPos.y);

    this.config = config;
    this.operandA = operandA;
    this.operandB = operandB;
    this.number = operandA * operandB;
    this.maxHealth = config.maxHealth;
    this.currentHealth = config.maxHealth;
    this.waypoints = waypoints;
    this.pathLength = totalPathLength(waypoints);
    this.speed = config.speed / this.pathLength;

    this.createVisuals();
    this.setDepth(DEPTH_ENEMY);
    scene.add.existing(this);
  }

  private createVisuals(): void {
    const color = parseInt(this.config.color.replace('#', ''), 16);

    this.body_circle = this.scene.add.circle(0, 0, ENEMY_RADIUS, color);
    this.body_circle.setStrokeStyle(2, 0x000000);
    this.add(this.body_circle);

    this.numberText = this.scene.add.text(0, 0, `${this.operandA}×${this.operandB}`, {
      fontFamily: 'Arial Black',
      fontSize: `${ENEMY_FONT_SIZE}px`,
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3,
      align: 'center',
    }).setOrigin(0.5);
    this.add(this.numberText);

    this.healthBarBg = this.scene.add.rectangle(
      0, HEALTH_BAR_OFFSET_Y, HEALTH_BAR_WIDTH, HEALTH_BAR_HEIGHT, 0x333333,
    );
    this.add(this.healthBarBg);

    this.healthBarFill = this.scene.add.rectangle(
      0, HEALTH_BAR_OFFSET_Y, HEALTH_BAR_WIDTH, HEALTH_BAR_HEIGHT, 0x00ff00,
    );
    this.add(this.healthBarFill);
  }

  override update(_time: number, delta: number): void {
    if (!this.alive) return;

    this.pathProgress += this.speed * (delta / 1000);

    if (this.pathProgress >= 1) {
      this.reachBase();
      return;
    }

    const pos = getPositionOnPath(this.waypoints, this.pathProgress);
    this.setPosition(pos.x, pos.y);
  }

  takeDamage(amount: number): void {
    if (!this.alive) return;

    this.currentHealth -= amount;
    this.updateHealthBar();

    // Flash white on hit
    const origColor = parseInt(this.config.color.replace('#', ''), 16);
    this.body_circle.setFillStyle(0xffffff);
    this.scene.time.delayedCall(80, () => {
      if (this.body_circle && this.alive) {
        this.body_circle.setFillStyle(origColor);
      }
    });

    if (this.currentHealth <= 0) {
      this.die();
    }
  }

  private updateHealthBar(): void {
    const ratio = Math.max(0, this.currentHealth / this.maxHealth);
    this.healthBarFill.width = HEALTH_BAR_WIDTH * ratio;

    if (ratio > 0.6) {
      this.healthBarFill.setFillStyle(0x00ff00);
    } else if (ratio > 0.3) {
      this.healthBarFill.setFillStyle(0xffff00);
    } else {
      this.healthBarFill.setFillStyle(0xff0000);
    }
  }

  private die(): void {
    this.alive = false;
    this.emit('enemy-died', this);
    this.destroy();
  }

  private reachBase(): void {
    this.alive = false;
    this.emit('enemy-reached-base', this);
    this.destroy();
  }

  getNumber(): number { return this.number; }
  getIsAlive(): boolean { return this.alive; }
  getConfig(): IEnemyConfig { return this.config; }
  getPathProgress(): number { return this.pathProgress; }
  getOperandA(): number { return this.operandA; }
  getOperandB(): number { return this.operandB; }
}
