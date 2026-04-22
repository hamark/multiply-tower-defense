import * as Phaser from 'phaser';
import { Tower } from '../entities/Tower';
import { Enemy } from '../entities/Enemy';
import { Projectile } from '../entities/Projectile';

export class CombatSystem {
  private scene: Phaser.Scene;
  private projectiles: Projectile[] = [];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /** Fire a projectile from tower toward enemy (called on correct quiz answer) */
  fireAt(tower: Tower, enemy: Enemy): void {
    const color = parseInt(tower.getConfig().color.replace('#', ''), 16);
    const projectile = new Projectile(
      this.scene,
      tower.x,
      tower.y,
      enemy,
      tower.getConfig().damage,
      color,
    );
    this.projectiles.push(projectile);
    tower.markFired(Date.now());
  }

  update(time: number, delta: number): void {
    for (const proj of this.projectiles) {
      if (proj.isActive()) {
        proj.update(time, delta);
      }
    }
    this.projectiles = this.projectiles.filter(p => p.isActive());
  }

  destroy(): void {
    for (const proj of this.projectiles) {
      if (proj.isActive()) {
        proj.destroy();
      }
    }
    this.projectiles = [];
  }
}
