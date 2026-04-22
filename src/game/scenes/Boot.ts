import { Scene } from 'phaser';

export class Boot extends Scene {
    constructor() {
        super('Boot');
    }

    preload() {
        // No external assets needed — all visuals are drawn programmatically
    }

    create() {
        this.scene.start('Preloader');
    }
}
