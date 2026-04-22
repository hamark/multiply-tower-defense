# Copilot Instructions

This is a Phaser 3 game built with Angular 19. The project combines Angular's component architecture with Phaser's game engine.

## Commands

```bash
npm run dev          # Start dev server (localhost:8080)
npm run build        # Production build to dist/
ng test              # Run Karma tests
ng test --include=**/app.component.spec.ts  # Run single test file
```

## Architecture

### Angular ↔ Phaser Bridge

The two frameworks communicate via `src/game/EventBus.ts`, a Phaser EventEmitter:

```
Angular Components  <-->  EventBus  <-->  Phaser Scenes
```

- **`src/app/phaser-game.component.ts`** initializes the Phaser game and exposes `game` and `scene` properties
- Angular components access the game via `viewChild.required(PhaserGame)`
- Scenes emit `'current-scene-ready'` in their `create()` method to notify Angular

### Scene Lifecycle

Scenes flow: `Boot` → `Preloader` → `MainMenu` → `Game` → `GameOver`

All scenes are registered in `src/game/main.ts` and must be added to the `scene` array in the config.

### Key Patterns

**New scenes must emit to EventBus:**
```ts
create() {
    // ... scene setup
    EventBus.emit('current-scene-ready', this);
}
```

**Scene transitions:**
```ts
this.scene.start('SceneName');
```

**Asset loading in Preloader:**
```ts
preload() {
    this.load.setPath('assets');
    this.load.image('key', 'filename.png');
}
```

Assets go in `public/assets/` and are referenced without the `public/` prefix.

## Project Structure

- `src/app/` - Angular components and routing
- `src/game/` - Phaser game code
- `src/game/scenes/` - Individual game scenes
- `public/assets/` - Game assets (sprites, audio, etc.)
