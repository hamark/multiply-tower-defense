# Tower Defense des Multiplications

Educational tower defense game where enemies carry numbers and towers represent multiplication factors.
A tower can only attack enemies whose number is a multiple of the tower's factor.

## Tech Stack
- **Phaser 4.0.0** (game engine) + **Angular 19** (component shell)
- TypeScript 5.7, Zone.js, Karma/Jasmine for testing
- No external art assets — all visuals are drawn programmatically (shapes, colors, text)

## Architecture
- Angular bootstraps the Phaser game via `PhaserGame` component
- Communication: `EventBus.ts` (Phaser EventEmitter) bridges Angular ↔ Phaser
- Scene flow: Boot → Preloader → MainMenu → Game → GameOver
- ECS-like pattern: entities (`Enemy`, `Tower`, `Projectile`) + systems (`WaveSystem`, `CombatSystem`, `EconomySystem`)

## Key Import Pattern (Phaser 4)
Phaser 4 ESM has NO default export. Use:
```typescript
import * as Phaser from 'phaser';
import { Scene, GameObjects } from 'phaser';
```
NEVER use `import Phaser from 'phaser'` — it will break the build.

## Phaser 4 Override
Methods overriding parent class methods (e.g., `update()` in Scene/Container subclasses) MUST use the `override` keyword.

## Current State (MVP)
- World 1 — La Forêt (tables ×2, ×3, ×5) is implemented
- 3 tower types (Tour Bois ×2, ×3, ×5), 4 enemy types, 5 waves
- S-shaped path on a 16×12 tile grid (64px tiles)
- Economy: coins for kills, tower purchasing
- Game over: victory (stars) or defeat
