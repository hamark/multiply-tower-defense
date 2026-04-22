import { EventBus } from '../EventBus';
import { Scene } from 'phaser';

export class GameOver extends Scene {
    constructor() {
        super('GameOver');
    }

    create(data: {
        reason: string;
        stars: number;
        enemiesKilled: number;
        enemiesPassed: number;
        waveNumber: number;
        totalWaves: number;
    }) {
        const cx = this.scale.width / 2;
        const isVictory = data.reason === 'waves-complete';

        this.cameras.main.setBackgroundColor(isVictory ? 0x1a4314 : 0x4a1111);

        // Title
        this.add
            .text(cx, 100, isVictory ? '🎉 Félicitations !' : '💀 La base est tombée !', {
                fontFamily: 'Arial Black',
                fontSize: '36px',
                color: isVictory ? '#ffdd57' : '#ff6666',
                stroke: '#000000',
                strokeThickness: 6,
                align: 'center',
            })
            .setOrigin(0.5);

        // Stars
        if (isVictory && data.stars > 0) {
            const starStr = '⭐'.repeat(data.stars) + '☆'.repeat(3 - data.stars);
            this.add
                .text(cx, 165, starStr, {
                    fontSize: '40px',
                    align: 'center',
                })
                .setOrigin(0.5);
        }

        // Stats
        const statsY = isVictory ? 230 : 190;
        const stats = [
            `Vague atteinte : ${data.waveNumber} / ${data.totalWaves}`,
            `Ennemis éliminés : ${data.enemiesKilled}`,
            `Ennemis passés : ${data.enemiesPassed}`,
        ];

        stats.forEach((line, i) => {
            this.add
                .text(cx, statsY + i * 35, line, {
                    fontFamily: 'Arial',
                    fontSize: '18px',
                    color: '#ffffff',
                })
                .setOrigin(0.5);
        });

        // Encouragement (defeat only)
        if (!isVictory) {
            this.add
                .text(cx, statsY + stats.length * 35 + 20, 'Réessaie, tu peux y arriver ! 💪', {
                    fontFamily: 'Arial',
                    fontSize: '16px',
                    color: '#ffaa66',
                })
                .setOrigin(0.5);
        }

        // Buttons
        const btnY = this.scale.height - 130;
        this.createButton(cx - 120, btnY, 'Rejouer', () => this.scene.start('Game'));
        this.createButton(cx + 120, btnY, 'Menu', () => this.scene.start('MainMenu'));

        EventBus.emit('current-scene-ready', this);
    }

    private createButton(x: number, y: number, label: string, onClick: () => void): void {
        const bg = this.add.rectangle(x, y, 180, 50, 0x333333, 0.9);
        bg.setStrokeStyle(2, 0xffffff);

        this.add
            .text(x, y, label, {
                fontFamily: 'Arial Black',
                fontSize: '18px',
                color: '#ffffff',
            })
            .setOrigin(0.5);

        bg.setInteractive({ useHandCursor: true });
        bg.on('pointerdown', onClick);
        bg.on('pointerover', () => bg.setFillStyle(0x555555));
        bg.on('pointerout', () => bg.setFillStyle(0x333333, 0.9));
    }
}
