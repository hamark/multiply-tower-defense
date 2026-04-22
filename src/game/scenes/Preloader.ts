import { Scene } from 'phaser';

export class Preloader extends Scene {
    constructor() {
        super('Preloader');
    }

    init() {
        const cx = this.scale.width / 2;
        const cy = this.scale.height / 2;

        this.cameras.main.setBackgroundColor(0x1a1a2e);

        this.add
            .text(cx, cy - 50, 'Tower Defense des Multiplications', {
                fontFamily: 'Arial Black',
                fontSize: '24px',
                color: '#ffdd57',
                stroke: '#000000',
                strokeThickness: 4,
                align: 'center',
            })
            .setOrigin(0.5);

        this.add.rectangle(cx, cy + 10, 300, 24).setStrokeStyle(2, 0xffffff);

        const bar = this.add.rectangle(cx - 146, cy + 10, 4, 18, 0x27ae60);

        this.load.on('progress', (progress: number) => {
            bar.width = 4 + 288 * progress;
        });

        this.add
            .text(cx, cy + 45, 'Chargement…', {
                fontFamily: 'Arial',
                fontSize: '14px',
                color: '#888888',
            })
            .setOrigin(0.5);
    }

    preload() {
        this.load.setPath('assets');
    }

    create() {
        this.scene.start('MainMenu');
    }
}
