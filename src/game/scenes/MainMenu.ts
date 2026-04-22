import * as Phaser from 'phaser';
import { Scene } from 'phaser';
import { EventBus } from '../EventBus';

export class MainMenu extends Scene {
    constructor() {
        super('MainMenu');
    }

    create() {
        const cx = this.scale.width / 2;
        const cy = this.scale.height / 2;

        // Background
        this.cameras.main.setBackgroundColor(0x2d5a27);

        // Decorative trees
        for (let i = 0; i < 20; i++) {
            const tx = Phaser.Math.Between(20, this.scale.width - 20);
            const ty = Phaser.Math.Between(20, this.scale.height - 20);
            this.add.circle(tx, ty, Phaser.Math.Between(15, 35), 0x1a4314, 0.3);
        }

        // Title
        this.add
            .text(cx, cy - 140, 'Tower Defense', {
                fontFamily: 'Arial Black',
                fontSize: '48px',
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 8,
                align: 'center',
            })
            .setOrigin(0.5);

        this.add
            .text(cx, cy - 80, 'des Multiplications', {
                fontFamily: 'Arial Black',
                fontSize: '36px',
                color: '#ffdd57',
                stroke: '#000000',
                strokeThickness: 6,
                align: 'center',
            })
            .setOrigin(0.5);

        // World label
        this.add
            .text(cx, cy - 20, '🌱 Monde 1 — La Forêt', {
                fontFamily: 'Arial',
                fontSize: '22px',
                color: '#a8e6a3',
                align: 'center',
            })
            .setOrigin(0.5);

        this.add
            .text(cx, cy + 15, 'Tables : ×2  ×3  ×5', {
                fontFamily: 'Arial',
                fontSize: '16px',
                color: '#cccccc',
                align: 'center',
            })
            .setOrigin(0.5);

        // Play button
        const btnBg = this.add.rectangle(cx, cy + 80, 220, 55, 0x27ae60, 0.95);
        btnBg.setStrokeStyle(3, 0xffffff);

        this.add
            .text(cx, cy + 80, '▶  Jouer', {
                fontFamily: 'Arial Black',
                fontSize: '24px',
                color: '#ffffff',
            })
            .setOrigin(0.5);

        btnBg.setInteractive({ useHandCursor: true });
        btnBg.on('pointerdown', () => this.changeScene());
        btnBg.on('pointerover', () => btnBg.setFillStyle(0x2ecc71));
        btnBg.on('pointerout', () => btnBg.setFillStyle(0x27ae60, 0.95));

        // Footer
        this.add
            .text(cx, this.scale.height - 30, 'Apprends les tables en t\'amusant !', {
                fontFamily: 'Arial',
                fontSize: '14px',
                color: '#88aa88',
            })
            .setOrigin(0.5);

        EventBus.emit('current-scene-ready', this);
    }

    changeScene() {
        this.scene.start('Game');
    }
}
