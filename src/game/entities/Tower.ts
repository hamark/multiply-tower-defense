import * as Phaser from 'phaser';
import { ITowerConfig } from '../types/GameTypes';
import { TILE_SIZE, DEPTH_TOWER } from '../constants/GameConstants';
import { canTowerAttack, distance } from '../utils/MathUtils';
import { Enemy } from './Enemy';

export class Tower extends Phaser.GameObjects.Container {
  private config: ITowerConfig;
  private lastFireTime: number = 0;
  private rangeCircle: Phaser.GameObjects.Arc;
  private towerBody: Phaser.GameObjects.Rectangle;
  private factorText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, config: ITowerConfig, tileCol: number, tileRow: number) {
    const px = tileCol * TILE_SIZE + TILE_SIZE / 2;
    const py = tileRow * TILE_SIZE + TILE_SIZE / 2;
    super(scene, px, py);

    this.config = config;
    this.createVisuals();
    this.setDepth(DEPTH_TOWER);
    scene.add.existing(this);
  }

  private createVisuals(): void {
    const color = parseInt(this.config.color.replace('#', ''), 16);

    // Range circle (hidden by default)
    this.rangeCircle = this.scene.add.circle(0, 0, this.config.range, 0xffffff, 0.1);
    this.rangeCircle.setStrokeStyle(1, 0xffffff, 0.3);
    this.rangeCircle.setVisible(false);
    this.add(this.rangeCircle);

    // Tower body
    const size = TILE_SIZE - 8;
    this.towerBody = this.scene.add.rectangle(0, 0, size, size, color);
    this.towerBody.setStrokeStyle(2, 0x000000);
    this.add(this.towerBody);

    // Factor label
    const label = this.config.factors.map(f => `×${f}`).join(' ');
    this.factorText = this.scene.add.text(0, 0, label, {
      fontFamily: 'Arial Black',
      fontSize: '16px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3,
      align: 'center',
    }).setOrigin(0.5);
    this.add(this.factorText);

    // Show range on hover
    this.towerBody.setInteractive();
    this.towerBody.on('pointerover', () => this.rangeCircle.setVisible(true));
    this.towerBody.on('pointerout', () => this.rangeCircle.setVisible(false));
  }

  /**
   * Find the most advanced enemy in range that this tower can attack.
   */
  findTarget(enemies: Enemy[]): Enemy | null {
    let bestTarget: Enemy | null = null;
    let bestProgress = -1;

    for (const enemy of enemies) {
      if (!enemy.getIsAlive()) continue;
      if (!canTowerAttack(this.config.factors, enemy.getNumber())) continue;

      const dist = distance(this.x, this.y, enemy.x, enemy.y);
      if (dist > this.config.range) continue;

      if (enemy.getPathProgress() > bestProgress) {
        bestProgress = enemy.getPathProgress();
        bestTarget = enemy;
      }
    }

    return bestTarget;
  }

  /**
   * Returns true if the tower can fire (cooldown elapsed).
   */
  canFire(time: number): boolean {
    return time - this.lastFireTime >= this.config.fireRate;
  }

  /**
   * Mark the tower as having fired.
   */
  markFired(time: number): void {
    this.lastFireTime = time;

    // Visual feedback: brief scale pulse
    this.scene.tweens.add({
      targets: this.towerBody,
      scaleX: 1.15,
      scaleY: 1.15,
      duration: 80,
      yoyo: true,
    });
  }

  getConfig(): ITowerConfig { return this.config; }

  showRange(): void { this.rangeCircle.setVisible(true); }
  hideRange(): void { this.rangeCircle.setVisible(false); }
}
