import { Component, viewChild } from '@angular/core';
import { PhaserGame } from './phaser-game.component';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [PhaserGame],
    templateUrl: './app.component.html'
})
export class AppComponent {
    phaserRef = viewChild.required(PhaserGame);

    constructor() {}
}
