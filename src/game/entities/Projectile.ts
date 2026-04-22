import * as Phaser from 'phaser';
import { PROJECTILE_SPEED, PROJECTILE_RADIUS, DEPTH_PROJECTILE } from '../constants/GameConstants';
import { distance } from '../utils/MathUtils';
import { Enemy } from './Enemy';

export class Projectile extends Phaser.GameObjects.Container {
  private target: Enemy;
  private damage: number;
  private speed: number;
  private active_: boolean = true;
  private dot: Phaser.GameObjects.Arc;
  private color: number;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    target: Enemy,
    damage: number,
    color: number,
  ) {
    super(scene, x, y);
    this.target = target;
    this.damage = damage;
    this.speed = PROJECTILE_SPEED;
    this.color = color;

    this.dot = scene.add.circle(0, 0, PROJECTILE_RADIUS, color);
    this.add(this.dot);

    this.setDepth(DEPTH_PROJECTILE);
    scene.add.existing(this);
  }

  override update(_time: number, delta: number): void {
    if (!this.active_) return;

    // If target died or was destroyed, remove projectile
    if (!this.target || !this.target.getIsAlive()) {
      this.remove_();
      return;
    }

    const dx = this.target.x - this.x;
    const dy = this.target.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 8) {
      this.hit();
      return;
    }

    const moveDistance = this.speed * (delta / 1000);

    if (moveDistance >= dist) {
      this.hit();
      return;
    }

    const ratio = moveDistance / dist;
    this.x += dx * ratio;
    this.y += dy * ratio;
  }

  private hit(): void {
    if (!this.active_) return;
    this.active_ = false;

    this.target.takeDamage(this.damage);

    // Small impact effect
    const impact = this.scene.add.circle(this.x, this.y, 8, this.color, 0.6);
    impact.setDepth(DEPTH_PROJECTILE);
    this.scene.tweens.add({
      targets: impact,
      scaleX: 2,
      scaleY: 2,
      alpha: 0,
      duration: 200,
      onComplete: () => impact.destroy(),
    });

    this.destroy();
  }

  private remove_(): void {
    this.active_ = false;
    this.destroy();
  }

  isActive(): boolean { return this.active_; }
}
